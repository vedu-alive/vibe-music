import { Router } from "express";
import { authCallback } from "../controllers/auth.controller.js";
import { protectedRoutes } from "../middleware/auth.middleware.js";
const router = Router();
router.post("/callback", protectedRoutes, authCallback);
export default router;
