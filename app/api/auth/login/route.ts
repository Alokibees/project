import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { signToken, authCookie } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { z } from "zod";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(req: NextRequest) {
  try {
    const { email, password } = schema.parse(await req.json());
    const rows = await sql`SELECT id,name,email,password_hash,role,workspace_id FROM users WHERE email=${email} AND is_active=true LIMIT 1`;
    const u = rows[0] as { id:string; name:string; email:string; password_hash:string; role:string; workspace_id:string } | undefined;
    if (!u || !await bcrypt.compare(password, u.password_hash))
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    await sql`UPDATE users SET last_seen=NOW() WHERE id=${u.id}`;
    const token = await signToken({ userId: u.id, email: u.email, role: u.role as "admin"|"manager"|"member", workspaceId: u.workspace_id, name: u.name });
    const res = NextResponse.json({ ok: true, user: { id: u.id, name: u.name, email: u.email, role: u.role } });
    res.cookies.set(authCookie(token));
    return res;
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.issues[0]?.message }, { status: 400 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
