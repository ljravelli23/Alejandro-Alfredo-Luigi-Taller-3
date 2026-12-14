import { registerEnumType } from '@nestjs/graphql';

/**
 * Propiedad que los escáneres pueden detectar en una muestra.
 * Una muestra puede tener varias o ninguna.
 */
export enum SampleProperty {
  /** Emite radiación. */
  Radioactive = 'Radioactive',
  /** Contiene compuestos orgánicos o rastros de vida. */
  Organic = 'Organic',
  /** Tiene estructura de cristal. */
  Crystalline = 'Crystalline',
  /** Se evapora o reacciona con facilidad. */
  Volatile = 'Volatile',
}

registerEnumType(SampleProperty, {
  name: 'SampleProperty',
  description: 'Propiedad que los escáneres detectaron en una muestra.',
});
