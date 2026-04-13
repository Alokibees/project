import { getSession } from "@/lib/auth";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";
import Link from "next/link";

const REPORTS = [
  { id:"task", label:"Task Report", desc:"Tasks by project, assignee, status, priority", icon:"✓" },
  { id:"time", label:"Time Log Report", desc:"Time entries per user per task", icon:"⏱" },
  { id:"timesheet", label:"Weekly Timesheet", desc:"Grid view of hours per team member", icon:"▦" },
  { id:"finance", label:"Finance Report", desc:"Invoice summary — invoiced, paid, pending", icon:"₹" },
  { id:"income-expense", label:"Income vs Expense", desc:"Monthly bar chart with net profit", icon:"◈" },
  { id:"leave", label:"Leave Report", desc:"Leave taken per employee", icon:"◑" },
  { id:"attendance", label:"Attendance Report", desc:"Daily attendance summary", icon:"◉" },
  { id:"expense", label:"Expense Report", desc:"Expenses per project/employee", icon:"◻" },
  { id:"deal", label:"Deal Report", desc:"Pipeline status, value, win/loss rate", icon:"◎" },
  { id:"sales", label:"Sales Report", desc:"Revenue per client, per project", icon:"▤" },
];

export default async function Reports() {
  const s = await getSession(); if (!s) return null;
  return (
    <>
      <TopBar title="Reports" user={{ name: s.name, role: s.role }} />
      <main className="p-6">
        <p className="text-sm text-[#6e6e73] mb-6">10 reports available</p>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {REPORTS.map(r => (
            <Link key={r.id} href={`/reports/${r.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-[#fdf2f1] rounded-xl flex items-center justify-center text-[#c0392b] text-lg flex-shrink-0">{r.icon}</div>
                  <div><h3 className="font-semibold mb-1">{r.label}</h3><p className="text-sm text-[#6e6e73]">{r.desc}</p></div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
