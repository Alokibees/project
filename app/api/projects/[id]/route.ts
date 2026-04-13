import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/rbac";
import { sql } from "@/lib/db";

export const GET = withAuth(async (req, s) => {
  const id = req.nextUrl.pathname.split("/").at(-1);
  const [p] = await sql`SELECT p.*,c.name AS client_name FROM projects p LEFT JOIN clients c ON c.id=p.client_id WHERE p.id=${id!} AND p.workspace_id=${s.workspaceId}`;
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ project: p });
});

export const PATCH = withAuth(async (req, s) => {
  const id = req.nextUrl.pathname.split("/").at(-1);
  const d = await req.json();
  const [p] = await sql`UPDATE projects SET name=COALESCE(${d.name||null},name),description=COALESCE(${d.description||null},description),status=COALESCE(${d.status||null},status) WHERE id=${id!} AND workspace_id=${s.workspaceId} RETURNING *`;
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ project: p });
}, "createProject");

export const DELETE = withAuth(async (req, s) => {
  const id = req.nextUrl.pathname.split("/").at(-1);
  await sql`UPDATE projects SET status='archived' WHERE id=${id!} AND workspace_id=${s.workspaceId}`;
  return NextResponse.json({ ok: true });
}, "archiveProject");
