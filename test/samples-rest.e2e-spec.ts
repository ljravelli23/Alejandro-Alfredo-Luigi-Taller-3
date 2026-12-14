import { INestApplication, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { SAMPLES_SEED } from '../src/samples/samples.seed';

describe('API REST de muestras (e2e)', () => {
  let app: INestApplication<App>;

  const newSample = {
    title: 'Fósil de bacteria',
    description:
      'Restos de una colonia bacteriana dentro de roca sedimentaria.',
    status: 'Scanning',
    properties: ['Organic', 'Crystalline'],
    collectedAt: '2026-12-10',
    sector: 'CraterNorte',
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    await app.close();
  });

  it('GET /api/samples lista las muestras de ejemplo', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/samples')
      .expect(200);
    expect(response.body).toHaveLength(SAMPLES_SEED.length);
  });

  it('POST /api/samples crea una muestra y responde 201', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/samples')
      .send(newSample)
      .expect(201);
    expect(created.body).toMatchObject({
      ...newSample,
      collectedAt: '2026-12-10T00:00:00.000Z',
    });

    const found = await request(app.getHttpServer())
      .get(`/api/samples/${created.body.id}`)
      .expect(200);
    expect(found.body).toEqual(created.body);
  });

  it('POST /api/samples responde 400 si los datos no son válidos', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/samples')
      .send({ ...newSample, title: '', status: 'Perdida', extra: 'no va' })
      .expect(400);
    expect(response.body.message).toEqual(
      expect.arrayContaining([
        'property extra should not exist',
        'title should not be empty',
      ]),
    );
  });

  it('GET /api/samples/:id responde 404 si la muestra no existe', async () => {
    await request(app.getHttpServer())
      .get(`/api/samples/${randomUUID()}`)
      .expect(404);
  });

  it('GET /api/samples/:id responde 400 si el id no es un UUID', async () => {
    await request(app.getHttpServer())
      .get('/api/samples/no-es-un-uuid')
      .expect(400);
  });

  it('PATCH /api/samples/:id cambia solo los campos enviados', async () => {
    const [first] = SAMPLES_SEED;
    const response = await request(app.getHttpServer())
      .patch(`/api/samples/${first.id}`)
      .send({ status: 'Decommissioned' })
      .expect(200);
    expect(response.body).toMatchObject({
      id: first.id,
      title: first.title,
      status: 'Decommissioned',
    });
  });

  it('DELETE /api/samples/:id elimina la muestra', async () => {
    const [first] = SAMPLES_SEED;
    await request(app.getHttpServer())
      .delete(`/api/samples/${first.id}`)
      .expect(200);
    await request(app.getHttpServer())
      .get(`/api/samples/${first.id}`)
      .expect(404);
  });

  it('anota en el log cada operación con lo que tardó', async () => {
    const log = jest.spyOn(Logger.prototype, 'log');
    await request(app.getHttpServer()).get('/api/samples').expect(200);
    expect(log).toHaveBeenCalledWith(
      expect.stringMatching(/^SamplesController\.findAll respondió en \d+ ms$/),
    );
  });

  it('anota como advertencia los errores del pedido', async () => {
    const warn = jest.spyOn(Logger.prototype, 'warn');
    await request(app.getHttpServer())
      .get('/api/samples/no-es-un-uuid')
      .expect(400);
    expect(warn).toHaveBeenCalledWith(
      'REST 400 Validation failed (uuid is expected)',
    );
  });
});
