import { createScavengerHuntChallenge } from '../services/scavengerHuntService';
import mongoose from 'mongoose';
import { DATABASE_URL } from '../config';

async function run() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(DATABASE_URL);
    
    console.log('Creating scavenger hunt challenge...');
    const challenge = await createScavengerHuntChallenge();
    
    if (challenge) {
      console.log('Scavenger hunt challenge created successfully!');
      console.log(`Challenge ID: ${challenge._id}`);
      console.log(`Product ID: ${challenge.productId}`);
      console.log(`Date: ${challenge.date}`);
      console.log(`Reward XP: ${challenge.rewardXP}`);
    } else {
      console.log('No scavenger hunt challenge created. No products with hints found.');
    }
  } catch (error) {
    console.error('Error creating scavenger hunt challenge:', error);
  } finally {
    // Close the database connection
    await mongoose.disconnect();
  }
}

run();