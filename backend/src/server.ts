import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import type { Server } from "node:http";
import mongoose from "mongoose";
import { DATABASE_URL, FRONTEND_URL, PORT } from "./config";
<<<<<<< HEAD
import dns from 'node:dns/promises';
=======
import dns from "node:dns/promises";
>>>>>>> main
import { errorHandler } from "./middleware/errorHandler";
import { notFoundHandler } from "./middleware/notFound";
import { authRoutes } from "./routes/authRoutes";
import { devUserRoutes } from "./routes/devUserRoutes";
import { productRoutes } from "./routes/productRoutes";
import { purchaseHistoryRoutes } from "./routes/purchaseHistoryRoutes";
import { profileRoutes } from './routes/profileRoutes';
import { shipmentRoutes } from "./routes/shipmentRoutes";
import { trainingNoteRoutes } from "./routes/trainingNoteRoutes";

async function startServer(): Promise<void> {
  dns.setServers(['1.1.1.1', '8.8.8.8']);
  await mongoose.connect(DATABASE_URL, { serverSelectionTimeoutMS: 10_000 });

  const app = express();

  app.use(cors({ origin: FRONTEND_URL, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  app.get("/", (_request, response) => {
    response.json({ status: "ok", message: "Backend is running." });
  });

	app.use("/api/products", productRoutes);
  app.use('/api/training-notes', trainingNoteRoutes);
  app.use("/api/shipments", shipmentRoutes);
  app.use("/api/purchase-history", purchaseHistoryRoutes);
	app.use('/api/profile', profileRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/dev", devUserRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });

  server.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use. Stop the existing backend before starting another one.`);
    } else {
      console.error("Backend server error:", error);
    }

    void shutdown(server, 1);
  });

  process.once("SIGINT", () => void shutdown(server, 0));
  process.once("SIGTERM", () => void shutdown(server, 0));
}

let isShuttingDown = false;

async function shutdown(server: Server, exitCode: number): Promise<void> {
  if (isShuttingDown) return;
  isShuttingDown = true;

  const forceExitTimer = setTimeout(() => process.exit(1), 5_000);
  forceExitTimer.unref();

  await new Promise<void>((resolve) => server.close(() => resolve()));
  await mongoose.disconnect();
  process.exit(exitCode);
}

startServer().catch((error: unknown) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
