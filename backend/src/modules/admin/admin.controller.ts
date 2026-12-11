import { Request, Response } from "express";
import { AdminService } from "./admin.service";

export class AdminController {
  private adminService = new AdminService();

  getAllClaims = async (req: Request, res: Response) => {
    try {
      const claims = await this.adminService.getAllClaims();
      res.status(200).json({ success: true, data: claims });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  approveClaim = async (req: Request, res: Response) => {
    try {
      const claimId = req.params.id;
      const adminId = (req as any).user.id;
      const result = await this.adminService.approveClaim(claimId, adminId);
      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  rejectClaim = async (req: Request, res: Response) => {
    try {
      const claimId = req.params.id;
      const adminId = (req as any).user.id;
      const result = await this.adminService.rejectClaim(claimId, adminId);
      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  confirmHandover = async (req: Request, res: Response) => {
    try {
      const handoverId = req.params.id;
      const otp = req.body.otp;
      const result = await this.adminService.confirmHandover(handoverId, otp);
      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };
}
