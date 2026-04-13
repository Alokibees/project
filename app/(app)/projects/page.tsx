import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

const sc: Record<string, string> = { active: "green", on_hold: "yellow", completed: "blue", archived: "gray" };

export default async function Projects() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT p.*,c.name AS client_name,COUNT(DISTINCT t.id) AS task_count,COUNT(DISTINCT t.id) FILTER (WHERE t.status='done') AS done_count FROM projects p LEFT JOIN clients c ON c.id=p.client_id LEFT JOIN tasks t ON t.project_id=p.id WHERE p.workspace_id=${s.workspaceId} AND p.status!='archived' GROUP BY p.id,c.name ORDER BY p.created_at DESC`;
  return (
    <>
      <TopBar title="Projects" user={{ name: s.name, role: s.role }} />
      <main className="p-6">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-[#6e6e73]">{rows.length} projects</p>
          <button className="btn btn-primary text-sm">+ New Project</button>
        </div>
        {rows.length === 0
          ? <Card className="text-center py-16"><p className="text-[#6e6e73]">No projects yet.</p></Card>
          : <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {rows.map((p: Record<string, unknown>) => {
                const pct = p.task_count ? Math.round(Number(p.done_count) / Number(p.task_count) * 100) : 0;
                return (
                  <Link key={p.id as string} href={`/projects/${p.id}`}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-9 h-9 bg-[#fdf2f1] rounded-xl flex items-center justify-center text-[#c0392b] font-bold text-sm">{(p.name as string).slice(0,2).toUpperCase()}</div>
                        <Badge label={(p.status as string).replace("_"," ")} color={sc[p.status as string]} />
                      </div>
                      <h3 className="font-semibold mb-1">{p.name as string}</h3>
                      {p.client_name ? <p className="text-xs text-[#6e6e73] mb-2">{p.client_name as string}</p> : null}
                      {p.description ? <p className="text-sm text-[#6e6e73] mb-3 line-clamp-2">{p.description as string}</p> : null}
                      <div className="flex justify-between text-xs text-[#6e6e73] mb-1"><span>{p.task_count as string} tasks</span><span>{pct}%</span></div>
                      <div className="h-1.5 bg-[#f5f5f7] rounded-full"><div className="h-full bg-[#c0392b] rounded-full" style={{ width: `${pct}%` }}/></div>
                      {p.end_date ? <p className="text-xs text-[#aeaeb2] mt-3">Due {formatDate(p.end_date as string)}</p> : null}
                    </Card>
                  </Link>
                );
              })}
            </div>}
      </main>
    </>
  );
}
