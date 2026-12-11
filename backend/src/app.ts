import express from "express";
import cors from "cors";
import helmet from "helmet";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

export const prisma = new PrismaClient();
const app = express();

import path from "path";

app.use(cors());
app.use(helmet({ crossOriginResourcePolicy: false })); // allow images to be loaded
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date() });
});

import authRoutes from "./modules/auth/auth.routes";
import itemRoutes from "./modules/items/items.routes";
import claimRoutes from "./modules/claims/claims.routes";
import verificationRoutes from "./modules/verification/verification.routes";
import matchingRoutes from "./modules/matching/matching.routes";
import adminRoutes from "./modules/admin/admin.routes";

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/verification", verificationRoutes);
app.use("/api/matching", matchingRoutes);
app.use("/api/admin", adminRoutes);
// app.use("/api/users", userRoutes);
// app.use("/api/admin", adminRoutes);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
    errorCode: err.errorCode || "INTERNAL_ERROR"
  });
});

export default app;
