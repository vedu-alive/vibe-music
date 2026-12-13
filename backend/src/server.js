import "dotenv/config";
import express from "express";
import { clerkMiddleware } from "@clerk/express";
import userRoutes from "./routes/user.route.js";
import adminRoutes from "./routes/admin.route.js";
import songRoutes from "./routes/songs.route.js";
import albumRoutes from "./routes/album.route.js";
import statsRoutes from "./routes/stats.route.js";
import authRoutes from "./routes/auth.route.js";
import { connectDB } from "./lib/db.js";
import cors from "cors";
import fileUpload from "express-fileupload";
import path from "path";
import { createServer } from "http";
import { initializeSocket } from "./lib/socket.js";
import cron from "node-cron";
import fs from "fs";
import mongoose from "mongoose";

const PORT = process.env.PORT || 9000;
export const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const app = express();
const __dirname = path.resolve();
const TMP_DIR = path.join(__dirname, "tmp");

const httpServer = createServer(app);

initializeSocket(httpServer);

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(clerkMiddleware()); //* will add auth to all requests
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: TMP_DIR,
    createParentPath: true,
    limits: { fileSize: 10 * 1024 * 1024 }, //* 10MB max file size
    abortOnLimit: true,
  })
);

//* cron job to delete stale temp files every hour
cron.schedule("0 * * * *", () => {
  if (!fs.existsSync(TMP_DIR)) return;
  const oneHourAgo = Date.now() - 60 * 60 * 1000;
  fs.readdir(TMP_DIR, (err, files) => {
    if (err) return console.error(err);
    for (const file of files) {
      const filePath = path.join(TMP_DIR, file);
      fs.stat(filePath, (statErr, stats) => {
        //* skip files that may still be part of an in-flight upload
        if (statErr || stats.mtimeMs > oneHourAgo) return;
        fs.unlink(filePath, (unlinkErr) => unlinkErr && console.error(unlinkErr));
      });
    }
  });
});

//* used by Render's health check
app.get("/api/health", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({ status: dbReady ? "ok" : "db_unavailable" });
});

app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/songs", songRoutes);
app.use("/api/albums", albumRoutes);
app.use("/api/stats", statsRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
  });
}

// error handler
app.use((error, _req, res, _next) => {
  console.error(error);
  const status = error.status || 500;
  const message =
    status === 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : error.message;
  return res.status(status).json({ message });
});

httpServer.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  connectDB();
});
