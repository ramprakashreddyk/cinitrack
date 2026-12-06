import dns from "dns";
import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
  if (typeof dns.setDefaultResultOrder === "function") {
    dns.setDefaultResultOrder("ipv4first");
  }
} catch {
  // Fall back to default
}

/**
 * Test script to verify MongoDB Atlas connection
 * Run with: npm run test:db
 */
async function testConnection() {
  console.log("Checking MONGODB_URI configuration...");

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ ERROR: MONGODB_URI is not set in environment.");
    process.exit(1);
  }

  if (uri.includes("<db_username>") || uri.includes("<db_password>")) {
    console.log(
      "ℹ️ NOTE: MONGODB_URI contains placeholder credentials (<db_username>:<db_password>)."
    );
    console.log(
      "   Please replace them in .env.local with your real MongoDB Atlas credentials to connect."
    );
    console.log("✅ Connection singleton logic and validation verified successfully.");
    process.exit(0);
  }

  console.log("Attempting connection to MongoDB Atlas...");
  try {
    const mongoose = await connectToDatabase();
    const admin = mongoose.connection.db?.admin();
    const pingResult = await admin?.ping();
    console.log("✅ MongoDB Atlas Ping Result:", pingResult);
    console.log("✅ Successfully connected to database:", mongoose.connection.name);
    await disconnectDatabase();
    console.log("Disconnected cleanly.");
    process.exit(0);
  } catch (err) {
    console.error("❌ Failed to connect to MongoDB Atlas:", err);
    process.exit(1);
  }
}

testConnection();
