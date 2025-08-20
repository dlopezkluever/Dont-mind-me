import { Injectable, Logger } from '@nestjs/common';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly ses: SESv2Client;
  private readonly fromEmail: string;

  constructor() {
    const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1';
    this.fromEmail = process.env.SES_FROM || 'noreply@example.com';
    this.ses = new SESv2Client({ region });
  }

  async sendInviteEmail(params: { to: string; acceptUrl: string; expiresAt: Date; orgName?: string; role?: string }) {
    const { to, acceptUrl, expiresAt, orgName, role } = params;
    const subject = `You're invited to ${orgName || 'Convofi'}`;
    const text = [
      `You've been invited${orgName ? ` to ${orgName}` : ''}${role ? ` as ${role}` : ''}.`,
      `Accept your invitation: ${acceptUrl}`,
      `This link expires on ${expiresAt.toISOString()}.`,
      '',
      'If you did not expect this, you can ignore this email.'
    ].join('\n');

    const html = `
      <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;line-height:1.5;color:#111">
        <h2>You're invited ${orgName ? `to ${orgName}` : ''}${role ? ` as ${role}` : ''}</h2>
        <p>
          Click the button below to accept your invitation.
        </p>
        <p>
          <a href="${acceptUrl}" style="display:inline-block;background:#0ea5e9;color:white;text-decoration:none;padding:10px 16px;border-radius:6px">Accept invitation</a>
        </p>
        <p>If the button doesn't work, copy and paste this URL into your browser:</p>
        <p><a href="${acceptUrl}">${acceptUrl}</a></p>
        <p style="color:#555;font-size:12px">This link expires on ${expiresAt.toISOString()}.</p>
        <hr/>
        <p style="color:#777;font-size:12px">If you didn't expect this, you can ignore this email.</p>
      </div>
    `;

    const command = new SendEmailCommand({
      FromEmailAddress: this.fromEmail,
      Destination: { ToAddresses: [to] },
      Content: {
        Simple: {
          Subject: { Data: subject },
          Body: {
            Text: { Data: text },
            Html: { Data: html }
          }
        }
      }
    });

    try {
      const resp = await this.ses.send(command);
      this.logger.log(`Invite email sent to ${to}. MessageId=${(resp as any)?.MessageId || 'n/a'}`);
      return resp;
    } catch (err: any) {
      this.logger.error(`Failed to send invite email to ${to}: ${err?.message || err}`);
      throw err;
    }
  }
}
