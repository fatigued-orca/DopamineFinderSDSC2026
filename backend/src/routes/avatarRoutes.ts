import { Router } from "express";
import { updateCurrentUserAvatar } from "../controllers/avatarController";
import { requireAuth } from "../middleware/requireAuth";

const avatarRoutes = Router();

avatarRoutes.patch("/me", requireAuth, updateCurrentUserAvatar);

export { avatarRoutes };