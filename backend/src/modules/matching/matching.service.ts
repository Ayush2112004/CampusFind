import { prisma } from "../../app";
import { MLImageMatchingProvider } from "../../ai/providers/MLImageMatchingProvider";
import { ItemStatus } from "@prisma/client";

export class MatchingService {
  private aiProvider = new MLImageMatchingProvider();

  async findMatchesForLostItem(lostItemId: string) {
    const lostItem = await prisma.item.findUnique({ where: { id: lostItemId } });
    if (!lostItem) throw new Error("Item not found");

    // Get all FOUND items of the same category
    const candidates = await prisma.item.findMany({
      where: {
        itemType: "FOUND",
        category: lostItem.category,
        status: { in: [ItemStatus.FOUND, ItemStatus.CLAIM_PENDING] }
      }
    });

    const matches = [];

    // Assuming we compare the first image for demo purposes
    const lostImage = lostItem.images[0] || "dummy_path";
    const lostEmbedding = await this.aiProvider.generateEmbedding(lostImage);

    for (const candidate of candidates) {
      const candidateImage = candidate.images[0] || "dummy_path";
      const candidateEmbedding = await this.aiProvider.generateEmbedding(candidateImage);
      
      const visualScore = await this.aiProvider.compareEmbeddings(lostEmbedding, candidateEmbedding) * 100;
      
      let metadataScore = 0;
      if (lostItem.brand === candidate.brand) metadataScore += 50;
      if (lostItem.color === candidate.color) metadataScore += 50;

      let locationScore = 0;
      if (lostItem.location === candidate.location) locationScore = 100;

      // Calculate weighted score
      const matchScore = (visualScore * 0.45) + (metadataScore * 0.20) + (locationScore * 0.10) + 15; // +15 base for category/time

      if (matchScore > 60) {
        matches.push({
          foundItem: candidate,
          matchScore,
          visualScore,
          metadataScore,
          locationScore
        });
      }
    }

    // Sort by match score descending
    return matches.sort((a, b) => b.matchScore - a.matchScore);
  }
}
