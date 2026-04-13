import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ employeeId: z.string().uuid(), date: z.string(), checkIn: z.string().optional(), checkOut: z.string().optional(), status: z.enum(["present","absent","late","half_day"]).default("present") });

export const GET = withAuth(async (req, s) => {
  const p = req.nextUrl.searchParams;
  const rows = await sql`SELECT a.*,u.name AS employee_name FROM attendance a JOIN employees e ON e.id=a.employee_id JOIN users u ON u.id=e.user_id WHERE e.workspace_id=${s.workspaceId} ${p.get("employeeId") ? sql`AND a.employee_id=${p.get("employeeId")!}` : sql``} ${p.get("month") ? sql`AND TO_CHAR(a.date,'YYYY-MM')=${p.get("month")!}` : sql``} ORDER BY a.date DESC`;
  return NextResponse.json({ attendance: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [r] = await sql`INSERT INTO attendance(employee_id,date,check_in,check_out,status) VALUES(${d.employeeId},${d.date},${d.checkIn||null},${d.checkOut||null},${d.status}) ON CONFLICT(employee_id,date) DO UPDATE SET check_in=EXCLUDED.check_in,check_out=EXCLUDED.check_out,status=EXCLUDED.status RETURNING *`;
  return NextResponse.json({ record: r }, { status: 201 });
});
