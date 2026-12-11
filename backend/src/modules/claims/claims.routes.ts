import { Router } from "express";
import { ClaimsController } from "./claims.controller";
import { protect } from "../../middleware/auth.middleware";

const router = Router();
const claimsController = new ClaimsController();

router.get("/", protect, claimsController.getUserClaims);
router.get("/:id", protect, claimsController.getClaimById);
router.post("/:itemId", protect, claimsController.submitClaim);

export default router;
