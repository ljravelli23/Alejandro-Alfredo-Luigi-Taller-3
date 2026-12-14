# Catálogo de muestras planetarias

Taller 3 de Tópicos Especiales de Programación (UCAB, sección 15773).

Servidor en **NestJS 11** que expone una **API REST** y una **API GraphQL** para consultar, crear, editar y eliminar las muestras geológicas y las anomalías biológicas que cataloga una base científica de exploración planetaria. Trae una pequeña **interfaz web** para usar las dos APIs y usa **Programación Orientada a Aspectos (AOP)** para los logs y el manejo de errores.

## Integrantes

| Nombre | Usuario de GitHub |
| --- | --- |
| Alejandro López | AlejandroLopez44 |
| Alfredo Gruber | ahgruber24-design |
| Luigi Ravelli | ljravelli23 |

## Arquitectura

Cada pedido, venga de la interfaz web o de GraphiQL, pasa primero por el aspecto de logs (`LoggingInterceptor`) y llega al controller, si es REST, o al resolver, si es GraphQL. Los dos llaman al mismo `SamplesService`, que guarda los datos en memoria con `SamplesRepository`. Si algo falla en cualquier punto, el aspecto de errores (`AllExceptionsFilter`) anota el error y responde igual en las dos APIs.

### Conceptos aplicados

1. **Programación Orientada a Aspectos:** los logs y el manejo de errores tocan todas las operaciones, así que no se escriben en cada método. Son dos aspectos globales: `LoggingInterceptor` y `AllExceptionsFilter`. El servicio no tiene ni un log ni un `try/catch`.
2. **Una sola lógica para las dos APIs:** el controller (REST) y el resolver (GraphQL) solo traducen el pedido. Las reglas están en `SamplesService`, así que las dos APIs se comportan igual.
3. **Validación con DTOs:** las reglas de cada campo están una sola vez, con decoradores de `class-validator`. El mismo DTO es el cuerpo de REST y el `input` de GraphQL (GraphQL code-first).
4. **Clean Code:** cada clase tiene una sola responsabilidad (controller, resolver, servicio, repositorio), los nombres dicen lo que hacen y todo el código está documentado con JSDoc en español.
5. **GitFlow:** una rama por parte, releases con etiqueta y merges con `--no-ff` (ver más abajo).

## Requisitos

- **Node.js 22.9 o más nuevo**, con npm. El servidor lee el `.env` con la opción `--env-file-if-exists` de Node, que existe desde esa versión.

## Cómo ejecutar

```bash
npm install
npm run start:dev
```

Luego abre `http://localhost:3000` en el navegador. Ahí está la interfaz web. La API REST está en `http://localhost:3000/api/samples` y la API GraphQL en `http://localhost:3000/graphql`, que en el navegador abre GraphiQL para probar consultas.

`npm run start:dev` corre el código TypeScript directamente con `ts-node`. Si cambias el código, hay que detenerlo y volver a arrancarlo.

Para compilar y correr en modo producción:

```bash
npm run build
npm start
```

### Puerto y archivo `.env`

El `.env` es opcional. Sin él, el servidor usa el puerto 3000 y Node avisa que no lo encontró. Para usar otro puerto, copia `.env.example` como `.env` y cambia `PORT`:

```bash
cp .env.example .env
```

El `.env` no se sube al repositorio: está en el `.gitignore`.

### Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run start:dev` | Corre el servidor desde el código TypeScript, con `ts-node` |
| `npm run build` | Compila a JavaScript en `dist/`, con `tsc` |
| `npm start` | Corre lo compilado en `dist/` |
| `npm test` | Corre las 25 pruebas, con Jest |
| `npm run typecheck` | Revisa los tipos sin compilar |

## La muestra

| Campo | Valores | Reglas |
| --- | --- | --- |
| `id` | UUID | Lo genera el servidor |
| `title` | Texto | Obligatorio, hasta 120 caracteres |
| `description` | Texto | Obligatorio, hasta 1000 caracteres |
| `status` | `Quarantined`, `Scanning`, `Cataloged` o `Decommissioned` | Obligatorio |
| `properties` | Lista con `Radioactive`, `Organic`, `Crystalline` y `Volatile` | Sin repetir; puede ir vacía |
| `collectedAt` | Fecha ISO, por ejemplo `2026-12-10` | Obligatoria |
| `sector` | `CraterNorte`, `SubsueloAlpha` o `ZonaAbisal` | Obligatorio |

Los sectores van sin espacios ni tildes porque GraphQL no los acepta en sus enums. La interfaz los muestra como Cráter Norte, Subsuelo Alpha y Zona Abisal.

Si llega un campo que no está en la tabla, el servidor responde 400. Los datos se guardan en memoria: el servidor arranca con 4 muestras de ejemplo, una por estado, y vuelve a ellas cada vez que se reinicia.

