import express from "express";
import publicRoutes from "./routes/public.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import { errorHandler } from "./lib/api.js";
import { UPLOAD_DIR } from "./lib/storage.js";

const app = express();
app.disable("x-powered-by");
// Production hosts terminate TLS and provide one trusted proxy hop. Keep local requests untrusted.
app.set("trust proxy", process.env.NODE_ENV === "production" ? 1 : false);

app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  });
  if (process.env.NODE_ENV === "production" && req.secure) {
    res.set("Strict-Transport-Security", "max-age=31536000");
  }
  next();
});
app.use(express.json({ limit: "200kb" }));

const publicSiteUrl = () => {
  try {
    const url = new URL(process.env.SITE_URL);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return "";
    return url.origin;
  } catch {
    return "";
  }
};

app.get("/robots.txt", (req, res) =>
  res
    .type("text/plain")
    .send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n${publicSiteUrl() ? `Sitemap: ${publicSiteUrl()}/sitemap.xml\n` : ""}`,
    ),
);
app.get("/sitemap.xml", (req, res) =>
  publicSiteUrl() ? res
    .type("application/xml")
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${publicSiteUrl()}/</loc><changefreq>weekly</changefreq><priority>1</priority></url><url><loc>${publicSiteUrl()}/case-study</loc><changefreq>monthly</changefreq><priority>0.7</priority></url></urlset>\n`,
    ) : res.status(404).type("text/plain").send("Sitemap is unavailable until SITE_URL is configured.\n"),
);

app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "7d", index: false }));
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", publicRoutes);
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

app.use(errorHandler);

export default app;
