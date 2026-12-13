import { Router } from "express";
import { ApiError, isObjectId, parseBody } from "../lib/api.js";
import { connectDb } from "../lib/db.js";
import { toMediaDTO } from "../lib/dto.js";
import {
  mediaCreateSchema,
  mediaUpdateSchema,
  mediaUploadFinalizeSchema,
  mediaUploadSignatureSchema,
  reorderSchema,
} from "../lib/validators.js";
import { logActivity } from "../lib/activity.js";
import { categoryNameMap, listCategories, listMedia } from "../lib/admin-data.js";
import { fileKind, removeUpload } from "../lib/storage.js";
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES } from "../lib/constants.js";
import { parseVideoUrl, youtubeThumb } from "../lib/media-utils.js";
import {
  createCloudinaryUploadSignature,
  deleteCloudinaryAsset,
  verifyCloudinaryUpload,
} from "../lib/cloudinary.js";
import { Category } from "../models/Category.js";
import { Media } from "../models/Media.js";

const router = Router();
const SITE_KEY = "hotel-pms";

router.get("/", async (req, res) => {
  const [media, categories] = await Promise.all([listMedia(), listCategories()]);
  res.json({ media, categories });
});

async function vimeoThumbnail(url) {
  try {
    const res = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return "";
    const data = await res.json();
    return data.thumbnail_url?.startsWith("https://") ? data.thumbnail_url : "";
  } catch {
    return "";
  }
}

router.post("/", async (req, res) => {
  const body = parseBody(req, mediaCreateSchema);
  await connectDb();

  if (body.categoryId) {
    if (!isObjectId(body.categoryId) || !(await Category.exists({ _id: body.categoryId, siteKey: SITE_KEY }))) {
      throw new ApiError(400, "Choose an existing category");
    }
  }

  const last = await Media.findOne({ siteKey: SITE_KEY }).sort({ displayOrder: -1 }).select("displayOrder").lean();
  const displayOrder = (last?.displayOrder ?? -1) + 1;

  const parsed = parseVideoUrl(body.url);
  if (!parsed) throw new ApiError(400, "Only YouTube and Vimeo links are supported");
  const thumbnailUrl =
    body.thumbnailUrl ||
    (parsed.source === "youtube" ? youtubeThumb(parsed.externalId) : await vimeoThumbnail(body.url));
  const doc = await Media.create({
    siteKey: SITE_KEY,
    title: body.title,
    caption: body.caption,
    type: "video",
    source: parsed.source,
    url: body.url,
    externalId: parsed.externalId,
    thumbnailUrl,
    categoryId: body.categoryId,
    status: body.status,
    displayOrder,
  });

  await logActivity(req.admin.email, "media-created", "media", String(doc._id), `${doc.type}: ${doc.title}`);
  res.status(201).json({ media: toMediaDTO(doc.toObject(), await categoryNameMap()) });
});

router.post("/upload-signature", async (req, res) => {
  const { type } = parseBody(req, mediaUploadSignatureSchema);
  res.json(createCloudinaryUploadSignature(type));
});

// The browser uploads directly to Cloudinary so Vercel never has to proxy large video files.
router.post("/upload", async (req, res) => {
  const body = parseBody(req, mediaUploadFinalizeSchema);
  if (fileKind(body.originalFilename) !== body.type) {
    throw new ApiError(400, "The selected file type does not match the upload");
  }
  const uploaded = verifyCloudinaryUpload(body.upload, body.type, body.upload.public_id);
  const maxBytes = body.type === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (uploaded.bytes > maxBytes) {
    await deleteCloudinaryAsset(uploaded.publicId, uploaded.resourceType);
    throw new ApiError(400, body.type === "image" ? "Images can be up to 10 MB" : "Videos can be up to 100 MB");
  }

  let doc;
  try {
    await connectDb();
    const last = await Media.findOne({ siteKey: SITE_KEY }).sort({ displayOrder: -1 }).select("displayOrder").lean();
    const thumbnailUrl =
      body.type === "image"
        ? uploaded.url
        : uploaded.url.replace("/video/upload/", "/video/upload/so_0,f_jpg/").replace(/\.(mp4|webm)$/i, ".jpg");
    doc = await Media.create({
      siteKey: SITE_KEY,
      title: body.title,
      type: body.type,
      source: "cloudinary",
      url: uploaded.url,
      fileName: body.originalFilename,
      cloudinaryPublicId: uploaded.publicId,
      cloudinaryResourceType: uploaded.resourceType,
      thumbnailUrl,
      bytes: uploaded.bytes,
      displayOrder: (last?.displayOrder ?? -1) + 1,
    });
  } catch (err) {
    try {
      await deleteCloudinaryAsset(uploaded.publicId, uploaded.resourceType);
    } catch (cleanupErr) {
      console.error("[cloudinary] failed to clean up an unrecorded upload", cleanupErr.message);
    }
    throw err;
  }

  await logActivity(req.admin.email, "media-created", "media", String(doc._id), `${doc.type}: ${doc.title}`);
  res.status(201).json({ media: toMediaDTO(doc.toObject(), await categoryNameMap()) });
});

