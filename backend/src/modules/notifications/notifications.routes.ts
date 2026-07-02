import { Router } from "express";
import { prisma } from "../../config/prisma.js";
import { authMiddleware, currentUser } from "../../middleware/auth.js";
import { asyncHandler, requireId } from "../../utils/http.js";

export const notificationsRouter = Router();
notificationsRouter.use(authMiddleware);

notificationsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const notifications = await prisma.notification.findMany({ where: { userId: auth.id }, orderBy: { createdAt: "desc" }, take: 50 });
    res.json({ notifications });
  })
);

notificationsRouter.patch(
  "/:id/read",
  asyncHandler(async (req, res) => {
    const auth = currentUser(req);
    const id = requireId(req.params.id);
    const notification = await prisma.notification.update({ where: { id, userId: auth.id }, data: { read: true } });
    res.json({ notification });
  })
);
