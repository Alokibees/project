"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", workspaceName: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      router.push("/dashboard");
    } catch { setError("Something went wrong."); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-[#c0392b] rounded-2xl flex items-center justify-center mb-3 shadow-[0_4px_16px_rgba(192,57,43,.3)]">
            <span className="text-white font-bold text-lg">PF</span>
          </div>
          <h1 className="text-2xl font-bold text-[#1d1d1f]">Create Workspace</h1>
          <p className="text-sm text-[#6e6e73] mt-1">Set up your team&apos;s workspace</p>
        </div>
        <div className="bg-white rounded-[18px] border border-[#e5e5ea] shadow-[0_4px_16px_rgba(0,0,0,.08)] p-6">
          <form onSubmit={submit} className="flex flex-col gap-4">
            <Input label="Workspace Name" placeholder="Acme Corp" value={form.workspaceName} onChange={set("workspaceName")} required autoFocus />
            <Input label="Your Name" placeholder="Monica Gupta" value={form.name} onChange={set("name")} required />
            <Input label="Email" type="email" placeholder="you@company.com" value={form.email} onChange={set("email")} required />
            <Input label="Password" type="password" placeholder="Min 8 characters" value={form.password} onChange={set("password")} required />
            {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-xl">{error}</p>}
            <Button type="submit" loading={loading} className="w-full mt-1">Create Workspace</Button>
          </form>
        </div>
        <p className="text-center text-sm text-[#6e6e73] mt-4">
          Already have an account? <Link href="/login" className="text-[#c0392b] font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
