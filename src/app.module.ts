import { Module } from '@nestjs/common';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo principal: reúne los módulos de la aplicación.
 */
@Module({
  imports: [SamplesModule],
})
export class AppModule {}
