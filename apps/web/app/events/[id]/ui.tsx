"use client";

import { useState } from "react";
import { api } from "@/components/api";

export default function BuyBox({ eventId }: { eventId: string }) {
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState<string | null>(null);

  async function buy() {
    setMsg(null);
    try {
      const data = await api("/orders", { method: "POST", body: JSON.stringify({ eventId, quantity: qty }) });
      setMsg(`✅ Order created. Tickets: ${data.order.tickets.length}`);
    } catch (e: any) {
      setMsg(`❌ ${e.message}`);
    }
  }

  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="text-lg font-medium">Buy tickets</div>
      <div className="mt-3 flex items-center gap-2">
        <input
          type="number"
          min={1}
          max={10}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          className="w-24 rounded-lg border px-3 py-2"
        />
        <button onClick={buy} className="rounded-lg bg-black px-4 py-2 text-white">
          Buy
        </button>
      </div>
      {msg && <div className="mt-3 text-sm">{msg}</div>}
      <p className="mt-3 text-xs text-gray-500">
        You must be logged in as <b>CUSTOMER</b> (token stored in localStorage).
      </p>
    </div>
  );
}
