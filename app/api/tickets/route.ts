import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ title: z.string().min(1), description: z.string().optional(), category: z.string().optional(), priority: z.enum(["low","medium","high","critical"]).default("medium"), assignedTo: z.string().uuid().optional() });

export const GET = withAuth(async (req, s) => {
  const status = req.nextUrl.searchParams.get("status");
  const rows = await sql`SELECT t.*,u.name AS assigned_name FROM tickets t LEFT JOIN users u ON u.id=t.assigned_to WHERE t.workspace_id=${s.workspaceId} ${status ? sql`AND t.status=${status}` : sql``} ORDER BY CASE t.priority WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END,t.created_at DESC`;
  return NextResponse.json({ tickets: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [tk] = await sql`INSERT INTO tickets(workspace_id,title,description,category,priority,assigned_to,created_by) VALUES(${s.workspaceId},${d.title},${d.description||null},${d.category||null},${d.priority},${d.assignedTo||null},${s.userId}) RETURNING *`;
  return NextResponse.json({ ticket: tk }, { status: 201 });
});
