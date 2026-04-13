import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";

export const GET = withAuth(async (_req, s) => {
  const rows = await sql`SELECT * FROM notifications WHERE user_id=${s.userId} ORDER BY created_at DESC LIMIT 50`;
  return NextResponse.json({ notifications: rows });
});

export const PATCH = withAuth(async (req, s) => {
  const { id } = await req.json();
  if (id === "all") await sql`UPDATE notifications SET is_read=true WHERE user_id=${s.userId}`;
  else await sql`UPDATE notifications SET is_read=true WHERE id=${id} AND user_id=${s.userId}`;
  return NextResponse.json({ ok: true });
});
