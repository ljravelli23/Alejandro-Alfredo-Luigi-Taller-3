import { Module } from '@nestjs/common';
import { SamplesRepository } from './samples.repository';
import { SamplesService } from './samples.service';

/**
 * Módulo de las muestras: agrupa todo lo del catálogo.
 */
@Module({
  providers: [SamplesService, SamplesRepository],
})
export class SamplesModule {}
