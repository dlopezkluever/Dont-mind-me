import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { HealthController } from './modules/health/health.controller';
import { RealtimeController } from './modules/realtime/realtime.controller';
import { ContactsController } from './modules/contacts/contacts.controller';
import { MessagesController } from './modules/messages/messages.controller';
import { TwilioWebhooksController } from './modules/webhooks/twilio.controller';
import { StripeWebhooksController } from './modules/webhooks/stripe.controller';
import { BillingController, MetricsController } from './modules/billing/billing.controller';
import { VoiceController, CallsController, PhoneProvisioningController } from './modules/voice/voice.controller';
import { CallsBrowseController } from './modules/calls/calls.controller';
import { PrismaService } from './common/providers/prisma.service';
import { MailService } from './common/providers/mail.service';
import { MeController } from './modules/users/me.controller';
import { MediaController } from './modules/media/media.controller';
import { VoicemailsController } from './modules/voicemails/voicemails.controller';
import { IdempotencyInterceptor } from './common/interceptors/idempotency.interceptor';
import { RateLimitGuard } from './common/guards/rate-limit.guard';
import { SqsService } from './common/providers/sqs.service';
import { SecretsService } from './common/providers/secrets.service';
import { OrganizationsController } from './modules/orgs/organizations.controller';
import { OrgSecretsController } from './modules/orgs/org-secrets.controller';
import { CallsService } from './modules/calls/calls.service';
import { OrgInvitesController } from './modules/users/org-invites.controller';
import { InvitesPublicController } from './modules/users/invites.controller';
import { LocationsController } from './modules/locations/locations.controller';
import { IntegrationsController } from './modules/integrations/integrations.controller';
// New modules
import { ReviewsController } from './modules/reviews/reviews.controller';
import { ReviewsService } from './modules/reviews/reviews.service';
import { AiController } from './modules/ai/ai.controller';
import { AiService } from './modules/ai/ai.service';
import { WidgetController } from './modules/widget/widget.controller';
import { WidgetService } from './modules/widget/widget.service';
import { SocialController, SocialWebhookController } from './modules/social/social.controller';
import { SocialService } from './modules/social/social.service';
import { AnalyticsController } from './modules/analytics/analytics.controller';
import { AnalyticsService } from './modules/analytics/analytics.service';
import { TemplatesController } from './modules/templates/templates.controller';
import { TemplatesService } from './modules/templates/templates.service';

@Module({
  imports: [],
  controllers: [
    HealthController,
    RealtimeController,
    ContactsController,
    MessagesController,
    TwilioWebhooksController,
    StripeWebhooksController,
    BillingController,
    MetricsController,
    VoiceController,
    CallsController,
    CallsBrowseController,
    PhoneProvisioningController,
    MediaController,
    VoicemailsController,
    MeController,
    OrgInvitesController,
    InvitesPublicController,
    OrganizationsController,
    OrgSecretsController,
    LocationsController,
    IntegrationsController,
    // New controllers
    ReviewsController,
    AiController,
    WidgetController,
    SocialController,
    SocialWebhookController,
    AnalyticsController,
    TemplatesController,
  ],
  providers: [
    PrismaService,
    SqsService,
    SecretsService,
    CallsService,
    MailService,
    // New services
    ReviewsService,
    AiService,
    WidgetService,
    SocialService,
    AnalyticsService,
    TemplatesService,
    { provide: APP_INTERCEPTOR, useClass: IdempotencyInterceptor },
    { provide: APP_GUARD, useClass: RateLimitGuard },
  ],
})
export class AppModule {} 
