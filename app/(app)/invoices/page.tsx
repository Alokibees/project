import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatDate, formatCurrency } from "@/lib/utils";

const sc: Record<string,string> = { draft: "gray", sent: "blue", paid: "green", overdue: "red" };

export default async function Invoices() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT i.*,c.name AS client_name FROM invoices i LEFT JOIN clients c ON c.id=i.client_id WHERE i.workspace_id=${s.workspaceId} ORDER BY i.created_at DESC`;
  const totals = rows.reduce((a: Record<string,number>, i: Record<string,unknown>) => { a.total=(a.total||0)+Number(i.total); if(i.status==="paid") a.paid=(a.paid||0)+Number(i.total); if(i.status==="overdue") a.overdue=(a.overdue||0)+Number(i.total); return a; }, {});
  return (
    <>
      <TopBar title="Invoices" user={{ name: s.name, role: s.role }} />
      <main className="p-6 space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <Card><p className="text-xs text-[#6e6e73]">Total Invoiced</p><p className="text-xl font-bold mt-1">{formatCurrency(totals.total||0)}</p></Card>
          <Card><p className="text-xs text-[#6e6e73]">Paid</p><p className="text-xl font-bold mt-1 text-green-600">{formatCurrency(totals.paid||0)}</p></Card>
          <Card><p className="text-xs text-[#6e6e73]">Overdue</p><p className="text-xl font-bold mt-1 text-red-500">{formatCurrency(totals.overdue||0)}</p></Card>
        </div>
        <Card padding="none">
          <div className="flex justify-between items-center px-5 py-4 border-b border-[#e5e5ea]">
            <h3 className="font-semibold">All Invoices</h3>
            <button className="btn btn-primary text-sm">+ New Invoice</button>
          </div>
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#f5f5f7]">{["Invoice #","Client","Amount","Due Date","Status"].map(h => <th key={h} className="text-left px-5 py-3 text-xs font-medium text-[#6e6e73]">{h}</th>)}</tr></thead>
            <tbody>{rows.map((i: Record<string,unknown>) => (
              <tr key={i.id as string} className="border-b border-[#f5f5f7] hover:bg-[#f5f5f7]">
                <td className="px-5 py-3 font-medium text-[#c0392b]">{i.invoice_number as string}</td>
                <td className="px-5 py-3">{i.client_name as string}</td>
                <td className="px-5 py-3 font-medium">{formatCurrency(Number(i.total))}</td>
                <td className="px-5 py-3 text-[#6e6e73]">{i.due_date ? formatDate(i.due_date as string) : "—"}</td>
                <td className="px-5 py-3"><Badge label={i.status as string} color={sc[i.status as string]} /></td>
              </tr>
            ))}</tbody>
          </table>
        </Card>
      </main>
    </>
  );
}
