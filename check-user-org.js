const { PrismaClient } = require('@prisma/client');

async function checkUserOrg() {
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL
      }
    }
  });
  
  const userEmail = 'ali568osu@gmail.com';
  
  try {
    console.log(`\n=== Checking user: ${userEmail} ===\n`);
    
    // Find user by email
    const user = await prisma.user.findFirst({
      where: { 
        email: userEmail.toLowerCase() 
      },
      include: {
        organizationUsers: {
          include: {
            organization: true
          }
        }
      }
    });
    
    if (user) {
      console.log('✅ User found:');
      console.log(`  ID: ${user.id}`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Cognito Sub: ${user.cognitoSub || 'NOT SET'}`);
      console.log(`  Created: ${user.createdAt}`);
      
      if (user.organizationUsers.length > 0) {
        console.log('\n📋 Organization Memberships:');
        user.organizationUsers.forEach(membership => {
          console.log(`  - ${membership.organization.name} (${membership.organization.id})`);
          console.log(`    Role: ${membership.role}`);
          console.log(`    Status: ${membership.organization.status}`);
        });
      } else {
        console.log('\n❌ User is NOT a member of any organization!');
      }
    } else {
      console.log('❌ User not found in database');
      
      // Check if user exists with different casing
      const allUsers = await prisma.user.findMany({
        where: {
          email: {
            contains: 'ali568osu',
            mode: 'insensitive'
          }
        }
      });
      
      if (allUsers.length > 0) {
        console.log('\n🔍 Found similar users:');
        allUsers.forEach(u => {
          console.log(`  - ${u.email} (ID: ${u.id})`);
        });
      }
    }
    
    // Check org-demo specifically
    console.log('\n=== Checking org-demo ===\n');
    const orgDemo = await prisma.organization.findUnique({
      where: { id: 'org-demo' },
      include: {
        organizationUsers: {
          include: {
            user: true
          }
        }
      }
    });
    
    if (orgDemo) {
      console.log(`Organization: ${orgDemo.name}`);
      console.log('Members:');
      orgDemo.organizationUsers.forEach(member => {
        console.log(`  - ${member.user.email} (Role: ${member.role})`);
      });
    }
    
    // Check how auth guard determines org
    console.log('\n=== Auth Logic Analysis ===\n');
    console.log('The API uses the following logic to determine organization:');
    console.log('1. Checks X-Organization-Id header');
    console.log('2. Falls back to user\'s first organization membership');
    console.log('3. If user has no orgs, endpoints may fail or use default behavior');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserOrg();