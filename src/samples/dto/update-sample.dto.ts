import { PartialType } from '@nestjs/mapped-types';
import { CreateSampleDto } from './create-sample.dto';

/**
 * Datos para editar una muestra.
 *
 * `PartialType` copia los campos y las validaciones de `CreateSampleDto` y los
 * vuelve opcionales, así las reglas no se escriben dos veces. Solo cambian los
 * campos que se envían.
 */
export class UpdateSampleDto extends PartialType(CreateSampleDto) {}
