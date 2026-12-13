import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller';
import { SamplesRepository } from './samples.repository';
import { SamplesService } from './samples.service';

/**
 * Módulo de las muestras: agrupa todo lo del catálogo.
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesService, SamplesRepository],
})
export class SamplesModule {}
