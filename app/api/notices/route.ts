import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ title: z.string().min(1), description: z.string().optional(), priority: z.enum(["low","normal","high"]).default("normal"), audience: z.string().default("all") });

export const GET = withAuth(async (req, s) => {
  const q = req.nextUrl.searchParams.get("search") || "";
  const rows = await sql`SELECT n.*,u.name AS created_by_name FROM notices n LEFT JOIN users u ON u.id=n.created_by WHERE n.workspace_id=${s.workspaceId} ${q ? sql`AND (n.title ILIKE ${"%" + q + "%"})` : sql``} ORDER BY n.created_at DESC LIMIT 50`;
  return NextResponse.json({ notices: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [n] = await sql`INSERT INTO notices(workspace_id,title,description,priority,audience,created_by) VALUES(${s.workspaceId},${d.title},${d.description||null},${d.priority},${d.audience},${s.userId}) RETURNING *`;
  return NextResponse.json({ notice: n }, { status: 201 });
});
