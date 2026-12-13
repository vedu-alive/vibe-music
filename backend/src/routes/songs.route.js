import { Router } from "express";
import {
  protectedRoutes,
  requireAdmin,
} from "../middleware/auth.middleware.js";
import {
  featuredSongs,
  getAllSongs,
  getCatalogue,
  madeForYouSongs,
  trendingSongs,
} from "../controllers/song.controller.js";
const router = Router();
router.get("/", protectedRoutes, requireAdmin, getAllSongs);
router.get("/all", getCatalogue);
router.get("/featured", featuredSongs);
router.get("/made-for-you", madeForYouSongs);
router.get("/trending", trendingSongs);
export default router;
