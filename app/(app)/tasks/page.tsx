import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import KanbanBoard from "./KanbanBoard";

export default async function Tasks() {
  const s = await getSession(); if (!s) return null;
  const tasks = await sql`SELECT t.*,u.name AS assignee_name,p.name AS project_name FROM tasks t JOIN projects p ON p.id=t.project_id LEFT JOIN users u ON u.id=t.assignee_id WHERE p.workspace_id=${s.workspaceId} AND t.is_draft=false ORDER BY t.position,t.created_at DESC`;
  return (
    <>
      <TopBar title="Tasks" user={{ name: s.name, role: s.role }} />
      <main className="p-6">
        <KanbanBoard tasks={tasks as Record<string,unknown>[]} userRole={s.role} userId={s.userId} />
      </main>
    </>
  );
}
