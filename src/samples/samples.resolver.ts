import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

/**
 * API GraphQL de las muestras, en `/graphql`.
 *
 * Es el equivalente del controller REST: solo traduce las consultas y las
 * mutaciones a llamadas al mismo `SamplesService`, así las dos APIs siguen las
 * mismas reglas.
 */
@Resolver(() => Sample)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Consulta `samples`: lista todas las muestras.
   * @returns Las muestras, de la más reciente a la más antigua.
   */
  @Query(() => [Sample], {
    name: 'samples',
    description:
      'Lista todas las muestras, de la más reciente a la más antigua.',
  })
  findAll(): Sample[] {
    return this.samplesService.findAll();
  }

  /**
   * Consulta `sample(id)`: trae una muestra.
   * @param id Identificador de la muestra. Si no es un UUID, da error.
   * @returns La muestra encontrada.
   * @throws {NotFoundException} Si la muestra no existe.
   */
  @Query(() => Sample, {
    name: 'sample',
    description: 'Trae una muestra por su id.',
  })
  findOne(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Mutación `createSample(input)`: registra una muestra nueva.
   * @param input Datos de la muestra, validados con las reglas del DTO.
   * @returns La muestra creada, con su id.
   */
  @Mutation(() => Sample, {
    name: 'createSample',
    description: 'Registra una muestra nueva.',
  })
  create(@Args('input') input: CreateSampleDto): Sample {
    return this.samplesService.create(input);
  }

  /**
   * Mutación `updateSample(id, input)`: edita solo los campos enviados.
   * @param id Identificador de la muestra.
   * @param input Campos que se quieren cambiar.
   * @returns La muestra con los cambios aplicados.
   * @throws {NotFoundException} Si la muestra no existe.
   */
  @Mutation(() => Sample, {
    name: 'updateSample',
    description: 'Edita solo los campos enviados de una muestra.',
  })
  update(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @Args('input') input: UpdateSampleDto,
  ): Sample {
    return this.samplesService.update(id, input);
  }

  /**
   * Mutación `removeSample(id)`: elimina una muestra.
   * @param id Identificador de la muestra.
   * @returns La muestra eliminada.
   * @throws {NotFoundException} Si la muestra no existe.
   */
  @Mutation(() => Sample, {
    name: 'removeSample',
    description: 'Elimina una muestra y la devuelve.',
  })
  remove(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string): Sample {
    return this.samplesService.remove(id);
  }
}
