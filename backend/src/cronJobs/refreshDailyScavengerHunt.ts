import { createScavengerHuntChallenge } from '../services/scavengerHuntService';
import mongoose from 'mongoose';
import { DATABASE_URL } from '../config';

async function run() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(DATABASE_URL);
    
    //refresh daily scavenger hunt challenge
    console.log('Refreshing daily scavenger hunt challenge...');
    const scavengerChallenge = await createScavengerHuntChallenge();
    
    if (scavengerChallenge) {
      console.log('Scavenger hunt challenge created successfully!');
      console.log(`Challenge ID: ${scavengerChallenge._id}`);
      console.log(`Product ID: ${scavengerChallenge.productId}`);
      console.log(`Date: ${scavengerChallenge.date}`);
      console.log(`Reward XP: ${scavengerChallenge.rewardXP}`);
    } else {
      console.log('No scavenger hunt challenge created. No products with hints found.');
    }

  } catch (error) {
    console.error('Error refreshing daily scavenger hunt', error);
  } finally {
    // Close the database connection
    await mongoose.disconnect();
  }
}

run();