import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import Link from "next/link";

const MODULES = [
  { href:"/hr/employees", label:"Employees", desc:"Profiles, designations, departments", icon:"◉" },
  { href:"/hr/leaves", label:"Leaves", desc:"Apply, approve, leave balance", icon:"◑" },
  { href:"/hr/attendance", label:"Attendance", desc:"Check-in/out, monthly report", icon:"▦" },
  { href:"/hr/shifts", label:"Shift Roster", desc:"Define shifts, weekly roster", icon:"⟳" },
  { href:"/hr/holidays", label:"Holidays", desc:"Company holiday calendar", icon:"◷" },
  { href:"/hr/designations", label:"Designations", desc:"Manage designations", icon:"◫" },
  { href:"/hr/departments", label:"Departments", desc:"Create departments", icon:"⊞" },
  { href:"/hr/appreciation", label:"Appreciation", desc:"Send badges and recognition", icon:"★" },
];

export default async function HR() {
  const s = await getSession(); if (!s) return null;
  const [emp, leaves] = await Promise.all([
    sql`SELECT COUNT(*) AS n FROM employees WHERE workspace_id=${s.workspaceId}`,
    sql`SELECT COUNT(*) AS n FROM leaves l JOIN employees e ON e.id=l.employee_id WHERE e.workspace_id=${s.workspaceId} AND l.status='pending'`,
  ]);
  return (
    <>
      <TopBar title="HR" user={{ name: s.name, role: s.role }} />
      <main className="p-6 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Card><p className="text-xs text-[#6e6e73]">Total Employees</p><p className="text-2xl font-bold mt-1">{(emp[0] as Record<string,unknown>).n as string}</p></Card>
          <Card><p className="text-xs text-[#6e6e73]">Pending Leaves</p><p className="text-2xl font-bold mt-1 text-yellow-600">{(leaves[0] as Record<string,unknown>).n as string}</p></Card>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {MODULES.map(m => (
            <Link key={m.href} href={m.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <div className="w-10 h-10 bg-[#fdf2f1] rounded-xl flex items-center justify-center text-[#c0392b] text-lg mb-3">{m.icon}</div>
                <h3 className="font-semibold mb-1">{m.label}</h3>
                <p className="text-sm text-[#6e6e73]">{m.desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
