import { INestApplication, ValidationPipe } from '@nestjs/common';

/** Prefijo de todas las rutas REST: `/api/...`. */
const API_PREFIX = 'api';

/**
 * Aplica la configuración común de la aplicación: el prefijo `/api` para las
 * rutas REST y la validación global de los datos que llegan.
 *
 * La usan `main.ts` y las pruebas de punta a punta, así las pruebas corren con
 * la misma configuración que el servidor real.
 * @param app Aplicación de Nest que se va a configurar.
 */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(
    new ValidationPipe({
      // Quita los campos que no están en el DTO...
      whitelist: true,
      // ...y responde 400 si alguien los manda.
      forbidNonWhitelisted: true,
      // Convierte el JSON en el DTO; así la fecha en texto pasa a ser un Date.
      transform: true,
    }),
  );
}
