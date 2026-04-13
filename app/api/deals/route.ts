import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ clientId: z.string().uuid().optional(), title: z.string().min(1), value: z.number().optional(), stage: z.enum(["lead","qualified","proposal","negotiation","won","lost"]).default("lead"), expectedClose: z.string().optional(), assignedTo: z.string().uuid().optional(), notes: z.string().optional() });

export const GET = withAuth(async (_req, s) => {
  const rows = await sql`SELECT d.*,c.name AS client_name,u.name AS assigned_name FROM deals d LEFT JOIN clients c ON c.id=d.client_id LEFT JOIN users u ON u.id=d.assigned_to WHERE d.workspace_id=${s.workspaceId} ORDER BY d.position,d.created_at DESC`;
  return NextResponse.json({ deals: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [deal] = await sql`INSERT INTO deals(workspace_id,client_id,title,value,stage,expected_close,assigned_to,notes) VALUES(${s.workspaceId},${d.clientId||null},${d.title},${d.value||null},${d.stage},${d.expectedClose||null},${d.assignedTo||null},${d.notes||null}) RETURNING *`;
  return NextResponse.json({ deal }, { status: 201 });
});
