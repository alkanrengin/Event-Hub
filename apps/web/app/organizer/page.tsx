"use client";

import { useState } from "react";
import { api } from "@/components/api";

export default function OrganizerPage() {
  const [msg, setMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Concert",
    startAt: new Date(Date.now() + 86400000).toISOString(),
    venue: "Istanbul",
    priceCents: 50000,
    capacity: 100,
    coverUrl: "",
  });

  async function createEvent(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      const payload: any = { ...form, priceCents: Number(form.priceCents), capacity: Number(form.capacity) };
      if (!payload.coverUrl) delete payload.coverUrl;
      const data = await api("/events", { method: "POST", body: JSON.stringify(payload) });
      setMsg(`✅ Event created: ${data.event.id}`);
    } catch (err: any) {
      setMsg(`❌ ${err.message}`);
    }
  }

  return (
    <div className="max-w-xl rounded-xl border bg-white p-4">
      <h1 className="text-xl font-semibold">Organizer — Create Event</h1>
      <form onSubmit={createEvent} className="mt-4 space-y-3">
        {[
          ["title", "Title"],
          ["description", "Description"],
          ["category", "Category"],
          ["startAt", "StartAt (ISO)"],
          ["venue", "Venue"],
          ["priceCents", "Price (cents)"],
          ["capacity", "Capacity"],
          ["coverUrl", "Cover URL (optional)"],
        ].map(([k, label]) => (
          <div key={k}>
            <div className="text-xs text-gray-600">{label}</div>
            <input
              className="w-full rounded-lg border px-3 py-2"
              value={(form as any)[k]}
              onChange={(e) => setForm((p) => ({ ...p, [k]: e.target.value }))}
            />
          </div>
        ))}
        <button className="w-full rounded-lg bg-black px-4 py-2 text-white">Create</button>
      </form>
      {msg && <div className="mt-3 text-sm">{msg}</div>}
      <p className="mt-3 text-xs text-gray-500">
        You must be logged in as <b>ORGANIZER</b>. Use the Register page, then come back here.
      </p>
    </div>
  );
}
