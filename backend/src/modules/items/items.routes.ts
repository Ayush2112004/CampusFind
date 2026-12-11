import { Router } from "express";
import { ItemsController } from "./items.controller";
import { protect, authorize } from "../../middleware/auth.middleware";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure Multer for local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../../../../uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

const router = Router();
const itemsController = new ItemsController();

router.get("/", itemsController.getAllItems);
router.get("/:id", itemsController.getItemById);

router.post("/lost", protect, upload.array("images", 5), itemsController.reportLostItem);
router.post("/found", protect, upload.array("images", 5), itemsController.reportFoundItem);

export default router;
