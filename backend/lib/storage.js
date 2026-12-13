import fs from "node:fs";
import path from "node:path";
import { ALLOWED_IMAGE_FORMATS, ALLOWED_VIDEO_FORMATS } from "./constants.js";

// Uploaded photos and videos live here and are served at /uploads.
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(import.meta.dirname, "..", "..", "uploads");

const extOf = (name) => path.extname(name).slice(1).toLowerCase();

export const fileKind = (name) => {
  const ext = extOf(name);
  if (ALLOWED_IMAGE_FORMATS.includes(ext)) return "image";
  if (ALLOWED_VIDEO_FORMATS.includes(ext)) return "video";
  return null;
};

/** Deletes a stored file. A file that is already gone counts as success. */
export const removeUpload = (fileName) =>
  fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(fileName))).catch((err) => {
    if (err.code !== "ENOENT") throw err;
  });
