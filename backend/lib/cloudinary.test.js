import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { cloudinarySignature, createCloudinaryUploadSignature, verifyCloudinaryUpload } from "./cloudinary.js";

const envKeys = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
const originalEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
afterEach(() => {
  for (const key of envKeys) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

function setCloudinaryEnv() {
  process.env.CLOUDINARY_CLOUD_NAME = "example-cloud";
  process.env.CLOUDINARY_API_KEY = "test-key";
  process.env.CLOUDINARY_API_SECRET = "test-secret";
}

function uploadResponse(overrides = {}) {
  const upload = {
    public_id: "mobixa-123e4567-e89b-42d3-a456-426614174000",
    resource_type: "image",
    format: "png",
    bytes: 42,
    version: 123,
    secure_url:
      "https://res.cloudinary.com/example-cloud/image/upload/v123/mobixa-123e4567-e89b-42d3-a456-426614174000.png",
    ...overrides,
  };
  upload.signature = cloudinarySignature(
    { public_id: upload.public_id, version: upload.version },
    "test-secret",
  );
  return upload;
}

test("verifies Cloudinary's signed upload response and returns safe asset metadata", () => {
  setCloudinaryEnv();
  const upload = uploadResponse();
  assert.deepEqual(
    verifyCloudinaryUpload(upload, "image", upload.public_id),
    {
      url: upload.secure_url,
      publicId: upload.public_id,
      resourceType: "image",
      format: "png",
      bytes: 42,
    },
  );
});

test("new signed uploads use Hotel Portfolio IDs while legacy Mobixa IDs remain verifiable", () => {
  setCloudinaryEnv();
  const params = createCloudinaryUploadSignature("image");
  assert.match(params.publicId, /^hotel-portfolio-[\da-f-]{36}$/i);
  const publicId = "hotel-portfolio-123e4567-e89b-42d3-a456-426614174000";
  const hotelUpload = uploadResponse({
    public_id: publicId,
    secure_url: `https://res.cloudinary.com/example-cloud/image/upload/v123/${publicId}.png`,
  });
  assert.equal(verifyCloudinaryUpload(hotelUpload, "image", publicId).publicId, publicId);
  const oldUpload = uploadResponse();
  assert.equal(verifyCloudinaryUpload(oldUpload, "image", oldUpload.public_id).publicId, oldUpload.public_id);
  assert.throws(() => verifyCloudinaryUpload(uploadResponse({ public_id: "untrusted-item" }), "image", "untrusted-item"));
});

test("generates Cloudinary-compatible SHA-1 signatures", () => {
  assert.equal(
    cloudinarySignature(
      {
        timestamp: 1315060510,
        public_id: "sample_image",
        eager: "w_400,h_300,c_pad|w_260,h_200,c_crop",
      },
      "abcd",
    ),
    "bfd09f95f331f558cbd1320e67aa8d488770583e",
  );
});

test("rejects altered, unexpected, or unsigned Cloudinary upload responses", () => {
  setCloudinaryEnv();
  const upload = uploadResponse();
  assert.throws(() => verifyCloudinaryUpload({ ...upload, bytes: 0 }, "image", upload.public_id));
  assert.throws(() => verifyCloudinaryUpload(upload, "video", upload.public_id));
  assert.throws(() =>
    verifyCloudinaryUpload(
      { ...upload, secure_url: "https://attacker.example/file.png" },
      "image",
      upload.public_id,
    ),
  );
  assert.throws(() =>
    verifyCloudinaryUpload(
      { ...upload, signature: "0".repeat(40) },
      "image",
      upload.public_id,
    ),
  );
});
