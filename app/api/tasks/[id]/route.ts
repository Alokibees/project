import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";

export const PATCH = withAuth(async (req, s) => {
  const id = req.nextUrl.pathname.split("/").at(-1);
  const d = await req.json();
  if (d.status === "done" && s.role === "member")
    return NextResponse.json({ error: "Only managers can approve tasks as Done" }, { status: 403 });
  const [t] = await sql`UPDATE tasks SET status=COALESCE(${d.status||null},status),priority=COALESCE(${d.priority||null},priority),assignee_id=COALESCE(${d.assigneeId||null},assignee_id),title=COALESCE(${d.title||null},title),position=COALESCE(${d.position??null},position),updated_at=NOW() WHERE id=${id!} RETURNING *`;
  if (!t) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ task: t });
});

export const DELETE = withAuth(async (req, s) => {
  const id = req.nextUrl.pathname.split("/").at(-1);
  await sql`DELETE FROM tasks t USING projects p WHERE t.id=${id!} AND t.project_id=p.id AND p.workspace_id=${s.workspaceId}`;
  return NextResponse.json({ ok: true });
}, "deleteTask");
