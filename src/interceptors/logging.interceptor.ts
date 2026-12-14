import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';

/**
 * Aspecto de logs: anota cada operación de las APIs REST y GraphQL junto con
 * el tiempo que tardó.
 *
 * Se activa para toda la aplicación en `AppModule`, así que los controllers,
 * los resolvers y el servicio no escriben ni un log.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  /** Escribe los logs con el nombre de esta clase como contexto. */
  private readonly logger = new Logger(LoggingInterceptor.name);

  /**
   * Toma la hora antes de ejecutar la operación y, cuando esta responde, anota
   * la clase, el método y los milisegundos que tardó. Si la operación falla, el
   * error lo anota `AllExceptionsFilter`.
   * @param context Datos de la operación que se va a ejecutar.
   * @param next Da paso al método del controller o del resolver.
   * @returns La respuesta de la operación, sin cambios.
   */
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const start = Date.now();
    const operation = `${context.getClass().name}.${context.getHandler().name}`;
    return next.handle().pipe(
      tap(() =>
        this.logger.log(`${operation} respondió en ${Date.now() - start} ms`),
      ),
    );
  }
}
