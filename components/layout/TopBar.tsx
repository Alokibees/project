"use client";
import Avatar from "@/components/ui/Avatar";

export default function TopBar({ title, user }: { title: string; user?: { name: string; role: string } }) {
  return (
    <header className="h-14 bg-white border-b border-[#e5e5ea] flex items-center justify-between px-6 sticky top-0 z-30">
      <h1 className="text-lg font-semibold text-[#1d1d1f]">{title}</h1>
      <div className="flex items-center gap-3">
        <button className="flex items-center gap-2 px-3 py-1.5 bg-[#f5f5f7] rounded-xl text-sm text-[#6e6e73] hover:bg-[#e5e5ea] transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          Search
          <kbd className="text-xs bg-white border border-[#e5e5ea] rounded px-1">⌘K</kbd>
        </button>
        <button className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-[#f5f5f7] transition-colors">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#c0392b] rounded-full"/>
        </button>
        {user && (
          <div className="flex items-center gap-2">
            <Avatar name={user.name} size="sm"/>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-[#1d1d1f] leading-none">{user.name}</p>
              <p className="text-xs text-[#6e6e73] capitalize">{user.role}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
