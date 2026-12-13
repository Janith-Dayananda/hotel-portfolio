import crypto from "node:crypto";
import { ApiError } from "./api.js";

const IMAGE_FORMATS = ["jpg", "jpeg", "png", "webp"];
const VIDEO_FORMATS = ["mp4", "webm"];

function config() {
  let cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  let apiKey = process.env.CLOUDINARY_API_KEY;
  let apiSecret = process.env.CLOUDINARY_API_SECRET;

  if ((!cloudName || !apiKey || !apiSecret) && process.env.CLOUDINARY_URL) {
    try {
      const url = new URL(process.env.CLOUDINARY_URL);
      if (url.protocol === "cloudinary:") {
        cloudName ||= url.hostname;
        apiKey ||= decodeURIComponent(url.username);
        apiSecret ||= decodeURIComponent(url.password);
      }
    } catch {
      throw new ApiError(503, "Cloudinary configuration is invalid");
    }
  }

  if (!cloudName || !apiKey || !apiSecret) {
    throw new ApiError(503, "Cloudinary is not configured on the server");
  }
  return { cloudName, apiKey, apiSecret };
}

export function cloudinarySignature(params, apiSecret) {
  const canonical = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${String(value)}`)
    .join("&");
  return crypto.createHash("sha1").update(`${canonical}${apiSecret}`).digest("hex");
}

function uploadParams(resourceType, publicId) {
  const timestamp = Math.floor(Date.now() / 1000);
  const allowedFormats = resourceType === "image" ? IMAGE_FORMATS : VIDEO_FORMATS;
  const params = {
    allowed_formats: allowedFormats.join(","),
    overwrite: false,
    public_id: publicId,
    timestamp,
  };
  return { params, timestamp };
}

export function createCloudinaryUploadSignature(resourceType) {
  if (resourceType !== "image" && resourceType !== "video") {
    throw new ApiError(400, "Unsupported upload type");
  }
  const { cloudName, apiKey, apiSecret } = config();
  const publicId = `hotel-portfolio-${crypto.randomUUID()}`;
  const { params } = uploadParams(resourceType, publicId);
  return {
    cloudName,
    apiKey,
    resourceType,
    publicId,
    ...params,
    signature: cloudinarySignature(params, apiSecret),
  };
}

function verifiedUpload(upload, expectedType, expectedPublicId, cloud) {
  const allowedFormats = expectedType === "image" ? IMAGE_FORMATS : VIDEO_FORMATS;
  if (
    !/^(?:hotel-portfolio|mobixa)-[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(expectedPublicId) ||
    !upload ||
    upload.resource_type !== expectedType ||
    upload.public_id !== expectedPublicId ||
    !Number.isInteger(Number(upload.version)) ||
    !Number.isSafeInteger(Number(upload.bytes)) ||
    Number(upload.bytes) < 1 ||
    !allowedFormats.includes(String(upload.format || "").toLowerCase()) ||
    typeof upload.signature !== "string"
  ) {
    throw new ApiError(400, "Cloudinary returned invalid upload details");
  }

  const expectedSignature = cloudinarySignature(
    { public_id: upload.public_id, version: upload.version },
    cloud.apiSecret,
  );
  const actual = Buffer.from(upload.signature, "hex");
  const expected = Buffer.from(expectedSignature, "hex");
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    throw new ApiError(400, "Cloudinary upload signature could not be verified");
  }

  let url;
  try {
    url = new URL(upload.secure_url);
  } catch {
    throw new ApiError(400, "Cloudinary returned an invalid media URL");
  }
  let urlPath;
  try {
    urlPath = decodeURIComponent(url.pathname);
  } catch {
    throw new ApiError(400, "Cloudinary returned an invalid media URL");
  }
  const expectedPath = `/${cloud.cloudName}/${expectedType}/upload/`;
  const format = String(upload.format || "").toLowerCase();
  if (
    url.protocol !== "https:" ||
    url.hostname !== "res.cloudinary.com" ||
    !urlPath.startsWith(expectedPath) ||
    !urlPath.endsWith(`/${upload.public_id}.${format}`)
  ) {
    throw new ApiError(400, "Cloudinary returned an unexpected media URL");
  }

  return {
    url: upload.secure_url,
    publicId: upload.public_id,
    resourceType: expectedType,
    format,
    bytes: Number(upload.bytes),
  };
}

export function verifyCloudinaryUpload(upload, expectedType, expectedPublicId) {
  return verifiedUpload(upload, expectedType, expectedPublicId, config());
}

export async function uploadImageBuffer(buffer, contentType, publicId) {
  const cloud = config();
  const { params } = uploadParams("image", publicId);
  const signature = cloudinarySignature(params, cloud.apiSecret);
  const form = new FormData();
  form.append("file", new Blob([buffer], { type: contentType }), `${publicId}.${contentType.split("/")[1]}`);
  form.append("api_key", cloud.apiKey);
  form.append("signature", signature);
  for (const [key, value] of Object.entries(params)) form.append(key, String(value));

  let response;
  try {
    response = await fetch(`https://api.cloudinary.com/v1_1/${cloud.cloudName}/image/upload`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new ApiError(502, "Could not connect to Cloudinary");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("[cloudinary] image upload failed", result?.error?.message || response.status);
    throw new ApiError(502, "Cloudinary could not store the image");
  }
  try {
    return verifiedUpload(result, "image", publicId, cloud);
  } catch (err) {
    try {
      await deleteCloudinaryAsset(publicId, "image");
    } catch (cleanupErr) {
      console.error("[cloudinary] failed to clean up an unverified image", cleanupErr.message);
    }
    throw err;
  }
}

export async function deleteCloudinaryAsset(publicId, resourceType = "image") {
  if (!publicId || !["image", "video"].includes(resourceType)) {
    throw new ApiError(400, "Cloudinary asset details are invalid");
  }
  const cloud = config();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { invalidate: true, public_id: publicId, timestamp };
  const form = new URLSearchParams({
    api_key: cloud.apiKey,
    ...Object.fromEntries(Object.entries(params).map(([key, value]) => [key, String(value)])),
    signature: cloudinarySignature(params, cloud.apiSecret),
  });

  let response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloud.cloudName}/${resourceType}/destroy`,
      { method: "POST", body: form, signal: AbortSignal.timeout(10000) },
    );
  } catch {
    throw new ApiError(502, "Could not connect to Cloudinary to delete the media");
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !["ok", "not found"].includes(result?.result)) {
    console.error("[cloudinary] asset deletion failed", result?.error?.message || response.status);
    throw new ApiError(502, "Cloudinary could not delete the media");
  }
}
