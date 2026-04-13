import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

const STAGES = ["lead","qualified","proposal","negotiation","won","lost"];
const BG: Record<string,string> = { lead:"bg-gray-100", qualified:"bg-blue-50", proposal:"bg-yellow-50", negotiation:"bg-orange-50", won:"bg-green-50", lost:"bg-red-50" };

export default async function Deals() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT d.*,c.name AS client_name FROM deals d LEFT JOIN clients c ON c.id=d.client_id WHERE d.workspace_id=${s.workspaceId} ORDER BY d.position,d.created_at DESC`;
  const byStage = STAGES.reduce((a, st) => { a[st] = (rows as Record<string,unknown>[]).filter(d => d.stage === st); return a; }, {} as Record<string, Record<string,unknown>[]>);
  return (
    <>
      <TopBar title="Deals" user={{ name: s.name, role: s.role }} />
      <main className="p-6">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-[#6e6e73]">{rows.length} deals</p>
          <button className="btn btn-primary text-sm">+ New Deal</button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-4">
          {STAGES.map(stage => (
            <div key={stage} className="flex-shrink-0 w-56">
              <div className={`flex items-center justify-between px-3 py-2 rounded-xl mb-2 ${BG[stage]}`}>
                <span className="text-sm font-semibold capitalize">{stage}</span>
                <span className="text-xs text-[#6e6e73] bg-white px-2 py-0.5 rounded-full">{byStage[stage].length}</span>
              </div>
              <div className="flex flex-col gap-2">
                {byStage[stage].map(d => (
                  <Card key={d.id as string} padding="sm" className="cursor-pointer hover:shadow-md transition-shadow">
                    <p className="text-sm font-medium mb-1">{d.title as string}</p>
                    {d.client_name ? <p className="text-xs text-[#6e6e73]">{d.client_name as string}</p> : null}
                    {d.value ? <p className="text-sm font-semibold text-[#c0392b] mt-2">{formatCurrency(Number(d.value))}</p> : null}
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
