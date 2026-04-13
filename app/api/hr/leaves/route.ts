import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ employeeId: z.string().uuid(), type: z.enum(["annual","sick","casual","half_day"]), startDate: z.string(), endDate: z.string(), days: z.number(), reason: z.string().optional() });

export const GET = withAuth(async (req, s) => {
  const eid = req.nextUrl.searchParams.get("employeeId");
  const rows = await sql`SELECT l.*,u.name AS employee_name FROM leaves l JOIN employees e ON e.id=l.employee_id JOIN users u ON u.id=e.user_id WHERE e.workspace_id=${s.workspaceId} ${eid ? sql`AND l.employee_id=${eid}` : sql``} ORDER BY l.created_at DESC`;
  return NextResponse.json({ leaves: rows });
});

export const POST = withAuth(async (req, s) => {
  const body = await req.json();
  if (body.action === "approve") {
    const [l] = await sql`UPDATE leaves SET status=${body.status},approved_by=${s.userId},approved_at=NOW() WHERE id=${body.leaveId} RETURNING *`;
    return NextResponse.json({ leave: l });
  }
  const d = schema.parse(body);
  const [l] = await sql`INSERT INTO leaves(employee_id,type,start_date,end_date,days,reason) VALUES(${d.employeeId},${d.type},${d.startDate},${d.endDate},${d.days},${d.reason||null}) RETURNING *`;
  return NextResponse.json({ leave: l }, { status: 201 });
});
