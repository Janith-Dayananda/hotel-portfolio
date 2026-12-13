import mongoose, { Schema } from "mongoose";
// One collection for everything the admin can add to the home page. Existing MongoDB image data
// remains supported while new image uploads are stored in Cloudinary.
const PortfolioItemSchema = new Schema(
  {
    siteKey: { type: String, required: true, default: "hotel-pms", index: true },
    kind: { type: String, required: true, enum: ["client", "gallery", "testimonial", "video", "voice", "screen"], index: true },
    title: String,
    name: String,
    shop: String,
    text: String,
    rating: Number,
    device: { type: String, enum: ["pc", "tab", "mobile"] },
    galleryType: { type: String, enum: ["system", "shop"] },
    youtube: String,
    steps: [String],
    image: {
      data: Buffer,
      contentType: String,
      url: String,
      publicId: String,
      resourceType: String,
    },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export const PortfolioItem =
  mongoose.models.PortfolioItem || mongoose.model("PortfolioItem", PortfolioItemSchema);
