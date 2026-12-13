// Entry point. Locally: `npm start` serves the API and the built frontend on one port.
// On Vercel: the Express app is exported and Vercel handles the static frontend itself.
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import express from "express";

// Settings live in backend/.env (copy backend/.env.example). Must load before the app is imported.
dotenv.config({ path: path.join(import.meta.dirname, "backend", ".env") });
const { default: app } = await import("./backend/app.js");
const { connectDb } = await import("./backend/lib/db.js");

const dist = path.join(import.meta.dirname, "frontend", "dist");
if (!process.env.VERCEL && fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("/{*splat}", (req, res) => res.sendFile(path.join(dist, "index.html"))); // client-side routes
}

if (!process.env.VERCEL) {
  const port = process.env.PORT || 5000;
  if (process.env.LOCAL_STARTUP === "1") {
    try {
      const m = await connectDb();
      const server = app.listen(port, "127.0.0.1", () => {
        console.log(`Server running on port ${port}`);
        console.log(`MongoDB connected (db: ${m.connection.name})`);
        if (process.send) process.send({ type: "ready" });
      });
      const shutdown = () => server.close(() => process.exit(0));
      process.once("SIGINT", shutdown);
      process.once("SIGTERM", shutdown);
    } catch (e) {
      console.error(`MongoDB connection FAILED: ${e.message}`);
      process.exitCode = 1;
    }
  } else {
    if (process.env.NODE_ENV === "production") {
      try {
        const m = await connectDb();
        app.listen(port, () => {
          console.log(`Server running on port ${port}`);
          console.log(`MongoDB connected (db: ${m.connection.name})`);
        });
      } catch {
        console.error("MongoDB connection FAILED; production server was not started.");
        process.exitCode = 1;
      }
    } else {
      app.listen(port, () => {
        console.log(`Server running on port ${port}`);
        connectDb()
          .then((m) => console.log(`MongoDB connected (db: ${m.connection.name})`))
          .catch(() => console.error("MongoDB connection FAILED."));
      });
    }
  }
}

export default app;
