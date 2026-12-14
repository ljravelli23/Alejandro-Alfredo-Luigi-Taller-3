import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo principal: reúne los módulos de la aplicación, configura GraphQL y
 * activa los aspectos de logs y de errores para todas las operaciones.
 */
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      // Code-first: el esquema se genera en memoria a partir de las clases.
      autoSchemaFile: true,
      // GraphiQL es la página para probar consultas en /graphql.
      graphiql: true,
      playground: false,
      // No mostrar la traza interna del servidor en los errores.
      includeStacktraceInErrorResponses: false,
    }),
    SamplesModule,
  ],
  providers: [
    // Aspectos globales: se aplican a cada operación REST y GraphQL.
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
