"use client";

import { useState } from "react";
import { api, setToken } from "@/components/api";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"CUSTOMER"|"ORGANIZER">("CUSTOMER");
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      const data = await api("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password, role }) });
      setToken(data.token);
      setMsg(`✅ Registered as ${data.user.role} — ${data.user.name}`);
    } catch (err: any) {
      setMsg(`❌ ${err.message}`);
    }
  }

  return (
    <div className="max-w-md rounded-xl border bg-white p-4">
      <h1 className="text-xl font-semibold">Register</h1>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <input className="w-full rounded-lg border px-3 py-2" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="w-full rounded-lg border px-3 py-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full rounded-lg border px-3 py-2" placeholder="Password (min 6)" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <select className="w-full rounded-lg border px-3 py-2" value={role} onChange={(e) => setRole(e.target.value as any)}>
          <option value="CUSTOMER">CUSTOMER</option>
          <option value="ORGANIZER">ORGANIZER</option>
        </select>
        <button className="w-full rounded-lg bg-black px-4 py-2 text-white">Create account</button>
      </form>
      {msg && <div className="mt-3 text-sm">{msg}</div>}
    </div>
  );
}
