import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatDate, formatCurrency } from "@/lib/utils";

export default async function Expenses() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT e.*,u.name AS user_name,p.name AS project_name FROM expenses e LEFT JOIN users u ON u.id=e.user_id LEFT JOIN projects p ON p.id=e.project_id WHERE e.workspace_id=${s.workspaceId} ORDER BY e.date DESC`;
  const total = rows.reduce((a: number, e: Record<string,unknown>) => a + Number(e.amount), 0);
  const sc: Record<string,string> = { pending: "yellow", approved: "green", rejected: "red" };
  return (
    <>
      <TopBar title="Expenses" user={{ name: s.name, role: s.role }} />
      <main className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-[#6e6e73]">Total: {formatCurrency(total)}</p>
          <button className="btn btn-primary text-sm">+ Log Expense</button>
        </div>
        <Card padding="none">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#f5f5f7]">{["Date","Title","Category","Amount","Project","Status"].map(h => <th key={h} className="text-left px-5 py-3 text-xs font-medium text-[#6e6e73]">{h}</th>)}</tr></thead>
            <tbody>{rows.map((e: Record<string,unknown>) => (
              <tr key={e.id as string} className="border-b border-[#f5f5f7] hover:bg-[#f5f5f7]">
                <td className="px-5 py-3 text-[#6e6e73]">{formatDate(e.date as string)}</td>
                <td className="px-5 py-3 font-medium">{e.title as string}</td>
                <td className="px-5 py-3 capitalize text-[#6e6e73]">{e.category as string}</td>
                <td className="px-5 py-3 font-medium">{formatCurrency(Number(e.amount))}</td>
                <td className="px-5 py-3 text-[#6e6e73]">{(e.project_name as string)||"—"}</td>
                <td className="px-5 py-3"><Badge label={e.status as string} color={sc[e.status as string]} /></td>
              </tr>
            ))}</tbody>
          </table>
        </Card>
      </main>
    </>
  );
}
