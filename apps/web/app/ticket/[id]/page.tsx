"use client";

import { useEffect, useState } from "react";
import { api } from "@/components/api";

export default function TicketQrPage({ params }: { params: { id: string } }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [payload, setPayload] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api(`/tickets/${params.id}/qr`)
      .then((d) => {
        setDataUrl(d.dataUrl);
        setPayload(d.payload);
      })
      .catch((e) => setErr(e.message));
  }, [params.id]);

  return (
    <div className="max-w-lg rounded-xl border bg-white p-4">
      <h1 className="text-xl font-semibold">Ticket QR</h1>
      {err && <div className="mt-3 text-sm">❌ {err}</div>}
      {dataUrl && (
        <div className="mt-4 space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dataUrl} alt="QR" className="h-56 w-56 rounded-lg border" />
          <div className="text-xs text-gray-500 break-all">Payload: {payload}</div>
        </div>
      )}
    </div>
  );
}
