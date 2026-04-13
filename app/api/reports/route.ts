import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";

export const GET = withAuth(async (req, s) => {
  const p = req.nextUrl.searchParams;
  const type = p.get("type") || "task";
  const from = p.get("from"); const to = p.get("to");

  if (type === "task") {
    const rows = await sql`SELECT t.status,t.priority,COUNT(*) AS count,COUNT(*) FILTER (WHERE t.due_date<CURRENT_DATE AND t.status!='done') AS overdue FROM tasks t JOIN projects p ON p.id=t.project_id WHERE p.workspace_id=${s.workspaceId} ${from ? sql`AND t.created_at>=${from}` : sql``} ${to ? sql`AND t.created_at<=${to}` : sql``} GROUP BY t.status,t.priority`;
    return NextResponse.json({ report: rows });
  }
  if (type === "time") {
    const rows = await sql`SELECT te.user_id,u.name AS user_name,SUM(te.hours) AS total,SUM(te.hours) FILTER (WHERE te.is_billable) AS billable FROM time_entries te JOIN projects p ON p.id=te.project_id JOIN users u ON u.id=te.user_id WHERE p.workspace_id=${s.workspaceId} ${from ? sql`AND te.date>=${from}` : sql``} ${to ? sql`AND te.date<=${to}` : sql``} GROUP BY te.user_id,u.name`;
    return NextResponse.json({ report: rows });
  }
  if (type === "finance") {
    const [row] = await sql`SELECT COUNT(*) AS total_invoices,SUM(total) AS total_amount,SUM(total) FILTER (WHERE status='paid') AS paid,SUM(total) FILTER (WHERE status='overdue') AS overdue FROM invoices WHERE workspace_id=${s.workspaceId} ${from ? sql`AND created_at>=${from}` : sql``} ${to ? sql`AND created_at<=${to}` : sql``}`;
    return NextResponse.json({ report: row });
  }
  if (type === "deal") {
    const rows = await sql`SELECT stage,COUNT(*) AS count,SUM(value) AS total_value FROM deals WHERE workspace_id=${s.workspaceId} GROUP BY stage`;
    return NextResponse.json({ report: rows });
  }
  return NextResponse.json({ error: "Unknown report type" }, { status: 400 });
}, "exportReports");
