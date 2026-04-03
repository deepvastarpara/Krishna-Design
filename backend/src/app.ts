import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import { appConfig } from "./config/app.config";

import authRoutes from "./routes/auth.routes";
import partyRoutes from "./routes/party.routes";
import productRoutes from "./routes/product.routes";
import invoiceRoutes from "./routes/invoice.routes";
import userRoutes from "./routes/user.routes";

import { errorHandler } from "./middlewares/error.middleware";

const app = express();

/* =========================
Security Middleware
========================= */

app.use(helmet());

/* =========================
Core Middleware
========================= */

app.use(
  cors({
    origin: appConfig.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* =========================
API Routes
========================= */

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/parties", partyRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/invoices", invoiceRoutes);
app.use("/api/v1/user", userRoutes);

/* =========================
Health Check
========================= */

app.get("/health", (_, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
  });
});

/* =========================
404 Handler
========================= */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

/* =========================
Global Error Handler
========================= */

app.use(errorHandler);

export default app;
