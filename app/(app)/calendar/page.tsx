import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";

const TC: Record<string,string> = { task_due:"bg-red-100 text-red-600", sprint_start:"bg-blue-100 text-blue-600", sprint_end:"bg-blue-100 text-blue-600", meeting:"bg-green-100 text-green-600", leave:"bg-purple-100 text-purple-600", milestone:"bg-orange-100 text-orange-600" };

export default async function Calendar() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT * FROM calendar_events WHERE workspace_id=${s.workspaceId} AND start_date>=DATE_TRUNC('month',CURRENT_DATE) AND start_date<DATE_TRUNC('month',CURRENT_DATE)+INTERVAL '1 month' ORDER BY start_date`;
  return (
    <>
      <TopBar title="Calendar" user={{ name: s.name, role: s.role }} />
      <main className="p-6">
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold">This Month</h3>
            <div className="flex gap-2">{["Month","Week","Day","List"].map(v => <button key={v} className={`px-3 py-1.5 text-sm rounded-xl transition-colors ${v==="Month"?"bg-[#c0392b] text-white":"text-[#6e6e73] hover:bg-[#f5f5f7]"}`}>{v}</button>)}</div>
          </div>
          <div className="flex flex-wrap gap-2 mb-6">{Object.entries(TC).map(([t,c]) => <span key={t} className={`text-xs px-2.5 py-1 rounded-full font-medium ${c}`}>{t.replace("_"," ")}</span>)}</div>
          {rows.length === 0
            ? <p className="text-sm text-[#6e6e73] text-center py-8">No events this month</p>
            : rows.map((e: Record<string,unknown>) => (
                <div key={e.id as string} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#f5f5f7]">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TC[e.type as string]||"bg-gray-100 text-gray-600"}`}>{(e.type as string).replace("_"," ")}</span>
                  <p className="text-sm font-medium">{e.title as string}</p>
                  <p className="text-xs text-[#6e6e73] ml-auto">{new Date(e.start_date as string).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</p>
                </div>
              ))}
        </Card>
      </main>
    </>
  );
}
