import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

export default async function Tickets() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT t.*,u.name AS assigned_name FROM tickets t LEFT JOIN users u ON u.id=t.assigned_to WHERE t.workspace_id=${s.workspaceId} ORDER BY CASE t.priority WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END,t.created_at DESC`;
  const pc: Record<string,string> = { critical:"red", high:"orange", medium:"blue", low:"gray" };
  const sc: Record<string,string> = { open:"red", in_progress:"blue", resolved:"green", closed:"gray" };
  return (
    <>
      <TopBar title="Support Tickets" user={{ name: s.name, role: s.role }} />
      <main className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-[#6e6e73]">{rows.length} tickets</p>
          <button className="btn btn-primary text-sm">+ New Ticket</button>
        </div>
        <Card padding="none">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#f5f5f7]">{["Title","Priority","Assigned To","Status","Created"].map(h => <th key={h} className="text-left px-5 py-3 text-xs font-medium text-[#6e6e73]">{h}</th>)}</tr></thead>
            <tbody>{rows.map((t: Record<string,unknown>) => (
              <tr key={t.id as string} className="border-b border-[#f5f5f7] hover:bg-[#f5f5f7] cursor-pointer">
                <td className="px-5 py-3 font-medium">{t.title as string}</td>
                <td className="px-5 py-3"><Badge label={t.priority as string} color={pc[t.priority as string]} /></td>
                <td className="px-5 py-3 text-[#6e6e73]">{(t.assigned_name as string)||"Unassigned"}</td>
                <td className="px-5 py-3"><Badge label={(t.status as string).replace("_"," ")} color={sc[t.status as string]} /></td>
                <td className="px-5 py-3 text-[#6e6e73]">{formatDate(t.created_at as string,"relative")}</td>
              </tr>
            ))}</tbody>
          </table>
        </Card>
      </main>
    </>
  );
}
