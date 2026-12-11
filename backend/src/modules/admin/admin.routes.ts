import { Router } from "express";
import { AdminController } from "./admin.controller";
import { protect, authorize } from "../../middleware/auth.middleware";

const router = Router();
const adminController = new AdminController();

// All routes require ADMIN role
router.use(protect, authorize("ADMIN"));

router.get("/claims", adminController.getAllClaims);
router.patch("/claims/:id/approve", adminController.approveClaim);
router.patch("/claims/:id/reject", adminController.rejectClaim);
router.post("/handover/:id/confirm", adminController.confirmHandover);

export default router;
