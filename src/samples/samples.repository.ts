import { Injectable } from '@nestjs/common';
import { Sample } from './entities/sample.entity';
import { SAMPLES_SEED } from './samples.seed';

/**
 * Guarda las muestras en memoria mientras el servidor está encendido.
 *
 * Es la única clase que sabe dónde viven los datos: si después se usa una base
 * de datos, solo cambia esta clase. Siempre entrega copias, para que nadie
 * pueda cambiar los datos guardados por accidente.
 */
@Injectable()
export class SamplesRepository {
  private readonly samples = new Map<string, Sample>(
    SAMPLES_SEED.map((sample) => [sample.id, structuredClone(sample)]),
  );

  /**
   * Devuelve todas las muestras, de la recolectada más recientemente a la más
   * antigua.
   * @returns Copias de las muestras guardadas.
   */
  findAll(): Sample[] {
    return [...this.samples.values()]
      .sort((a, b) => b.collectedAt.getTime() - a.collectedAt.getTime())
      .map((sample) => structuredClone(sample));
  }

  /**
   * Busca una muestra por su id.
   * @param id Identificador de la muestra.
   * @returns Una copia de la muestra, o `undefined` si no existe.
   */
  findById(id: string): Sample | undefined {
    const sample = this.samples.get(id);
    return sample ? structuredClone(sample) : undefined;
  }

  /**
   * Guarda una muestra nueva o reemplaza la que tenga el mismo id.
   * @param sample Muestra que se va a guardar.
   * @returns Una copia de la muestra guardada.
   */
  save(sample: Sample): Sample {
    this.samples.set(sample.id, structuredClone(sample));
    return structuredClone(sample);
  }

  /**
   * Elimina una muestra.
   * @param id Identificador de la muestra.
   * @returns `true` si la muestra existía y se eliminó.
   */
  delete(id: string): boolean {
    return this.samples.delete(id);
  }
}
