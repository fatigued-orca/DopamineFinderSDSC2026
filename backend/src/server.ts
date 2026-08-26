import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import type { Server } from "node:http";
import mongoose from "mongoose";
import { DATABASE_URL, FRONTEND_URL, PORT } from "./config";
import dns from "node:dns/promises";
import { errorHandler } from "./middleware/errorHandler";
import { notFoundHandler } from "./middleware/notFound";
import { authRoutes } from "./routes/authRoutes";
import { cartRoutes } from "./routes/cartRoutes";
import { devUserRoutes } from "./routes/devUserRoutes";
import { friendRoutes } from "./routes/friendRoutes";
import { giftRoutes } from "./routes/giftRoutes";
import { productRoutes } from "./routes/productRoutes";
import { shipmentRoutes } from "./routes/shipmentRoutes";
import { trainingNoteRoutes } from "./routes/trainingNoteRoutes";
import { reviewRoutes } from "./routes/reviewRoutes";
import { wishlistRoutes } from "./routes/wishlistRoutes";
import { publicWishlistRoutes } from "./routes/publicWishlistRoutes";
import { userCurrencyRoutes } from "./routes/userCurrencyRoutes";
import { scavengerHuntRoutes } from "./routes/scavengerHuntRoutes";
import { checkoutRoutes } from "./routes/checkoutRoutes";
import { orderRoutes } from "./routes/orderRoutes";
import { orderClaimRoutes } from "./routes/orderClaimRoutes";
import { leaderboardRoutes } from "./routes/leaderboardRoutes";
import { purchaseHistoryRoutes } from "./routes/purchaseHistoryRoutes";
import { profileRoutes } from './routes/profileRoutes';
import { avatarRoutes } from "./routes/avatarRoutes";
import { cardFlipGameRoutes } from './routes/cardFlipGameRoutes';

async function startServer(): Promise<void> {
  dns.setServers(['1.1.1.1', '8.8.8.8']);
  await mongoose.connect(DATABASE_URL, { serverSelectionTimeoutMS: 10_000 });

  const app = express();
  app.set("trust proxy", 1);

  app.use(cors({
    credentials: true,
    origin(origin, callback) {
      const isConfiguredFrontend = origin === FRONTEND_URL;
      const isLocalDevelopmentFrontend =
        process.env.NODE_ENV !== "production" &&
        typeof origin === "string" &&
        /^http:\/\/localhost:\d+$/.test(origin);

      if (!origin || isConfiguredFrontend || isLocalDevelopmentFrontend) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin is not allowed by CORS."));
    },
  }));
  app.use(express.json());
  app.use(cookieParser());

  app.get("/", (_request, response) => {
    response.json({ status: "ok", message: "Backend is running." });
  });

  app.use("/api/products", productRoutes);
  app.use("/api/checkout", checkoutRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/order-claims", orderClaimRoutes);
  app.use("/api/reviews", reviewRoutes);
  app.use("/api/training-notes", trainingNoteRoutes);
  app.use("/api/shipments", shipmentRoutes);
  app.use("/api/wishlist/public", publicWishlistRoutes);
  app.use("/api/wishlist", wishlistRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/friends", friendRoutes);
  app.use("/api/gifts", giftRoutes);
  app.use("/api/dev", devUserRoutes);
  app.use("/api/user", userCurrencyRoutes);
  app.use("/api/leaderboard", leaderboardRoutes);
  app.use("/api/scavenger-hunt", scavengerHuntRoutes);
  app.use("/api/card-flip", cardFlipGameRoutes);
  app.use("/api/purchase-history", purchaseHistoryRoutes);
  app.use('/api/profile', profileRoutes);
  app.use("/api/avatar", avatarRoutes);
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
