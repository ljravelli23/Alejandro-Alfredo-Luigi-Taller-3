import { registerEnumType } from '@nestjs/graphql';

/**
 * Estado actual de una muestra dentro del laboratorio de la base.
 */
export enum SampleStatus {
  /** Aislada mientras se descarta un riesgo biológico o químico. */
  Quarantined = 'Quarantined',
  /** En análisis con los escáneres del laboratorio. */
  Scanning = 'Scanning',
  /** Analizada y registrada en el catálogo. */
  Cataloged = 'Cataloged',
  /** Retirada del catálogo; ya no se usa. */
  Decommissioned = 'Decommissioned',
}

registerEnumType(SampleStatus, {
  name: 'SampleStatus',
  description: 'Estado actual de una muestra dentro del laboratorio.',
});
