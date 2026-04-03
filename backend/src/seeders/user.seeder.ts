import "dotenv/config";
import mongoose from "mongoose";
import { User } from "../models/user.model";
import { appConfig } from "../config/app.config";

const seedUsers = async () => {
  try {
    await mongoose.connect(appConfig.MONGO_URI);
    console.log("Connected to MongoDB");

    // Clear existing users
    await User.deleteMany({});
    console.log("Cleared existing users");

    // Create seed users
    await User.create([
      {
        firstName: "John",
        lastName: "Doe",
        email: "john@example.com",
        password: "Password123",
      },
      {
        firstName: "Jane",
        lastName: "Smith",
        email: "jane@example.com",
        password: "Password123",
      },
    ]);

    console.log("✅ Seed users created successfully");
    console.log("📧 john@example.com / Password123");
    console.log("📧 jane@example.com / Password123");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
};

seedUsers();
