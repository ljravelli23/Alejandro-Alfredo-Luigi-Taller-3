import { registerEnumType } from '@nestjs/graphql';

/**
 * Sector o bioma del planeta donde se recolectó la muestra.
 *
 * Los valores van sin espacios ni tildes porque GraphQL no los acepta en sus
 * enums. El nombre completo de cada sector está en su comentario y en la
 * descripción que se registra para GraphQL.
 */
export enum ExplorationSector {
  /** Cráter Norte. */
  CraterNorte = 'CraterNorte',
  /** Subsuelo Alpha. */
  SubsueloAlpha = 'SubsueloAlpha',
  /** Zona Abisal. */
  ZonaAbisal = 'ZonaAbisal',
}

registerEnumType(ExplorationSector, {
  name: 'ExplorationSector',
  description: 'Sector o bioma del planeta donde se recolectó la muestra.',
  valuesMap: {
    CraterNorte: { description: 'Cráter Norte' },
    SubsueloAlpha: { description: 'Subsuelo Alpha' },
    ZonaAbisal: { description: 'Zona Abisal' },
  },
});
