import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { SAMPLES_SEED } from '../src/samples/samples.seed';

describe('API GraphQL de muestras (e2e)', () => {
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

  const createMutation = `mutation ($input: CreateSampleInput!) {
    createSample(input: $input) {
      id title description status properties collectedAt sector
    }
  }`;

  const graphql = (query: string, variables?: Record<string, unknown>) =>
    request(app.getHttpServer()).post('/graphql').send({ query, variables });

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('samples devuelve solo los campos pedidos', async () => {
    const response = await graphql('{ samples { title } }').expect(200);
    expect(response.body.data.samples).toHaveLength(SAMPLES_SEED.length);
    expect(Object.keys(response.body.data.samples[0])).toEqual(['title']);
  });

  it('createSample crea una muestra', async () => {
    const response = await graphql(createMutation, {
      input: newSample,
    }).expect(200);
    expect(response.body.data.createSample).toMatchObject({
      ...newSample,
      collectedAt: '2026-12-10T00:00:00.000Z',
    });
  });

  it('createSample rechaza datos que no cumplen las reglas del DTO', async () => {
    const response = await graphql(createMutation, {
      input: { ...newSample, title: '' },
    }).expect(200);
    expect(response.body.data).toBeNull();
    expect(response.body.errors[0].extensions.code).toBe('BAD_REQUEST');
    expect(response.body.errors[0].message).toBe('title should not be empty');
    expect(response.body.errors[0].extensions.stacktrace).toBeUndefined();
  });

  it('createSample rechaza un estado que no existe', async () => {
    const response = await graphql(createMutation, {
      input: { ...newSample, status: 'Perdida' },
    }).expect(400);
    expect(response.body.errors[0].extensions.code).toBe('BAD_USER_INPUT');
  });

  it('sample(id) da error NOT_FOUND si la muestra no existe', async () => {
    const response = await graphql(
      '{ sample(id: "00000000-0000-4000-8000-000000000000") { title } }',
    ).expect(200);
    expect(response.body.errors[0].extensions.code).toBe('NOT_FOUND');
    expect(response.body.errors[0].message).toContain('No existe una muestra');
  });

  it('sample(id) da error si el id no es un UUID', async () => {
    const response = await graphql(
      '{ sample(id: "no-es-un-uuid") { title } }',
    ).expect(200);
    expect(response.body.errors[0].extensions.code).toBe('BAD_REQUEST');
  });

  it('updateSample cambia solo los campos enviados', async () => {
    const [first] = SAMPLES_SEED;
    const response = await graphql(
      `
        mutation ($id: ID!, $input: UpdateSampleInput!) {
          updateSample(id: $id, input: $input) {
            id
            title
            status
          }
        }
      `,
      { id: first.id, input: { status: 'Decommissioned' } },
    ).expect(200);
    expect(response.body.data.updateSample).toEqual({
      id: first.id,
      title: first.title,
      status: 'Decommissioned',
    });
  });

  it('removeSample elimina la muestra', async () => {
    const [first] = SAMPLES_SEED;
    await graphql(
      `
        mutation ($id: ID!) {
          removeSample(id: $id) {
            id
          }
        }
      `,
      { id: first.id },
    ).expect(200);
    const response = await graphql(
      `
        query ($id: ID!) {
          sample(id: $id) {
            id
          }
        }
      `,
      { id: first.id },
    ).expect(200);
    expect(response.body.errors[0].message).toContain('No existe una muestra');
  });
});
