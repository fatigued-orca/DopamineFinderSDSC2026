import { createScavengerHuntChallenge } from '../services/scavengerHuntService';
import { createCardFlipGame } from '../services/cardFlipGameService';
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

    //refresh daily card flip game
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    console.log('Refreshing daily card flip game...');
    const cardFlipChallenge = await createCardFlipGame(expiresAt);

    if (cardFlipChallenge) {
      console.log('Card flip game created successfully!');
      console.log(`Challenge ID: ${cardFlipChallenge._id}`);
      console.log(`Expires At: ${cardFlipChallenge.expiresAt}`);
      console.log(`Win Index: ${cardFlipChallenge.jackpotIndex}`);
      console.log(`Reward Dopums: ${cardFlipChallenge.rewardDopum}`);
    } else {
      console.log('No card flip game created.');
    }

  } catch (error) {
    console.error('Error refreshing daily games', error);
  } finally {
    // Close the database connection
    await mongoose.disconnect();
  }
}

run();