/* Temporary in-frontend Mock SDK for Convofi
   Mirrors the public surface of the generated SDK so it can be used as a drop-in replacement.
   Usage (example):

     import { MockConvofiApiClient } from '@convofi/api-sdk/MockConvofiApiClient';
     const api = new MockConvofiApiClient({ latencyMs: 250 });
     const contacts = await api.contacts.contactsControllerList({ limit: 20 });

   Notes
   - Data is stored in-memory. Refreshing the page will reset the store.
   - Cursor is not implemented; list endpoints return the first N items by limit.
   - Text fields for ContactDto and MessageDto that are objects in the OpenAPI are wrapped under a { value: string } shape.
*/

import type { ContactDto } from './models/ContactDto';
import type { CreateContactDto } from './models/CreateContactDto';
import type { UpdateContactDto } from './models/UpdateContactDto';
import type { MessageDto } from './models/MessageDto';
import type { SendMessageDto } from './models/SendMessageDto';
import type { CancelablePromise } from './core/CancelablePromise';

export type MockConvofiOptions = {
  latencyMs?: number;        // artificial network latency per call
  failureRate?: number;      // 0..1 probability to throw on a request
  seed?: number;             // seed to generate deterministic ids
};

// Calls DTOs (mock-only)
export type CallDirection = 'INBOUND' | 'OUTBOUND';
export type CallStatus = 'COMPLETED' | 'MISSED' | 'NO_ANSWER' | 'FAILED' | 'CANCELED' | 'RINGING' | 'IN_PROGRESS';

export interface CallListItemDto {
  id: string; // or sid
  contactId?: string;
  contactName?: { value: string };
  phone?: { value: string };
  direction: CallDirection;
  status: CallStatus;
  startedAt: string; // ISO
  endedAt?: string;  // ISO
  durationSeconds?: number;
  hasRecording?: boolean;
  hasVoicemail?: boolean;
}

export interface CallDetailDto extends CallListItemDto {
  transcription?: { value: string };
  recordingSid?: string;
  voicemailSid?: string;
}

function seededRng(seed: number) {
  // Simple LCG for deterministic ids
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function randomId(prefix: string, n: number, rnd: () => number) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < n; i++) out += alphabet[Math.floor(rnd() * alphabet.length)];
  return `${prefix}_${out}`;
}

function nowIso() {
  return new Date().toISOString();
}

const DEFAULT_CONTACTS: Array<Omit<ContactDto, 'id' | 'createdAt'>> = [
  { name: { value: 'Ada Lovelace' }, phone: { value: '+155512301' }, email: { value: 'ada@example.com' }, notes: { value: 'VIP' }, socialHandle: { value: '@ada' } },
  { name: { value: 'Nikola Tesla' }, phone: { value: '+155512302' }, email: { value: 'tesla@example.com' }, notes: { value: 'Prefers SMS' }, socialHandle: { value: '@tesla' } },
  { name: { value: 'Grace Hopper' }, phone: { value: '+155512303' }, email: { value: 'grace@example.com' }, notes: { value: 'Morning only' }, socialHandle: { value: '@grace' } },
];

export class MockConvofiApiClient {
  public readonly contacts: MockContactsService;
  public readonly messages: MockMessagesService;
  public readonly health: MockHealthService;
  public readonly billing: MockBillingService;
  public readonly calls: MockCallsService;
  public readonly voicemails: MockVoicemailsService;
  public readonly media: MockMediaService;
  public readonly voice: MockVoiceService;
  public readonly realtime: MockRealtimeService;

  private latencyMs: number;
  private failureRate: number;
  private rnd: () => number;

  // In-memory stores
  private contactsStore: ContactDto[] = [];
  private messagesStore: MessageDto[] = [];
  private callsStore: CallDetailDto[] = [];
  private voicemailsStore: Array<{ id: string; contactId?: string; voicemailSid: string; createdAt: string; durationSec?: number; transcription?: { value: string } }> = [];

