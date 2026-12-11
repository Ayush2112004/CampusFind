import { Request, Response } from "express";
import { MatchingService } from "./matching.service";

export class MatchingController {
  private matchingService = new MatchingService();

  findMatches = async (req: Request, res: Response) => {
    try {
      const lostItemId = req.params.itemId;
      const matches = await this.matchingService.findMatchesForLostItem(lostItemId);
      res.status(200).json({ success: true, data: matches });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };
}
