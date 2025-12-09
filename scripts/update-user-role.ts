/**
 * Script to update a user's role to admin
 * 
 * Usage:
 * 1. Update the EMAIL variable below with your email
 * 2. Run: npx tsx scripts/update-user-role.ts
 * 
 * Or use MongoDB directly:
 * db.users.updateOne(
 *   { email: "your-email@example.com" },
 *   { $set: { role: "admin" } }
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
    
    if (user.role === "admin") {
      console.log(`✅ User "${user.firstName} ${user.lastName}" (${user.email}) is already an admin`);
      process.exit(0);
    }
    
    user.role = "admin";
    await user.save();
    
    console.log(`✅ Successfully updated user "${user.firstName} ${user.lastName}" (${user.email}) to admin role`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error updating user role:", error);
    process.exit(1);
  }
}

updateUserRole();