  constructor(opts: MockConvofiOptions = {}) {
    this.latencyMs = opts.latencyMs ?? 150;
    this.failureRate = opts.failureRate ?? 0;
    this.rnd = seededRng((opts.seed ?? 12345) | 0);

    // Seed defaults
    this.contactsStore = DEFAULT_CONTACTS.map((c) => ({
      id: randomId('ct', 10, this.rnd),
      createdAt: nowIso(),
      ...c,
    }));

    // Few messages tied to first contact
    if (this.contactsStore.length > 0) {
      const cid = this.contactsStore[0].id;
      this.messagesStore.push(
        {
          id: randomId('msg', 12, this.rnd),
          source: 'mock',
          direction: 'INBOUND',
          contactId: cid,
          text: { value: 'Hey there 👋' },
          metadata: { provider: 'mock' },
          createdAt: nowIso(),
        },
        {
          id: randomId('msg', 12, this.rnd),
          source: 'mock',
          direction: 'OUTBOUND',
          contactId: cid,
          text: { value: 'Hello! How can I help?' },
          metadata: { provider: 'mock' },
          createdAt: nowIso(),
        }
      );
    }

    // Seed some calls
    this.seedCalls();

    // Bind services
    this.contacts = new MockContactsService(this);
    this.messages = new MockMessagesService(this);
    this.health = new MockHealthService(this);
    this.billing = new MockBillingService(this);
    this.calls = new MockCallsService(this);
    this.voicemails = new MockVoicemailsService(this);
    this.media = new MockMediaService(this);
    this.voice = new MockVoiceService(this);
    this.realtime = new MockRealtimeService(this);
  }

  private seedCalls() {
    const today = new Date();
    const iso = (d: Date) => d.toISOString();

    // Helper to add minutes
    const addMin = (d: Date, m: number) => new Date(d.getTime() + m * 60000);

    const contact = this.contactsStore[0];
    const cName = contact?.name && (contact.name as any).value ? (contact.name as any).value : 'Unknown';
    const cPhone = contact?.phone && (contact.phone as any).value ? (contact.phone as any).value : '+15550000000';

    // Today - one completed with recording
    const start1 = addMin(today, -90);
    const end1 = addMin(start1, 7);
    const recSid1 = randomId('RC', 12, this.rnd);
    this.callsStore.push({
      id: randomId('CA', 12, this.rnd),
      contactId: contact?.id,
      contactName: { value: cName },
      phone: { value: cPhone },
      direction: 'INBOUND',
      status: 'COMPLETED',
      startedAt: iso(start1),
      endedAt: iso(end1),
      durationSeconds: 420,
      hasRecording: true,
      hasVoicemail: false,
      recordingSid: recSid1,
      transcription: { value: 'Sample transcription of the call.' },
    });

    // Today - missed call
    const start2 = addMin(today, -60);
    this.callsStore.push({
      id: randomId('CA', 12, this.rnd),
      contactId: contact?.id,
      contactName: { value: cName },
      phone: { value: cPhone },
      direction: 'OUTBOUND',
      status: 'MISSED',
      startedAt: iso(start2),
      hasRecording: false,
      hasVoicemail: false,
    });

    // Older - voicemail
    const start3 = addMin(today, -24 * 60 - 30);
    const end3 = addMin(start3, 1);
    const vmSid = randomId('VM', 12, this.rnd);
    this.callsStore.push({
      id: randomId('CA', 12, this.rnd),
      contactId: contact?.id,
      contactName: { value: cName },
      phone: { value: cPhone },
      direction: 'INBOUND',
      status: 'COMPLETED',
      startedAt: iso(start3),
      endedAt: iso(end3),
      durationSeconds: 60,
      hasRecording: false,
      hasVoicemail: true,
      voicemailSid: vmSid,
      transcription: { value: 'Please call me back about the invoice.' },
    });

    // Seed voicemails collection
    this.voicemailsStore.push({
      id: randomId('VMR', 10, this.rnd),
      contactId: contact?.id,
      voicemailSid: vmSid,
      createdAt: iso(end3),
      durationSec: 60,
      transcription: { value: 'Please call me back about the invoice.' },
    });
  }

