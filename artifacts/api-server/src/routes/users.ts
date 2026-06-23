import { Router, Request, Response } from "express";
import { db, usersTable, notificationsTable, forumTopicsTable, forumPostsTable, chatMessagesTable, newsletterEditionsTable, podcastsTable, formationEnrollmentsTable } from "@workspace/db";
import { eq, desc, sql, ilike } from "drizzle-orm";
import { authenticate, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

const SAFE_FIELDS = {
  id: usersTable.id, email: usersTable.email, name: usersTable.name,
  role: usersTable.role, profileType: usersTable.profileType,
  isApproved: usersTable.isApproved, isActive: usersTable.isActive,
  createdAt: usersTable.createdAt, ville: usersTable.ville, organisation: usersTable.organisation,
  telephone: usersTable.telephone, bio: usersTable.bio,
};

router.get("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.userRole !== "admin") { res.status(403).json({ error: "Accès refusé" }); return; }
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = (page - 1) * limit;
    const search = req.query.search as string | undefined;
    const profileType = req.query.profileType as string | undefined;

    let rows, total = 0;
    if (search) {
      const s = `%${search}%`;
      rows = await db.select(SAFE_FIELDS).from(usersTable).where(ilike(usersTable.name, s)).orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset);
      const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(usersTable).where(ilike(usersTable.name, s));
      total = Number(count);
    } else if (profileType) {
      rows = await db.select(SAFE_FIELDS).from(usersTable).where(eq(usersTable.profileType, profileType)).orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset);
      const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(usersTable).where(eq(usersTable.profileType, profileType));
      total = Number(count);
    } else {
      rows = await db.select(SAFE_FIELDS).from(usersTable).orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset);
      const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
      total = Number(count);
    }
    res.json({ data: rows.map(u => ({ ...u, createdAt: u.createdAt.toISOString() })), total, page, limit });
  } catch (err) {
    logger.error({ err }, "Get users error");
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.get("/professionals", async (_req: Request, res: Response) => {
  try {
    const rows = await db.select(SAFE_FIELDS).from(usersTable)
      .where(eq(usersTable.isActive, true))
      .orderBy(desc(usersTable.createdAt));
    res.json(rows.map(u => ({ ...u, createdAt: u.createdAt.toISOString() })));
  } catch (err) {
    logger.error({ err }, "Get professionals error");
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.patch("/:id/approve", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.userRole !== "admin") { res.status(403).json({ error: "Accès refusé" }); return; }
    const id = parseInt(req.params.id);
    const [user] = await db.update(usersTable).set({ isApproved: true }).where(eq(usersTable.id, id)).returning({ id: usersTable.id, isApproved: usersTable.isApproved });
    await db.insert(notificationsTable).values({
      userId: id, type: "approbation",
      title: "Votre compte a été approuvé",
      message: "L'administrateur a validé votre profil. Vous pouvez maintenant accéder à toutes les fonctionnalités.",
      link: "/tableau-de-bord",
    });
    res.json(user);
  } catch (err) {
    logger.error({ err }, "Approve user error");
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.patch("/:id/toggle-active", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.userRole !== "admin") { res.status(403).json({ error: "Accès refusé" }); return; }
    const [current] = await db.select({ isActive: usersTable.isActive }).from(usersTable).where(eq(usersTable.id, parseInt(req.params.id)));
    const [user] = await db.update(usersTable).set({ isActive: !current.isActive }).where(eq(usersTable.id, parseInt(req.params.id))).returning({ id: usersTable.id, isActive: usersTable.isActive });
    res.json(user);
  } catch (err) {
    logger.error({ err }, "Toggle user error");
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.delete("/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.userRole !== "admin") { res.status(403).json({ error: "Accès refusé" }); return; }
    const id = parseInt(req.params.id);
    await db.delete(notificationsTable).where(eq(notificationsTable.userId, id));
    await db.delete(formationEnrollmentsTable).where(eq(formationEnrollmentsTable.userId, id));
    await db.delete(forumPostsTable).where(eq(forumPostsTable.authorId, id));
    await db.delete(chatMessagesTable).where(eq(chatMessagesTable.authorId, id));
    await db.delete(newsletterEditionsTable).where(eq(newsletterEditionsTable.authorId, id));
    await db.delete(podcastsTable).where(eq(podcastsTable.authorId, id));
    await db.delete(usersTable).where(eq(usersTable.id, id));
    res.json({ message: "Utilisateur supprimé" });
  } catch (err) {
    logger.error({ err }, "Delete user error");
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.patch("/:id/role", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.userRole !== "admin") { res.status(403).json({ error: "Accès refusé" }); return; }
    const { role } = req.body;
    const [user] = await db.update(usersTable).set({ role }).where(eq(usersTable.id, parseInt(req.params.id))).returning({ id: usersTable.id, role: usersTable.role });
    res.json(user);
  } catch (err) {
    logger.error({ err }, "Change role error");
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.patch("/profile", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { name, bio, telephone, ville, organisation } = req.body;
    const [user] = await db.update(usersTable).set({ name, bio, telephone, ville, organisation })
      .where(eq(usersTable.id, req.userId!))
      .returning({ id: usersTable.id, name: usersTable.name, bio: usersTable.bio });
    res.json(user);
  } catch (err) {
    logger.error({ err }, "Update profile error");
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
