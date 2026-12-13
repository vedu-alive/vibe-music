import { Router } from "express";
import {
  createSong,
  deleteSong,
  createAlbum,
  deleteAlbum,
  checkAdmin,
} from "../controllers/admin.controller.js";
import {
  protectedRoutes,
  requireAdmin,
} from "../middleware/auth.middleware.js";
const router = Router();

//* any signed-in user may ask whether they are an admin
router.get("/check", protectedRoutes, checkAdmin);

router.use(protectedRoutes, requireAdmin);
router.post("/songs", createSong);
router.delete("/songs/:id", deleteSong);
router.post("/albums", createAlbum);
router.delete("/albums/:id", deleteAlbum);
export default router;