## API REST

| Método | Ruta | Qué hace | Respuestas |
| --- | --- | --- | --- |
| `GET` | `/api/samples` | Lista las muestras, de la más reciente a la más antigua | 200 |
| `GET` | `/api/samples/:id` | Trae una muestra | 200, 400 si el id no es un UUID, 404 si no existe |
| `POST` | `/api/samples` | Crea una muestra | 201, 400 si los datos no cumplen las reglas |
| `PATCH` | `/api/samples/:id` | Cambia solo los campos enviados | 200, 400, 404 |
| `DELETE` | `/api/samples/:id` | Elimina una muestra y la devuelve | 200, 400, 404 |

Ejemplos con `curl` (en Windows funcionan tal cual en Git Bash):

```bash
# Listar las muestras
curl http://localhost:3000/api/samples

# Crear una muestra
curl -X POST http://localhost:3000/api/samples \
  -H "Content-Type: application/json" \
  -d '{"title":"Fragmento de meteorito","description":"Roca de hierro con marcas de impacto.","status":"Scanning","properties":["Crystalline"],"collectedAt":"2026-12-10","sector":"CraterNorte"}'

# Cambiar solo el estado
curl -X PATCH http://localhost:3000/api/samples/<id> \
  -H "Content-Type: application/json" \
  -d '{"status":"Cataloged"}'

# Eliminar
curl -X DELETE http://localhost:3000/api/samples/<id>
```

Al crear, el servidor responde `201` con la muestra y su id:

```json
{
  "title": "Fragmento de meteorito",
  "description": "Roca de hierro con marcas de impacto.",
  "status": "Scanning",
  "properties": ["Crystalline"],
  "collectedAt": "2026-12-10T00:00:00.000Z",
  "sector": "CraterNorte",
  "id": "d35a724f-d47b-4529-9bdd-0a6f5161af97"
}
```

Los errores usan el formato de Nest. Por ejemplo, un título vacío:

```json
{
  "message": ["title should not be empty"],
  "error": "Bad Request",
  "statusCode": 400
}
```

Y una muestra que no existe:

```json
{
  "message": "No existe una muestra con el id 00000000-0000-4000-8000-000000000000",
  "error": "Not Found",
  "statusCode": 404
}
```

## API GraphQL

Todas las operaciones van por `POST /graphql`. En el navegador, `http://localhost:3000/graphql` abre GraphiQL, donde se escriben y prueban las consultas.

| Operación | Tipo | Qué hace |
| --- | --- | --- |
| `samples: [Sample!]!` | Query | Lista las muestras, de la más reciente a la más antigua |
| `sample(id: ID!): Sample!` | Query | Trae una muestra |
| `createSample(input: CreateSampleInput!): Sample!` | Mutation | Crea una muestra |
| `updateSample(id: ID!, input: UpdateSampleInput!): Sample!` | Mutation | Cambia solo los campos enviados |
| `removeSample(id: ID!): Sample!` | Mutation | Elimina una muestra y la devuelve |

El tipo `Sample` tiene los mismos campos que la tabla de la muestra. Con GraphQL el cliente pide solo los campos que quiere:

```graphql
query {
  samples {
    id
    title
    status
    sector
  }
}
```

```graphql
mutation {
  createSample(
    input: {
      title: "Fragmento de meteorito"
      description: "Roca de hierro con marcas de impacto."
      status: Scanning
      properties: [Crystalline]
      collectedAt: "2026-12-10"
      sector: CraterNorte
    }
  ) {
    id
    title
  }
}
```

```graphql
mutation {
  updateSample(id: "<id>", input: { status: Cataloged }) {
    id
    status
  }
}
```

```graphql
mutation {
  removeSample(id: "<id>") {
    id
    title
  }
}
```

Los errores traen en `extensions.code` el mismo estado que daría REST: `BAD_REQUEST` si los datos no cumplen las reglas, `NOT_FOUND` si la muestra no existe e `INTERNAL_SERVER_ERROR` si falla el servidor. Por ejemplo:

```json
{
  "errors": [
    {
      "message": "No existe una muestra con el id 00000000-0000-4000-8000-000000000000",
      "path": ["sample"],
      "extensions": { "code": "NOT_FOUND" }
    }
  ],
  "data": null
}
```

## Interfaz web

La sirve el mismo servidor en `http://localhost:3000`, desde `public/index.html` (HTML, CSS y JavaScript, sin frameworks). Permite listar, crear, editar y eliminar muestras. Arriba se elige si usa la API REST o la API GraphQL; las dos dan el mismo resultado. Los datos los valida el servidor: si algo no cumple las reglas, la página muestra en rojo el mensaje que respondió la API.

## AOP: los aspectos de logs y de errores

