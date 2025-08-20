import { Injectable } from '@nestjs/common';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

@Injectable()
export class SqsService {
  private client = new SQSClient({});

  async send(queueUrl: string, payload: any, dedupeId?: string) {
    const cmd = new SendMessageCommand({
      QueueUrl: queueUrl,
      MessageBody: JSON.stringify(payload),
      MessageDeduplicationId: dedupeId,
      MessageGroupId: 'default',
    } as any);
    await this.client.send(cmd);
  }
} 