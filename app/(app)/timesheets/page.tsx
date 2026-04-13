import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";

export default async function Timesheets() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT te.*,t.title AS task_title,p.name AS project_name FROM time_entries te JOIN projects p ON p.id=te.project_id LEFT JOIN tasks t ON t.id=te.task_id WHERE te.user_id=${s.userId} AND te.date>=DATE_TRUNC('week',CURRENT_DATE) ORDER BY te.date DESC`;
  const total = rows.reduce((a: number, e: Record<string,unknown>) => a + Number(e.hours), 0);
  const billable = rows.filter((e: Record<string,unknown>) => e.is_billable).reduce((a: number, e: Record<string,unknown>) => a + Number(e.hours), 0);
  return (
    <>
      <TopBar title="Timesheets" user={{ name: s.name, role: s.role }} />
      <main className="p-6 space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <Card><p className="text-xs text-[#6e6e73]">This Week</p><p className="text-2xl font-bold mt-1">{total.toFixed(1)}h</p></Card>
          <Card><p className="text-xs text-[#6e6e73]">Billable</p><p className="text-2xl font-bold mt-1 text-green-600">{billable.toFixed(1)}h</p></Card>
          <Card><p className="text-xs text-[#6e6e73]">Non-Billable</p><p className="text-2xl font-bold mt-1 text-[#6e6e73]">{(total-billable).toFixed(1)}h</p></Card>
        </div>
        <Card padding="none">
          <div className="flex justify-between items-center px-5 py-4 border-b border-[#e5e5ea]">
            <h3 className="font-semibold">Time Entries</h3>
            <button className="btn btn-primary text-sm">+ Log Time</button>
          </div>
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#f5f5f7]">{["Date","Task","Project","Hours","Billable"].map(h => <th key={h} className="text-left px-5 py-3 text-xs font-medium text-[#6e6e73]">{h}</th>)}</tr></thead>
            <tbody>{rows.map((e: Record<string,unknown>) => (
              <tr key={e.id as string} className="border-b border-[#f5f5f7] hover:bg-[#f5f5f7]">
                <td className="px-5 py-3 text-[#6e6e73]">{formatDate(e.date as string)}</td>
                <td className="px-5 py-3">{(e.task_title as string) || (e.description as string) || "—"}</td>
                <td className="px-5 py-3 text-[#6e6e73]">{e.project_name as string}</td>
                <td className="px-5 py-3 font-medium">{Number(e.hours).toFixed(1)}h</td>
                <td className="px-5 py-3">{e.is_billable ? "✓" : "—"}</td>
              </tr>
            ))}</tbody>
          </table>
        </Card>
      </main>
    </>
  );
}
