import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";

export default async function Clients() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT c.*,COUNT(DISTINCT p.id) AS project_count,COUNT(DISTINCT i.id) AS invoice_count FROM clients c LEFT JOIN projects p ON p.client_id=c.id LEFT JOIN invoices i ON i.client_id=c.id WHERE c.workspace_id=${s.workspaceId} GROUP BY c.id ORDER BY c.name`;
  return (
    <>
      <TopBar title="Clients" user={{ name: s.name, role: s.role }} />
      <main className="p-6">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-[#6e6e73]">{rows.length} clients</p>
          <button className="btn btn-primary text-sm">+ New Client</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rows.map((c: Record<string,unknown>) => (
            <Card key={c.id as string} className="hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-[#fdf2f1] rounded-xl flex items-center justify-center text-[#c0392b] font-bold">{(c.name as string).slice(0,2).toUpperCase()}</div>
                <div>
                  <p className="font-semibold">{c.name as string}</p>
                  {c.company ? <p className="text-xs text-[#6e6e73]">{c.company as string}</p> : null}
                </div>
              </div>
              {c.email ? <p className="text-sm text-[#6e6e73] mb-1">{c.email as string}</p> : null}
              <div className="flex gap-4 mt-3 pt-3 border-t border-[#f5f5f7]">
                <div className="text-center"><p className="text-sm font-semibold">{c.project_count as string}</p><p className="text-xs text-[#6e6e73]">Projects</p></div>
                <div className="text-center"><p className="text-sm font-semibold">{c.invoice_count as string}</p><p className="text-xs text-[#6e6e73]">Invoices</p></div>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </>
  );
}
