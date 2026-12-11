import { PrismaClient, ItemType, ItemStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Delete the "madbook" data you created
  await prisma.item.deleteMany({
    where: {
      title: { contains: 'madbook', mode: 'insensitive' }
    }
  });

  const student2 = await prisma.user.findFirst({ where: { collegeEmail: 'student2@college.edu' } });
  
  if (!student2) return;

  // Add a nice looking new dummy item
  await prisma.item.create({
    data: {
      itemType: ItemType.LOST,
      category: 'Electronics',
      title: 'Lost Sony WH-1000XM4 Headphones',
      description: 'Left my black Sony headphones on a desk in the Main Library yesterday evening. They are in a black case.',
      brand: 'Sony',
      model: 'WH-1000XM4',
      color: 'Black',
      location: 'Main Library, 2nd Floor',
      dateLostFound: new Date(),
      status: ItemStatus.LOST,
      reportedById: student2.id,
      images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800'],
      serialNumber: 'SNY987654321'
    }
  });
  
  console.log("Successfully removed 'madbook' and added a new dummy Sony Headphones item!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
