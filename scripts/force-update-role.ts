/**
 * Force update user role directly in MongoDB
 * This bypasses Mongoose validation to ensure the update happens
 */

import connectToDatabase from "../src/lib/mongodb";
import User from "../src/models/User";
import mongoose from "mongoose";

const EMAIL = "hassanrashid0018@gmail.com";

async function forceUpdateRole() {
  try {
    await connectToDatabase();
    
    // Get the connection
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("Database connection not available");
    }
    
    // Get the collection name (usually "users" but check the model)
    const collectionName = User.collection.name;
    console.log(`📋 Using collection: ${collectionName}`);
    
    // Direct MongoDB update
    const result = await db.collection(collectionName).updateOne(
      { email: EMAIL.toLowerCase() },
      { $set: { role: "superadmin" } }
    );
    
    console.log(`\n📊 Update Result:`);
    console.log(`   Matched: ${result.matchedCount} document(s)`);
    console.log(`   Modified: ${result.modifiedCount} document(s)`);
    
    // Verify the update
    const updatedDoc = await db.collection(collectionName).findOne(
      { email: EMAIL.toLowerCase() },
      { projection: { email: 1, role: 1, firstName: 1, lastName: 1 } }
    );
    
    if (!updatedDoc) {
      console.error(`❌ User not found after update`);
      process.exit(1);
    }
    
    console.log(`\n✅ Verification:`);
    console.log(`   Email: ${updatedDoc.email}`);
    console.log(`   Role: ${updatedDoc.role}`);
    console.log(`   Name: ${updatedDoc.firstName || ''} ${updatedDoc.lastName || ''}`);
    
    if (updatedDoc.role === "superadmin") {
      console.log(`\n✅ SUCCESS: Role is now "superadmin" in MongoDB!`);
    } else {
      console.error(`\n❌ ERROR: Role is still "${updatedDoc.role}"`);
      process.exit(1);
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

forceUpdateRole();










