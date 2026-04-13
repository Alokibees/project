import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ name: z.string().min(1), description: z.string().optional(), clientId: z.string().uuid().optional(), startDate: z.string().optional(), endDate: z.string().optional(), status: z.enum(["active","on_hold","completed","archived"]).default("active") });

export const GET = withAuth(async (_req, s) => {
  const rows = await sql`SELECT p.*,c.name AS client_name,COUNT(DISTINCT t.id) AS task_count,COUNT(DISTINCT t.id) FILTER (WHERE t.status='done') AS done_count FROM projects p LEFT JOIN clients c ON c.id=p.client_id LEFT JOIN tasks t ON t.project_id=p.id WHERE p.workspace_id=${s.workspaceId} GROUP BY p.id,c.name ORDER BY p.created_at DESC`;
  return NextResponse.json({ projects: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [p] = await sql`INSERT INTO projects(workspace_id,name,description,client_id,start_date,end_date,status,created_by) VALUES(${s.workspaceId},${d.name},${d.description||null},${d.clientId||null},${d.startDate||null},${d.endDate||null},${d.status},${s.userId}) RETURNING *`;
  await sql`INSERT INTO project_members(project_id,user_id,role) VALUES(${(p as Record<string,unknown>).id},${s.userId},'admin') ON CONFLICT DO NOTHING`;
  return NextResponse.json({ project: p }, { status: 201 });
}, "createProject");
