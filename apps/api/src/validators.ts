import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["ADMIN", "ORGANIZER", "CUSTOMER"]).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createEventSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  category: z.string().min(2),
  startAt: z.string().datetime(),
  venue: z.string().min(2),
  priceCents: z.number().int().nonnegative(),
  capacity: z.number().int().positive(),
  coverUrl: z.string().url().optional(),
});

export const orderSchema = z.object({
  eventId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
});

export const checkinSchema = z.object({
  ticketId: z.string().min(1),
});
