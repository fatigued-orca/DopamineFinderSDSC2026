import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { DATABASE_URL, PORT } from './config';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFound';
import { trainingNoteRoutes } from './routes/trainingNoteRoutes';
import { authRoutes } from './routes/authRoutes';

async function startServer(): Promise<void> {
	await mongoose.connect(DATABASE_URL);

	const app = express();

	app.use(cors());
	app.use(express.json());
	app.use((request, _response, next) => {
		console.log(`${request.method} ${request.path}`);
		next();
	});

	app.get('/', (_request, response) => {
		response.json({ status: 'ok', message: 'Backend is running.' });
	});

	app.use('/api/training-notes', trainingNoteRoutes);
	app.use('/api/auth', authRoutes);

	app.use(notFoundHandler);
	app.use(errorHandler);

	app.listen(PORT, '0.0.0.0', () => {
		console.log(`Server running on port ${PORT}`);
	});
}

startServer().catch((error: unknown) => {
	console.error('Failed to start server:', error);
	process.exit(1);
});
