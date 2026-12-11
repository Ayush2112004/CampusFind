import { PrismaClient, Role, ItemType, ItemStatus, ClaimStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database with dummy entries...')

  const passwordHash = await bcrypt.hash('password123', 10)

  // Clean up existing data first to avoid duplicates
  console.log('Cleaning up existing data...')
  await prisma.verificationDocument.deleteMany()
  await prisma.ownershipQuestion.deleteMany()
  await prisma.verificationRequest.deleteMany()
  await prisma.claim.deleteMany()
  await prisma.matchResult.deleteMany()
  await prisma.handover.deleteMany()
  await prisma.item.deleteMany()

  // 1. Create Users
  const admin = await prisma.user.upsert({
    where: { collegeEmail: 'admin@college.edu' },
    update: {},
    create: {
      fullName: 'System Administrator',
      collegeEmail: 'admin@college.edu',
      password: passwordHash,
      role: Role.ADMIN,
      emailVerified: true,
      department: 'IT',
      profilePhoto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    },
  })

  const student1 = await prisma.user.upsert({
    where: { collegeEmail: 'student1@college.edu' },
    update: {},
    create: {
      fullName: 'Alice Smith',
      collegeEmail: 'student1@college.edu',
      password: passwordHash,
      role: Role.STUDENT,
      emailVerified: true,
      studentId: 'STU1001',
      profilePhoto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    },
  })

  const student2 = await prisma.user.upsert({
    where: { collegeEmail: 'student2@college.edu' },
    update: {},
    create: {
      fullName: 'Bob Johnson',
      collegeEmail: 'student2@college.edu',
      password: passwordHash,
      role: Role.STUDENT,
      emailVerified: true,
      studentId: 'STU1002',
      profilePhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    },
  })

  const faculty1 = await prisma.user.upsert({
    where: { collegeEmail: 'faculty1@college.edu' },
    update: {},
    create: {
      fullName: 'Dr. Jane Doe',
      collegeEmail: 'faculty1@college.edu',
      password: passwordHash,
      role: Role.FACULTY,
      emailVerified: true,
      department: 'Computer Science',
      profilePhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    },
  })

  console.log('Users created')

  // Clear existing items for clean slate if we want, or just add
  // We will just add

  // 2. Create Items
  const lostWatch = await prisma.item.create({
    data: {
      itemType: ItemType.LOST,
      category: 'Watch',
      title: 'Lost Apple Watch Series 8',
      description: 'Black Apple Watch with a small scratch on the side. I left it near the computers.',
      brand: 'Apple',
      model: 'Series 8',
      color: 'Black',
      location: 'Main Library',
      dateLostFound: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      status: ItemStatus.MATCHED,
      reportedById: student1.id,
      images: ['https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800'],
    },
  })

  const foundWatch = await prisma.item.create({
    data: {
      itemType: ItemType.FOUND,
      category: 'Watch',
      title: 'Found Apple Watch in Library',
      description: 'Found a black smart watch near the computers on the second floor.',
      brand: 'Apple',
      color: 'Black',
      location: 'Main Library',
      dateLostFound: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      status: ItemStatus.CLAIM_PENDING,
      reportedById: student2.id,
      images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'],
    },
  })
  
  const lostLaptop = await prisma.item.create({
    data: {
      itemType: ItemType.LOST,
      category: 'Electronics',
      title: 'MacBook Pro 14"',
      description: 'Silver MacBook Pro 14-inch. It has a few stickers on the bottom.',
      brand: 'Apple',
      model: 'MacBook Pro',
      color: 'Silver',
      location: 'Cafeteria',
      dateLostFound: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      status: ItemStatus.LOST,
      reportedById: student2.id,
      images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800'],
    },
  })

  const foundBackpack = await prisma.item.create({
    data: {
      itemType: ItemType.FOUND,
      category: 'Bags',
      title: 'Black Nike Backpack',
      description: 'Found a black Nike backpack in the student lounge. Contains some notebooks.',
      brand: 'Nike',
      color: 'Black',
      location: 'Student Lounge',
      dateLostFound: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      status: ItemStatus.FOUND,
      reportedById: faculty1.id,
      images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800'],
    },
  })

  const foundKeys = await prisma.item.create({
    data: {
      itemType: ItemType.FOUND,
      category: 'Accessories',
      title: 'Set of Keys with Honda keychain',
      description: 'Found a set of 3 keys with a Honda logo keychain in the parking lot.',
      brand: 'Honda',
      color: 'Silver/Black',
      location: 'Parking Lot B',
      dateLostFound: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
      status: ItemStatus.FOUND,
      reportedById: admin.id,
      images: ['https://images.unsplash.com/photo-1710006548781-eff5670376fa?w=800'],
    },
  })

  console.log('Items created')

  // 3. Create Match Result
  const match = await prisma.matchResult.create({
    data: {
      lostItemId: lostWatch.id,
      foundItemId: foundWatch.id,
      matchScore: 92.5,
      visualScore: 95.0,
      metadataScore: 90.0,
      locationScore: 100.0,
      brandScore: 100.0,
    },
  })

  console.log('Match Result created')

  // 4. Create Claim
  const claim = await prisma.claim.create({
    data: {
      itemId: foundWatch.id,
      claimantId: student1.id,
      status: ClaimStatus.UNDER_VERIFICATION,
      matchScore: 92.5,
    },
  })

  console.log('Claim created')

  // 5. Create Verification Request
  const verification = await prisma.verificationRequest.create({
    data: {
      claimId: claim.id,
      status: 'REVIEW',
      documentMatchScore: 90.0,
      totalScore: 90.0,
      notes: 'Invoice matches watch details.',
    },
  })
  
  await prisma.verificationDocument.create({
    data: {
      requestId: verification.id,
      documentType: 'INVOICE',
      documentUrl: 'https://images.unsplash.com/photo-1607519985926-7bc281878d65?w=800', // A receipt/document looking image
      extractedData: {
        brand: 'Apple',
        model: 'Series 8',
        purchaserName: 'Alice Smith'
      }
    }
  })

  console.log('Verification Request created')
  console.log('Database seeding completed.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
