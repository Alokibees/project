"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { label: "Dashboard",   href: "/dashboard",  icon: "⊞" },
  { label: "Projects",    href: "/projects",   icon: "◫" },
  { label: "Sprints",     href: "/sprints",    icon: "⟳" },
  { label: "Tasks",       href: "/tasks",      icon: "✓" },
  { label: "Timesheets",  href: "/timesheets", icon: "⏱" },
  { label: "Invoices",    href: "/invoices",   icon: "◻" },
  { label: "Expenses",    href: "/expenses",   icon: "₹" },
  { label: "Deals",       href: "/deals",      icon: "◈" },
  { label: "Tickets",     href: "/tickets",    icon: "⊙" },
  { label: "Clients",     href: "/clients",    icon: "◉" },
  { label: "Meetings",    href: "/meetings",   icon: "◎" },
  { label: "Calendar",    href: "/calendar",   icon: "▦" },
  { label: "HR",          href: "/hr",         icon: "◑" },
  { label: "Reports",     href: "/reports",    icon: "▤" },
  { label: "Notices",     href: "/notices",    icon: "◷" },
  { label: "Settings",    href: "/settings",   icon: "⚙" },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="w-56 h-screen bg-white border-r border-[#e5e5ea] flex flex-col fixed left-0 top-0 z-40">
      <div className="px-5 py-4 border-b border-[#e5e5ea] flex items-center gap-2.5">
        <div className="w-7 h-7 bg-[#c0392b] rounded-lg flex items-center justify-center">
          <span className="text-white text-xs font-bold">PF</span>
        </div>
        <span className="font-semibold text-sm text-[#1d1d1f]">ProjectFlow</span>
      </div>
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {NAV.map(item => {
          const active = path === item.href || path.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium mb-0.5 transition-colors
                ${active ? "bg-[#fdf2f1] text-[#c0392b]" : "text-[#6e6e73] hover:bg-[#f5f5f7] hover:text-[#1d1d1f]"}`}>
              <span className="w-5 text-center text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-2 py-3 border-t border-[#e5e5ea]">
        <Link href="/help" className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#6e6e73] hover:bg-[#f5f5f7] transition-colors">
          <span className="w-5 text-center">?</span> Help
        </Link>
      </div>
    </aside>
  );
}
