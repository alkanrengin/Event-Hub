import BuyBox from "./ui";

async function getEvent(id: string) {
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  const res = await fetch(`${api}/events/${id}`, { cache: "no-store" });
  return res.json();
}

export default async function EventPage({ params }: { params: { id: string } }) {
  const { event } = await getEvent(params.id);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-white p-4">
        <h1 className="text-2xl font-semibold">{event.title}</h1>
        <div className="mt-1 text-sm text-gray-600">{new Date(event.startAt).toLocaleString()} — {event.venue}</div>
        <div className="mt-2 text-sm">{event.description}</div>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <span className="rounded-full bg-gray-100 px-3 py-1">Category: {event.category}</span>
          <span className="rounded-full bg-gray-100 px-3 py-1">Capacity: {event.capacity}</span>
          <span className="rounded-full bg-gray-100 px-3 py-1">Price: ₺ {(event.priceCents / 100).toFixed(2)}</span>
        </div>
      </div>

      <BuyBox eventId={event.id} />
    </div>
  );
}
