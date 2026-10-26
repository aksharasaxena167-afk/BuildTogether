import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import http from "http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { Server } from "socket.io";
import { connectDB } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import directMessageRoutes from "./routes/directMessageRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import { configureSockets } from "./sockets/socketHandler.js";

const app = express();
const serverRoot = path.dirname(fileURLToPath(import.meta.url));
const server = http.createServer(app);
const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

const io = new Server(server, {
  cors: {
    origin: allowedOrigin,
    credentials: true
  }
});

configureSockets(io);

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(path.join(serverRoot, "uploads")));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false
  })
);
app.use((req, _res, next) => {
  req.io = io;
  next();
});

app.get("/health", (_req, res) => res.json({ ok: true, service: "BuildTogether API" }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/conversations", directMessageRoutes);
app.use("/api/community", communityRoutes);
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, () => console.log(`BuildTogether API running on ${PORT}`));
  })
  .catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
  });
