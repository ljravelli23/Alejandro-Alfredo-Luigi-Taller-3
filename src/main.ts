import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

/**
 * Arranca el servidor: crea la aplicación, le aplica la configuración común y
 * la pone a escuchar en el puerto de la variable `PORT` (3000 si no existe).
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  await app.listen(process.env.PORT ?? 3000);
}

// "void" indica que la promesa no se espera a propósito: es el punto de partida.
void bootstrap();
