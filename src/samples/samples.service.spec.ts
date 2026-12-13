import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { CreateSampleDto } from './dto/create-sample.dto';
import { ExplorationSector } from './enums/exploration-sector.enum';
import { SampleProperty } from './enums/sample-property.enum';
import { SampleStatus } from './enums/sample-status.enum';
import { SamplesRepository } from './samples.repository';
import { SAMPLES_SEED } from './samples.seed';
import { SamplesService } from './samples.service';

describe('SamplesService', () => {
  let service: SamplesService;

  const newSample: CreateSampleDto = {
    title: 'Muestra de prueba',
    description: 'Muestra creada por las pruebas del servicio.',
    status: SampleStatus.Scanning,
    properties: [SampleProperty.Organic],
    collectedAt: new Date('2026-12-05T00:00:00.000Z'),
    sector: ExplorationSector.ZonaAbisal,
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [SamplesService, SamplesRepository],
    }).compile();
    service = moduleRef.get(SamplesService);
  });

  it('arranca con las muestras de ejemplo', () => {
    expect(service.findAll()).toHaveLength(SAMPLES_SEED.length);
  });

  it('lista de la muestra más reciente a la más antigua', () => {
    const dates = service
      .findAll()
      .map((sample) => sample.collectedAt.getTime());
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  it('crea una muestra con un id nuevo', () => {
    const created = service.create(newSample);
    expect(created.id).not.toBe('');
    expect(created).toMatchObject(newSample);
    expect(service.findOne(created.id)).toEqual(created);
  });

  it('edita solo los campos enviados', () => {
    const created = service.create(newSample);
    const updated = service.update(created.id, {
      status: SampleStatus.Cataloged,
    });
    expect(updated).toEqual({ ...created, status: SampleStatus.Cataloged });
  });

  it('no borra datos cuando un campo llega vacío', () => {
    const created = service.create(newSample);
    expect(service.update(created.id, { title: undefined })).toEqual(created);
  });

  it('elimina una muestra y la devuelve', () => {
    const created = service.create(newSample);
    expect(service.remove(created.id)).toEqual(created);
    expect(() => service.findOne(created.id)).toThrow(NotFoundException);
  });

  it('lanza NotFoundException si el id no existe', () => {
    expect(() => service.findOne(randomUUID())).toThrow(NotFoundException);
  });

  it('no deja cambiar los datos guardados desde afuera', () => {
    const [first] = service.findAll();
    first.title = 'Cambiado desde afuera';
    expect(service.findOne(first.id).title).not.toBe('Cambiado desde afuera');
  });
});
