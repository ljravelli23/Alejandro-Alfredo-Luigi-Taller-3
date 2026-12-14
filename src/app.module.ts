import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { join } from 'node:path';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo principal: reúne los módulos de la aplicación y configura GraphQL.
 */
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      // Code-first: el esquema se genera desde las clases y se guarda aquí.
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      // GraphiQL es la página para probar consultas en /graphql.
      graphiql: true,
      playground: false,
      // No mostrar la traza interna del servidor en los errores.
      includeStacktraceInErrorResponses: false,
    }),
    SamplesModule,
  ],
})
export class AppModule {}
