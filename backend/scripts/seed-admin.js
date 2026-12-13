/**
 * Create the first admin without inserting or changing portfolio content.
 * Usage: set MONGODB_URI, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD in backend/.env,
 * then run `npm run seed:admin` from the repository root.
 */
import path from "node:path";
import { config } from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { Admin } from "../models/Admin.js";

config({ path: path.join(import.meta.dirname, "..", ".env") });

function targetDatabase(uri) {
  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("MONGODB_URI must be a valid MongoDB connection URL.");
  }
  if (!["mongodb:", "mongodb+srv:"].includes(parsed.protocol)) {
    throw new Error("MONGODB_URI must use mongodb:// or mongodb+srv://.");
  }
  return decodeURIComponent(parsed.pathname.slice(1));
}

async function main() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Admin";

  if (!uri) throw new Error("MONGODB_URI is required in backend/.env.");
  if (targetDatabase(uri) !== "hotel_portfolio") {
    throw new Error("Refusing to initialize admin: MONGODB_URI must target the hotel_portfolio database.");
  }
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) {
    throw new Error("AUTH_SECRET must be at least 32 characters in backend/.env.");
  }
  if (!email || !password) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required in backend/.env.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("ADMIN_EMAIL must be a valid email address.");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");

  try {
    const connection = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    if (connection.connection.name !== "hotel_portfolio") {
      throw new Error("Connected database is not hotel_portfolio; refusing to create an admin.");
    }

    const count = await Admin.countDocuments();
    if (count > 0) {
      const matching = await Admin.exists({ email });
      if (matching) console.log("That admin already exists. No account or password was changed.");
      else throw new Error("An admin account already exists. No additional account was created.");
      return;
    }

    await Admin.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
    console.log("Created the first admin account. No portfolio content was seeded.");
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Admin initialization failed.");
  process.exitCode = 1;
});
