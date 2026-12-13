import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleProperty } from '../enums/sample-property.enum';
import { SampleStatus } from '../enums/sample-status.enum';

/**
 * Muestra geológica o anomalía biológica registrada por la base científica.
 */
export class Sample {
  /** Identificador único (UUID) que genera el servidor. */
  id: string;

  /** Título corto de la muestra. */
  title: string;

  /** Descripción de lo que se encontró. */
  description: string;

  /** Estado actual dentro del laboratorio. */
  status: SampleStatus;

  /** Propiedades detectadas, sin repetir. Puede estar vacía. */
  properties: SampleProperty[];

  /** Fecha en que se recolectó la muestra. */
  collectedAt: Date;

  /** Sector o bioma donde se halló. */
  sector: ExplorationSector;
}
