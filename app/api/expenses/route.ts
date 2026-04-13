import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ projectId: z.string().uuid().optional(), title: z.string().min(1), amount: z.number().positive(), category: z.enum(["travel","software","equipment","office","other"]), isBillable: z.boolean().default(false), notes: z.string().optional(), date: z.string().optional() });

export const GET = withAuth(async (req, s) => {
  const uid = s.role === "member" ? s.userId : (req.nextUrl.searchParams.get("userId") || null);
  const rows = await sql`SELECT e.*,u.name AS user_name,p.name AS project_name FROM expenses e LEFT JOIN users u ON u.id=e.user_id LEFT JOIN projects p ON p.id=e.project_id WHERE e.workspace_id=${s.workspaceId} ${uid ? sql`AND e.user_id=${uid}` : sql``} ORDER BY e.date DESC`;
  return NextResponse.json({ expenses: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [e] = await sql`INSERT INTO expenses(workspace_id,project_id,user_id,title,amount,category,is_billable,notes,date) VALUES(${s.workspaceId},${d.projectId||null},${s.userId},${d.title},${d.amount},${d.category},${d.isBillable},${d.notes||null},${d.date||new Date().toISOString().split("T")[0]}) RETURNING *`;
  return NextResponse.json({ expense: e }, { status: 201 });
});
