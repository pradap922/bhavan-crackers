require('dotenv').config();
const mongoose = require('mongoose');

async function updateAdminName() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const db = mongoose.connection.db;
    const users = db.collection('users');
    
    // Find superadmin and update name
    const result = await users.updateMany(
      { role: { $in: ['admin', 'superadmin', 'super-admin'] } },
      { $set: { name: 'velan crackers' } }
    );
    console.log(`Updated ${result.modifiedCount} admin users`);
  } catch (error) {
    console.error('Error updating admin:', error);
  } finally {
    mongoose.disconnect();
  }
}

updateAdminName();
