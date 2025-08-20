# Convofi – Product Requirements Document (PRD)
## 1. Executive Summary
**Mission**
To empower small businesses with a unified, AI-powered communication and reputation management platform that centralizes calls, messages, and customer feedback—simplifying operations, improving customer engagement, and boosting online reputation.
**Vision**
To become the most affordable and easy-to-use alternative to Podium, providing the essential tools SMBs need—without unnecessary complexity or bloated pricing.
**Objectives**
- Launch MVP in 4–5 months.
- Acquire 50 paying customers in Year 1.
- Maintain churn rate under 5% monthly.
- Deliver unified communications, review management, and customer insights in one platform.
---
## 2. Product Overview
**Problem**
Small businesses are overwhelmed with managing calls, texts, social DMs, and online reviews in separate apps—resulting in missed leads, slower response times, and poor customer satisfaction.
**Solution**
A single dashboard and mobile app where businesses can:
- Make/View/respond to all messages (SMS, Facebook, Instagram) and calls.
- Listen to call recordings & view AI-generated transcripts.
- Manage Google Reviews, reply directly, and benchmark against competitors.
- Trigger automated review requests after purchases via POS integration.
- Use a website-embedded widget to receive customer inquiries via text.
**Unique Selling Proposition**
- **AI-Enhanced:** Transcription, sentiment analysis, suggested replies.
- **Affordable:** Lower cost than Podium with usage-based Twilio pricing.
- **Integrated:** Works with POS via Zapier; omnichannel messaging in one place.
- **Mobile + Web:** Real-time access from anywhere.
---
## 3. Key Features
### Communication Hub
- Unified Inbox for SMS, calls, and social DMs.
- Twilio-powered calling/messaging.
- Call recording/transcription.
- Call routing/IVR.
- Conversation assignment.
### Review Management
- Google My Business integration.
- Competitor benchmarking.
- Automated review requests.
- Review trend insights.
### Customer Management
- Contact database with history.
- Tagging/segmentation.
- Import/export support.
### Website Widget
- SMS gateway.
- AI FAQ assistant.
- Lead capture.
### Automation & AI
- Suggested replies.
- Auto-tagging.
- Sentiment analysis.
- Call summaries.
### Reporting & Analytics
- Message/call volume.
- Response time metrics.
- Missed call tracking.
- Review growth.
### Multi-Location Support & Compliance
- Separate numbers/inboxes per location.
- TCPA/GDPR compliance.
- Call recording disclosures.
- Secure storage & audit logs.
---
## 4. Integrations
**Initial**
- Twilio (calls/SMS)
- Google My Business
- Zapier (POS, CRM)
- Facebook/Instagram APIs
**Future**
- Yelp, Trustpilot
- Shopify, Square, ServiceTitan
---
## 5. Platforms
- **Mobile App:** iOS & Android (Expo + React Native)
- **Web App:** React dashboard
- **Widget:** JS snippet for websites
---
## 6. Technical Architecture
### Hosting & Infrastructure
- **AWS** (Amazon Web Services) for backend hosting, storage, and deployment.
  - **EC2** for Node.js backend services.
  - **S3 + CloudFront** for hosting static assets (web app, images, widget scripts).
  - **RDS** (PostgreSQL) for managed database hosting.
  - **CloudWatch** for monitoring & logging.
  - **Route 53** for DNS.
### Communication Layer
- **Twilio** for phone and SMS services:
  - Inbound/outbound calling.
  - Inbound/outbound SMS.
  - Call recording and transcription.
  - IVR and call routing.
### Mobile App
- **Expo** for building and deploying cross-platform mobile apps (iOS & Android).
- **React Native** inside Expo for UI development.
- Direct API calls to Node.js backend hosted on AWS.
### Web App
- **React** for building a responsive, modern, single-page application (SPA).
- Hosted via AWS S3/CloudFront for speed and reliability.
- Communicates with backend via REST APIs.
### Backend Services
- **Node.js + Express** for REST API services.
- API endpoints for:
  - User authentication.
  - Messaging.
  - Calling.
  - Review management.
  - Analytics.
- Integration with:
  - Twilio APIs (phone/SMS).
  - Google My Business API (reviews).
  - Facebook/Instagram APIs (messaging).
  - Zapier webhooks (POS/CRM automation).
### Database
- **PostgreSQL** (AWS RDS) for structured data storage.
- Encrypted at rest and in transit.
- Automatic backups and point-in-time recovery enabled.
### CI/CD & DevOps
- **GitHub Actions** for CI/CD pipeline automation.
- Automated testing, linting, and deployments to AWS.
### AI & NLP Features
- **OpenAI API** for:
  - AI-generated replies.
  - Call transcription summarization.
  - Sentiment analysis.
  - Auto-tagging of conversations.
---
## 7. Roadmap – Year 1
- **Months 1–2:** Twilio integration, unified inbox MVP, auth.
- **Months 3–4:** Call transcription, social integrations, POS via Zapier.
- **Months 5–6:** Review management & benchmarking, website widget.
- **Months 7–9:** Advanced analytics, role permissions, multi-location.
- **Months 10–12:** Predictive AI, segmentation, target 50 paying customers.
---
## 8. KPIs
- Time to first response < 5 min
- Review response rate > 80%
- 50%+ using automated review prompts
- Churn rate < 5% monthly
- 50 paying customers by Year 1 end
---
## 9. Risks & Mitigation
- **Twilio cost spikes:** Usage-based pricing.
- **API deprecations:** Monitor and backup options.
- **Single dev bottleneck:** AI-assisted development.
- **Competition:** Price + ease of use.
---
## 10. Pricing Model (Updated)
### Standard Plan
- $199/month for:
  - 1,500 SMS
  - 1,500 call minutes
  - 1 local number
  - All features listed above
### Overage Pricing
- SMS overage: $0.009 per SMS
- Call minutes overage: $0.018 per minute
- Extra number: $10/month
- Extra location: $50/month
### Custom High-Volume Plans
For >5,000 SMS/minutes or high-traffic multi-location accounts.
Volume-based Twilio discounts applied.
### Profitability Per Customer
- **Revenue:** $199/month
- **Direct Costs:** ~$36 (Twilio) + ~$5 infra = ~$41
- **Gross Margin:** ~79–80%
---
## 11. Lead Conversion Maximization
### Lead Capture
- Website-to-SMS widget
- Social messaging integration
- Click-to-text links
### Lead Response
- Unified inbox
- Mobile + web access
- AI instant replies
### Lead Conversion
- Faster follow-up (5-min rule)
- Call tracking/transcription
- Automated review requests
- Conversation history
### Measurement
- Conversion tracking via POS
- Response time reports
- Message templates
- A/B testing
**Value Proposition:**
_"Capture more leads, respond instantly, and convert faster—turning more of your calls, texts, and messages into paying customers."_