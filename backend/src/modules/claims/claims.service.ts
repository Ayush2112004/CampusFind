import { prisma } from "../../app";
import { ClaimStatus, ItemStatus } from "@prisma/client";

export class ClaimsService {
  async getUserClaims(userId: string) {
    return prisma.claim.findMany({
      where: { claimantId: userId },
      include: {
        item: {
          select: { title: true, images: true, category: true, status: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async getClaimById(id: string) {
    const claim = await prisma.claim.findUnique({
      where: { id },
      include: {
        item: true,
        verificationRequest: true
      }
    });
    if (!claim) throw new Error("Claim not found");
    return claim;
  }

  async createClaim(itemId: string, claimantId: string) {
    const item = await prisma.item.findUnique({ where: { id: itemId } });
    if (!item) throw new Error("Item not found");
    
    if (item.status === ItemStatus.HANDED_OVER || item.status === ItemStatus.CLOSED) {
      throw new Error("Cannot claim this item, it is already closed");
    }

    // Create the claim
    const claim = await prisma.claim.create({
      data: {
        itemId,
        claimantId,
        status: ClaimStatus.PENDING
      }
    });

    // Mark item as CLAIM_PENDING
    await prisma.item.update({
      where: { id: itemId },
      data: { status: ItemStatus.CLAIM_PENDING }
    });

    return claim;
  }
}
