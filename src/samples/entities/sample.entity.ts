import { Field, ID, ObjectType } from '@nestjs/graphql';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleProperty } from '../enums/sample-property.enum';
import { SampleStatus } from '../enums/sample-status.enum';

/**
 * Muestra geológica o anomalía biológica registrada por la base científica.
 *
 * Con `@ObjectType` esta misma clase es también el tipo `Sample` de GraphQL,
 * así el esquema sale del código y no se escribe dos veces.
 */
@ObjectType({
  description: 'Muestra geológica o anomalía biológica del catálogo.',
})
export class Sample {
  /** Identificador único (UUID) que genera el servidor. */
  @Field(() => ID)
  id: string;

  /** Título corto de la muestra. */
  @Field()
  title: string;

  /** Descripción de lo que se encontró. */
  @Field()
  description: string;

  /** Estado actual dentro del laboratorio. */
  @Field(() => SampleStatus)
  status: SampleStatus;

  /** Propiedades detectadas, sin repetir. Puede estar vacía. */
  @Field(() => [SampleProperty])
  properties: SampleProperty[];

  /** Fecha en que se recolectó la muestra. */
  @Field()
  collectedAt: Date;

  /** Sector o bioma donde se halló. */
  @Field(() => ExplorationSector)
  sector: ExplorationSector;
}