  // Internal helpers used by services
  async respond<T>(factory: () => T): Promise<T> {
    await new Promise((r) => setTimeout(r, this.latencyMs));
    if (this.failureRate > 0 && Math.random() < this.failureRate) {
      throw new Error('Mock network error');
    }
    return factory();
  }

  nextContactId() { return randomId('ct', 10, this.rnd); }
  nextMessageId() { return randomId('msg', 12, this.rnd); }
  nextCallId() { return randomId('CA', 12, this.rnd); }

  get contactsData(): ContactDto[] { return this.contactsStore; }
  set contactsData(v: ContactDto[]) { this.contactsStore = v; }

  get messagesData(): MessageDto[] { return this.messagesStore; }
  set messagesData(v: MessageDto[]) { this.messagesStore = v; }

  get callsData(): CallDetailDto[] { return this.callsStore; }
  set callsData(v: CallDetailDto[]) { this.callsStore = v; }

  get voicemailsData() { return this.voicemailsStore; }
  set voicemailsData(v: Array<{ id: string; contactId?: string; voicemailSid: string; createdAt: string; durationSec?: number; transcription?: { value: string } }>) { this.voicemailsStore = v; }
}

// Contacts
export class MockContactsService {
  constructor(private root: MockConvofiApiClient) {}

  public contactsControllerList({ limit = 50 }: { limit?: number; cursor?: string }): CancelablePromise<ContactDto[]> {
    return this.root.respond(() => this.root.contactsData.slice(0, limit)) as CancelablePromise<ContactDto[]>;
  }

  public contactsControllerCreate({ requestBody }: { requestBody: CreateContactDto }): CancelablePromise<ContactDto> {
    return this.root.respond(() => {
      const contact: ContactDto = {
        id: this.root.nextContactId(),
        createdAt: nowIso(),
        name: requestBody.name ? { value: requestBody.name } : undefined,
        phone: requestBody.phone ? { value: requestBody.phone } : undefined,
        email: requestBody.email ? { value: requestBody.email } : undefined,
        socialHandle: requestBody.socialHandle ? { value: requestBody.socialHandle } : undefined,
        notes: requestBody.notes ? { value: requestBody.notes } : undefined,
      };
      this.root.contactsData = [contact, ...this.root.contactsData];
      return contact;
    }) as CancelablePromise<ContactDto>;
  }

  public contactsControllerUpdate({ id, requestBody }: { id: string; requestBody: UpdateContactDto }): CancelablePromise<ContactDto> {
    return this.root.respond(() => {
      const idx = this.root.contactsData.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error('Contact not found');
      const prev = this.root.contactsData[idx];
      const updated: ContactDto = {
        ...prev,
        name: requestBody.name !== undefined ? { value: requestBody.name } : prev.name,
        phone: requestBody.phone !== undefined ? { value: requestBody.phone } : prev.phone,
        email: requestBody.email !== undefined ? { value: requestBody.email } : prev.email,
        socialHandle: requestBody.socialHandle !== undefined ? { value: requestBody.socialHandle } : prev.socialHandle,
        notes: requestBody.notes !== undefined ? { value: requestBody.notes } : prev.notes,
      };
      const copy = this.root.contactsData.slice();
      copy[idx] = updated;
      this.root.contactsData = copy;
      return updated;
    }) as CancelablePromise<ContactDto>;
  }
}

// Messages
export class MockMessagesService {
  constructor(private root: MockConvofiApiClient) {}

  public messagesControllerList({ limit = 50 }: { limit?: number; cursor?: string }): CancelablePromise<MessageDto[]> {
    return this.root.respond(() => this.root.messagesData.slice(0, limit)) as CancelablePromise<MessageDto[]>;
  }

