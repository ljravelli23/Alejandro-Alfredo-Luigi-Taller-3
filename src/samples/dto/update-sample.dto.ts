import { InputType, PartialType } from '@nestjs/graphql';
import { CreateSampleDto } from './create-sample.dto';

/**
 * Datos para editar una muestra.
 *
 * `PartialType` copia los campos y las validaciones de `CreateSampleDto` y los
 * vuelve opcionales, así las reglas no se escriben dos veces. Solo cambian los
 * campos que se envían. En GraphQL es el tipo `UpdateSampleInput`.
 */
@InputType('UpdateSampleInput', {
  description: 'Campos de una muestra que se quieren cambiar.',
})
export class UpdateSampleDto extends PartialType(CreateSampleDto) {}
