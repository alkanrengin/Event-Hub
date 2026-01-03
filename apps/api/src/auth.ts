import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import type { Request, Response, NextFunction } from "express";

export type JwtUser = { id: string; email: string; role: Role; name: string };

export function signToken(user: JwtUser, secret: string) {
  return jwt.sign(user, secret, { expiresIn: "7d" });
}

export function authMiddleware(secret: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Missing token" });

    try {
      const decoded = jwt.verify(token, secret) as JwtUser;
      (req as any).user = decoded;
      return next();
    } catch {
      return res.status(401).json({ error: "Invalid token" });
    }
  };
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as JwtUser | undefined;
    if (!user) return res.status(401).json({ error: "Unauthorized" });
    if (!roles.includes(user.role)) return res.status(403).json({ error: "Forbidden" });
    next();
  };
}
