import { Injectable, Logger } from '@nestjs/common';
import { SecretsManagerClient, GetSecretValueCommand, CreateSecretCommand, PutSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import { LRUCache } from 'lru-cache';

interface TwilioSecrets {
  accountSid: string;
  apiKeySid: string;
  apiKeySecret: string;
  authToken?: string;
  appSid?: string; // Optional TwiML App SID (AP...)
  callerId?: string; // Optional caller ID phone number in E.164
}

@Injectable()
export class SecretsService {
  private readonly client = new SecretsManagerClient({});
  private readonly cache = new LRUCache<string, any>({ max: 500, ttl: 5 * 60 * 1000 }); // 5 minutes
  private readonly logger = new Logger(SecretsService.name);

  private async getSecretString(secretId: string): Promise<string> {
    const cached = this.cache.get(secretId);
    if (cached) return cached as string;

    const res = await this.client.send(new GetSecretValueCommand({ SecretId: secretId }));
    const val = res.SecretString ?? Buffer.from(res.SecretBinary ?? []).toString('utf8');
    this.cache.set(secretId, val);
    return val;
  }

  async getTwilioSecretsForOrg(orgId: string): Promise<TwilioSecrets> {
    const prefix = process.env.TWILIO_SECRETS_PREFIX || `${process.env.PROJECT ?? 'convofi'}-${process.env.ENVIRONMENT ?? 'dev'}/twilio`;
    // By convention:
    //  - accountSid at:    {prefix}/{orgId}/accountSid
    //  - apiKeySid at:     {prefix}/{orgId}/apiKeySid
    //  - apiKeySecret at:  {prefix}/{orgId}/apiKeySecret
    //  - authToken at:     {prefix}/{orgId}/authToken (optional for webhooks)
    //  - appSid at:        {prefix}/{orgId}/appSid (optional for outgoing grants)
    //  - callerId at:      {prefix}/{orgId}/callerId (optional for PSTN outbound)
    const accountSidPath = `${prefix}/${orgId}/accountSid`;
    const apiKeySidPath = `${prefix}/${orgId}/apiKeySid`;
    const apiKeySecretPath = `${prefix}/${orgId}/apiKeySecret`;
    const authTokenPath = `${prefix}/${orgId}/authToken`;
    const appSidPath = `${prefix}/${orgId}/appSid`;
    const callerIdPath = `${prefix}/${orgId}/callerId`;

    const [accountSid, apiKeySid, apiKeySecret] = await Promise.all([
      this.getSecretString(accountSidPath),
      this.getSecretString(apiKeySidPath),
      this.getSecretString(apiKeySecretPath),
    ]);

    let authToken: string | undefined;
    try {
      authToken = await this.getSecretString(authTokenPath);
    } catch (err) {
      this.logger.debug(`Auth token not found for org ${orgId} at ${authTokenPath} (ok if not needed here)`);
    }

    let appSid: string | undefined;
    try {
      appSid = await this.getSecretString(appSidPath);
    } catch (err) {
      this.logger.debug(`TwiML App SID not found for org ${orgId} at ${appSidPath} (ok to fallback)`);
    }

    let callerId: string | undefined;
    try {
      callerId = await this.getSecretString(callerIdPath);
    } catch (err) {
      this.logger.debug(`Caller ID not found for org ${orgId} at ${callerIdPath} (ok to fallback)`);
    }

    return { accountSid, apiKeySid, apiKeySecret, authToken, appSid, callerId };
  }

  private prefix() {
    return process.env.TWILIO_SECRETS_PREFIX || `${process.env.PROJECT ?? 'convofi'}-${process.env.ENVIRONMENT ?? 'dev'}/twilio`;
  }

  async setTwilioSecretsForOrg(orgId: string, input: Partial<TwilioSecrets>) {
    const prefix = this.prefix();
    const entries: Array<{ key: keyof TwilioSecrets; path: string; value?: string }> = [
      { key: 'accountSid', path: `${prefix}/${orgId}/accountSid`, value: input.accountSid },
      { key: 'apiKeySid', path: `${prefix}/${orgId}/apiKeySid`, value: input.apiKeySid },
      { key: 'apiKeySecret', path: `${prefix}/${orgId}/apiKeySecret`, value: input.apiKeySecret },
      { key: 'authToken', path: `${prefix}/${orgId}/authToken`, value: input.authToken },
      { key: 'appSid', path: `${prefix}/${orgId}/appSid`, value: input.appSid },
      { key: 'callerId', path: `${prefix}/${orgId}/callerId`, value: input.callerId },
    ];

    for (const e of entries) {
      if (typeof e.value !== 'string' || e.value.length === 0) continue;
      try {
        // Try to create (idempotent-ish); if exists, fall back to put
        await this.client.send(new CreateSecretCommand({ Name: e.path, SecretString: e.value }));
        this.logger.log(`Created secret ${e.path}`);
      } catch (err: any) {
        const msg = err?.name || err?.message || String(err);
        if (msg.includes('ResourceExistsException') || msg.includes('AlreadyExistsException')) {
          await this.client.send(new PutSecretValueCommand({ SecretId: e.path, SecretString: e.value }));
          this.logger.log(`Updated secret ${e.path}`);
        } else {
          this.logger.error(`Failed to create/update secret ${e.path}: ${msg}`);
          throw err;
        }
      }
      // Invalidate cache for updated path
      this.cache.delete(e.path);
    }
    return { ok: true };
  }
}
