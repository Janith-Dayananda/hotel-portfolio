import { connectDb } from "./db.js";
import { Project } from "../models/Project.js";
import { Settings } from "../models/Settings.js";
import { Category } from "../models/Category.js";
import { Media } from "../models/Media.js";
import { ActivityLog } from "../models/ActivityLog.js";
const SITE_KEY = "hotel-pms";
import { toActivityDTO, toCategoryDTO, toMediaDTO, toProjectDTO, toSettingsDTO } from "./dto.js";
export async function listCategories() {
  await connectDb();
  const cats = await Category.find({ siteKey: SITE_KEY }).sort({ displayOrder: 1 }).lean();
  return cats.map(toCategoryDTO);
}
export async function categoryNameMap() {
  await connectDb();
  const cats = await Category.find({ siteKey: SITE_KEY }).lean();
  return new Map(cats.map((c) => [String(c._id), c.name]));
}
export async function listMedia() {
  await connectDb();
  const [cats, media] = await Promise.all([
    Category.find({ siteKey: SITE_KEY }).lean(),
    Media.find({ siteKey: SITE_KEY }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
  ]);
  const names = new Map(cats.map((c) => [String(c._id), c.name]));
  return media.map((m) => toMediaDTO(m, names));
}
export async function getProjectForEdit() {
  await connectDb();
  return toProjectDTO(await Project.findOne({ slug: SITE_KEY }).lean());
}
export async function getSettingsForEdit() {
  await connectDb();
  return toSettingsDTO(await Settings.findOne({ key: SITE_KEY }).lean());
}
export async function listActivity(limit = 100) {
  await connectDb();
  const rows = await ActivityLog.find().sort({ createdAt: -1 }).limit(limit).lean();
  return rows.map(toActivityDTO);
}
export async function getStats() {
  await connectDb();
  const [published, drafts, hidden, videos, categories, missingAlt] = await Promise.all([
    Media.countDocuments({ siteKey: SITE_KEY, status: "published" }),
    Media.countDocuments({ siteKey: SITE_KEY, status: "draft" }),
    Media.countDocuments({ siteKey: SITE_KEY, status: "hidden" }),
    Media.countDocuments({ siteKey: SITE_KEY, type: "video" }),
    Category.countDocuments({ siteKey: SITE_KEY }),
    Media.countDocuments({ siteKey: SITE_KEY, type: "image", $or: [{ altText: "" }, { altText: { $exists: false } }] }),
  ]);
  return { published, drafts, hidden, videos, categories, missingAlt };
}
