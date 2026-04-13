import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(req: NextRequest) {
  const raw = await req.text();
  let event: Record<string, unknown>;
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  await sql`INSERT INTO sync_queue(type,payload) VALUES(${String(event.eventType||"unknown")},${JSON.stringify(event)})`;
  return NextResponse.json({ received: true });
}
