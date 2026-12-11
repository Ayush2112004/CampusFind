import { prisma } from "../../app";
import { ClaimStatus, ItemStatus } from "@prisma/client";

export class AdminService {
  async getAllClaims() {
    return prisma.claim.findMany({
      include: {
        item: { include: { handovers: true } },
        claimant: { select: { fullName: true, collegeEmail: true } },
        verificationRequest: true
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async approveClaim(claimId: string, adminId: string) {
    const claim = await prisma.claim.findUnique({
      where: { id: claimId },
      include: { item: true }
    });

    if (!claim) throw new Error("Claim not found");

    // Approve claim
    await prisma.claim.update({
      where: { id: claimId },
      data: { status: ClaimStatus.APPROVED }
    });

    // Mark item as APPROVED
    await prisma.item.update({
      where: { id: claim.itemId },
      data: { status: ItemStatus.APPROVED }
    });

    // Generate Handover code
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    const handover = await prisma.handover.create({
      data: {
        itemId: claim.itemId,
        claimantId: claim.claimantId,
        approvedById: adminId,
        handoverDate: new Date(),
        handoverLocation: "Admin Office",
        verificationStatus: "VERIFIED",
        confirmationCode: otp
      }
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        actorId: adminId,
        action: "CLAIM_APPROVED",
        entityType: "CLAIM",
        entityId: claimId,
        metadata: { otpGenerated: true }
      }
    });

    return { claimId, handoverId: handover.id, otp }; // Return OTP for demo purposes
  }

  async rejectClaim(claimId: string, adminId: string) {
    const claim = await prisma.claim.findUnique({
      where: { id: claimId },
      include: { item: true }
    });

    if (!claim) throw new Error("Claim not found");

    // Reject claim
    await prisma.claim.update({
      where: { id: claimId },
      data: { status: ClaimStatus.REJECTED }
    });

    // Revert item status back to FOUND so it can be claimed again
    await prisma.item.update({
      where: { id: claim.itemId },
      data: { status: ItemStatus.FOUND }
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        actorId: adminId,
        action: "CLAIM_REJECTED",
        entityType: "CLAIM",
        entityId: claimId
      }
    });

    return { success: true };
  }

  async confirmHandover(handoverId: string, otp: string) {
    const handover = await prisma.handover.findUnique({ where: { id: handoverId } });
    if (!handover) throw new Error("Handover not found");

    if (handover.confirmationCode !== otp) {
      throw new Error("Invalid confirmation code");
    }

    // Mark item as HANDED_OVER
    await prisma.item.update({
      where: { id: handover.itemId },
      data: { status: ItemStatus.HANDED_OVER }
    });

    // Mark claim as CLOSED
    const claim = await prisma.claim.findFirst({ where: { itemId: handover.itemId, status: ClaimStatus.APPROVED } });
    if (claim) {
      await prisma.claim.update({
        where: { id: claim.id },
        data: { status: ClaimStatus.CLOSED }
      });
    }

    // Audit Log
    await prisma.auditLog.create({
      data: {
        actorId: handover.approvedById, // or the admin completing it
        action: "HANDOVER_COMPLETED",
        entityType: "ITEM",
        entityId: handover.itemId
      }
    });

    return { success: true };
  }
}
