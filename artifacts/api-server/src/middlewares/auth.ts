import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { logger } from "../lib/logger";

const JWT_SECRET = process.env.SESSION_SECRET || "insurancecore_secret_2026";

export interface AuthRequest extends Request {
  userId?: number;
  userRole?: string;
  userProfileType?: string;
  userName?: string;
  userEmail?: string;
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Token manquant" });
    return;
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; role: string; profileType?: string; name?: string; email?: string };
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    req.userProfileType = decoded.profileType || decoded.role;
    req.userName = decoded.name;
    req.userEmail = decoded.email;
    next();
  } catch (err) {
    logger.warn({ err }, "Invalid token");
    res.status(401).json({ error: "Token invalide" });
  }
}

export function optionalAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; role: string; profileType?: string; name?: string; email?: string };
      req.userId = decoded.userId;
      req.userRole = decoded.role;
      req.userProfileType = decoded.profileType || decoded.role;
      req.userName = decoded.name;
      req.userEmail = decoded.email;
    } catch (_) {}
  }
  next();
}

export function generateToken(userId: number, role: string, profileType?: string, name?: string, email?: string): string {
  return jwt.sign({ userId, role, profileType, name, email }, JWT_SECRET, { expiresIn: "7d" });
}
