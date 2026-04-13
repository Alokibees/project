import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { signToken, authCookie } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { slugify } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  workspaceName: z.string().min(2),
});

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, workspaceName } = schema.parse(await req.json());
    const exists = await sql`SELECT id FROM users WHERE email=${email} LIMIT 1`;
    if (exists.length) return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    const hash = await bcrypt.hash(password, 12);
    const slug = slugify(workspaceName) + "-" + Math.random().toString(36).slice(2, 6);
    const [ws] = await sql`INSERT INTO workspaces(name,slug) VALUES(${workspaceName},${slug}) RETURNING id` as { id: string }[];
    const [u] = await sql`INSERT INTO users(workspace_id,name,email,password_hash,role) VALUES(${ws.id},${name},${email},${hash},'admin') RETURNING id,name,email,role,workspace_id` as { id:string; name:string; email:string; role:string; workspace_id:string }[];
    const token = await signToken({ userId: u.id, email: u.email, role: "admin", workspaceId: ws.id, name: u.name });
    const res = NextResponse.json({ ok: true, user: { id: u.id, name: u.name, email: u.email, role: u.role } }, { status: 201 });
    res.cookies.set(authCookie(token));
    return res;
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.issues[0]?.message }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
