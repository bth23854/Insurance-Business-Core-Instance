import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authenticate, generateToken, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();
const VALID_PROFILES = ["client", "participant", "bloggueur", "journaliste", "ecole", "compagnie"];

router.post("/register", async (req: Request, res: Response) => {
  try {
    const { email, password, name, profileType, telephone, ville, organisation } = req.body;
    if (!email || !password || !name) {
      res.status(400).json({ error: "Champs requis: email, password, name" });
      return;
    }
    const profile = VALID_PROFILES.includes(profileType) ? profileType : "client";
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length > 0) { res.status(400).json({ error: "Cet email est déjà utilisé" }); return; }
    const hashed = await bcrypt.hash(password, 10);
    const [user] = await db.insert(usersTable).values({
      email, password: hashed, name, role: "user", profileType: profile,
      telephone: telephone || null, ville: ville || null, organisation: organisation || null,
      isApproved: ["client", "participant"].includes(profile),
    }).returning();
    const token = generateToken(user.id, profile, profile, user.name, user.email);
    res.status(201).json({
      token,
      user: {
        id: user.id, email: user.email, name: user.name, role: profile,
        profileType: user.profileType, isApproved: user.isApproved,
        createdAt: user.createdAt.toISOString(),
      },
    });
  } catch (err) {
    logger.error({ err }, "Register error");
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) { res.status(400).json({ error: "Email et mot de passe requis" }); return; }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (!user) { res.status(401).json({ error: "Identifiants invalides" }); return; }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) { res.status(401).json({ error: "Identifiants invalides" }); return; }
    if (!user.isActive) { res.status(403).json({ error: "Compte désactivé. Contactez l'administrateur." }); return; }
    const role = user.role === "admin" ? "admin" : user.profileType;
    const token = generateToken(user.id, role, user.profileType, user.name, user.email);
    res.json({
      token,
      user: {
        id: user.id, email: user.email, name: user.name, role,
        profileType: user.profileType, bio: user.bio, photo: user.photo,
        telephone: user.telephone, ville: user.ville, organisation: user.organisation,
        isApproved: user.isApproved, createdAt: user.createdAt.toISOString(),
      },
    });
  } catch (err) {
    logger.error({ err }, "Login error");
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.get("/me", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
    if (!user) { res.status(401).json({ error: "Utilisateur introuvable" }); return; }
    const role = user.role === "admin" ? "admin" : user.profileType;
    res.json({
      id: user.id, email: user.email, name: user.name, role,
      profileType: user.profileType, bio: user.bio, photo: user.photo,
      telephone: user.telephone, ville: user.ville, organisation: user.organisation,
      isApproved: user.isApproved, createdAt: user.createdAt.toISOString(),
    });
  } catch (err) {
    logger.error({ err }, "GetMe error");
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.post("/logout", (_req: Request, res: Response) => {
  res.json({ message: "Déconnecté avec succès" });
});

export default router;
