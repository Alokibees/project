import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ projectId: z.string().uuid(), taskId: z.string().uuid().optional(), description: z.string().optional(), hours: z.number().positive(), date: z.string().optional(), isBillable: z.boolean().default(true) });

export const GET = withAuth(async (req, s) => {
  const p = req.nextUrl.searchParams;
  const uid = s.role === "member" ? s.userId : (p.get("userId") || s.userId);
  const rows = await sql`SELECT te.*,t.title AS task_title,pr.name AS project_name,u.name AS user_name FROM time_entries te JOIN projects pr ON pr.id=te.project_id LEFT JOIN tasks t ON t.id=te.task_id LEFT JOIN users u ON u.id=te.user_id WHERE pr.workspace_id=${s.workspaceId} AND te.user_id=${uid} ${p.get("from") ? sql`AND te.date>=${p.get("from")!}` : sql``} ${p.get("to") ? sql`AND te.date<=${p.get("to")!}` : sql``} ORDER BY te.date DESC`;
  return NextResponse.json({ entries: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [e] = await sql`INSERT INTO time_entries(task_id,project_id,user_id,description,hours,date,is_billable) VALUES(${d.taskId||null},${d.projectId},${s.userId},${d.description||null},${d.hours},${d.date||new Date().toISOString().split("T")[0]},${d.isBillable}) RETURNING *`;
  return NextResponse.json({ entry: e }, { status: 201 });
});
