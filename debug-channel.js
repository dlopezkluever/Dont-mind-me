const { PrismaClient } = require('@prisma/client');

async function checkChannel() {
  const prisma = new PrismaClient();
  
  try {
    // Check if the phone number exists in channels
    const phoneNumber = '+16146658669';
    
    const channel = await prisma.channel.findFirst({
      where: {
        type: 'voice',
        externalId: phoneNumber
      },
      include: {
        organization: true
      }
    });
    
    if (channel) {
      console.log('✅ Channel found:');
      console.log(JSON.stringify(channel, null, 2));
    } else {
      console.log('❌ No channel found for phone number:', phoneNumber);
      
      // List all voice channels
      const allChannels = await prisma.channel.findMany({
        where: { type: 'voice' },
        select: {
          externalId: true,
          organizationId: true,
          status: true
        }
      });
      
      console.log('\nExisting voice channels:');
      console.log(JSON.stringify(allChannels, null, 2));
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkChannel();