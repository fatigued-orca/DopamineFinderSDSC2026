import mongoose from 'mongoose';
import { DATABASE_URL } from '../config';
import { refreshWeeklyLeaderboard } from '../services/leaderboardService';

async function run() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(DATABASE_URL);

    console.log('Refreshing weekly leaderboard cohorts...');
    const result = await refreshWeeklyLeaderboard();

    console.log(
      `Weekly leaderboard refresh complete. Processed ${result.processedCohorts} stale cohort(s) and assigned ${result.assignedUsers} user(s).`,
    );
  } catch (error) {
    console.error('Error refreshing weekly leaderboard', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();