// Declared before "/:id" so "reorder" is not read as an id.
router.patch("/reorder", async (req, res) => {
  const { ids } = parseBody(req, reorderSchema);
  if (!ids.every(isObjectId)) throw new ApiError(400, "Invalid item id");
  await connectDb();
  await Media.bulkWrite(
    ids.map((id, index) => ({ updateOne: { filter: { _id: id, siteKey: SITE_KEY }, update: { displayOrder: index } } })),
  );
  await logActivity(req.admin.email, "media-reordered", "media", "", `${ids.length} items`);
  res.json({ ok: true });
});

router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new ApiError(404, "Media not found");
  const patch = parseBody(req, mediaUpdateSchema);
  await connectDb();

  const media = await Media.findOne({ _id: id, siteKey: SITE_KEY });
  if (!media) throw new ApiError(404, "Media not found");

  const nextStatus = patch.status ?? media.status;
  const nextAlt = patch.altText ?? media.altText;
  if (nextStatus === "published" && media.type === "image" && !nextAlt.trim()) {
    throw new ApiError(400, "Add alt text before publishing this image");
  }
  if (patch.categoryId !== undefined && patch.categoryId !== null) {
    if (!isObjectId(patch.categoryId) || !(await Category.exists({ _id: patch.categoryId, siteKey: SITE_KEY }))) {
      throw new ApiError(400, "Choose an existing category");
    }
  }

  if (patch.title !== undefined) media.title = patch.title;
  if (patch.caption !== undefined) media.caption = patch.caption;
  if (patch.altText !== undefined) media.altText = patch.altText;
  if (patch.status !== undefined) media.status = patch.status;
  if (patch.categoryId !== undefined) media.categoryId = patch.categoryId || null;
  if (patch.thumbnailUrl !== undefined && media.type === "video" && patch.thumbnailUrl) {
    media.thumbnailUrl = patch.thumbnailUrl;
  }
  if (patch.isFeatured !== undefined) {
    if (patch.isFeatured) await Media.updateMany({ siteKey: SITE_KEY, _id: { $ne: media._id } }, { isFeatured: false });
    media.isFeatured = patch.isFeatured;
  }
  await media.save();

  const action = patch.status && patch.status !== "draft" ? `media-${patch.status}` : "media-updated";
  await logActivity(req.admin.email, action, "media", id, media.title);
  res.json({ media: toMediaDTO(media.toObject(), await categoryNameMap()) });
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (!isObjectId(id)) throw new ApiError(404, "Media not found");
  await connectDb();
  const media = await Media.findOne({ _id: id, siteKey: SITE_KEY });
  if (!media) throw new ApiError(404, "Media not found");

  // Remove the stored file first. Two attempts; if both fail the record is still removed
  // (so it disappears from the site) and the leftover file is logged for manual cleanup.
  let cleanupFailed = false;
  if (media.source === "cloudinary" && media.cloudinaryPublicId) {
    await deleteCloudinaryAsset(media.cloudinaryPublicId, media.cloudinaryResourceType || media.type);
  }
  if (media.source === "local" && media.fileName) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        await removeUpload(media.fileName);
        cleanupFailed = false;
        break;
      } catch {
        cleanupFailed = true;
      }
    }
  }

  await media.deleteOne();
  await logActivity(
    req.admin.email,
    "media-deleted",
    "media",
    id,
    cleanupFailed ? `${media.title} (file not removed: ${media.fileName})` : media.title,
  );
  res.json({ ok: true, cleanupFailed });
});

export default router;
