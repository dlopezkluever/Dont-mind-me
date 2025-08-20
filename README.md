# Convofi Backend

This repository contains the backend services for the Convofi platform, built as a modular monorepo using [NestJS](https://nestjs.com/), [Fastify](https://www.fastify.io/), and [Prisma](https://www.prisma.io/). It is designed to be a scalable, maintainable, and contract-first system.

The core principle is **API as a Contract**. The backend exposes a versioned, OpenAPI-documented REST API, from which a typed TypeScript SDK is automatically generated. This SDK is the *only* integration point for frontend applications (web and mobile), ensuring strict separation of concerns and enabling parallel development.

## Project Structure

This is a monorepo using NPM workspaces.

-   `apps/api`: The main NestJS application. It handles all incoming REST API requests, authentication, and serves as the entry point for TwiML handlers and the real-time SSE stream.
-   `apps/worker`: A separate application for running background jobs. It consumes messages from SQS queues to handle asynchronous tasks like webhook processing, billing rollups, and data erasure.
-   `packages/database`: Contains the Prisma schema (`schema.prisma`), migrations, and the generated Prisma Client. This is the single source of truth for the database layer.
-   `packages/api-sdk`: The auto-generated TypeScript SDK. **This package is published to GitHub Packages** and is consumed by frontend clients. It is never modified by hand.
-   `docs/`: Contains all product and architecture documentation, including the PRD, architecture diagrams, and the remaining task list (`TODO.md`).
-   `.github/workflows/`: Contains CI/CD workflows for automated testing, contract validation, and SDK publishing.

## Getting Started

### Prerequisites

-   Node.js >= 18
-   Docker and Docker Compose (for local database)
-   An AWS account (for deployment and SQS/S3 integration)
-   A `.env` file (see Environment Variables section)

### Local Development

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Set Up Environment**:
    -   Create a `.env` file in the root of this repository.
    -   Copy the contents from `.env.example` (we will create this file next) and fill in the required values.
    -   At a minimum, you will need a `DATABASE_URL`.

3.  **Start Local Database**:
    -   (TODO) We will add a `docker-compose.yml` file for Postgres and Redis. For now, ensure you have a local Postgres instance running.

4.  **Run Migrations**:
    ```bash
    npx prisma migrate dev --schema=packages/database/prisma/schema.prisma
    ```

5.  **Start the API Server**:
    -   This command starts the API in watch mode at `http://localhost:3000`.
    ```bash
    npm run dev:api
    ```

## API Contract and SDK

The backend follows a strict **contract-first** workflow.

### Viewing the API Contract

There are several ways to see what the API looks like:

1.  **Raw OpenAPI Spec**: The canonical contract is located at `apps/api/openapi.json`. This file is machine-readable and defines every endpoint, DTO, and security scheme.

2.  **Live Swagger UI**: For interactive documentation, run the API with the swagger flag enabled. This will host a live Swagger UI documentation page.
    ```bash
    npm run start:docs
    ```
    Then, open your browser to `http://localhost:3000/v1/docs`.

### Regenerating the Contract & SDK

If you make any changes to the API controllers or DTOs in `apps/api`, you must regenerate the contract and the client SDK.

-   **Run the command**:
    ```bash
    npm run sdk
    ```
-   This command first runs `openapi` to update `openapi.json`, then runs `sdk:generate` to update the code in `packages/api-sdk`.
-   Commit both the `openapi.json` file and all changes in `packages/api-sdk` with your code changes.

### How the API Looks

The Convofi API is designed to be predictable and standardized.

-   **Versioning**: All endpoints are prefixed with `/v1`.
-   **Authentication**: Expects a `Bearer <token>` in the `Authorization` header. The token is a JWT issued by Amazon Cognito.
-   **Tenancy**: The API is multi-tenant. Your `organization_id` is derived from your JWT token on the server. You do not need to pass it in requests.
-   **Pagination**: List endpoints use cursor-based pagination. Provide `limit` and `cursor` query parameters. The response will contain an `items` array and a `nextCursor` string.
-   **Errors**: Errors are returned in a standardized JSON envelope:
    ```json
    {
      "error": {
        "code": "ERROR_CODE_STRING",
        "message": "A human-readable error message.",
        "requestId": "uuid-for-tracing"
      }
    }
    ```
-   **Idempotency**: All `POST` requests accept an `Idempotency-Key` header to safely retry requests without creating duplicate resources.

## CI/CD and SDK Publishing

The repository includes automated workflows for maintaining API contract stability and distributing the SDK.

### API Contract Validation
-   **OpenAPI Diff Check**: On every pull request, the workflow compares the proposed OpenAPI spec against the main branch to detect breaking changes. Breaking changes will fail the CI check.
-   **Contract Generation**: The OpenAPI spec is automatically generated from the NestJS controllers and DTOs, ensuring the contract stays in sync with the code.

### SDK Publishing
-   **Automated Releases**: When a semantic version tag (e.g., `v1.0.0`) is pushed to the repository, the `@convofi/api-sdk` package is automatically published to GitHub Packages.
-   **Version Management**: The SDK version is automatically set to match the Git tag version during the release process.
-   **Frontend Integration**: Frontend applications can install the SDK from GitHub Packages:
    ```bash
    npm install @convofi/api-sdk@latest
    ```

    See also: docs/frontend-calling-guide.md for a React integration walkthrough to make and receive calls using the SDK and APIs.

### Manual SDK Generation
For development and testing, you can manually generate and publish the SDK:
```bash
# Generate the OpenAPI spec and SDK
npm run sdk

# Publish manually (requires proper GitHub Packages authentication)
npm publish --workspace=@convofi/api-sdk
```

## Key Scripts

-   `npm install`: Install all dependencies for all workspaces.
-   `npm run build`: Build all applications and packages.
-   `npm run dev:api`: Run the API server in development (watch) mode.
-   `npm run start:docs`: Run the API server with Swagger UI enabled at `/v1/docs`.
-   `npm run openapi`: Regenerate the `openapi.json` contract from the API code.
-   `npm run sdk:generate`: Regenerate the TypeScript SDK from the `openapi.json` file.
-   `npm run sdk`: A convenience script to run `openapi` and `sdk:generate` in sequence.
-   `npm run test`: (TODO) Run all tests across the monorepo.

## Onboarding flow (user → org → numbers)

High level
- User signs up/signs in via Cognito to obtain a JWT.
- Create an org via API (the caller becomes owner).
- Attach one or more phone numbers to the org via API (single or bulk), either at creation or afterwards.
- Configure Twilio webhooks to route inbound calls to our TwiML endpoint; status callbacks keep call state in sync.

Endpoints
- Create org (optionally attach initial number)
  - POST /v1/orgs
  - Body: { "name": "Acme Plumbing", "phoneNumber": "+14155550123" }
- Attach numbers after creation
  - POST /v1/orgs/:orgId/channels/phone/provision
    - Body: { "phoneNumber": "+14155550124", "friendlyName": "Main Line 2" }
  - POST /v1/orgs/:orgId/channels/phone/bulk-provision
    - Body: { "phoneNumbers": ["+14155550124", "+14155550125"] }
  - GET /v1/orgs/:orgId/channels/phone?type=voice|sms&status=active|inactive|all
- Inbound routing and status
  - A Call Comes In: GET /v1/voice/inbound-twiml (Twilio passes From/To/CallSid). We immediately upsert a Call with state=queued for accurate stats and return TwiML that enqueues the caller to org-{orgId}-voice.
  - Status Callback: POST /v1/webhooks/twilio/status (signature-validated) updates call state.

SDK
- The updated SDK (v1.2.0) includes typed clients for these endpoints.
- Install: npm install @convofi/api-sdk@1.2.0

See docs/onboarding.md for curl examples and details.

## Current Status

### ✅ Completed
-   **Monorepo Structure**: NestJS API, worker app, database package, and auto-generated SDK
-   **Contract-First API**: OpenAPI spec generation from NestJS controllers and DTOs
-   **Authentication**: JWT Bearer token validation with Cognito integration
-   **Multi-tenancy**: Organization scoping via JWT claims
-   **Global Middleware**: Idempotency, rate limiting, error handling
-   **Webhook Handling**: Signature validation for Twilio and Stripe webhooks
-   **Real-time**: Server-Sent Events (SSE) endpoint for live updates
-   **CI/CD**: Automated OpenAPI diff checking and SDK publishing on version tags

### 🚧 In Progress (see `docs/TODO.md` for full list)
-   **Database Schema**: Expanding schema for calls, reviews, billing, voicemail
-   **Domain Services**: Message/call lifecycle management, contact normalization
-   **Background Workers**: SQS consumers for webhook processing and async jobs
-   **API Endpoints**: Voicemail, metrics, media access, number provisioning

## Environment Variables

(TODO) Create a `.env.example` file with the following variables:

-   `DATABASE_URL`: PostgreSQL connection string.
-   `PORT`: Port for the API server (defaults to 3000).
-   `COGNITO_ISSUER`: The URL of the Cognito User Pool.
-   `TWILIO_AUTH_TOKEN`: For validating Twilio webhooks.
-   `PUBLIC_WEBHOOK_BASE`: The public base URL of the server (for Twilio to validate against).
-   `STRIPE_API_KEY`: For Stripe integration.
-   `STRIPE_WEBHOOK_SECRET`: For validating Stripe webhooks.
-   `API_SWAGGER_UI`: Set to `1` to enable the `/v1/docs` endpoint.
-   `SQS_WEBHOOK_QUEUE_URL`: The URL of the SQS queue for incoming webhooks.
-   `SQS_JOBS_QUEUE_URL`: The URL of the SQS queue for async jobs. 