  public messagesControllerSend({ requestBody }: { requestBody: SendMessageDto }): CancelablePromise<MessageDto> {
    return this.root.respond(() => {
      const msg: MessageDto = {
        id: this.root.nextMessageId(),
        source: 'mock',
        direction: 'OUTBOUND',
        contactId: requestBody.contactId,
        text: { value: requestBody.text },
        metadata: { provider: 'mock' },
        createdAt: nowIso(),
      };
      this.root.messagesData = [msg, ...this.root.messagesData];
      return msg;
    }) as CancelablePromise<MessageDto>;
  }
}

// Health
export class MockHealthService {
  constructor(private root: MockConvofiApiClient) {}
  public healthControllerGetHealth(): CancelablePromise<any> {
    return this.root.respond(() => ({ status: 'ok', time: nowIso() })) as CancelablePromise<any>;
  }
}

// Billing
export class MockBillingService {
  constructor(private root: MockConvofiApiClient) {}
  public billingControllerSubscription(): CancelablePromise<any> {
    return this.root.respond(() => ({ plan: 'pro', seats: 5, renewsAt: nowIso() })) as CancelablePromise<any>;
  }
  public billingControllerPortal(): CancelablePromise<any> {
    return this.root.respond(() => ({ url: 'https://billing.example.com/portal/mock' })) as CancelablePromise<any>;
  }
  public billingControllerCheckout(): CancelablePromise<any> {
    return this.root.respond(() => ({ sessionId: randomId('cs', 14, this.root['rnd']) })) as CancelablePromise<any>;
  }
}

// Calls
export class MockCallsService {
  constructor(private root: MockConvofiApiClient) {}

  // Existing mock endpoints
  public callsControllerClaim({ sid }: { sid: string }): CancelablePromise<any> {
    return this.root.respond(() => ({ ok: true, sid, action: 'claim' })) as CancelablePromise<any>;
  }
  public callsControllerAnswer({ sid }: { sid: string }): CancelablePromise<any> {
    return this.root.respond(() => ({ ok: true, sid, action: 'answer' })) as CancelablePromise<any>;
  }
  public callsControllerRelease({ sid }: { sid: string }): CancelablePromise<any> {
    return this.root.respond(() => ({ ok: true, sid, action: 'release' })) as CancelablePromise<any>;
  }

  // New mock-only endpoints for frontend needs
  public callsControllerList({ limit = 50 }: { limit?: number; cursor?: string }): CancelablePromise<{ items: CallListItemDto[]; nextCursor: string | null }> {
    return this.root.respond(() => {
      const items = this.root.callsData
        .slice()
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
        .slice(0, limit)
        .map(({ transcription, recordingSid, voicemailSid, ...rest }) => ({
          ...rest,
          hasRecording: !!recordingSid || rest.hasRecording,
          hasVoicemail: !!voicemailSid || rest.hasVoicemail,
        }));
      const nextCursor = null; // mock: no further pages
      return { items, nextCursor };
    }) as CancelablePromise<{ items: CallListItemDto[]; nextCursor: string | null }>;
  }

  public callsControllerGet({ id }: { id: string }): CancelablePromise<CallDetailDto> {
    return this.root.respond(() => {
      const found = this.root.callsData.find(c => c.id === id);
      if (!found) throw new Error('Call not found');
      return found;
    }) as CancelablePromise<CallDetailDto>;
  }

  public callsControllerGetRecordingUrl({ recordingSid }: { recordingSid: string }): CancelablePromise<{ url: string }> {
    return this.root.respond(() => ({
      url: `https://media.mock/recordings/${encodeURIComponent(recordingSid)}.mp3?token=${encodeURIComponent(this.root.nextMessageId())}`,
    })) as CancelablePromise<{ url: string }>;
  }

  public callsControllerGetVoicemailUrl({ voicemailSid }: { voicemailSid: string }): CancelablePromise<{ url: string }> {
    return this.root.respond(() => ({
      url: `https://media.mock/voicemail/${encodeURIComponent(voicemailSid)}.mp3?token=${encodeURIComponent(this.root.nextMessageId())}`,
    })) as CancelablePromise<{ url: string }>;
  }

