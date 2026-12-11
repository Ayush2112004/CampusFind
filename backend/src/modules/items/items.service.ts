import { prisma } from "../../app";

export class ItemsService {
  async getAllItems(filters: any) {
    const where: any = {};
    
    if (filters.itemType) where.itemType = filters.itemType;
    if (filters.category) where.category = filters.category;
    if (filters.status) where.status = filters.status;
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    const items = await prisma.item.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        itemType: true,
        category: true,
        title: true,
        description: true,
        brand: true,
        location: true,
        dateLostFound: true,
        status: true,
        images: true,
        createdAt: true,
        reportedBy: { select: { id: true, fullName: true } }
        // intentionally omitting imei, serialNumber, identifyingFeatures from public list
      }
    });

    return items;
  }

  async getItemById(id: string) {
    const item = await prisma.item.findUnique({
      where: { id },
      include: { reportedBy: { select: { id: true, fullName: true } } }
    });
    
    if (!item) throw new Error("Item not found");
    return item;
  }

  async createItem(data: any) {
    // Basic validation
    if (!data.title || !data.category || !data.location || !data.dateLostFound) {
      throw new Error("Missing required fields");
    }

    // Convert date string to Date object
    const dateLostFound = new Date(data.dateLostFound);

    // Create item
    const item = await prisma.item.create({
      data: {
        itemType: data.itemType,
        category: data.category,
        title: data.title,
        description: data.description,
        brand: data.brand,
        model: data.model,
        color: data.color,
        location: data.location,
        dateLostFound,
        status: data.itemType === 'LOST' ? 'LOST' : 'FOUND',
        reportedById: data.reportedById,
        images: data.images,
        identifyingFeatures: data.identifyingFeatures,
        serialNumber: data.serialNumber,
        imei: data.imei
      }
    });

    return item;
  }
}
