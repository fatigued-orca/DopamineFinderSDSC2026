import dotenv from 'dotenv';

dotenv.config();

function parsePort(value: string | undefined): number {
	if (!value) {
		throw new Error('Missing required environment variable: PORT');
	}

	const port = Number(value);

	if (!Number.isInteger(port) || port < 1 || port > 65535) {
		throw new Error('Invalid PORT value. Expected an integer between 1 and 65535.');
	}

	return port;
}

function parseDatabaseUrl(value: string | undefined): string {
	if (!value) {
		throw new Error('Missing required environment variable: DATABASE_URL');
	}

	let url: URL;

	try {
		url = new URL(value);
	} catch {
		throw new Error('Invalid DATABASE_URL value. Expected a valid MongoDB connection string.');
	}

	if (url.protocol !== 'mongodb:' && url.protocol !== 'mongodb+srv:') {
		throw new Error('Invalid DATABASE_URL value. Expected a MongoDB connection string.');
	}

	return value;
}

export const PORT = parsePort(process.env.PORT);
export const DATABASE_URL = parseDatabaseUrl(process.env.DATABASE_URL);
