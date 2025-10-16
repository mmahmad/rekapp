import { prisma } from '../lib/prisma'

async function cleanup() {
  console.log('Cleaning up database...')
  
  await prisma.comment.deleteMany()
  await prisma.recommendation.deleteMany()
  await prisma.groupMember.deleteMany()
  await prisma.group.deleteMany()
  await prisma.user.deleteMany()
  
  console.log('Database cleaned up!')
  process.exit(0)
}

cleanup().catch((error) => {
  console.error('Error:', error)
  process.exit(1)
})
