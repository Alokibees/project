import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ projectId: z.string().uuid(), name: z.string().min(1), goal: z.string().optional(), startDate: z.string().optional(), endDate: z.string().optional() });

export const GET = withAuth(async (req, s) => {
  const pid = req.nextUrl.searchParams.get("projectId");
  const rows = await sql`SELECT sp.*,p.name AS project_name,COUNT(t.id) AS task_count,COUNT(t.id) FILTER (WHERE t.status='done') AS done_count FROM sprints sp JOIN projects p ON p.id=sp.project_id LEFT JOIN tasks t ON t.sprint_id=sp.id WHERE p.workspace_id=${s.workspaceId} ${pid ? sql`AND sp.project_id=${pid}` : sql``} GROUP BY sp.id,p.name ORDER BY sp.created_at DESC`;
  return NextResponse.json({ sprints: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [p] = await sql`SELECT id FROM projects WHERE id=${d.projectId} AND workspace_id=${s.workspaceId}`;
  if (!p) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  const [sp] = await sql`INSERT INTO sprints(project_id,name,goal,start_date,end_date) VALUES(${d.projectId},${d.name},${d.goal||null},${d.startDate||null},${d.endDate||null}) RETURNING *`;
  return NextResponse.json({ sprint: sp }, { status: 201 });
}, "createSprint");
