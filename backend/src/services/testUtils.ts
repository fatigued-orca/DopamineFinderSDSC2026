import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer: MongoMemoryServer | undefined;

// Spins up (once per test process) an in-memory MongoDB instance and points
// Mongoose at it, so tests never touch the real DATABASE_URL/Atlas cluster.
export async function connectMongoose(): Promise<void> {
  if (!mongoServer) {
    mongoServer = await MongoMemoryServer.create();
  }
  await mongoose.connect(mongoServer.getUri());
}

// Wipes all data and closes the connection after each test. The underlying
// in-memory server process stays up and is reused by the next connect.
export async function disconnectMongoose(): Promise<void> {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}
