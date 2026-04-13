import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

export default async function Sprints() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT sp.*,p.name AS project_name,COUNT(t.id) AS task_count,COUNT(t.id) FILTER (WHERE t.status='done') AS done_count FROM sprints sp JOIN projects p ON p.id=sp.project_id LEFT JOIN tasks t ON t.sprint_id=sp.id WHERE p.workspace_id=${s.workspaceId} GROUP BY sp.id,p.name ORDER BY sp.created_at DESC`;
  const sc: Record<string,string> = { planned: "blue", active: "green", completed: "gray" };
  return (
    <>
      <TopBar title="Sprints" user={{ name: s.name, role: s.role }} />
      <main className="p-6">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-[#6e6e73]">{rows.length} sprints</p>
          <button className="btn btn-primary text-sm">+ New Sprint</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rows.map((sp: Record<string,unknown>) => {
            const pct = sp.task_count ? Math.round(Number(sp.done_count)/Number(sp.task_count)*100) : 0;
            return (
              <Card key={sp.id as string}>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold">{sp.name as string}</h3>
                  <Badge label={sp.status as string} color={sc[sp.status as string]} />
                </div>
                <p className="text-xs text-[#6e6e73] mb-3">{sp.project_name as string}</p>
                {sp.goal ? <p className="text-sm text-[#6e6e73] mb-3">{sp.goal as string}</p> : null}
                <div className="flex justify-between text-xs text-[#6e6e73] mb-1"><span>{sp.task_count as string} tasks</span><span>{pct}%</span></div>
                <div className="h-1.5 bg-[#f5f5f7] rounded-full"><div className="h-full bg-[#c0392b] rounded-full" style={{ width: `${pct}%` }}/></div>
                {sp.end_date ? <p className="text-xs text-[#aeaeb2] mt-3">Ends {formatDate(sp.end_date as string)}</p> : null}
              </Card>
            );
          })}
        </div>
      </main>
    </>
  );
}
