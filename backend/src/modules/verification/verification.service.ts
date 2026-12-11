import { prisma } from "../../app";
import { TesseractOCRProvider } from "../../ai/providers/TesseractOCRProvider";

export class VerificationService {
  private ocrProvider = new TesseractOCRProvider();

  async processDocument(claimId: string, documentType: string, documentUrl: string) {
    let verificationReq = await prisma.verificationRequest.findUnique({ where: { claimId } });
    
    if (!verificationReq) {
      verificationReq = await prisma.verificationRequest.create({
        data: { claimId, status: "PENDING" }
      });
    }

    // Call Mock OCR
    const extractedData = await this.ocrProvider.extractDocumentData(documentUrl);

    // Save Document
    const doc = await prisma.verificationDocument.create({
      data: {
        requestId: verificationReq.id,
        documentType,
        documentUrl,
        extractedData: extractedData as any
      }
    });

    return { document: doc, extractedData };
  }

  async submitVerification(claimId: string, data: any) {
    const claim = await prisma.claim.findUnique({
      where: { id: claimId },
      include: { 
        item: true, 
        verificationRequest: {
          include: { documents: true }
        } 
      }
    });

    if (!claim) throw new Error("Claim not found");
    if (!claim.verificationRequest) throw new Error("Verification request not started");

    let totalScore = 0;
    
    // User provided matching serial number manually
    if (data.serialNumber && data.serialNumber === claim.item.serialNumber) {
      totalScore += 50;
    }

    // Check the OCR text for the hidden serial number
    const extractedData = claim.verificationRequest.documents?.[0]?.extractedData as any;
    const rawText = (extractedData?.rawText || "").toUpperCase();
    const targetSerial = (claim.item.serialNumber || "").toUpperCase();

    if (targetSerial && rawText.includes(targetSerial)) {
      totalScore += 50; // Perfect match found in document!
    } else if (rawText.length > 20) {
      totalScore += 40; // Base score for having a valid document with text
    }

    const updatedReq = await prisma.verificationRequest.update({
      where: { id: claim.verificationRequest.id },
      data: {
        status: "REVIEW",
        totalScore,
        serialMatchScore: data.serialNumber ? (data.serialNumber === claim.item.serialNumber ? 100 : 0) : null
      }
    });

    await prisma.claim.update({
      where: { id: claimId },
      data: { status: "UNDER_VERIFICATION" }
    });

    return updatedReq;
  }

  async getVerificationStatus(claimId: string) {
    const req = await prisma.verificationRequest.findUnique({
      where: { claimId },
      include: { documents: true, questions: true }
    });
    if (!req) throw new Error("Verification request not found");
    return req;
  }
}
