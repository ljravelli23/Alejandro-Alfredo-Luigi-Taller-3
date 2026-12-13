import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleProperty } from '../enums/sample-property.enum';
import { SampleStatus } from '../enums/sample-status.enum';

/**
 * Datos para registrar una muestra nueva.
 *
 * No trae `id`, porque lo genera el servidor. Cada decorador de
 * `class-validator` es una regla que se revisa antes de que los datos lleguen
 * al servicio.
 */
export class CreateSampleDto {
  /** Título corto de la muestra (hasta 120 caracteres). */
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  /** Descripción de lo que se encontró (hasta 1000 caracteres). */
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description: string;

  /** Estado actual de la muestra. */
  @IsEnum(SampleStatus)
  status: SampleStatus;

  /** Propiedades detectadas, sin repetir. Puede ir vacía. */
  @IsArray()
  @ArrayUnique()
  @IsEnum(SampleProperty, { each: true })
  properties: SampleProperty[];

  /**
   * Fecha de recolección. Llega como texto ISO (por ejemplo `2026-12-01`) y
   * `@Type` la convierte en `Date` antes de validarla.
   */
  @Type(() => Date)
  @IsDate()
  collectedAt: Date;

  /** Sector o bioma donde se halló. */
  @IsEnum(ExplorationSector)
  sector: ExplorationSector;
}
