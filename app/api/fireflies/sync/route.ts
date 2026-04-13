import { NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";

export const POST = withAuth(async (_req, s) => {
  const apiKey = process.env.FIREFLIES_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Fireflies API key not configured" }, { status: 400 });
  try {
    const res = await fetch("https://api.fireflies.ai/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ query: `query { transcripts { id title date duration summary { overview } participants } }` }),
    });
    const { data } = await res.json();
    let synced = 0;
    for (const t of (data?.transcripts || [])) {
      const ex = await sql`SELECT id FROM meetings WHERE fireflies_id=${t.id}`;
      if (ex.length) continue;
      await sql`INSERT INTO meetings(workspace_id,fireflies_id,title,date,duration_minutes,participants,summary_overview,transcript_status) VALUES(${s.workspaceId},${t.id},${t.title},${t.date},${t.duration},${t.participants||[]},${t.summary?.overview||null},'complete') ON CONFLICT(fireflies_id) DO NOTHING`;
      synced++;
    }
    return NextResponse.json({ synced });
  } catch (e) {
    return NextResponse.json({ error: "Sync failed" }, { status: 503 });
  }
}, "configureFireflies");
