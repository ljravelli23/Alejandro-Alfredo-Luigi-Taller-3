import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { GqlContextType } from '@nestjs/graphql';
import { Response } from 'express';
import { GraphQLError } from 'graphql';

/** Cuerpo de una respuesta de error de la API REST, con el formato de Nest. */
interface ErrorBody {
  statusCode: number;
  message: string | string[];
  error?: string;
}

/**
 * Aspecto de errores: atrapa cualquier error que salga de una operación REST o
 * GraphQL, lo anota en el log con el nivel que corresponde y responde con el
 * mismo mensaje y el mismo estado en las dos APIs.
 *
 * Se activa para toda la aplicación en `AppModule`, así que el servicio solo
 * lanza la excepción y ningún método necesita un `try/catch`.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  /** Escribe los logs con el nombre de esta clase como contexto. */
  private readonly logger = new Logger(AllExceptionsFilter.name);

  /**
   * Anota el error y arma la respuesta. En REST responde con el JSON de error
   * de Nest; en GraphQL devuelve el error con un código como `NOT_FOUND` o
   * `BAD_REQUEST`, que sale del estado HTTP.
   * @param exception Error que se lanzó durante la operación.
   * @param host Da acceso al pedido, sea REST o GraphQL.
   * @returns En GraphQL, el error que verá el cliente; en REST, nada, porque
   * la respuesta se envía aquí mismo.
   */
  catch(exception: unknown, host: ArgumentsHost): GraphQLError | void {
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const body = this.toBody(exception, status);
    const message = [body.message].flat().join(', ');
    const isGraphQL = host.getType<GqlContextType>() === 'graphql';

    this.log(
      `${isGraphQL ? 'GraphQL' : 'REST'} ${status} ${message}`,
      exception,
    );

    if (isGraphQL) {
      return new GraphQLError(message, {
        extensions: { code: HttpStatus[status] },
      });
    }
    host.switchToHttp().getResponse<Response>().status(status).json(body);
  }

  /**
   * Obtiene el cuerpo de la respuesta. Las excepciones de Nest ya traen el
   * suyo, por ejemplo con la lista de reglas que no se cumplieron. Cualquier
   * otro error responde un mensaje general, sin mostrar detalles internos.
   * @param exception Error que se lanzó.
   * @param status Estado HTTP de la respuesta.
   * @returns El cuerpo con el estado y el mensaje.
   */
  private toBody(exception: unknown, status: number): ErrorBody {
    if (!(exception instanceof HttpException)) {
      return { statusCode: status, message: 'Error interno del servidor' };
    }
    const response = exception.getResponse();
    return typeof response === 'string'
      ? { statusCode: status, message: response }
      : (response as ErrorBody);
  }

  /**
   * Anota el error con su nivel: advertencia si el problema está en el pedido
   * (estados 4xx) y error si falló el servidor (5xx), con la traza para poder
   * encontrar la falla.
   * @param text Línea que se escribe en el log.
   * @param exception Error que se lanzó.
   */
  private log(text: string, exception: unknown): void {
    if (exception instanceof HttpException && exception.getStatus() < 500) {
      this.logger.warn(text);
      return;
    }
    this.logger.error(
      text,
      exception instanceof Error ? exception.stack : undefined,
    );
  }
}
