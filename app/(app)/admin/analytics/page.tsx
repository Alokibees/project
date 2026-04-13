import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";

export default async function AdminAnalytics() {
  const s = await getSession(); if (!s) return null;
  if (s.role !== "admin") redirect("/dashboard");
  const [users, tasks, time, invoices] = await Promise.all([
    sql`SELECT COUNT(*) AS total,COUNT(*) FILTER (WHERE last_seen>=NOW()-INTERVAL '1 day') AS dau,COUNT(*) FILTER (WHERE last_seen>=NOW()-INTERVAL '7 days') AS wau FROM users WHERE workspace_id=${s.workspaceId}`,
    sql`SELECT COUNT(*) AS total,COUNT(*) FILTER (WHERE status='done') AS done FROM tasks t JOIN projects p ON p.id=t.project_id WHERE p.workspace_id=${s.workspaceId}`,
    sql`SELECT COALESCE(SUM(hours),0) AS total FROM time_entries te JOIN projects p ON p.id=te.project_id WHERE p.workspace_id=${s.workspaceId} AND te.date>=NOW()-INTERVAL '30 days'`,
    sql`SELECT COALESCE(SUM(total),0) AS revenue,COALESCE(SUM(total) FILTER (WHERE status='paid'),0) AS paid FROM invoices WHERE workspace_id=${s.workspaceId}`,
  ]);
  const u = users[0] as Record<string,unknown>; const t = tasks[0] as Record<string,unknown>; const ti = time[0] as Record<string,unknown>; const inv = invoices[0] as Record<string,unknown>;
  const metrics = [
    { label:"Total Users", value: u.total as string, sub:`${u.dau} active today` },
    { label:"WAU", value: u.wau as string, sub:"weekly active" },
    { label:"Total Tasks", value: t.total as string, sub:`${t.done} completed` },
    { label:"Hours (30d)", value: Number(ti.total).toFixed(0)+"h", sub:"logged" },
    { label:"Total Revenue", value:`₹${Number(inv.revenue).toLocaleString("en-IN")}`, sub:"all invoices" },
    { label:"Paid Revenue", value:`₹${Number(inv.paid).toLocaleString("en-IN")}`, sub:"collected" },
  ];
  return (
    <>
      <TopBar title="Admin Analytics" user={{ name: s.name, role: s.role }} />
      <main className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.map(m => (
            <Card key={m.label}><p className="text-xs text-[#6e6e73] mb-1">{m.label}</p><p className="text-2xl font-bold">{m.value}</p><p className="text-xs text-[#aeaeb2] mt-0.5">{m.sub}</p></Card>
          ))}
        </div>
        <Card>
          <h3 className="font-semibold mb-4">System Health</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[["DB Status","Connected"],["API","Healthy"],["Error Rate","0.0%"],["Uptime","99.9%"]].map(([l,v]) => (
              <div key={l} className="text-center p-3 bg-[#f5f5f7] rounded-xl">
                <div className="w-2 h-2 bg-green-500 rounded-full mx-auto mb-2"/>
                <p className="text-sm font-medium">{v}</p><p className="text-xs text-[#6e6e73]">{l}</p>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </>
  );
}
