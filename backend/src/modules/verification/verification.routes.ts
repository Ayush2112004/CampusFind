import { Router } from "express";
import { VerificationController } from "./verification.controller";
import { protect } from "../../middleware/auth.middleware";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure Multer for local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../../../../uploads/documents");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `doc-${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

const router = Router();
const verificationController = new VerificationController();

router.post("/:claimId/documents", protect, upload.single("document"), verificationController.uploadDocument);
router.post("/:claimId/verify", protect, verificationController.submitVerification);
router.get("/:claimId", protect, verificationController.getVerificationStatus);

export default router;
