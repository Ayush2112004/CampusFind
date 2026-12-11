import { Request, Response } from "express";
import { ClaimsService } from "./claims.service";

export class ClaimsController {
  private claimsService = new ClaimsService();

  getUserClaims = async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.id;
      const claims = await this.claimsService.getUserClaims(userId);
      res.status(200).json({ success: true, data: claims });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  getClaimById = async (req: Request, res: Response) => {
    try {
      const claim = await this.claimsService.getClaimById(req.params.id);
      res.status(200).json({ success: true, data: claim });
    } catch (error: any) {
      res.status(404).json({ success: false, message: error.message });
    }
  };

  submitClaim = async (req: Request, res: Response) => {
    try {
      const claimantId = (req as any).user?.id;
      const itemId = req.params.itemId || req.params.id; // Just in case
      
      if (!itemId || itemId === 'undefined') {
        throw new Error(`Invalid itemId provided: ${itemId}`);
      }
      
      const claim = await this.claimsService.createClaim(itemId, claimantId);
      res.status(201).json({ success: true, data: claim });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };
}
