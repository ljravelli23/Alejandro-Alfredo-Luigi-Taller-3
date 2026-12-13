import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo principal: reúne los módulos de la aplicación.
 */
@Module({
  imports: [SamplesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
