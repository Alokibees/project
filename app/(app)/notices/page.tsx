import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

export default async function Notices() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT n.*,u.name AS created_by_name FROM notices n LEFT JOIN users u ON u.id=n.created_by WHERE n.workspace_id=${s.workspaceId} ORDER BY n.created_at DESC`;
  return (
    <>
      <TopBar title="Notice Board" user={{ name: s.name, role: s.role }} />
      <main className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-[#6e6e73]">{rows.length} notices</p>
          <button className="btn btn-primary text-sm">+ Post Notice</button>
        </div>
        {rows.map((n: Record<string,unknown>) => (
          <Card key={n.id as string}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold">{n.title as string}</h3>
                  <Badge label={n.priority as string} color={n.priority==="high"?"red":n.priority==="normal"?"blue":"gray"} />
                </div>
                {n.description ? <p className="text-sm text-[#6e6e73]">{n.description as string}</p> : null}
                <p className="text-xs text-[#aeaeb2] mt-2">{n.created_by_name as string} · {formatDate(n.created_at as string,"relative")} · {n.audience as string}</p>
              </div>
            </div>
          </Card>
        ))}
      </main>
    </>
  );
}
