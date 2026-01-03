"use client";

import { useEffect, useState } from "react";
import { api } from "@/components/api";

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api("/tickets/my")
      .then((d) => setTickets(d.tickets))
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">My Tickets</h1>
      {err && <div className="rounded-xl border bg-white p-4 text-sm">❌ {err}</div>}
      <div className="grid gap-3 md:grid-cols-2">
        {tickets.map((t) => (
          <div key={t.id} className="rounded-xl border bg-white p-4">
            <div className="font-medium">{t.event.title}</div>
            <div className="text-sm text-gray-600">{new Date(t.event.startAt).toLocaleString()}</div>
            <div className="mt-2 text-xs text-gray-500">Ticket ID: {t.id}</div>
            <div className="mt-2 text-xs">{t.usedAt ? `✅ Used at ${new Date(t.usedAt).toLocaleString()}` : "🟦 Not used"}</div>
            <a className="mt-3 inline-block text-sm underline" href={`/ticket/${t.id}`}>View QR</a>
          </div>
        ))}
      </div>
    </div>
  );
}
