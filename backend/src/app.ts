import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import routes from "./routes.js";

const app = express();

// Security
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({
  origin: "*",
  credentials: true,
}));

// Webhook route needs raw body (must be before JSON parser)
app.use("/api/payments/webhook", express.raw({ type: "application/json" }));

// Body parsing for all other routes
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use("/uploads", express.static(path.join(process.cwd(), env.UPLOAD_DIR)));

// API routes
app.use("/api", routes);

// Error handler
app.use(errorHandler);

export default app;
