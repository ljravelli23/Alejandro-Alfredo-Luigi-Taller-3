import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

/**
 * API REST de las muestras, en `/api/samples`.
 *
 * Solo traduce los pedidos HTTP a llamadas al servicio. Las reglas están en
 * `SamplesService`, que es el mismo que usa la API GraphQL.
 */
@Controller('samples')
export class SamplesController {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * `GET /api/samples`: lista todas las muestras.
   * @returns Las muestras, de la más reciente a la más antigua.
   */
  @Get()
  findAll(): Sample[] {
    return this.samplesService.findAll();
  }

  /**
   * `GET /api/samples/:id`: trae una muestra.
   * @param id Identificador de la muestra. Si no es un UUID, responde 400.
   * @returns La muestra encontrada.
   * @throws {NotFoundException} 404 si la muestra no existe.
   */
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * `POST /api/samples`: registra una muestra nueva y responde 201.
   * @param data Datos de la muestra. Si no cumplen las reglas del DTO,
   * responde 400.
   * @returns La muestra creada, con su id.
   */
  @Post()
  create(@Body() data: CreateSampleDto): Sample {
    return this.samplesService.create(data);
  }

  /**
   * `PATCH /api/samples/:id`: edita solo los campos enviados.
   * @param id Identificador de la muestra.
   * @param changes Campos que se quieren cambiar.
   * @returns La muestra con los cambios aplicados.
   * @throws {NotFoundException} 404 si la muestra no existe.
   */
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() changes: UpdateSampleDto,
  ): Sample {
    return this.samplesService.update(id, changes);
  }

  /**
   * `DELETE /api/samples/:id`: elimina una muestra.
   * @param id Identificador de la muestra.
   * @returns La muestra eliminada.
   * @throws {NotFoundException} 404 si la muestra no existe.
   */
  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string): Sample {
    return this.samplesService.remove(id);
  }
}
