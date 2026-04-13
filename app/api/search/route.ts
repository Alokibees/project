import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";

export const GET = withAuth(async (req, s) => {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 2) return NextResponse.json({ results: [] });
  const like = `%${q}%`;
  const [tasks, projects, clients, meetings] = await Promise.all([
    sql`SELECT 'task' AS type,t.id,t.title AS label,t.status AS meta,'/tasks' AS href FROM tasks t JOIN projects p ON p.id=t.project_id WHERE p.workspace_id=${s.workspaceId} AND t.title ILIKE ${like} LIMIT 5`,
    sql`SELECT 'project' AS type,id,name AS label,status AS meta,'/projects/'||id AS href FROM projects WHERE workspace_id=${s.workspaceId} AND name ILIKE ${like} LIMIT 5`,
    sql`SELECT 'client' AS type,id,name AS label,email AS meta,'/clients/'||id AS href FROM clients WHERE workspace_id=${s.workspaceId} AND (name ILIKE ${like} OR company ILIKE ${like}) LIMIT 5`,
    sql`SELECT 'meeting' AS type,id,title AS label,transcript_status AS meta,'/meetings/'||id AS href FROM meetings WHERE workspace_id=${s.workspaceId} AND title ILIKE ${like} LIMIT 5`,
  ]);
  return NextResponse.json({ results: [...tasks, ...projects, ...clients, ...meetings] });
});
