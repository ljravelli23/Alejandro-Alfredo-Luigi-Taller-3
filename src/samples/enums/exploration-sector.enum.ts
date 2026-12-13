/**
 * Sector o bioma del planeta donde se recolectó la muestra.
 *
 * Los valores van sin espacios ni tildes porque GraphQL no los acepta en sus
 * enums. El nombre completo de cada sector está en su comentario.
 */
export enum ExplorationSector {
  /** Cráter Norte. */
  CraterNorte = 'CraterNorte',
  /** Subsuelo Alpha. */
  SubsueloAlpha = 'SubsueloAlpha',
  /** Zona Abisal. */
  ZonaAbisal = 'ZonaAbisal',
}
