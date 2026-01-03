import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import QRCode from "qrcode";
import { prisma } from "./prisma.js";
import { Role } from "@prisma/client";
import { authMiddleware, requireRole, signToken, type JwtUser } from "./auth.js";
import { registerSchema, loginSchema, createEventSchema, orderSchema, checkinSchema } from "./validators.js";

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));

app.get("/health", (_req, res) => res.json({ ok: true }));

/** AUTH */
app.post("/auth/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { name, email, password, role } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: "Email already exists" });

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { name, email, passwordHash, role: (role as Role) ?? Role.CUSTOMER },
    select: { id: true, name: true, email: true, role: true },
  });

  const token = signToken(user as JwtUser, JWT_SECRET);
  return res.json({ user, token });
});

app.post("/auth/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  const token = signToken(safeUser, JWT_SECRET);
  return res.json({ user: safeUser, token });
});

/** EVENTS */
app.get("/events", async (_req, res) => {
  const events = await prisma.event.findMany({
    orderBy: { startAt: "asc" },
    include: { organizer: { select: { id: true, name: true } } },
  });
  res.json({ events });
});

app.get("/events/:id", async (req, res) => {
  const event = await prisma.event.findUnique({
    where: { id: req.params.id },
    include: { organizer: { select: { id: true, name: true } } },
  });
  if (!event) return res.status(404).json({ error: "Not found" });
  res.json({ event });
});

app.post("/events", authMiddleware(JWT_SECRET), requireRole(Role.ORGANIZER, Role.ADMIN), async (req, res) => {
  const parsed = createEventSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const user = (req as any).user as JwtUser;

  const event = await prisma.event.create({
    data: {
      ...parsed.data,
      startAt: new Date(parsed.data.startAt),
      organizerId: user.id,
    },
  });
  res.json({ event });
});

app.put("/events/:id", authMiddleware(JWT_SECRET), requireRole(Role.ORGANIZER, Role.ADMIN), async (req, res) => {
  const parsed = createEventSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const user = (req as any).user as JwtUser;
  const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Not found" });

  if (user.role !== Role.ADMIN && existing.organizerId !== user.id) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const event = await prisma.event.update({
    where: { id: req.params.id },
    data: {
      ...parsed.data,
      ...(parsed.data.startAt ? { startAt: new Date(parsed.data.startAt) } : {}),
    },
  });

  res.json({ event });
});

app.delete("/events/:id", authMiddleware(JWT_SECRET), requireRole(Role.ORGANIZER, Role.ADMIN), async (req, res) => {
  const user = (req as any).user as JwtUser;
  const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Not found" });

  if (user.role !== Role.ADMIN && existing.organizerId !== user.id) {
    return res.status(403).json({ error: "Forbidden" });
  }

  await prisma.event.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

/** ORDERS + TICKETS */
app.post("/orders", authMiddleware(JWT_SECRET), requireRole(Role.CUSTOMER, Role.ADMIN), async (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const user = (req as any).user as JwtUser;
  const { eventId, quantity } = parsed.data;

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return res.status(404).json({ error: "Event not found" });

  // Capacity check (very simple)
  const soldCount = await prisma.ticket.count({ where: { eventId } });
  if (soldCount + quantity > event.capacity) return res.status(400).json({ error: "Sold out" });

  const totalCents = event.priceCents * quantity;

  const order = await prisma.order.create({
    data: {
      userId: user.id,
      eventId,
      totalCents,
      status: "PAID",
      tickets: {
        createMany: {
          data: Array.from({ length: quantity }).map(() => ({ ownerId: user.id, eventId })),
        },
      },
    },
    include: { tickets: true, event: true },
  });

  res.json({ order });
});

app.get("/tickets/my", authMiddleware(JWT_SECRET), requireRole(Role.CUSTOMER, Role.ADMIN), async (req, res) => {
  const user = (req as any).user as JwtUser;
  const tickets = await prisma.ticket.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
    include: { event: true, order: true },
  });
  res.json({ tickets });
});

// QR as dataURL + payload
app.get("/tickets/:id/qr", authMiddleware(JWT_SECRET), async (req, res) => {
  const user = (req as any).user as JwtUser;
  const ticket = await prisma.ticket.findUnique({
    where: { id: req.params.id },
    include: { event: true },
  });
  if (!ticket) return res.status(404).json({ error: "Not found" });

  // Owner or organizer of the event or admin
  const isOrganizer = await prisma.event.findFirst({ where: { id: ticket.eventId, organizerId: user.id } });
  if (user.role !== Role.ADMIN && ticket.ownerId !== user.id && !isOrganizer) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const payload = JSON.stringify({ ticketId: ticket.id, eventId: ticket.eventId });
  const dataUrl = await QRCode.toDataURL(payload);

  res.json({ ticketId: ticket.id, payload, dataUrl });
});

/** CHECK-IN */
app.post("/checkin", authMiddleware(JWT_SECRET), requireRole(Role.ORGANIZER, Role.ADMIN), async (req, res) => {
  const parsed = checkinSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const user = (req as any).user as JwtUser;
  const { ticketId } = parsed.data;

  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId }, include: { event: true } });
  if (!ticket) return res.status(404).json({ error: "Ticket not found" });

  // Organizer must own the event unless admin
  if (user.role !== Role.ADMIN && ticket.event.organizerId !== user.id) {
    return res.status(403).json({ error: "Forbidden" });
  }

  if (ticket.usedAt) return res.status(400).json({ error: "Already used", usedAt: ticket.usedAt });

  const updated = await prisma.ticket.update({
    where: { id: ticketId },
    data: { usedAt: new Date() },
  });

  await prisma.checkin.create({
    data: { ticketId, byUserId: user.id },
  });

  res.json({ ok: true, ticket: updated });
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
