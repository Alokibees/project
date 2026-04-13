import { getSession } from "@/lib/auth";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";

const TOPICS = ["Getting Started","Projects","Sprints","Tasks","Time Tracking","Invoicing","Expenses","Deals","HR","Calendar","Fireflies Integration","Reports","Team & Permissions","Settings"];
const SHORTCUTS = [["⌘K","Global search"],["⌘N","New task"],["⌘/","Toggle sidebar"],["Esc","Close modal"]];

export default async function Help() {
  const s = await getSession(); if (!s) return null;
  return (
    <>
      <TopBar title="Help" user={{ name: s.name, role: s.role }} />
      <main className="p-6 space-y-6">
        <Card>
          <h2 className="text-xl font-semibold mb-3">How can we help?</h2>
          <input placeholder="Search articles, guides, FAQs..." className="input" />
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <h3 className="font-semibold mb-3">Browse Topics</h3>
            <div className="grid grid-cols-2 gap-2">
              {TOPICS.map(t => <button key={t} className="text-left px-4 py-3 bg-white border border-[#e5e5ea] rounded-xl text-sm hover:bg-[#fdf2f1] hover:border-[#c0392b] transition-colors">{t}</button>)}
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-3">Keyboard Shortcuts</h3>
            <Card padding="sm">
              {SHORTCUTS.map(([k,d]) => (
                <div key={k} className="flex items-center justify-between py-1.5">
                  <span className="text-sm text-[#6e6e73]">{d}</span>
                  <kbd className="text-xs bg-[#f5f5f7] border border-[#e5e5ea] rounded px-2 py-0.5 font-mono">{k}</kbd>
                </div>
              ))}
            </Card>
            <Card padding="sm" className="mt-4">
              <h4 className="font-semibold mb-2">Contact Support</h4>
              <p className="text-sm text-[#6e6e73] mb-3">Can&apos;t find what you need?</p>
              <button className="btn btn-primary text-sm w-full">Send Message</button>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}
