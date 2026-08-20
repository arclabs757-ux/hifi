/**
 * HIFI ONE - High-Level Production Express Server
 * Serves Real-Time Procurement Aggregation & Tender Specification Engines
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { aggregatorEngine } from "./server/tenderAggregator";
import { extractTenderSpecifications } from "./server/specExtractor";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Route: Health check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      engine: "HIFI ONE Real-Time Procurement Aggregator v2.0",
    });
  });

  // API Route: Real Live Scraped Tenders (Zero Samples, 100% Real-Time Live Fetched)
  app.get("/api/tenders/live-scrape", async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === "true" || req.query.force === "true";
      const result = await aggregatorEngine.getRealLiveTenders(forceRefresh);
      res.json(result);
    } catch (err: any) {
      console.error("Live scraper API error:", err);
      res.status(500).json({ success: false, error: err.message, tenders: [], count: 0 });
    }
  });

  // API Route: Dynamic Live Document & Specification Extraction Engine
  app.post("/api/tenders/extract-specifications", async (req, res) => {
    try {
      const payload = await extractTenderSpecifications(req.body);
      res.json({ success: true, payload });
    } catch (err: any) {
      console.error("Error extracting specifications dynamically:", err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HIFI ONE Live Aggregator Server running on http://localhost:${PORT}`);
  });
}

startServer();
