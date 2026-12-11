import { Request, Response } from "express";
import { VerificationService } from "./verification.service";

export class VerificationController {
  private verificationService = new VerificationService();

  uploadDocument = async (req: Request, res: Response) => {
    try {
      const claimId = req.params.claimId;
      const file = req.file;
      const documentType = req.body.documentType || "INVOICE";
      
      if (!file) throw new Error("No file uploaded");
      
      const documentUrl = `/uploads/documents/${file.filename}`;
      const result = await this.verificationService.processDocument(claimId, documentType, documentUrl);
      
      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  submitVerification = async (req: Request, res: Response) => {
    try {
      const claimId = req.params.claimId;
      const data = req.body; // e.g. serialNumber, answers to questions
      const result = await this.verificationService.submitVerification(claimId, data);
      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  getVerificationStatus = async (req: Request, res: Response) => {
    try {
      const claimId = req.params.claimId;
      const result = await this.verificationService.getVerificationStatus(claimId);
      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      res.status(404).json({ success: false, message: error.message });
    }
  };
}
