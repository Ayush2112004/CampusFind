import { Router } from "express";
import { MatchingController } from "./matching.controller";
import { protect } from "../../middleware/auth.middleware";

const router = Router();
const matchingController = new MatchingController();

router.get("/:itemId", protect, matchingController.findMatches);

export default router;
