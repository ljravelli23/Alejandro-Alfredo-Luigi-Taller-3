import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

/**
 * Arranca el servidor: crea la aplicación, le aplica la configuración común,
 * sirve la interfaz web de `public/` y la pone a escuchar en el puerto de la
 * variable `PORT`, que puede venir del archivo `.env` (3000 si no existe).
 */
async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  configureApp(app);
  // Sirve la interfaz web (public/index.html) en la raíz "/".
  app.useStaticAssets(join(__dirname, '..', 'public'));
  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  logger.log(`Servidor escuchando en http://localhost:${port}`);
  logger.log('API REST en /api/samples y API GraphQL en /graphql');
}

bootstrap();
