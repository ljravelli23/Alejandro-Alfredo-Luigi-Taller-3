import { Sample } from './entities/sample.entity';
import { ExplorationSector } from './enums/exploration-sector.enum';
import { SampleProperty } from './enums/sample-property.enum';
import { SampleStatus } from './enums/sample-status.enum';

/**
 * Muestras de ejemplo con las que arranca el catálogo, para que la API y la
 * interfaz tengan datos desde el primer momento. Hay una por cada estado.
 */
export const SAMPLES_SEED: readonly Sample[] = [
  {
    id: '0b6f3c1e-5d2a-4f8b-9c3e-7a1d2e4f6b80',
    title: 'Cristal de cuarzo luminiscente',
    description:
      'Fragmento de cuarzo que brilla con una luz azul tenue en la oscuridad.',
    status: SampleStatus.Cataloged,
    properties: [SampleProperty.Crystalline],
    collectedAt: new Date('2026-11-02T00:00:00.000Z'),
    sector: ExplorationSector.CraterNorte,
  },
  {
    id: '3f9a2b7c-1e4d-4a6b-8c2f-5d7e9a1b3c4d',
    title: 'Esporas bioluminiscentes',
    description:
      'Colonia de esporas que brilla al contacto con el aire y se dispersa rápido.',
    status: SampleStatus.Quarantined,
    properties: [SampleProperty.Organic, SampleProperty.Volatile],
    collectedAt: new Date('2026-11-20T00:00:00.000Z'),
    sector: ExplorationSector.ZonaAbisal,
  },
  {
    id: '7c1e5a9d-2b3f-4e8a-b6d4-9f0a1c2e3b5d',
    title: 'Mineral de uranita',
    description: 'Roca oscura con lecturas altas en el contador Geiger.',
    status: SampleStatus.Scanning,
    properties: [SampleProperty.Radioactive, SampleProperty.Crystalline],
    collectedAt: new Date('2026-12-01T00:00:00.000Z'),
    sector: ExplorationSector.SubsueloAlpha,
  },
  {
    id: 'e2d4f6a8-9b1c-4d3e-a5f7-8b9c0d1e2f3a',
    title: 'Burbuja de gas inestable',
    description: 'Bolsa de gas atrapada en hielo que reacciona con el calor.',
    status: SampleStatus.Decommissioned,
    properties: [SampleProperty.Volatile],
    collectedAt: new Date('2026-10-15T00:00:00.000Z'),
    sector: ExplorationSector.SubsueloAlpha,
  },
];
