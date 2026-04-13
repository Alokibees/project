import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ name: z.string().min(1), company: z.string().optional(), email: z.string().email().optional(), phone: z.string().optional(), billingAddress: z.string().optional(), gstNumber: z.string().optional(), notes: z.string().optional() });

export const GET = withAuth(async (_req, s) => {
  const rows = await sql`SELECT c.*,COUNT(DISTINCT p.id) AS project_count,COUNT(DISTINCT i.id) AS invoice_count FROM clients c LEFT JOIN projects p ON p.client_id=c.id LEFT JOIN invoices i ON i.client_id=c.id WHERE c.workspace_id=${s.workspaceId} GROUP BY c.id ORDER BY c.name`;
  return NextResponse.json({ clients: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [c] = await sql`INSERT INTO clients(workspace_id,name,company,email,phone,billing_address,gst_number,notes) VALUES(${s.workspaceId},${d.name},${d.company||null},${d.email||null},${d.phone||null},${d.billingAddress||null},${d.gstNumber||null},${d.notes||null}) RETURNING *`;
  return NextResponse.json({ client: c }, { status: 201 });
});