| Aspecto | Clase | Cómo se activa | Qué hace |
| --- | --- | --- | --- |
| Logs | `LoggingInterceptor` (`src/interceptors/logging.interceptor.ts`) | `APP_INTERCEPTOR` en `AppModule` | Toma la hora antes de cada operación y, cuando responde, anota `Clase.método respondió en N ms` |
| Errores | `AllExceptionsFilter` (`src/filters/all-exceptions.filter.ts`) | `APP_FILTER` en `AppModule` | Atrapa cualquier error, lo anota (WARN si es del pedido, ERROR si es del servidor) y responde: JSON de Nest en REST y `GraphQLError` con código en GraphQL |

Cómo se ven los conceptos de la AOP en el proyecto:

| Concepto | En el proyecto |
| --- | --- |
| Aspecto | Los logs y el manejo de errores, que tocan todas las operaciones |
| Join point | Cada método del controller y del resolver |
| Pointcut | Dónde se aplican los aspectos: a todas las operaciones, de forma global |
| Advice | El código antes y después de `next.handle()` en el interceptor, y el `catch` del filtro |
| Weaving | Lo hace Nest en cada pedido, siguiendo el ciclo de vida del request |

## Logs

El servidor usa el `Logger` de Nest y escribe en la consola. Cada línea dice el nivel y la clase que la escribió:

```
LOG [Bootstrap] Servidor escuchando en http://localhost:3000
LOG [Bootstrap] API REST en /api/samples y API GraphQL en /graphql
LOG [LoggingInterceptor] SamplesController.create respondió en 2 ms
LOG [LoggingInterceptor] SamplesResolver.create respondió en 1 ms
WARN [AllExceptionsFilter] REST 400 title should not be empty
WARN [AllExceptionsFilter] GraphQL 404 No existe una muestra con el id 00000000-0000-4000-8000-000000000000
```

Nest agrega al principio de cada línea el número del proceso y la fecha.

| Nivel | Cuándo |
| --- | --- |
| `LOG` | Al arrancar y en cada operación que responde bien |
| `WARN` | Errores del pedido (estados 4xx): datos inválidos o una muestra que no existe |
| `ERROR` | Fallas del servidor (estados 5xx), con la traza para encontrar el problema |

## Estructura del proyecto

```
public/
  index.html                    Interfaz web
src/
  main.ts                       Arranque del servidor
  app.module.ts                 Módulo principal: GraphQL y los aspectos globales
  app.setup.ts                  Prefijo /api y validación global (ValidationPipe)
  interceptors/
    logging.interceptor.ts      Aspecto de logs
  filters/
    all-exceptions.filter.ts    Aspecto de errores
  samples/
    samples.module.ts           Módulo de las muestras
    samples.controller.ts       API REST
    samples.resolver.ts         API GraphQL
    samples.service.ts          Reglas del catálogo, compartidas por las dos APIs
    samples.repository.ts       Datos en memoria
    samples.seed.ts             Muestras de ejemplo
    samples.service.spec.ts     Pruebas del servicio
    entities/                   La muestra (también es el tipo Sample de GraphQL)
    dto/                        Datos de entrada con sus reglas de validación
    enums/                      Estados, propiedades y sectores
test/
  samples-rest.e2e-spec.ts      Pruebas de punta a punta de la API REST
  samples-graphql.e2e-spec.ts   Pruebas de punta a punta de la API GraphQL
.env.example                    Ejemplo del .env (solo PORT)
```

## Pruebas

`npm test` corre 25 pruebas con Jest:

- 8 del servicio, en `src/samples/samples.service.spec.ts`.
- 9 de punta a punta de la API REST, incluidas las de los logs, en `test/samples-rest.e2e-spec.ts`.
- 8 de punta a punta de la API GraphQL, en `test/samples-graphql.e2e-spec.ts`.

Las pruebas de punta a punta levantan la aplicación con la misma configuración que el servidor real (`src/app.setup.ts`) y le hacen pedidos con `supertest`.

## GitFlow

| Rama | Para qué |
| --- | --- |
| `main` | Solo versiones terminadas, cada una con su etiqueta |
| `develop` | Donde se unen las partes terminadas |
| `feature/*` | Una por parte: `modelo-muestras`, `api-rest`, `api-graphql`, `aspectos-logs`, `interfaz-web` y `readme` |
| `release/*` | Preparan cada versión: cambian el número en `package.json` y se unen a `main` y a `develop` |

Cada rama se une con `git merge --no-ff`, para que la historia muestre el merge de cada parte. Los commits siguen Conventional Commits en español (`feat:`, `fix:`, `test:`, `docs:` y `chore:`).

| Versión | Qué trae |
| --- | --- |
| `v0.1.0` | El modelo de las muestras y la API REST |
| `v0.2.0` | La API GraphQL, los aspectos de logs y errores, y la interfaz web |
| `v1.0.0` | El README: la versión de entrega |
