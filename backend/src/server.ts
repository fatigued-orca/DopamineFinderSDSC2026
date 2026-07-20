import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { DATABASE_URL, PORT } from "./config";
import dns from 'node:dns/promises';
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
  await mongoose.connect(DATABASE_URL);

  const app = express();

  app.use(cors());
  app.use(express.json());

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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
