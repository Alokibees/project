import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

export default async function Dashboard() {
  const s = await getSession();
  if (!s) return null;

  const [tasks, sprints, meetings, notices] = await Promise.all([
    sql`SELECT COUNT(*) FILTER (WHERE status!='done') AS total, COUNT(*) FILTER (WHERE due_date<CURRENT_DATE AND status!='done') AS overdue, COUNT(*) FILTER (WHERE due_date=CURRENT_DATE AND status!='done') AS today FROM tasks WHERE assignee_id=${s.userId}`,
    sql`SELECT sp.id,sp.name,sp.end_date,p.name AS project_name, COUNT(t.id) AS total, COUNT(t.id) FILTER (WHERE t.status='done') AS done FROM sprints sp JOIN projects p ON p.id=sp.project_id LEFT JOIN tasks t ON t.sprint_id=sp.id WHERE sp.status='active' AND p.workspace_id=${s.workspaceId} GROUP BY sp.id,p.name LIMIT 4`,
    sql`SELECT id,title,date FROM meetings WHERE workspace_id=${s.workspaceId} ORDER BY date DESC LIMIT 3`,
    sql`SELECT id,title,priority,created_at FROM notices WHERE workspace_id=${s.workspaceId} ORDER BY created_at DESC LIMIT 3`,
  ]);

  const t = tasks[0] as Record<string, string>;

  return (
    <>
      <TopBar title="Dashboard" user={{ name: s.name, role: s.role }} />
      <main className="p-6 space-y-6">
        <div>
          <h2 className="text-xl font-semibold">Good morning, {s.name.split(" ")[0]} 👋</h2>
          <p className="text-sm text-[#6e6e73] mt-0.5">{formatDate(new Date(), "long")}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "My Tasks", value: t?.total || "0", color: "text-blue-600 bg-blue-50" },
            { label: "Overdue", value: t?.overdue || "0", color: "text-[#c0392b] bg-[#fdf2f1]" },
            { label: "Due Today", value: t?.today || "0", color: "text-orange-600 bg-orange-50" },
            { label: "Active Sprints", value: String(sprints.length), color: "text-green-600 bg-green-50" },
          ].map(stat => (
            <Card key={stat.label}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold mb-3 ${stat.color}`}>{stat.value}</div>
              <p className="text-2xl font-bold text-[#1d1d1f]">{stat.value}</p>
              <p className="text-sm text-[#6e6e73] mt-0.5">{stat.label}</p>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2">
            <h3 className="font-semibold mb-4">Active Sprints</h3>
            {sprints.length === 0
              ? <p className="text-sm text-[#6e6e73]">No active sprints</p>
              : sprints.map((sp: Record<string, unknown>) => {
                  const pct = sp.total ? Math.round(Number(sp.done) / Number(sp.total) * 100) : 0;
                  return (
                    <div key={sp.id as string} className="mb-4 last:mb-0">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">{sp.name as string}</span>
                        <span className="text-[#6e6e73]">{pct}%</span>
                      </div>
                      <p className="text-xs text-[#6e6e73] mb-1.5">{sp.project_name as string}</p>
                      <div className="h-1.5 bg-[#f5f5f7] rounded-full"><div className="h-full bg-[#c0392b] rounded-full" style={{ width: `${pct}%` }}/></div>
                    </div>
                  );
                })}
          </Card>
          <Card>
            <h3 className="font-semibold mb-4">Latest Notices</h3>
            {notices.length === 0
              ? <p className="text-sm text-[#6e6e73]">No notices</p>
              : notices.map((n: Record<string, unknown>) => (
                  <div key={n.id as string} className="flex items-start gap-2 mb-3 last:mb-0">
                    <Badge label={n.priority as string} color={n.priority === "high" ? "red" : "blue"} />
                    <div>
                      <p className="text-sm font-medium truncate">{n.title as string}</p>
                      <p className="text-xs text-[#6e6e73]">{formatDate(n.created_at as string, "relative")}</p>
                    </div>
                  </div>
                ))}
          </Card>
        </div>

        <Card>
          <h3 className="font-semibold mb-4">Recent Meetings</h3>
          {meetings.length === 0
            ? <p className="text-sm text-[#6e6e73]">No meetings synced. Connect Fireflies in Settings.</p>
            : <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {meetings.map((m: Record<string, unknown>) => (
                  <div key={m.id as string} className="p-3 bg-[#f5f5f7] rounded-xl">
                    <p className="text-sm font-medium truncate">{m.title as string}</p>
                    <p className="text-xs text-[#6e6e73] mt-0.5">{m.date ? formatDate(m.date as string) : "—"}</p>
                  </div>
                ))}
              </div>}
        </Card>
      </main>
    </>
  );
}
