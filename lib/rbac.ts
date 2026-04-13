import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, SessionUser } from "./auth";

type Role = "admin" | "manager" | "member";

const permissions = {
  createProject:      ["admin", "manager"],
  archiveProject:     ["admin", "manager"],
  inviteMembers:      ["admin", "manager"],
  assignRoles:        ["admin"],
  createTask:         ["admin", "manager", "member"],
  deleteTask:         ["admin", "manager"],
  approveTask:        ["admin", "manager"],
  createSprint:       ["admin", "manager"],
  viewAllTimesheets:  ["admin", "manager"],
  createInvoice:      ["admin", "manager"],
  configureFireflies: ["admin"],
  approveDraftTasks:  ["admin", "manager"],
  viewAuditLogs:      ["admin"],
  exportReports:      ["admin", "manager"],
  viewAdminAnalytics: ["admin"],
} as const;

export function can(role: Role, permission: keyof typeof permissions): boolean {
  return (permissions[permission] as readonly string[]).includes(role);
}

export function withAuth(
  handler: (req: NextRequest, session: SessionUser) => Promise<NextResponse>,
  permission?: keyof typeof permissions
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const session = await getSessionFromRequest(req);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (permission && !can(session.role, permission))
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return handler(req, session);
  };
}
