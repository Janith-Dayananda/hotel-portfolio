import { Router } from "express";
import { getPublicContent } from "../lib/content.js";
import { publicRouter as portfolio } from "./portfolio.js";

const router = Router();
router.use(portfolio);

// Everything the public page needs, in one call: published media only, in display order.
router.get("/content", async (req, res) => res.json(await getPublicContent()));
router.get("/media", async (req, res) => res.json({ media: (await getPublicContent()).media }));
router.get("/categories", async (req, res) =>
  res.json({ categories: (await getPublicContent()).categories }),
);
// The old URL is retained as an API alias but now serves only the Hotel PMS case study.
router.get(["/projects/hotel-pms", "/projects/mobixa"], async (req, res) => {
  const { project, settings } = await getPublicContent();
  res.json({ project, settings });
});

export default router;
