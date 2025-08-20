#!/usr/bin/env node
const { PrismaClient } = require('@prisma/client');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');

(async () => {
  const argv = yargs(hideBin(process.argv))
    .option('email', { type: 'string', demandOption: true })
    .option('role', { type: 'string', default: 'member' })
    .option('orgId', { type: 'string' })
    .option('orgName', { type: 'string', default: 'Demo' })
    .option('sub', { type: 'string' })
    .strict()
    .argv;

  const prisma = new PrismaClient();
  try {
    const email = argv.email.toLowerCase();
    let orgId = argv.orgId;
    if (!orgId) {
      const org = await prisma.organization.findFirst({
        where: { name: { contains: argv.orgName, mode: 'insensitive' } },
        select: { id: true, name: true },
      });
      if (!org) {
        throw new Error(`Organization not found by name contains: ${argv.orgName}`);
      }
      orgId = org.id;
    }

    const sub = argv.sub || `pending-${Date.now()}`;

    const user = await prisma.user.upsert({
      where: { email },
      update: { cognitoSub: sub },
      create: { email, cognitoSub: sub },
      select: { id: true, email: true },
    });

    const membership = await prisma.organizationUser.upsert({
      where: { organizationId_userId: { organizationId: orgId, userId: user.id } },
      update: { role: argv.role },
      create: { organizationId: orgId, userId: user.id, role: argv.role },
    });

    console.log(JSON.stringify({ status: 'ok', user, organizationId: orgId, role: membership.role }));
  } catch (err) {
    console.error('ERROR:', err && err.message ? err.message : err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
})();

