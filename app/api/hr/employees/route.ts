import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ userId: z.string().uuid(), employeeCode: z.string().optional(), designation: z.string().optional(), department: z.string().optional(), phone: z.string().optional(), joiningDate: z.string().optional() });

export const GET = withAuth(async (_req, s) => {
  const rows = await sql`SELECT e.*,u.name,u.email,u.avatar_url,u.role FROM employees e JOIN users u ON u.id=e.user_id WHERE e.workspace_id=${s.workspaceId} ORDER BY u.name`;
  return NextResponse.json({ employees: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [e] = await sql`INSERT INTO employees(user_id,workspace_id,employee_code,designation,department,phone,joining_date) VALUES(${d.userId},${s.workspaceId},${d.employeeCode||null},${d.designation||null},${d.department||null},${d.phone||null},${d.joiningDate||null}) RETURNING *`;
  return NextResponse.json({ employee: e }, { status: 201 });
});
