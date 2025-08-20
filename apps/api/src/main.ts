import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { HttpExceptionEnvelopeFilter } from './common/filters/http-exception.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import fastifyRawBody from 'fastify-raw-body';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: true })
  );

  const fastify = app.getHttpAdapter().getInstance() as any;
  await fastify.register(fastifyRawBody as any, { global: false, field: 'rawBody', encoding: 'utf8', runFirst: true });

  // CORS for frontends
  const corsOrigin = process.env.FRONTEND_ORIGIN?.split(',').map(s => s.trim()).filter(Boolean) || true;
  // If FRONTEND_ORIGIN is unset, enable all origins in dev; in prod you should set it explicitly
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Idempotency-Key', 'X-Organization-Id', 'X-Org-Id'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
  });

  app.setGlobalPrefix('v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    })
  );
  app.useGlobalFilters(new HttpExceptionEnvelopeFilter());

  if (process.env.API_SWAGGER_UI === '1') {
    const config = new DocumentBuilder().setTitle('Convofi API').setVersion('1.0.0').addBearerAuth().build();
    const document = SwaggerModule.createDocument(app, config, { deepScanRoutes: true });
    // With a global prefix 'v1', registering at 'docs' makes Swagger available at '/v1/docs'
    SwaggerModule.setup('docs', app, document);
  }

  const port = Number(process.env.PORT || 3000);
  await app.listen({ port, host: '0.0.0.0' });
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Fatal bootstrap error', err);
  process.exit(1);
}); 
