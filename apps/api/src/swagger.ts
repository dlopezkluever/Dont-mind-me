import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionEnvelopeFilter } from './common/filters/http-exception.filter';
import { ValidationPipe } from '@nestjs/common';
import { writeFileSync } from 'fs';
import { join } from 'path';

async function generateOpenApi() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false })
  );

  app.setGlobalPrefix('v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new HttpExceptionEnvelopeFilter());

  const config = new DocumentBuilder()
    .setTitle('Convofi API')
    .setDescription('REST API for Convofi platform')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config, { deepScanRoutes: true });
  const output = join(process.cwd(), 'openapi.json');
  writeFileSync(output, JSON.stringify(document, null, 2));
  // eslint-disable-next-line no-console
  console.log(`OpenAPI schema written to ${output}`);

  await app.close();
}

generateOpenApi().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to generate OpenAPI', err);
  process.exit(1);
}); 