  // Optional outbound initiation
  public callsControllerDial({ to }: { to: string }): CancelablePromise<{ id: string }> {
    return this.root.respond(() => {
      const id = this.root.nextCallId();
      const startedAt = new Date().toISOString();
      const item: CallDetailDto = {
        id,
        direction: 'OUTBOUND',
        status: 'RINGING',
        startedAt,
        phone: { value: to },
        hasRecording: false,
        hasVoicemail: false,
      };
      this.root.callsData = [item, ...this.root.callsData];
      return { id };
    }) as CancelablePromise<{ id: string }>;
  }
}

// Voicemails
export class MockVoicemailsService {
  constructor(private root: MockConvofiApiClient) {}

  public voicemailsControllerList({ limit = 50, cursor, contactId }: { limit?: number; cursor?: string; contactId?: string }): CancelablePromise<{ items: any[]; nextCursor: string | null }> {
    return this.root.respond(() => {
      const src = this.root.voicemailsData
        .filter(v => !contactId || v.contactId === contactId)
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const items = src.slice(0, limit).map(v => ({
        id: v.id,
        contactId: v.contactId,
        createdAt: v.createdAt,
        durationSec: v.durationSec,
        transcription: v.transcription,
      }));
      return { items, nextCursor: null };
    }) as CancelablePromise<{ items: any[]; nextCursor: string | null }>;
  }

  public voicemailsControllerGetById({ id }: { id: string }): CancelablePromise<any> {
    return this.root.respond(() => {
      const vm = this.root.voicemailsData.find(v => v.id === id);
      if (!vm) throw new Error('Voicemail not found');
      return {
        id: vm.id,
        contactId: vm.contactId,
        createdAt: vm.createdAt,
        durationSec: vm.durationSec,
        transcription: vm.transcription,
      };
    }) as CancelablePromise<any>;
  }

  public voicemailsControllerGetMediaUrl({ id }: { id: string }): CancelablePromise<{ url: string }> {
    return this.root.respond(() => ({ url: `https://media.mock/voicemail/${encodeURIComponent(id)}.mp3?token=${encodeURIComponent(this.root.nextMessageId())}` })) as CancelablePromise<{ url: string }>;
  }
}

// Media
export class MockMediaService {
  constructor(private root: MockConvofiApiClient) {}
  public mediaControllerGetRecordingUrl({ recordingSid }: { recordingSid: string }): CancelablePromise<{ url: string }> {
    return this.root.respond(() => ({ url: `https://media.mock/recordings/${encodeURIComponent(recordingSid)}.mp3?token=${encodeURIComponent(this.root.nextMessageId())}` })) as CancelablePromise<{ url: string }>;
  }
  public mediaControllerGetVoicemailUrl({ voicemailSid }: { voicemailSid: string }): CancelablePromise<{ url: string }> {
    return this.root.respond(() => ({ url: `https://media.mock/voicemail/${encodeURIComponent(voicemailSid)}.mp3?token=${encodeURIComponent(this.root.nextMessageId())}` })) as CancelablePromise<{ url: string }>;
  }
}

// Voice
export class MockVoiceService {
  constructor(private root: MockConvofiApiClient) {}
  public voiceControllerInboundTwiml(): CancelablePromise<any> {
    return this.root.respond(() => '<Response><Say>Welcome to Convofi Mock</Say></Response>') as CancelablePromise<any>;
  }
  public voiceControllerBridgeTwiml(): CancelablePromise<any> {
    return this.root.respond(() => '<Response><Dial>+15551230000</Dial></Response>') as CancelablePromise<any>;
  }
}

// Realtime
export class MockRealtimeService {
  constructor(private root: MockConvofiApiClient) {}
  public realtimeControllerStream(): CancelablePromise<any> {
    // In the mock, just acknowledge the call
    return this.root.respond(() => ({ connected: true, ts: nowIso() })) as CancelablePromise<any>;
  }
}

