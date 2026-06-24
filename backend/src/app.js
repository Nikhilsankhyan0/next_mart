/**
 * NexMart Backend — Express App
 * All middleware, CORS, routes configured here.
 */

const express = require("express");
const cors    = require("cors");
const helmet  = require("helmet");
const morgan  = require("morgan");
const path    = require("path");
require("dotenv").config();

const { errorHandler, notFound } = require("./middleware/error");
const { generalLimiter }         = require("./middleware/rateLimiter");

const app = express();

// ── Security headers ──────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false,
}));

// ── CORS — allow frontend on 5173 and any localhost ──────────
app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (like mobile apps, Postman)
    if (!origin) return cb(null, true);
    // Allow localhost on any port
    if (origin.includes("localhost") || origin.includes("127.0.0.1")) {
      return cb(null, true);
    }
    // Allow configured frontend URL
    if (origin === (process.env.FRONTEND_URL || "http://localhost:5173")) {
      return cb(null, true);
    }
    cb(null, true); // Allow all in development
  },
  credentials: true,
  methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type","Authorization"],
}));

app.options("*", cors()); // Handle preflight for all routes

// ── Logging ───────────────────────────────────────────────────
if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}

// ── Body parsers ──────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ── Serve uploaded images ─────────────────────────────────────
const uploadDir = path.join(process.cwd(), process.env.UPLOAD_DIR || "uploads");
app.use("/uploads", express.static(uploadDir, { maxAge: "7d" }));

// ── Rate limiting ─────────────────────────────────────────────
app.use("/api", generalLimiter);

// ── Routes ────────────────────────────────────────────────────
const v1 = express.Router();
v1.use("/auth",            require("./routes/auth"));
v1.use("/seller/auth",     require("./routes/sellerAuth"));
v1.use("/products",        require("./routes/products"));
v1.use("/cart",            require("./routes/cart"));
v1.use("/orders",          require("./routes/orders"));
v1.use("/recommendations", require("./routes/recommendations"));
v1.use("/analytics",       require("./routes/analytics"));

v1.get("/health", (req, res) => {
  res.json({
    success: true,
    service: "NexMart API",
    version: "1.0.0",
    status:  "online",
    env:     process.env.NODE_ENV || "development",
    time:    new Date().toISOString(),
  });
});

app.use("/api/v1", v1);

app.get("/", (req, res) => {
  res.json({ name: "NexMart API", docs: "/api/v1/health" });
});

// ── Error handlers (must be last) ────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
