"use client";

import { useState } from "react";
import { api, setToken } from "@/components/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      const data = await api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      setToken(data.token);
      setMsg(`✅ Logged in as ${data.user.role} — ${data.user.name}`);
    } catch (err: any) {
      setMsg(`❌ ${err.message}`);
    }
  }

  return (
    <div className="max-w-md rounded-xl border bg-white p-4">
      <h1 className="text-xl font-semibold">Login</h1>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <input className="w-full rounded-lg border px-3 py-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full rounded-lg border px-3 py-2" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="w-full rounded-lg bg-black px-4 py-2 text-white">Login</button>
      </form>
      {msg && <div className="mt-3 text-sm">{msg}</div>}
      <p className="mt-3 text-xs text-gray-500">Token is saved to localStorage as <code>eventhub_token</code>.</p>
    </div>
  );
}
