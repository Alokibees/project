import { getSession } from "@/lib/auth";
import TopBar from "@/components/layout/TopBar";
import Card from "@/components/ui/Card";

const SECTIONS = ["Company Settings","Business Address","App Settings","Profile Settings","Notification Settings","Currency Settings","Payment Credentials","Finance Settings","Contract Settings","Tax Settings","Ticket Settings","Integrations","SSO Settings","Audit Log","Backup & Restore"];

export default async function Settings() {
  const s = await getSession(); if (!s) return null;
  const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/fireflies/webhook`;
  return (
    <>
      <TopBar title="Settings" user={{ name: s.name, role: s.role }} />
      <main className="p-6">
        <div className="flex gap-6">
          <div className="w-52 flex-shrink-0">
            <Card padding="sm">
              <input placeholder="Search settings..." className="input text-sm mb-3" />
              <nav className="space-y-0.5">
                {SECTIONS.map(sec => (
                  <a key={sec} href={`#${sec.toLowerCase().replace(/\s+/g,"-")}`} className="flex items-center px-3 py-2 rounded-xl text-sm text-[#6e6e73] hover:bg-[#f5f5f7] hover:text-[#1d1d1f] transition-colors">{sec}</a>
                ))}
              </nav>
            </Card>
          </div>
          <div className="flex-1 space-y-4">
            <Card id="integrations">
              <h3 className="font-semibold mb-4">Integrations</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium block mb-1.5">Fireflies.ai API Key</label>
                  <div className="flex gap-2">
                    <input type="password" placeholder="Enter your Fireflies API key" className="input flex-1 text-sm" />
                    <button className="btn btn-primary text-sm">Save</button>
                  </div>
                  <p className="text-xs text-[#6e6e73] mt-1">Get from app.fireflies.ai → Integrations → API</p>
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1.5">Webhook URL (paste in Fireflies)</label>
                  <div className="flex gap-2">
                    <input readOnly value={webhookUrl} className="input flex-1 text-sm bg-[#f5f5f7] text-[#6e6e73]" />
                    <button className="btn btn-secondary text-sm">Copy</button>
                  </div>
                </div>
              </div>
            </Card>
            <Card id="company-settings">
              <h3 className="font-semibold mb-4">Company Settings</h3>
              <div className="grid grid-cols-2 gap-4">
                {["Company Name","Website","Phone","Timezone"].map(f => (
                  <div key={f}><label className="text-sm font-medium block mb-1.5">{f}</label><input placeholder={f} className="input text-sm" /></div>
                ))}
              </div>
              <button className="btn btn-primary text-sm mt-4">Save Changes</button>
            </Card>
            <Card id="profile-settings">
              <h3 className="font-semibold mb-4">Profile Settings</h3>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium block mb-1.5">Full Name</label><input defaultValue={s.name} className="input text-sm" /></div>
                <div><label className="text-sm font-medium block mb-1.5">Email</label><input defaultValue={s.email} className="input text-sm" /></div>
              </div>
              <button className="btn btn-primary text-sm mt-4">Update Profile</button>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}
