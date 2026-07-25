import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import dns from 'node:dns'; // for hard coding DNS
import { DATABASE_URL, PORT } from './config';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFound';
import { accountRoutes } from './routes/accountRoutes';
import { checkoutCartRoutes } from './routes/checkoutCartRoutes';
import { checkoutRoutes } from './routes/checkoutRoutes';
import { productRoutes } from './routes/productRoutes';
import { orderRoutes } from './routes/orderRoutes';
import { trainingNoteRoutes } from './routes/trainingNoteRoutes';

dns.setServers(['8.8.8.8', '1.1.1.1']); // hard coded DNS servers to solve runtime errors

async function startServer(): Promise<void> {
  await mongoose.connect(DATABASE_URL);

  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/", (_request, response) => {
    response.json({ status: "ok", message: "Backend is running." });
  });

	app.use('/api/products', productRoutes);
	app.use('/api/checkout', checkoutRoutes);
	app.use('/api/checkout/cart', checkoutCartRoutes);
	app.use('/api/orders', orderRoutes);
	app.use('/api/accounts', accountRoutes);
	app.use('/api/training-notes', trainingNoteRoutes);
	app.use(notFoundHandler);
	app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
