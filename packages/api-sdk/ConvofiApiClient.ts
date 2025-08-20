/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BaseHttpRequest } from './core/BaseHttpRequest';
import type { OpenAPIConfig } from './core/OpenAPI';
import { FetchHttpRequest } from './core/FetchHttpRequest';
import { AiService } from './services/AiService';
import { AnalyticsService } from './services/AnalyticsService';
import { BillingService } from './services/BillingService';
import { CallsService } from './services/CallsService';
import { ContactsService } from './services/ContactsService';
import { DefaultService } from './services/DefaultService';
import { HealthService } from './services/HealthService';
import { IntegrationsService } from './services/IntegrationsService';
import { InvitesService } from './services/InvitesService';
import { LocationsService } from './services/LocationsService';
import { MeService } from './services/MeService';
import { MediaService } from './services/MediaService';
import { MessagesService } from './services/MessagesService';
import { MetricsService } from './services/MetricsService';
import { OrganizationsService } from './services/OrganizationsService';
import { OrgInvitesService } from './services/OrgInvitesService';
import { OrgSecretsService } from './services/OrgSecretsService';
import { PhoneProvisioningService } from './services/PhoneProvisioningService';
import { RealtimeService } from './services/RealtimeService';
import { ReviewsService } from './services/ReviewsService';
import { SocialService } from './services/SocialService';
import { TemplatesService } from './services/TemplatesService';
import { VoiceService } from './services/VoiceService';
import { VoicemailsService } from './services/VoicemailsService';
import { WebhooksStripeService } from './services/WebhooksStripeService';
import { WebhooksTwilioService } from './services/WebhooksTwilioService';
import { WidgetService } from './services/WidgetService';
type HttpRequestConstructor = new (config: OpenAPIConfig) => BaseHttpRequest;
export class ConvofiApiClient {
    public readonly ai: AiService;
    public readonly analytics: AnalyticsService;
    public readonly billing: BillingService;
    public readonly calls: CallsService;
    public readonly contacts: ContactsService;
    public readonly default: DefaultService;
    public readonly health: HealthService;
    public readonly integrations: IntegrationsService;
    public readonly invites: InvitesService;
    public readonly locations: LocationsService;
    public readonly me: MeService;
    public readonly media: MediaService;
    public readonly messages: MessagesService;
    public readonly metrics: MetricsService;
    public readonly organizations: OrganizationsService;
    public readonly orgInvites: OrgInvitesService;
    public readonly orgSecrets: OrgSecretsService;
    public readonly phoneProvisioning: PhoneProvisioningService;
    public readonly realtime: RealtimeService;
    public readonly reviews: ReviewsService;
    public readonly social: SocialService;
    public readonly templates: TemplatesService;
    public readonly voice: VoiceService;
    public readonly voicemails: VoicemailsService;
    public readonly webhooksStripe: WebhooksStripeService;
    public readonly webhooksTwilio: WebhooksTwilioService;
    public readonly widget: WidgetService;
    public readonly request: BaseHttpRequest;
    constructor(config?: Partial<OpenAPIConfig>, HttpRequest: HttpRequestConstructor = FetchHttpRequest) {
        this.request = new HttpRequest({
            BASE: config?.BASE ?? '',
            VERSION: config?.VERSION ?? '1.0.0',
            WITH_CREDENTIALS: config?.WITH_CREDENTIALS ?? false,
            CREDENTIALS: config?.CREDENTIALS ?? 'include',
            TOKEN: config?.TOKEN,
            USERNAME: config?.USERNAME,
            PASSWORD: config?.PASSWORD,
            HEADERS: config?.HEADERS,
            ENCODE_PATH: config?.ENCODE_PATH,
        });
        this.ai = new AiService(this.request);
        this.analytics = new AnalyticsService(this.request);
        this.billing = new BillingService(this.request);
        this.calls = new CallsService(this.request);
        this.contacts = new ContactsService(this.request);
        this.default = new DefaultService(this.request);
        this.health = new HealthService(this.request);
        this.integrations = new IntegrationsService(this.request);
        this.invites = new InvitesService(this.request);
        this.locations = new LocationsService(this.request);
        this.me = new MeService(this.request);
        this.media = new MediaService(this.request);
        this.messages = new MessagesService(this.request);
        this.metrics = new MetricsService(this.request);
        this.organizations = new OrganizationsService(this.request);
        this.orgInvites = new OrgInvitesService(this.request);
        this.orgSecrets = new OrgSecretsService(this.request);
        this.phoneProvisioning = new PhoneProvisioningService(this.request);
        this.realtime = new RealtimeService(this.request);
        this.reviews = new ReviewsService(this.request);
        this.social = new SocialService(this.request);
        this.templates = new TemplatesService(this.request);
        this.voice = new VoiceService(this.request);
        this.voicemails = new VoicemailsService(this.request);
        this.webhooksStripe = new WebhooksStripeService(this.request);
        this.webhooksTwilio = new WebhooksTwilioService(this.request);
        this.widget = new WidgetService(this.request);
    }
}

