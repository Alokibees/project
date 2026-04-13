import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export default async function Meetings() {
  const s = await getSession(); if (!s) return null;
  const rows = await sql`SELECT m.*,p.name AS project_name,COUNT(ma.id) FILTER (WHERE ma.status='draft') AS draft_count FROM meetings m LEFT JOIN projects p ON p.id=m.project_id LEFT JOIN meeting_actions ma ON ma.meeting_id=m.id WHERE m.workspace_id=${s.workspaceId} GROUP BY m.id,p.name ORDER BY m.date DESC`;
  return (
    <>
      <TopBar title="Meetings" user={{ name: s.name, role: s.role }} />
      <main className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-[#6e6e73]">{rows.length} meetings</p>
          <button className="btn btn-secondary text-sm">↻ Sync Fireflies</button>
        </div>
        {rows.length === 0
          ? <Card className="text-center py-16"><p className="text-[#6e6e73]">No meetings yet. Connect Fireflies in Settings.</p></Card>
          : rows.map((m: Record<string,unknown>) => (
              <Link key={m.id as string} href={`/meetings/${m.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer mb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate">{m.title as string}</h3>
                        <Badge label={m.transcript_status as string} color={m.transcript_status==="complete"?"green":"gray"} />
                      </div>
                      <p className="text-sm text-[#6e6e73]">{m.date ? formatDate(m.date as string) : "—"}{m.duration_minutes ? ` · ${m.duration_minutes}min` : ""}{m.project_name ? ` · ${m.project_name}` : ""}</p>
                      {m.summary_overview ? <p className="text-sm text-[#6e6e73] mt-2 line-clamp-2">{m.summary_overview as string}</p> : null}
                    </div>
                    {Number(m.draft_count) > 0 ? <Badge label={`${m.draft_count} draft tasks`} color="yellow" /> : null}
                  </div>
                </Card>
              </Link>
            ))}
      </main>
    </>
  );
}
