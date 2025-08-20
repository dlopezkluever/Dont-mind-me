import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  try {
    console.log('Starting database seed...');

    // Organization
    const org = await prisma.organization.upsert({
      where: { id: 'org-demo' },
      update: {},
      create: {
        id: 'org-demo',
        name: 'Convofi Demo Organization',
        status: 'active',
      },
    });
    console.log('Upserted organization:', org.name);

    // User and membership
    const user = await prisma.user.upsert({
      where: { email: 'demo@convofi.com' },
      update: {},
      create: {
        email: 'demo@convofi.com',
        cognitoSub: 'cognito-demo-user',
      },
    });
    await prisma.organizationUser.upsert({
      where: {
        organizationId_userId: { organizationId: org.id, userId: user.id },
      },
      update: {},
      create: { organizationId: org.id, userId: user.id, role: 'admin' },
    });
    console.log('Upserted user & org membership:', user.email);

    // Contacts
    const contact1 = await prisma.contact.upsert({
      where: { organizationId_id: { organizationId: org.id, id: 'contact-demo-1' } },
      update: {},
      create: {
        id: 'contact-demo-1',
        organizationId: org.id,
        name: 'Jane Doe',
        phone: '+1234567890',
        email: 'jane@example.com',
        notes: 'Demo customer for testing',
      },
    });
    const contact2 = await prisma.contact.upsert({
      where: { organizationId_id: { organizationId: org.id, id: 'contact-demo-2' } },
      update: {},
      create: {
        id: 'contact-demo-2',
        organizationId: org.id,
        name: 'John Smith',
        phone: '+1987654321',
        email: 'john@example.com',
        notes: 'Another demo customer',
      },
    });
    console.log('Upserted contacts:', contact1.name, contact2.name);

    // Reviews
    const review1 = await prisma.review.upsert({
      where: {
        organizationId_source_externalId: {
          organizationId: org.id,
          source: 'google',
          externalId: 'rev_demo_1',
        },
      },
      update: {},
      create: {
        id: 'rev-demo-1',
        organizationId: org.id,
        contactId: contact1.id,
        source: 'google',
        stars: 5,
        message: 'Fantastic service and quick response time! Highly recommended.',
        externalId: 'rev_demo_1',
        metadata: { profile: 'https://maps.google.com/?cid=demo' },
      },
    });

    const review2 = await prisma.review.upsert({
      where: {
        organizationId_source_externalId: {
          organizationId: org.id,
          source: 'yelp',
          externalId: 'rev_demo_2',
        },
      },
      update: {},
      create: {
        id: 'rev-demo-2',
        organizationId: org.id,
        // No contact linked for this one
        source: 'yelp',
        stars: 3,
        message: 'Overall okay experience. Room for improvement.',
        reply: 'Thanks for the feedback! We are working to improve.',
        externalId: 'rev_demo_2',
        metadata: { location: 'Demo City' },
      },
    });
    console.log('Upserted reviews:', review1.id, review2.id);

    // Channels
    const voiceChannel = await prisma.channel.upsert({
      where: {
        organizationId_type_externalId: {
          organizationId: org.id,
          type: 'voice',
          externalId: '+15551234567',
        },
      },
      update: {},
      create: {
        id: 'chan-voice-1',
        organizationId: org.id,
        type: 'voice',
        externalId: '+15551234567',
        status: 'active',
      },
    });
    const smsChannel = await prisma.channel.upsert({
      where: {
        organizationId_type_externalId: {
          organizationId: org.id,
          type: 'sms',
          externalId: '+15551234567',
        },
      },
      update: {},
      create: {
        id: 'chan-sms-1',
        organizationId: org.id,
        type: 'sms',
        externalId: '+15551234567',
        status: 'active',
      },
    });
    console.log('Upserted channels:', voiceChannel.type, smsChannel.type);

    // Billing: Plan, Customer, Subscription, Invoice
    const plan = await prisma.plan.upsert({
      where: { stripePriceId: 'price_demo_starter' },
      update: {},
      create: {
        id: 'plan-starter',
        name: 'Starter Plan',
        stripePriceId: 'price_demo_starter',
        includedSms: 1500,
        includedCallSeconds: 90000,
        numbersIncluded: 1,
        locationsIncluded: 1,
        overageSmsCents: 9,
        overageCallMinuteCents: 18,
      },
    });
    await prisma.billingCustomer.upsert({
      where: { organizationId: org.id },
      update: {},
      create: {
        organizationId: org.id,
        stripeCustomerId: 'cus_demo_123',
      },
    });
    await prisma.billingSubscription.upsert({
      where: { organizationId: org.id },
      update: {},
      create: {
        organizationId: org.id,
        stripeSubscriptionId: 'sub_demo_123',
        planId: plan.id,
        status: 'active',
        currentPeriodStart: new Date(Date.now() - 3 * 24 * 3600 * 1000),
        currentPeriodEnd: new Date(Date.now() + 27 * 24 * 3600 * 1000),
      },
    });
    await prisma.billingInvoice.upsert({
      where: { stripeInvoiceId: 'in_demo_123' },
      update: {},
      create: {
        stripeInvoiceId: 'in_demo_123',
        organizationId: org.id,
        amountDueCents: 2900,
        status: 'open',
        periodStart: new Date(Date.now() - 30 * 24 * 3600 * 1000),
        periodEnd: new Date(),
      },
    });
    console.log('Upserted billing entities');

    // Messages with attachments
    const msg1 = await prisma.message.create({
      data: {
        id: 'msg-demo-1',
        organizationId: org.id,
        contactId: contact1.id,
        channelId: smsChannel.id,
        source: 'twilio',
        direction: 'INBOUND',
        text: 'Hello from Jane!',
        metadata: { providerMessageId: 'SMxxx1' },
      },
    });
    const msg2 = await prisma.message.create({
      data: {
        id: 'msg-demo-2',
        organizationId: org.id,
        contactId: contact2.id,
        channelId: smsChannel.id,
        source: 'twilio',
        direction: 'OUTBOUND',
        text: 'Hi John, thanks for reaching out.',
        metadata: { campaign: 'welcome' },
      },
    });
    await prisma.attachment.createMany({
      data: [
        { id: 'att-demo-1', messageId: msg1.id, url: 'https://example.com/a.jpg', mimeType: 'image/jpeg', sizeBytes: 12345, filename: 'a.jpg' },
        { id: 'att-demo-2', messageId: msg2.id, url: 'https://example.com/b.pdf', mimeType: 'application/pdf', sizeBytes: 45678, filename: 'b.pdf' },
      ],
      skipDuplicates: true,
    });
    console.log('Created messages and attachments');

    // Calls and voicemail
    const call = await prisma.call.create({
      data: {
        id: 'call-demo-1',
        organizationId: org.id,
        contactId: contact1.id,
        channelId: voiceChannel.id,
        fromNumber: '+1234567890',
        toNumber: '+15551234567',
        direction: 'INBOUND',
        state: 'completed',
        durationSec: 180,
        recordingUrl: 's3://bucket/recordings/call-demo-1.wav',
        transcription: 'Sample transcription...',
        externalId: 'CA_demo_123',
        answeredByUserId: user.id,
        answeredAt: new Date(),
        endedAt: new Date(),
      },
    });
    await prisma.voicemail.upsert({
      where: { id: 'vm-demo-1' },
      update: {},
      create: {
        id: 'vm-demo-1',
        organizationId: org.id,
        callId: call.id,
        contactId: contact1.id,
        channelId: voiceChannel.id,
        recordingUrl: 's3://bucket/voicemail/vm-demo-1.wav',
        transcription: 'Please call me back',
        durationSec: 42,
        isListened: false,
      },
    });
    console.log('Created call and voicemail');

    // Webhook events and outbox
    await prisma.webhookEvent.upsert({
      where: { organizationId_provider_externalId: { organizationId: org.id, provider: 'twilio', externalId: 'evt_demo_1' } },
      update: {},
      create: {
        id: 'wh-demo-1',
        organizationId: org.id,
        provider: 'twilio',
        eventType: 'message.received',
        externalId: 'evt_demo_1',
        payload: { body: 'Hello' },
        status: 'processed',
        processedAt: new Date(),
      },
    });
    await prisma.eventOutbox.upsert({
      where: { organizationId_dedupeKey: { organizationId: org.id, dedupeKey: 'contact-demo-1-created' } },
      update: {},
      create: {
        id: 'outbox-demo-1',
        organizationId: org.id,
        aggregateType: 'contact',
        aggregateId: contact1.id,
        eventType: 'contact.created',
        payload: { id: contact1.id },
        status: 'sent',
        dedupeKey: 'contact-demo-1-created',
        sentAt: new Date(),
        attempts: 1,
      },
    });
    console.log('Inserted webhook events and outbox');

    // Usage metrics
    const today = new Date();
    const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    await prisma.usageDaily.upsert({
      where: { organizationId_day: { organizationId: org.id, day } },
      update: { smsCount: { increment: 2 }, callSeconds: { increment: 180 } },
      create: { organizationId: org.id, day, smsCount: 2, callSeconds: 180 },
    });
    await prisma.usageEvent.upsert({
      where: { eventKey: 'SMxxx1' },
      update: {},
      create: { id: 'usage-demo-1', organizationId: org.id, meter: 'sms_unit', amount: 1, eventKey: 'SMxxx1', occurredAt: new Date() },
    });
    await prisma.usageEvent.upsert({
      where: { eventKey: 'CA_demo_123-a' },
      update: {},
      create: { id: 'usage-demo-2', organizationId: org.id, meter: 'call_minute', amount: 180, eventKey: 'CA_demo_123-a', occurredAt: new Date() },
    });
    console.log('Inserted usage metrics');

    // Erasure request/events
    await prisma.erasureRequest.upsert({
      where: { id: 'erase-demo-1' },
      update: {},
      create: {
        id: 'erase-demo-1',
        organizationId: org.id,
        subjectType: 'contact',
        subjectId: contact2.id,
        requestedByUserId: user.id,
        status: 'completed',
        processedAt: new Date(),
      },
    });
    await prisma.erasureEvent.createMany({
      data: [
        { id: 'erase-ev-1', erasureRequestId: 'erase-demo-1', entity: 'Message', entityId: 'msg-demo-2', action: 'redacted', info: { fields: ['text'] } },
        { id: 'erase-ev-2', erasureRequestId: 'erase-demo-1', entity: 'Contact', entityId: contact2.id, action: 'redacted', info: { fields: ['email', 'phone'] } },
      ],
      skipDuplicates: true,
    });
    console.log('Inserted erasure request and events');

    // Idempotency key
    await prisma.idempotencyKey.upsert({
      where: { organizationId_key: { organizationId: org.id, key: 'idem-demo-1' } },
      update: {},
      create: {
        id: 'idem-demo-1-id',
        organizationId: org.id,
        key: 'idem-demo-1',
        requestHash: 'abc123',
      },
    });
    console.log('Inserted idempotency key');

    console.log('Database seed completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  seed().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

export default seed; 
