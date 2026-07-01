import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { DATABASE_URL, PORT } from './config';

async function startServer(): Promise<void> {
	await mongoose.connect(DATABASE_URL);

	const app = express();

	app.use(cors());
	app.use(express.json());

	app.get('/', (_request, response) => {
		response.json({ status: 'ok' });
	});

	app.listen(PORT, () => {
		console.log(`Server running on port ${PORT}`);
	});
}

startServer().catch((error: unknown) => {
	console.error('Failed to start server:', error);
	process.exit(1);
});
