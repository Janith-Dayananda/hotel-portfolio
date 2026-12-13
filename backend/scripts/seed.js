// Creates the first admin account and the default content. Safe to run more than once.
// Usage: npm run seed
import path from "node:path";
import { config } from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { Admin } from "../models/Admin.js";
import { Project } from "../models/Project.js";
import { Settings } from "../models/Settings.js";
import { Category } from "../models/Category.js";
import { DEFAULT_CATEGORY_NAMES, DEFAULT_PROJECT, DEFAULT_SETTINGS } from "../lib/defaults.js";
import { slugify } from "../lib/media-utils.js";
config({ path: path.join(import.meta.dirname, "..", ".env") });
async function main() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Admin";
  if (!uri) throw new Error("MONGODB_URI is missing. Fill in backend/.env first.");
  if (!email || !password) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required in backend/.env.");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  if (mongoose.connection.name !== "hotel_portfolio") {
    await mongoose.disconnect();
    throw new Error("Refusing to seed: the connected database is not hotel_portfolio.");
  }
  if (await Admin.exists({})) {
    await mongoose.disconnect();
    console.log("An administrator already exists. No account, password, or content was changed; use the existing CMS.");
    return;
  }
  await Admin.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
  console.log(`Created admin ${email}.`);
  if (!(await Project.exists({ slug: "hotel-pms" }))) {
    await Project.create({ slug: "hotel-pms", ...DEFAULT_PROJECT });
    console.log("Created the default Hotel PMS case-study content.");
  }
  if (!(await Settings.exists({ key: "hotel-pms" }))) {
    await Settings.create({ key: "hotel-pms", ...DEFAULT_SETTINGS });
    console.log("Created default Hotel PMS site settings.");
  }
  if ((await Category.countDocuments({ siteKey: "hotel-pms" })) === 0) {
    await Category.insertMany(
      DEFAULT_CATEGORY_NAMES.map((n, i) => ({ siteKey: "hotel-pms", name: n, slug: `hotel-${slugify(n)}`, displayOrder: i, isVisible: true })),
    );
    console.log("Created default gallery categories.");
  }
  await mongoose.disconnect();
  console.log("Done. Start the app with `npm run dev` and sign in at /admin/login.");
}
main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
