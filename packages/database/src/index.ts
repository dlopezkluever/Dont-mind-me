import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient | undefined;

export function getPrisma(): PrismaClient {
	if (!prisma) {
		prisma = new PrismaClient();
	}
	return prisma;
}

export type { 
  Prisma, 
  Contact, 
  Message, 
  Organization, 
  User,
  OrganizationUser,
  Channel,
  Call,
  Review,
  Attachment,
  WebhookEvent,
  EventOutbox,
  Plan,
  BillingCustomer,
  BillingSubscription,
  BillingInvoice,
  UsageDaily,
  UsageEvent,
  Voicemail,
  ErasureRequest,
  ErasureEvent,
  IdempotencyKey,
  Direction,
  CallState
} from '@prisma/client'; 