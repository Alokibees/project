import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ projectId: z.string().uuid(), sprintId: z.string().uuid().optional(), title: z.string().min(1), description: z.string().optional(), status: z.enum(["todo","in_progress","review","done","blocked"]).default("todo"), priority: z.enum(["low","medium","high","critical"]).default("medium"), assigneeId: z.string().uuid().optional(), dueDate: z.string().optional() });

export const GET = withAuth(async (req, s) => {
  const p = req.nextUrl.searchParams;
  const rows = await sql`SELECT t.*,u.name AS assignee_name,pr.name AS project_name FROM tasks t JOIN projects pr ON pr.id=t.project_id LEFT JOIN users u ON u.id=t.assignee_id WHERE pr.workspace_id=${s.workspaceId} AND t.is_draft=false ${p.get("projectId") ? sql`AND t.project_id=${p.get("projectId")!}` : sql``} ${p.get("sprintId") ? sql`AND t.sprint_id=${p.get("sprintId")!}` : sql``} ${p.get("status") ? sql`AND t.status=${p.get("status")!}` : sql``} ORDER BY t.position ASC,t.created_at DESC`;
  return NextResponse.json({ tasks: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [t] = await sql`INSERT INTO tasks(project_id,sprint_id,title,description,status,priority,assignee_id,created_by,due_date) VALUES(${d.projectId},${d.sprintId||null},${d.title},${d.description||null},${d.status},${d.priority},${d.assigneeId||null},${s.userId},${d.dueDate||null}) RETURNING *`;
  return NextResponse.json({ task: t }, { status: 201 });
}, "createTask");
