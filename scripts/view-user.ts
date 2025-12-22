/**
 * View user details from MongoDB
 * 
 * Usage: npx tsx scripts/view-user.ts
 */

import connectToDatabase from "../src/lib/mongodb";
import User from "../src/models/User";
import mongoose from "mongoose";

const EMAIL = "hassanrashid0018@gmail.com";

async function viewUser() {
  try {
    await connectToDatabase();
    
    // Get the connection
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("Database connection not available");
    }
    
    const collectionName = User.collection.name;
    console.log(`\n📋 Querying collection: ${collectionName}\n`);
    
    // Find the user
    const user = await db.collection(collectionName).findOne(
      { email: EMAIL.toLowerCase() }
    );
    
    if (!user) {
      console.error(`❌ User with email "${EMAIL}" not found`);
      process.exit(1);
    }
    
    // Display user information
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📋 USER DETAILS FROM MONGODB:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`ID:           ${user._id}`);
    console.log(`First Name:   ${user.firstName || '(empty)'}`);
    console.log(`Last Name:    ${user.lastName || '(empty)'}`);
    console.log(`Email:        ${user.email}`);
    console.log(`Role:         ${user.role} ${user.role === "superadmin" ? "✅" : "⚠️"}`);
    console.log(`Verified:     ${user.isVerified}`);
    console.log(`Active:       ${user.isActive !== false}`);
    console.log(`Created:      ${user.createdAt}`);
    console.log(`Updated:      ${user.updatedAt}`);
    console.log(`Last Login:   ${user.lastLogin || 'Never'}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    
    if (user.role === "superadmin") {
      console.log("✅ Role is correctly set to 'superadmin'!");
    } else {
      console.log(`⚠️  Role is currently "${user.role}". Expected "superadmin".`);
      console.log("   Run: npx tsx scripts/update-user-role.ts to fix it.");
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

viewUser();










