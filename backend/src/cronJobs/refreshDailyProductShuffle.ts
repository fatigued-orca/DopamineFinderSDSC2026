import mongoose from 'mongoose';
import { DATABASE_URL } from '../config';
import { ProductModel } from '../models/productModel';

async function run() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(DATABASE_URL);

    console.log('Reseeding shuffleScore for products...');

    const batchSize = 100;
    let ops: any[] = [];
    let updatedCount = 0;

    const cursor = ProductModel.find({}, { _id: 1 }).cursor();

    for await (const doc of cursor) {
      ops.push({ updateOne: { filter: { _id: doc._id }, update: { $set: { shuffleScore: Math.random() } } } });

      if (ops.length >= batchSize) {
        const res = await ProductModel.bulkWrite(ops);
        updatedCount += ops.length;
		process.stdout.write(`\rProcessed batch, total updates so far: ${updatedCount}`);
        ops = [];
      }
    }

    if (ops.length > 0) {
      const res = await ProductModel.bulkWrite(ops);
      updatedCount += ops.length;
      process.stdout.write(`\rProcessed final batch, total updates: ${updatedCount}`);
    }

    console.log(`Completed reseeding shuffleScore for ${updatedCount} products.`);
  } catch (error) {
    console.error('Error reseeding shuffleScore', error);
  } finally {
    await mongoose.disconnect();
  }
}

run();
