import { PrismaClient, ItemType, ItemStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const faculty1 = await prisma.user.findFirst({ where: { collegeEmail: 'faculty1@college.edu' } });
  
  if (!faculty1) {
    console.error("User not found");
    return;
  }

  // Update the existing LOST Macbook to have a serial number so the verification demo works!
  await prisma.item.updateMany({
    where: { 
      title: 'MacBook Pro 14"',
      itemType: 'LOST'
    },
    data: {
      serialNumber: 'MAC123456789'
    }
  });

  // Create a FOUND Macbook that perfectly matches it
  await prisma.item.create({
    data: {
      itemType: ItemType.FOUND,
      category: 'Electronics',
      title: 'Found Apple MacBook',
      description: 'Found a silver MacBook Pro in the Cafeteria. Handed it to the front desk.',
      brand: 'Apple',
      model: 'MacBook Pro',
      color: 'Silver',
      location: 'Cafeteria',
      dateLostFound: new Date(),
      status: ItemStatus.FOUND,
      reportedById: faculty1.id,
      // Using the exact same image to guarantee a very high AI visual match score!
      images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800'], 
      serialNumber: 'MAC123456789'
    }
  });
  
  console.log("Successfully fed MacBook Found data!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
