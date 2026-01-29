import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule);

  app.enableShutdownHooks();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const prisma = app.get(PrismaService);

  try {
    await prisma.healthCheck();
    logger.log('Database connection established');
  } catch (err) {
    logger.error('Database connection failed', err);
    process.exit(1);
  }

  const port = Number(process.env.PORT ?? 3000);
  const isProd = process.env.NODE_ENV === 'production';
  const host = isProd ? '0.0.0.0' : 'localhost';

  await app.listen(port, host);

  const publicUrl =
    process.env.PUBLIC_URL ??
    (isProd ? `http://${host}:${port}` : await app.getUrl());

  logger.log(`Environment: ${process.env.NODE_ENV ?? 'development'}`);
  logger.log(`Listening on: ${host}:${port}`);
  logger.log(`Public URL: ${publicUrl}`);
}

bootstrap().catch(err => {
  console.error('Failed to start application', err);
  process.exit(1);
});
