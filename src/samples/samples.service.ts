import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import { SamplesRepository } from './samples.repository';

/**
 * Reglas del catálogo de muestras.
 *
 * Lo usan por igual la API REST y la API GraphQL, así que las dos se comportan
 * igual. No sabe nada de HTTP ni de dónde se guardan los datos.
 */
@Injectable()
export class SamplesService {
  constructor(private readonly samplesRepository: SamplesRepository) {}

  /**
   * Lista todas las muestras del catálogo.
   * @returns Las muestras, de la más reciente a la más antigua.
   */
  findAll(): Sample[] {
    return this.samplesRepository.findAll();
  }

  /**
   * Busca una muestra por su id.
   * @param id Identificador de la muestra.
   * @returns La muestra encontrada.
   * @throws {NotFoundException} Si no existe una muestra con ese id.
   */
  findOne(id: string): Sample {
    const sample = this.samplesRepository.findById(id);
    if (!sample) {
      throw new NotFoundException(`No existe una muestra con el id ${id}`);
    }
    return sample;
  }

  /**
   * Registra una muestra nueva con un id generado por el servidor.
   * @param data Datos de la muestra, ya validados.
   * @returns La muestra creada, con su id.
   */
  create(data: CreateSampleDto): Sample {
    return this.samplesRepository.save({ ...data, id: randomUUID() });
  }

  /**
   * Edita una muestra. Solo cambian los campos enviados, y el id nunca cambia.
   * @param id Identificador de la muestra.
   * @param changes Campos que se quieren cambiar.
   * @returns La muestra con los cambios aplicados.
   * @throws {NotFoundException} Si no existe una muestra con ese id.
   */
  update(id: string, changes: UpdateSampleDto): Sample {
    const current = this.findOne(id);
    return this.samplesRepository.save({
      ...current,
      ...this.withoutEmptyValues(changes),
      id,
    });
  }

  /**
   * Elimina una muestra del catálogo.
   * @param id Identificador de la muestra.
   * @returns La muestra eliminada.
   * @throws {NotFoundException} Si no existe una muestra con ese id.
   */
  remove(id: string): Sample {
    const sample = this.findOne(id);
    this.samplesRepository.delete(id);
    return sample;
  }

  /**
   * Quita los campos sin valor (`undefined` o `null`), para que una edición no
   * borre los datos que no se enviaron.
   * @param changes Campos recibidos en la edición.
   * @returns Solo los campos que traen un valor.
   */
  private withoutEmptyValues(changes: UpdateSampleDto): Partial<Sample> {
    return Object.fromEntries(
      Object.entries(changes).filter(
        ([, value]) => value !== undefined && value !== null,
      ),
    );
  }
}
