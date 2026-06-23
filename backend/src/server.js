require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const productRoutes = require("./Routes/product.route");

// Fail immediately if DB is down — don't queue queries for 10 seconds
mongoose.set("bufferCommands", false);

const app = express();
const PORT = process.env.PORT || 5000;

const clientDist = path.resolve(__dirname, "../../frontend/dist");
const indexHtml = path.join(clientDist, "index.html");
const hasFrontendBuild = fs.existsSync(indexHtml);

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    frontend: hasFrontendBuild ? "ready" : "missing — run npm run build",
  });
});

app.use("/api/products", productRoutes);

if (hasFrontendBuild) {
  app.use(express.static(clientDist));

  app.get("/", (_req, res) => {
    res.sendFile(indexHtml);
  });

  app.get("/{*splat}", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(indexHtml);
  });
} else {
  app.get("/", (_req, res) => {
    res.json({
      message: "Backend is running. Build frontend first: npm run build",
      api: "/api/products",
    });
  });
}

async function start() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing. Copy backend/.env.example to backend/.env");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log("MongoDB Connected");
  } catch (err) {
    console.error("\nMongoDB connection failed:", err.message);

    if (err.message.includes("querySrv")) {
      console.error("\nDNS cannot resolve mongodb+srv (common on Windows).");
      console.error("Fix option 1 — use LOCAL MongoDB in backend/.env:");
      console.error("  MONGODB_URI=mongodb://127.0.0.1:27017/codevector");
      console.error("Fix option 2 — in Atlas, use STANDARD connection string (not srv):");
      console.error("  Atlas → Connect → Drivers → copy mongodb://... string");
    } else {
      console.error("Check MONGODB_URI in backend/.env");
      console.error("Atlas: Network Access → allow 0.0.0.0/0");
    }

    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    if (hasFrontendBuild) {
      console.log(`Frontend served from: ${clientDist}`);
    }
  });
}

start();
