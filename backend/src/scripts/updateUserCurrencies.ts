import mongoose from 'mongoose';
import { DATABASE_URL } from '../config';
import { UserModel } from '../models/user';

async function updateAllUsersCurrency() {
  try {
    console.log('Connecting to database...');
    
    // Connect to database
    await mongoose.connect(DATABASE_URL);
    
    console.log('Updating all users currencyBalance and experience to 0...');
    
    // Update all users to set currencyBalance and experience to 0
    const result = await UserModel.updateMany(
      {}, // Find all users
      {
        $set: {
          currencyBalance: 0,
          experience: 0
        }
      }
    );
    
    console.log(`Successfully updated ${result.modifiedCount} users`);
    
    // Verify the update by fetching a few users
    const updatedUsers = await UserModel.find({}, { currencyBalance: 1, experience: 1 }).limit(5);
    console.log('Sample verification of updated users:');
    updatedUsers.forEach(user => {
      console.log(`  - User ID: ${user._id}, currencyBalance: ${user.currencyBalance}, experience: ${user.experience}`);
    });
    
  } catch (error) {
    console.error('Error updating users:', error);
    process.exit(1);
  } finally {
    // Disconnect from database
    await mongoose.disconnect();
  }
}

// Run the script if called directly
if (require.main === module) {
  updateAllUsersCurrency();
}

export { updateAllUsersCurrency };