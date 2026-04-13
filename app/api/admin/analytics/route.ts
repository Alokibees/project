import { NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";

export const GET = withAuth(async (_req, s) => {
  const [users, tasks, time, invoices] = await Promise.all([
    sql`SELECT COUNT(*) AS total,COUNT(*) FILTER (WHERE last_seen>=NOW()-INTERVAL '1 day') AS dau,COUNT(*) FILTER (WHERE last_seen>=NOW()-INTERVAL '7 days') AS wau FROM users WHERE workspace_id=${s.workspaceId}`,
    sql`SELECT COUNT(*) AS total,COUNT(*) FILTER (WHERE status='done') AS done FROM tasks t JOIN projects p ON p.id=t.project_id WHERE p.workspace_id=${s.workspaceId}`,
    sql`SELECT COALESCE(SUM(hours),0) AS total,COALESCE(SUM(hours) FILTER (WHERE is_billable),0) AS billable FROM time_entries te JOIN projects p ON p.id=te.project_id WHERE p.workspace_id=${s.workspaceId} AND te.date>=NOW()-INTERVAL '30 days'`,
    sql`SELECT COALESCE(SUM(total),0) AS revenue,COALESCE(SUM(total) FILTER (WHERE status='paid'),0) AS paid FROM invoices WHERE workspace_id=${s.workspaceId}`,
  ]);
  return NextResponse.json({ users: users[0], tasks: tasks[0], time: time[0], invoices: invoices[0] });
}, "viewAdminAnalytics");
