/**
 * Script to update a user's role to superadmin
 * 
 * Usage:
 * 1. Update the EMAIL variable below with your email
 * 2. Run: npx tsx scripts/update-user-role.ts
 * 
 * Or use MongoDB directly:
 * db.users.updateOne(
 *   { email: "your-email@example.com" },
 *   { $set: { role: "superadmin" } }
 * )
 */

import connectToDatabase from "../src/lib/mongodb";
import User from "../src/models/User";

// UPDATE THIS WITH YOUR EMAIL
const EMAIL = "hassanrashid0018@gmail.com";

async function updateUserRole() {
  try {
    await connectToDatabase();
    
    const user = await User.findOne({ email: EMAIL.toLowerCase() });
    
    if (!user) {
      console.error(`❌ User with email "${EMAIL}" not found`);
      process.exit(1);
    }
    
    console.log(`📋 Current role: "${user.role}"`);
    
    // Force update regardless of current role
    const updatedUser = await User.findOneAndUpdate(
      { email: EMAIL.toLowerCase() },
      { $set: { role: "superadmin" } },
      { new: true, runValidators: false }
    );
    
    if (!updatedUser) {
      console.error(`❌ Failed to update user with email "${EMAIL}"`);
      process.exit(1);
    }
    
    // Verify the update
    const verifyUser = await User.findOne({ email: EMAIL.toLowerCase() }).select("email role");
    console.log(`✅ Successfully updated user "${updatedUser.firstName || ''} ${updatedUser.lastName || ''}" (${updatedUser.email})`);
    console.log(`📋 Verified role in database: "${verifyUser?.role}"`);
    
    if (verifyUser?.role !== "superadmin") {
      console.error(`❌ WARNING: Role update may have failed. Current role is still "${verifyUser?.role}"`);
      process.exit(1);
    }
    process.exit(0);
  } catch (error) {
    console.error("❌ Error updating user role:", error);
    process.exit(1);
  }
}

updateUserRole();

