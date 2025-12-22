/**
 * Script to check a user's current role in MongoDB
 * 
 * Usage:
 * 1. Update the EMAIL variable below with your email
 * 2. Run: npx tsx scripts/check-user-role.ts
 */

import connectToDatabase from "../src/lib/mongodb";
import User from "../src/models/User";

// UPDATE THIS WITH YOUR EMAIL
const EMAIL = "hassanrashid0018@gmail.com";

async function checkUserRole() {
  try {
    await connectToDatabase();
    
    const user = await User.findOne({ email: EMAIL.toLowerCase() }).select("firstName lastName email role");
    
    if (!user) {
      console.error(`❌ User with email "${EMAIL}" not found`);
      process.exit(1);
    }
    
    console.log("\n📋 User Information:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`Name: ${user.firstName || ''} ${user.lastName || ''}`);
    console.log(`Email: ${user.email}`);
    console.log(`Current Role: ${user.role}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    
    if (user.role === "superadmin") {
      console.log("✅ User is already a superadmin!");
    } else {
      console.log(`⚠️  User is currently "${user.role}". Run update-user-role.ts to change to superadmin.`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error checking user role:", error);
    process.exit(1);
  }
}

checkUserRole();










