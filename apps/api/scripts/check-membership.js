#!/usr/bin/env node
const { PrismaClient } = require('@prisma/client');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');

(async () => {
  const argv = yargs(hideBin(process.argv))
    .option('email', { type: 'string', demandOption: true })
    .option('orgId', { type: 'string', demandOption: true })
    .strict()
    .argv;

  const prisma = new PrismaClient();
  try {
    const email = argv.email.toLowerCase();
    const orgId = argv.orgId;

    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true } });
    if (!user) {
      console.log(JSON.stringify({ status: 'ok', email, exists: false, member: false }));
      process.exit(0);
    }

    const membership = await prisma.organizationUser.findUnique({
      where: { organizationId_userId: { organizationId: orgId, userId: user.id } },
      select: { role: true },
    });

    console.log(JSON.stringify({ status: 'ok', email, exists: true, member: !!membership, role: membership?.role || null }));
  } catch (err) {
    console.error('ERROR:', err && err.message ? err.message : err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
})();

