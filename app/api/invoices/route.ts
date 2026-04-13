import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";
import { z } from "zod";
import { invoiceNumber } from "@/lib/utils";

const itemSchema = z.object({ description: z.string(), quantity: z.number().default(1), rate: z.number(), amount: z.number() });
const schema = z.object({ clientId: z.string().uuid(), projectId: z.string().uuid().optional(), dueDate: z.string().optional(), taxRate: z.number().default(0), discount: z.number().default(0), notes: z.string().optional(), items: z.array(itemSchema).min(1) });

export const GET = withAuth(async (_req, s) => {
  const rows = await sql`SELECT i.*,c.name AS client_name FROM invoices i LEFT JOIN clients c ON c.id=i.client_id WHERE i.workspace_id=${s.workspaceId} ORDER BY i.created_at DESC`;
  return NextResponse.json({ invoices: rows });
});

export const POST = withAuth(async (req, s) => {
  const d = schema.parse(await req.json());
  const [cnt] = await sql`SELECT COUNT(*) AS n FROM invoices WHERE workspace_id=${s.workspaceId}` as { n: string }[];
  const num = invoiceNumber("INV", Number(cnt.n) + 1);
  const sub = d.items.reduce((a, i) => a + i.amount, 0);
  const tax = sub * d.taxRate / 100;
  const total = sub + tax - d.discount;
  const [inv] = await sql`INSERT INTO invoices(workspace_id,client_id,project_id,invoice_number,due_date,subtotal,tax_rate,tax_amount,discount,total,notes,created_by) VALUES(${s.workspaceId},${d.clientId},${d.projectId||null},${num},${d.dueDate||null},${sub},${d.taxRate},${tax},${d.discount},${total},${d.notes||null},${s.userId}) RETURNING *`;
  for (const item of d.items) await sql`INSERT INTO invoice_items(invoice_id,description,quantity,rate,amount) VALUES(${(inv as Record<string,unknown>).id},${item.description},${item.quantity},${item.rate},${item.amount})`;
  return NextResponse.json({ invoice: inv }, { status: 201 });
}, "createInvoice");
