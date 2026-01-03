import Link from "next/link";

async function getEvents() {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  const res = await fetch(`${api}/events`, { cache: "no-store" });
  return res.json();
}

export default async function Page() {
  const { events } = await getEvents();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Events</h1>
      <div className="grid gap-3 md:grid-cols-2">
        {events?.map((e: any) => (
          <Link key={e.id} href={`/events/${e.id}`} className="rounded-xl border bg-white p-4 hover:shadow-sm">
            <div className="text-lg font-medium">{e.title}</div>
            <div className="text-sm text-gray-600">{new Date(e.startAt).toLocaleString()}</div>
            <div className="mt-2 text-sm">₺ {(e.priceCents / 100).toFixed(2)}</div>
            <div className="mt-2 text-xs text-gray-500">Organizer: {e.organizer?.name}</div>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border bg-white p-4 text-sm text-gray-700">
        <div className="font-medium">Tip</div>
        <p className="mt-1">
          First register as <b>ORGANIZER</b> and create an event from the Organizer page. Then register as <b>CUSTOMER</b>
          and buy tickets.
        </p>
      </div>
    </div>
  );
}
