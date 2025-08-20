import { Body, Controller, Headers, HttpCode, Post, Req, UnauthorizedException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import Stripe from 'stripe';
import { FastifyRequest } from 'fastify';

const stripe = new Stripe(process.env.STRIPE_API_KEY || '', { apiVersion: '2023-10-16' });

@ApiTags('Webhooks: Stripe')
@Controller('webhooks/stripe')
export class StripeWebhooksController {
  @Post()
  @HttpCode(200)
  receive(@Headers('stripe-signature') signature: string, @Req() req: FastifyRequest, @Body() parsedBody: any) {
    try {
      const raw = (req as any).rawBody as Buffer | string | undefined;
      const payload = raw ? (Buffer.isBuffer(raw) ? raw : Buffer.from(raw)) : Buffer.from(JSON.stringify(parsedBody));
      const event = stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
      return { received: true, type: event.type };
    } catch (e) {
      throw new UnauthorizedException({ code: 'UNAUTHORIZED', message: 'Invalid Stripe signature' });
    }
  }
} 