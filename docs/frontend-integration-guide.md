# Convofi API Frontend Integration Guide

> **Complete guide for integrating the Convofi backend API with frontend applications using the TypeScript SDK**

## Table of Contents

1. [Quick Start](#quick-start)
2. [SDK Installation & Setup](#sdk-installation--setup)
3. [Authentication](#authentication)
4. [Core Services Overview](#core-services-overview)
5. [Organization Management](#organization-management)
6. [Contact Management](#contact-management)
7. [Message & Communication](#message--communication)
8. [Voice & Call Management](#voice--call-management)
9. [Analytics & Metrics](#analytics--metrics)
10. [Billing & Subscriptions](#billing--subscriptions)
11. [Reviews & Social Media](#reviews--social-media)
12. [AI & Templates](#ai--templates)
13. [Real-time Features](#real-time-features)
14. [Error Handling](#error-handling)
15. [Best Practices](#best-practices)
16. [Common Patterns](#common-patterns)

---

## Quick Start

```typescript
import { ConvofiApiClient } from '@convofi/api-sdk';

// Initialize the client
const api = new ConvofiApiClient({
  BASE: 'https://api.convofi.com',
  TOKEN: 'your-jwt-token-here'
});

// Example: Get your organizations
const orgs = await api.me.meControllerListOrgs();
console.log(orgs); // Array of organizations

// Example: Send a message
const message = await api.messages.messagesControllerSend({
  requestBody: {
    to: '+1234567890',
    content: 'Hello from Convofi!'
  }
});
```

## SDK Installation & Setup

### Installation

```bash
npm install @convofi/api-sdk
# or
yarn add @convofi/api-sdk
```

### Basic Configuration

```typescript
import { ConvofiApiClient, OpenAPI } from '@convofi/api-sdk';

// Method 1: Configure during instantiation
const api = new ConvofiApiClient({
  BASE: process.env.REACT_APP_API_BASE_URL || 'https://api.convofi.com',
  TOKEN: localStorage.getItem('auth-token'), // JWT token
  HEADERS: {
    'X-Client-Version': '1.0.0',
    'X-Platform': 'web'
  }
});

// Method 2: Configure globally (affects all instances)
OpenAPI.BASE = 'https://api.convofi.com';
OpenAPI.TOKEN = 'your-jwt-token';
const api = new ConvofiApiClient();
```

### Environment-specific Setup

```typescript
// config/api.ts
const getApiConfig = () => {
  const config = {
    development: {
      BASE: 'http://localhost:3001',
    },
    staging: {
      BASE: 'https://staging-api.convofi.com',
    },
    production: {
      BASE: 'https://api.convofi.com',
    }
  };
  
  const env = process.env.NODE_ENV || 'development';
  return config[env];
};

export const api = new ConvofiApiClient({
  ...getApiConfig(),
  TOKEN: () => localStorage.getItem('auth-token'), // Dynamic token
});
```

## Authentication

The Convofi API uses JWT Bearer token authentication. All endpoints (except health checks) require authentication.

### Token Management

```typescript
import { ConvofiApiClient, ApiError } from '@convofi/api-sdk';

class ApiClient {
  private client: ConvofiApiClient;
  private refreshTokenPromise: Promise<string> | null = null;

  constructor() {
    this.client = new ConvofiApiClient({
      BASE: process.env.REACT_APP_API_BASE_URL,
      TOKEN: this.getToken,
    });
  }

  private getToken = async (): Promise<string> => {
    const token = localStorage.getItem('auth-token');
    if (!token) throw new Error('No authentication token');
    
    // Check if token is expired and refresh if needed
    if (this.isTokenExpired(token)) {
      return this.refreshToken();
    }
    
    return token;
  };

  private async refreshToken(): Promise<string> {
    // Prevent multiple simultaneous refresh attempts
    if (this.refreshTokenPromise) {
      return this.refreshTokenPromise;
    }

    this.refreshTokenPromise = this.performTokenRefresh();
    try {
      const newToken = await this.refreshTokenPromise;
      localStorage.setItem('auth-token', newToken);
      return newToken;
    } finally {
      this.refreshTokenPromise = null;
    }
  }

  private async performTokenRefresh(): Promise<string> {
    const refreshToken = localStorage.getItem('refresh-token');
    // Implement your token refresh logic here
    // This would typically call your auth service
    throw new Error('Token refresh not implemented');
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }

  get api() {
    return this.client;
  }
}

export const apiClient = new ApiClient();
export const api = apiClient.api;
```

### Auth State Management (React Example)

```typescript
// hooks/useAuth.ts
import { useState, useEffect } from 'react';
import { api } from '../config/api';

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('auth-token');
      if (!token) {
        setLoading(false);
        return;
      }

      // Verify token by fetching user organizations
      const orgs = await api.me.meControllerListOrgs();
      setIsAuthenticated(true);
      setUser({ organizations: orgs });
    } catch (error) {
      localStorage.removeItem('auth-token');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const login = (token: string) => {
    localStorage.setItem('auth-token', token);
    setIsAuthenticated(true);
    checkAuthStatus();
  };

  const logout = () => {
    localStorage.removeItem('auth-token');
    setIsAuthenticated(false);
    setUser(null);
  };

  return { isAuthenticated, user, loading, login, logout };
};
```

## Core Services Overview

The ConvofiApiClient provides access to all backend services through organized service objects:

```typescript
const api = new ConvofiApiClient(config);

// Organization & User Management
api.me.*              // Current user operations
api.organizations.*   // Organization management
api.orgInvites.*     // Organization invitations

// Communication
api.contacts.*       // Contact management
api.messages.*       // SMS/messaging
api.voice.*         // Voice calls & TwiML
api.calls.*         // Call management
api.voicemails.*    // Voicemail handling

// Business Features
api.reviews.*       // Review management
api.social.*        // Social media integration
api.templates.*     // Message templates
api.ai.*           // AI-powered features

// Platform Management
api.billing.*       // Subscription management
api.analytics.*     // Analytics & reporting
api.metrics.*       // Organization metrics
api.integrations.*  // Third-party integrations

// Configuration
api.locations.*     // Business locations
api.phoneProvisioning.* // Phone number management
api.widget.*        // Customer widget

// System
api.health.*        // API health checks
```

## Organization Management

### Get Current User's Organizations

```typescript
// Get all organizations for the current user
const organizations = await api.me.meControllerListOrgs();

// Response structure
interface OrgResponse {
  items: Array<{
    id: string;
    name: string;
    role: 'owner' | 'admin' | 'member';
  }>;
}
```

### Create New Organization

```typescript
const newOrg = await api.organizations.organizationsControllerCreate({
  requestBody: {
    name: 'My Business',
    industry: 'Technology',
    businessType: 'LLC',
    description: 'Customer service platform',
    website: 'https://mybusiness.com',
    phoneNumber: '+1234567890' // E.164 format, optional
  }
});

// Response includes organization details and user role
console.log(newOrg.organization.id);
console.log(newOrg.membership.role); // 'owner'
console.log(newOrg.channels); // Phone channels if provided
```

### Update Organization

```typescript
// Update organization details (requires owner/admin role)
const updated = await api.organizations.organizationsControllerUpdateOrganization({
  orgId: 'org-123',
  requestBody: {
    name: 'Updated Business Name',
    status: 'inactive', // 'active' | 'inactive'
    industry: 'Healthcare',
    description: 'Updated description'
  }
});

console.log(updated.organization.status); // 'inactive'
```

### Member Role Management

```typescript
// Update a member's role (requires owner)
const roleUpdate = await api.organizations.organizationsControllerUpdateMemberRole({
  orgId: 'org-123',
  userId: 'user-456',
  requestBody: {
    role: 'admin' // 'owner' | 'admin' | 'member'
  }
});

console.log(roleUpdate.role); // 'admin'
console.log(roleUpdate.user.email); // Updated user's email
```

### Transfer Ownership

```typescript
// Transfer organization ownership (requires current owner)
const transfer = await api.organizations.organizationsControllerTransferOwnership({
  orgId: 'org-123',
  requestBody: {
    newOwnerId: 'user-456'
  }
});

console.log(transfer.previousOwner.newRole); // 'admin'
console.log(transfer.newOwner.role); // 'owner'
console.log(transfer.message); // Success message
```

### Organization Invitations

```typescript
// Send invitation to join organization
const invitation = await api.orgInvites.orgInvitesControllerCreate({
  orgId: 'org-123',
  requestBody: {
    email: 'user@example.com',
    role: 'member' // Optional, defaults to 'member'
  }
});

// List pending invitations
const invites = await api.orgInvites.orgInvitesControllerList({
  orgId: 'org-123'
});

// Cancel invitation
await api.orgInvites.orgInvitesControllerDelete({
  orgId: 'org-123',
  id: 'invite-id'
});

// Accept invitation (public endpoint)
const acceptance = await api.invites.invitesControllerAccept({
  requestBody: {
    token: 'invitation-token',
    acceptedAt: new Date().toISOString()
  }
});
```

## Contact Management

### List Contacts

```typescript
// Get contacts with pagination
const contacts = await api.contacts.contactsControllerList({
  limit: 50, // Optional, defaults to 50
  cursor: 'cursor-from-previous-response' // Optional for pagination
});

// Contacts include metadata
contacts.forEach(contact => {
  console.log(contact.id);
  console.log(contact.name);
  console.log(contact.phone);
  console.log(contact.email);
  console.log(contact.socialHandle);
  console.log(contact.createdAt);
});
```

### Create Contact

```typescript
const newContact = await api.contacts.contactsControllerCreate({
  requestBody: {
    name: 'John Doe',
    phone: '+1234567890',
    email: 'john@example.com',
    socialHandle: '@johndoe',
    notes: 'VIP customer'
  }
});

console.log(newContact.id); // Generated contact ID
```

### Update Contact

```typescript
const updatedContact = await api.contacts.contactsControllerUpdate({
  id: 'contact-123',
  requestBody: {
    name: 'John Smith',
    notes: 'Updated VIP status'
  }
});
```

### Contact Integration Example (React Hook)

```typescript
// hooks/useContacts.ts
import { useState, useEffect } from 'react';
import { api } from '../config/api';
import type { ContactDto } from '@convofi/api-sdk';

export const useContacts = () => {
  const [contacts, setContacts] = useState<ContactDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadContacts = async () => {
    try {
      setLoading(true);
      const result = await api.contacts.contactsControllerList({ limit: 100 });
      setContacts(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const createContact = async (contactData: CreateContactDto) => {
    try {
      const newContact = await api.contacts.contactsControllerCreate({
        requestBody: contactData
      });
      setContacts(prev => [newContact, ...prev]);
      return newContact;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create contact');
      throw err;
    }
  };

  const updateContact = async (id: string, updates: UpdateContactDto) => {
    try {
      const updated = await api.contacts.contactsControllerUpdate({
        id,
        requestBody: updates
      });
      setContacts(prev => prev.map(c => c.id === id ? updated : c));
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update contact');
      throw err;
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  return {
    contacts,
    loading,
    error,
    reload: loadContacts,
    createContact,
    updateContact
  };
};
```

## Message & Communication

### Send Messages

```typescript
// Send SMS message
const message = await api.messages.messagesControllerSend({
  requestBody: {
    to: '+1234567890',
    content: 'Hello! This is a message from Convofi.',
    from: '+0987654321' // Optional: specify sender number
  }
});

console.log(message.id); // Message ID
console.log(message.status); // Delivery status
```

### List Messages

```typescript
// Get message history with pagination
const messages = await api.messages.messagesControllerList({
  limit: 50,
  cursor: 'optional-cursor-for-pagination'
});

messages.forEach(msg => {
  console.log(`${msg.direction}: ${msg.content}`);
  console.log(`Status: ${msg.status}`);
  console.log(`Created: ${msg.createdAt}`);
});
```

### Message Integration Example

```typescript
// components/MessageInterface.tsx
import React, { useState } from 'react';
import { useMessages } from '../hooks/useMessages';

export const MessageInterface = () => {
  const { messages, sendMessage, loading } = useMessages();
  const [newMessage, setNewMessage] = useState('');
  const [recipient, setRecipient] = useState('');

  const handleSend = async () => {
    if (!newMessage.trim() || !recipient.trim()) return;
    
    try {
      await sendMessage({
        to: recipient,
        content: newMessage
      });
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <div>
      <div className="messages">
        {messages.map(msg => (
          <div key={msg.id} className={`message ${msg.direction}`}>
            <span>{msg.content}</span>
            <small>{new Date(msg.createdAt).toLocaleString()}</small>
          </div>
        ))}
      </div>
      
      <div className="message-input">
        <input
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="Phone number (+1234567890)"
        />
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
        />
        <button onClick={handleSend} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
};
```

## Voice & Call Management

### Voice Token & TwiML

```typescript
// Get voice token for client SDK
const tokenResponse = await api.voice.voiceControllerGetToken();
console.log(tokenResponse.token); // Twilio access token

// Get inbound call TwiML
const twimlResponse = await api.voice.voiceControllerInboundTwiml({
  // Query parameters based on your TwiML configuration
});
```

### Call Management

```typescript
// List calls with filtering
const calls = await api.calls.callsBrowseControllerList({
  limit: 50,
  cursor: 'optional-cursor'
});

// Get specific call details
const callDetails = await api.calls.callsBrowseControllerGetCall({
  id: 'call-123'
});

// Call management actions
await api.calls.callsControllerClaim({ sid: 'call-sid' });
await api.calls.callsControllerAnswer({ sid: 'call-sid' });
await api.calls.callsControllerRelease({ sid: 'call-sid' });

// Get call recording URL
const recordingUrl = await api.calls.callsBrowseControllerGetRecordingUrl({
  id: 'call-123'
});
```

### Voicemail Management

```typescript
// List voicemails
const voicemails = await api.voicemails.voicemailsControllerList({
  limit: 20
});

// Get voicemail details
const voicemail = await api.voicemails.voicemailsControllerGet({
  id: 'vm-123'
});

// Mark voicemail as listened
await api.voicemails.voicemailsControllerMarkListened({
  id: 'vm-123'
});

// Get voicemail media URL
const mediaUrl = await api.voicemails.voicemailsControllerGetMediaUrl({
  id: 'vm-123'
});
```

## Analytics & Metrics

### Organization Metrics

```typescript
// Get comprehensive org metrics
const metrics = await api.metrics.metricsControllerGetMetrics();

console.log(metrics.contacts.total);
console.log(metrics.messages.total);
console.log(metrics.messages.last30Days);
console.log(metrics.calls.total);
console.log(metrics.calls.avgDurationSec);
console.log(metrics.channels.active);
```

### Advanced Analytics

```typescript
// Response time analytics
const responseMetrics = await api.analytics.analyticsControllerGetResponseTime({
  startDate: '2024-01-01',
  endDate: '2024-01-31',
  granularity: 'day' // 'hour' | 'day' | 'week' | 'month'
});

// Conversion analytics
const conversionMetrics = await api.analytics.analyticsControllerGetConversion({
  startDate: '2024-01-01',
  endDate: '2024-01-31'
});

// Trend analysis
const trends = await api.analytics.analyticsControllerGetTrends({
  metric: 'messages', // 'calls' | 'contacts' | 'revenue'
  period: '30d' // '7d' | '30d' | '90d' | '1y'
});

// Channel performance
const channelStats = await api.analytics.analyticsControllerGetChannels({
  startDate: '2024-01-01',
  endDate: '2024-01-31'
});

// Agent performance
const agentStats = await api.analytics.analyticsControllerGetAgents({
  startDate: '2024-01-01',
  endDate: '2024-01-31'
});

// Generate custom report
const report = await api.analytics.analyticsControllerGenerateReport({
  requestBody: {
    reportType: 'monthly_summary',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    includeCharts: true,
    format: 'pdf' // 'pdf' | 'excel' | 'csv'
  }
});
```

### Analytics Dashboard Example

```typescript
// hooks/useAnalytics.ts
export const useAnalytics = (dateRange: { start: string; end: string }) => {
  const [analytics, setAnalytics] = useState({
    metrics: null,
    responseTime: null,
    conversion: null,
    trends: null,
    loading: true
  });

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const [metrics, responseTime, conversion, trends] = await Promise.all([
          api.metrics.metricsControllerGetMetrics(),
          api.analytics.analyticsControllerGetResponseTime(dateRange),
          api.analytics.analyticsControllerGetConversion(dateRange),
          api.analytics.analyticsControllerGetTrends({
            metric: 'messages',
            period: '30d'
          })
        ]);

        setAnalytics({
          metrics,
          responseTime,
          conversion,
          trends,
          loading: false
        });
      } catch (error) {
        console.error('Analytics loading failed:', error);
      }
    };

    loadAnalytics();
  }, [dateRange]);

  return analytics;
};
```

## Billing & Subscriptions

### Subscription Management

```typescript
// Get current subscription info
const subscription = await api.billing.billingControllerSubscription();
console.log(subscription.plan); // Current plan name
console.log(subscription.status); // 'active' | 'past_due' | 'canceled'
console.log(subscription.currentPeriodEnd);

// Cancel subscription
const cancellation = await api.billing.billingControllerCancelSubscription();
console.log(cancellation.status); // 'canceled'
console.log(cancellation.canceledAt);

// Update subscription plan (upgrade/downgrade)
const planUpdate = await api.billing.billingControllerUpdateSubscription({
  requestBody: {
    planId: 'pro-plan-id'
  }
});
console.log(planUpdate.plan); // 'Pro Plan'
console.log(planUpdate.message); // Success message

// Get Stripe portal URL
const portalResponse = await api.billing.billingControllerPortal();
window.open(portalResponse.url, '_blank'); // Open Stripe portal

// Create checkout session
const checkoutResponse = await api.billing.billingControllerCheckout();
console.log(checkoutResponse.sessionId); // Stripe session ID
```

### Billing Integration Example

```typescript
// components/BillingDashboard.tsx
import React, { useState, useEffect } from 'react';
import { api } from '../config/api';

export const BillingDashboard = () => {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    try {
      const sub = await api.billing.billingControllerSubscription();
      setSubscription(sub);
    } catch (error) {
      console.error('Failed to load subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return;
    
    try {
      await api.billing.billingControllerCancelSubscription();
      await loadSubscription(); // Reload to show updated status
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
    }
  };

  const openBillingPortal = async () => {
    try {
      const portal = await api.billing.billingControllerPortal();
      window.open(portal.url, '_blank');
    } catch (error) {
      console.error('Failed to open billing portal:', error);
    }
  };

  if (loading) return <div>Loading subscription...</div>;

  return (
    <div className="billing-dashboard">
      <h2>Subscription</h2>
      <div className="subscription-info">
        <p><strong>Plan:</strong> {subscription?.plan || 'None'}</p>
        <p><strong>Status:</strong> {subscription?.status}</p>
        {subscription?.currentPeriodEnd && (
          <p><strong>Next billing:</strong> {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
        )}
      </div>
      
      <div className="billing-actions">
        <button onClick={openBillingPortal}>
          Manage Billing
        </button>
        {subscription?.status === 'active' && (
          <button onClick={handleCancelSubscription} className="danger">
            Cancel Subscription
          </button>
        )}
      </div>
    </div>
  );
};
```

## Reviews & Social Media

### Review Management

```typescript
// List reviews
const reviews = await api.reviews.reviewsControllerList({
  limit: 50,
  source: 'google', // Optional filter
  rating: 5 // Optional rating filter
});

// Get review statistics
const reviewStats = await api.reviews.reviewsControllerGetStats({
  startDate: '2024-01-01',
  endDate: '2024-01-31'
});

// Get competitor benchmarks
const competitors = await api.reviews.reviewsControllerGetCompetitors();

// Reply to a review
const reply = await api.reviews.reviewsControllerReply({
  id: 'review-123',
  requestBody: {
    content: 'Thank you for your feedback!',
    isPublic: true
  }
});

// Request a review from customer
const reviewRequest = await api.reviews.reviewsControllerRequest({
  requestBody: {
    customerEmail: 'customer@example.com',
    platform: 'google',
    customMessage: 'We'd love your feedback!'
  }
});
```

### Social Media Integration

```typescript
// Get connected social accounts
const socialAccounts = await api.social.socialControllerGetAccounts();

// Connect new social account
const connection = await api.social.socialControllerConnect({
  requestBody: {
    platform: 'facebook',
    accessToken: 'platform-access-token',
    accountId: 'platform-account-id'
  }
});

// Get OAuth URL for social platform
const oauthUrl = await api.social.socialControllerGetOAuthUrl({
  platform: 'instagram',
  redirectUri: 'https://yourapp.com/callback'
});

// List social conversations
const conversations = await api.social.socialControllerGetConversations({
  limit: 20,
  platform: 'facebook' // Optional filter
});

// Send social media reply
const socialReply = await api.social.socialControllerReply({
  requestBody: {
    conversationId: 'conv-123',
    content: 'Thanks for reaching out!',
    platform: 'instagram'
  }
});

// Mark conversation as read
await api.social.socialControllerMarkRead({
  conversationId: 'conv-123'
});

// Get social insights
const insights = await api.social.socialControllerGetInsights({
  startDate: '2024-01-01',
  endDate: '2024-01-31'
});
```

## AI & Templates

### AI-Powered Features

```typescript
// Get suggested reply for message
const suggestion = await api.ai.aiControllerSuggestReply({
  requestBody: {
    conversationHistory: [
      { role: 'customer', content: 'I need help with my order' },
      { role: 'agent', content: 'I can help you with that!' }
    ],
    context: 'customer_support',
    tone: 'professional' // 'friendly' | 'professional' | 'casual'
  }
});

console.log(suggestion.suggestedReply);
console.log(suggestion.confidence); // 0-1 confidence score

// Analyze sentiment of message
const sentiment = await api.ai.aiControllerAnalyzeSentiment({
  requestBody: {
    text: 'I am really unhappy with this service!',
    context: 'customer_feedback'
  }
});

console.log(sentiment.sentiment); // 'positive' | 'negative' | 'neutral'
console.log(sentiment.confidence);
console.log(sentiment.emotions); // Array of detected emotions

// Summarize call transcript
const summary = await api.ai.aiControllerSummarizeCall({
  requestBody: {
    transcript: 'Full call transcript text...',
    includeSentiment: true,
    includeActionItems: true
  }
});

console.log(summary.summary);
console.log(summary.keyPoints);
console.log(summary.actionItems);
console.log(summary.sentiment);

// Generate suggested tags
const tagSuggestions = await api.ai.aiControllerSuggestTags({
  requestBody: {
    content: 'Customer complaint about billing issue',
    existingTags: ['billing', 'support'] // Optional context
  }
});

console.log(tagSuggestions.tags);

// Generate FAQs from conversations
const faqs = await api.ai.aiControllerGenerateFaqs({
  requestBody: {
    conversationSample: 'Multiple conversation texts...',
    maxFaqs: 10,
    category: 'customer_support'
  }
});

console.log(faqs.faqs); // Array of FAQ objects
```

### Template Management

```typescript
// List message templates
const templates = await api.templates.templatesControllerList({
  category: 'welcome', // Optional filter
  limit: 50
});

// Get template categories
const categories = await api.templates.templatesControllerGetDefaults();

// Create new template
const newTemplate = await api.templates.templatesControllerCreate({
  requestBody: {
    name: 'Welcome Message',
    content: 'Welcome to {{businessName}}! How can we help you today?',
    category: 'welcome',
    variables: ['businessName'],
    isActive: true
  }
});

// Update template
const updatedTemplate = await api.templates.templatesControllerUpdate({
  id: 'template-123',
  requestBody: {
    content: 'Updated welcome message for {{businessName}}!',
    isActive: true
  }
});

// Use template (process variables)
const processedTemplate = await api.templates.templatesControllerUse({
  requestBody: {
    templateId: 'template-123',
    variables: {
      businessName: 'Acme Corp',
      customerName: 'John'
    }
  }
});

console.log(processedTemplate.processedContent);

// Get template insights
const insights = await api.templates.templatesControllerGetInsights({
  startDate: '2024-01-01',
  endDate: '2024-01-31'
});

console.log(insights.mostUsedTemplates);
console.log(insights.performanceMetrics);

// Delete template
await api.templates.templatesControllerDelete({
  id: 'template-123'
});
```

### AI & Templates Integration Example

```typescript
// hooks/useAiAssistant.ts
export const useAiAssistant = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const getSuggestedReply = async (conversationHistory: any[], context: string) => {
    setLoading(true);
    try {
      const suggestion = await api.ai.aiControllerSuggestReply({
        requestBody: {
          conversationHistory,
          context,
          tone: 'professional'
        }
      });
      
      setSuggestions(prev => [...prev, suggestion]);
      return suggestion;
    } catch (error) {
      console.error('Failed to get AI suggestion:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeMessageSentiment = async (text: string) => {
    try {
      return await api.ai.aiControllerAnalyzeSentiment({
        requestBody: { text, context: 'customer_message' }
      });
    } catch (error) {
      console.error('Sentiment analysis failed:', error);
    }
  };

  return {
    suggestions,
    loading,
    getSuggestedReply,
    analyzeMessageSentiment
  };
};
```

## Real-time Features

### Server-Sent Events (SSE)

```typescript
// Connect to real-time events stream
const connectToRealtime = () => {
  // Note: This endpoint returns SSE stream, not JSON
  const eventSource = new EventSource('/v1/realtime/stream', {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('auth-token')}`
    }
  });

  eventSource.onmessage = (event) => {
    const data = JSON.parse(event.data);
    console.log('Real-time event:', data);
    
    // Handle different event types
    switch (data.type) {
      case 'new_message':
        handleNewMessage(data.payload);
        break;
      case 'call_status_update':
        handleCallUpdate(data.payload);
        break;
      case 'organization_update':
        handleOrgUpdate(data.payload);
        break;
    }
  };

  eventSource.onerror = (error) => {
    console.error('SSE connection error:', error);
  };

  return eventSource;
};

// Real-time integration example
const useRealtime = () => {
  const [events, setEvents] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const eventSource = connectToRealtime();
    
    eventSource.onopen = () => setConnected(true);
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setEvents(prev => [data, ...prev.slice(0, 99)]); // Keep last 100 events
    };

    return () => {
      eventSource.close();
      setConnected(false);
    };
  }, []);

  return { events, connected };
};
```

## Error Handling

### Comprehensive Error Handling

```typescript
import { ApiError } from '@convofi/api-sdk';

// Error handling utility
export const handleApiError = (error: any) => {
  if (error instanceof ApiError) {
    const { status, statusText, body } = error;
    
    switch (status) {
      case 401:
        // Handle authentication errors
        localStorage.removeItem('auth-token');
        window.location.href = '/login';
        break;
        
      case 403:
        // Handle authorization errors
        console.error('Access denied:', body?.message);
        break;
        
      case 404:
        console.error('Resource not found:', body?.message);
        break;
        
      case 429:
        // Handle rate limiting
        console.error('Rate limited. Please try again later.');
        break;
        
      case 500:
        console.error('Server error:', body?.message);
        break;
        
      default:
        console.error(`API Error ${status}:`, body?.message || statusText);
    }
    
    return {
      code: status,
      message: body?.message || statusText,
      requestId: body?.requestId
    };
  }
  
  // Handle network errors
  return {
    code: 'NETWORK_ERROR',
    message: error.message || 'Network request failed'
  };
};

// API wrapper with error handling
export const apiCall = async <T>(
  apiFunction: () => Promise<T>
): Promise<{ data?: T; error?: any }> => {
  try {
    const data = await apiFunction();
    return { data };
  } catch (error) {
    const handledError = handleApiError(error);
    return { error: handledError };
  }
};

// Usage example
const loadContacts = async () => {
  const { data, error } = await apiCall(() =>
    api.contacts.contactsControllerList({ limit: 50 })
  );
  
  if (error) {
    setError(`Failed to load contacts: ${error.message}`);
    return;
  }
  
  setContacts(data);
};
```

### React Error Boundary for API Errors

```typescript
// components/ApiErrorBoundary.tsx
import React from 'react';

interface Props {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: any; retry: () => void }>;
}

interface State {
  hasError: boolean;
  error: any;
}

export class ApiErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('API Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return (
        <FallbackComponent
          error={this.state.error}
          retry={() => this.setState({ hasError: false, error: null })}
        />
      );
    }

    return this.props.children;
  }
}

const DefaultErrorFallback = ({ error, retry }: { error: any; retry: () => void }) => (
  <div className="error-boundary">
    <h3>Something went wrong</h3>
    <p>{error?.message || 'An unexpected error occurred'}</p>
    <button onClick={retry}>Try Again</button>
  </div>
);
```

## Best Practices

### 1. Configuration Management

```typescript
// config/api-config.ts
export const getApiConfig = () => ({
  BASE: process.env.REACT_APP_API_URL || 'http://localhost:3001',
  TOKEN: () => localStorage.getItem('auth-token'),
  HEADERS: {
    'X-Client-Version': process.env.REACT_APP_VERSION || '1.0.0',
    'X-Client-Platform': 'web'
  },
  // Add request interceptor for logging
  interceptors: {
    request: (config: any) => {
      console.log('API Request:', config.method, config.url);
      return config;
    },
    response: (response: any) => {
      console.log('API Response:', response.status, response.url);
      return response;
    }
  }
});
```

### 2. Type Safety

```typescript
// types/api.ts
import type { 
  ContactDto, 
  MessageDto, 
  OrganizationDto,
  CreateContactDto,
  SendMessageDto
} from '@convofi/api-sdk';

// Extend SDK types with app-specific types
export interface AppContact extends ContactDto {
  lastInteraction?: Date;
  tags?: string[];
  customFields?: Record<string, any>;
}

export interface AppMessage extends MessageDto {
  isRead?: boolean;
  sentiment?: 'positive' | 'negative' | 'neutral';
}

// Create type-safe hooks
export const useTypedApi = () => {
  const createContact = (data: CreateContactDto): Promise<AppContact> => {
    return api.contacts.contactsControllerCreate({ requestBody: data });
  };
  
  const sendMessage = (data: SendMessageDto): Promise<AppMessage> => {
    return api.messages.messagesControllerSend({ requestBody: data });
  };
  
  return { createContact, sendMessage };
};
```

### 3. Caching Strategy

```typescript
// utils/api-cache.ts
class ApiCache {
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  set(key: string, data: any, ttlMs: number = 5 * 60 * 1000) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMs
    });
  }

  get(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;
    
    if (Date.now() - cached.timestamp > cached.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.data;
  }

  invalidate(pattern: string) {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }
}

export const apiCache = new ApiCache();

// Cached API wrapper
export const cachedApiCall = async <T>(
  key: string,
  apiFunction: () => Promise<T>,
  ttlMs?: number
): Promise<T> => {
  const cached = apiCache.get(key);
  if (cached) return cached;
  
  const data = await apiFunction();
  apiCache.set(key, data, ttlMs);
  return data;
};
```

### 4. Request Optimization

```typescript
// utils/batch-requests.ts
class RequestBatcher {
  private batches = new Map<string, Array<{
    resolve: (value: any) => void;
    reject: (error: any) => void;
    params: any;
  }>>();

  private timers = new Map<string, NodeJS.Timeout>();

  batch<T>(
    key: string,
    params: any,
    batchFunction: (allParams: any[]) => Promise<T[]>,
    delayMs = 100
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      if (!this.batches.has(key)) {
        this.batches.set(key, []);
      }

      this.batches.get(key)!.push({ resolve, reject, params });

      // Clear existing timer
      if (this.timers.has(key)) {
        clearTimeout(this.timers.get(key)!);
      }

      // Set new timer to execute batch
      this.timers.set(key, setTimeout(async () => {
        const batch = this.batches.get(key)!;
        this.batches.delete(key);
        this.timers.delete(key);

        try {
          const allParams = batch.map(item => item.params);
          const results = await batchFunction(allParams);
          
          batch.forEach((item, index) => {
            item.resolve(results[index]);
          });
        } catch (error) {
          batch.forEach(item => item.reject(error));
        }
      }, delayMs));
    });
  }
}

export const requestBatcher = new RequestBatcher();

// Usage for batching contact fetches
export const batchedGetContact = (contactId: string) => {
  return requestBatcher.batch(
    'get-contacts',
    contactId,
    async (contactIds: string[]) => {
      // This would need a batch endpoint from the API
      const results = await Promise.all(
        contactIds.map(id => api.contacts.contactsControllerGet({ id }))
      );
      return results;
    }
  );
};
```

## Common Patterns

### 1. Pagination Helper

```typescript
// utils/pagination.ts
export class PaginationHelper<T> {
  private items: T[] = [];
  private hasMore = true;
  private cursor: string | undefined;

  constructor(
    private fetchFunction: (cursor?: string) => Promise<{ items: T[]; nextCursor?: string }>
  ) {}

  async loadMore(limit = 50): Promise<T[]> {
    if (!this.hasMore) return this.items;

    try {
      const response = await this.fetchFunction(this.cursor);
      this.items.push(...response.items);
      this.cursor = response.nextCursor;
      this.hasMore = !!response.nextCursor;
      return this.items;
    } catch (error) {
      console.error('Pagination error:', error);
      throw error;
    }
  }

  reset() {
    this.items = [];
    this.cursor = undefined;
    this.hasMore = true;
  }

  get allItems() {
    return this.items;
  }

  get canLoadMore() {
    return this.hasMore;
  }
}

// Usage
const contactsPagination = new PaginationHelper(
  (cursor) => api.contacts.contactsControllerList({ cursor, limit: 50 })
);
```

### 2. Form Validation with API

```typescript
// hooks/useFormValidation.ts
export const useFormValidation = <T>(
  initialData: T,
  validationRules: Record<keyof T, (value: any) => Promise<string | null>>
) => {
  const [data, setData] = useState<T>(initialData);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [validating, setValidating] = useState<Set<keyof T>>(new Set());

  const validateField = async (field: keyof T, value: any) => {
    if (!validationRules[field]) return;

    setValidating(prev => new Set(prev).add(field));
    
    try {
      const error = await validationRules[field](value);
      setErrors(prev => ({ ...prev, [field]: error }));
    } catch (err) {
      setErrors(prev => ({ ...prev, [field]: 'Validation failed' }));
    } finally {
      setValidating(prev => {
        const newSet = new Set(prev);
        newSet.delete(field);
        return newSet;
      });
    }
  };

  const updateField = (field: keyof T, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
    validateField(field, value);
  };

  const isValid = Object.values(errors).every(error => !error) && validating.size === 0;

  return { data, errors, updateField, isValid, validating: validating.size > 0 };
};

// Example validation rules using API
const contactValidationRules = {
  email: async (email: string) => {
    if (!email) return 'Email is required';
    if (!/\S+@\S+\.\S+/.test(email)) return 'Invalid email format';
    
    // Check if email already exists (hypothetical endpoint)
    try {
      // await api.contacts.contactsControllerCheckEmail({ email });
      return null; // Email is valid and available
    } catch (error) {
      return 'Email already in use';
    }
  },
  phone: async (phone: string) => {
    if (!phone) return null; // Phone is optional
    if (!/^\+[1-9]\d{1,14}$/.test(phone)) return 'Invalid phone format (E.164)';
    return null;
  }
};
```

### 3. Offline Support

```typescript
// utils/offline-queue.ts
class OfflineQueue {
  private queue: Array<{
    id: string;
    operation: () => Promise<any>;
    retry: number;
    maxRetries: number;
  }> = [];

  add(operation: () => Promise<any>, maxRetries = 3) {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.queue.push({ id, operation, retry: 0, maxRetries });
    
    if (navigator.onLine) {
      this.processQueue();
    }
  }

  async processQueue() {
    while (this.queue.length > 0) {
      const item = this.queue[0];
      
      try {
        await item.operation();
        this.queue.shift(); // Remove successful operation
      } catch (error) {
        console.error('Queue operation failed:', error);
        
        item.retry++;
        if (item.retry >= item.maxRetries) {
          console.error('Max retries reached, removing operation:', item.id);
          this.queue.shift();
        } else {
          // Move to end of queue for retry
          this.queue.push(this.queue.shift()!);
          break; // Stop processing for now
        }
      }
    }
  }
}

export const offlineQueue = new OfflineQueue();

// Listen for online/offline events
window.addEventListener('online', () => {
  console.log('Back online, processing queue');
  offlineQueue.processQueue();
});

// Usage
export const sendMessageOfflineSupport = async (messageData: SendMessageDto) => {
  const operation = () => api.messages.messagesControllerSend({
    requestBody: messageData
  });

  if (navigator.onLine) {
    return operation();
  } else {
    offlineQueue.add(operation);
    return Promise.resolve({ id: 'offline-' + Date.now(), status: 'queued' });
  }
};
```

---

## Conclusion

This comprehensive guide covers all aspects of integrating with the Convofi API using the auto-generated TypeScript SDK. The SDK provides type-safe, consistent access to all backend functionality while handling authentication, error handling, and request/response formatting automatically.

### Key Takeaways:

- **Type Safety**: Full TypeScript support with auto-generated types
- **Consistency**: Uniform patterns across all API endpoints
- **Authentication**: Automatic bearer token handling
- **Error Handling**: Structured error responses with proper HTTP status codes
- **Real-time**: SSE support for live updates
- **Scalability**: Built-in pagination, caching, and optimization patterns

### Next Steps:

1. Install and configure the SDK in your frontend application
2. Set up authentication and error handling
3. Implement the specific features your application needs
4. Add real-time capabilities for live updates
5. Optimize with caching and request batching as needed

The SDK will automatically stay in sync with backend changes when regenerated, making it a robust foundation for your frontend application.