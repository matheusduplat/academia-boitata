import { Module } from '@nestjs/common'
import { ContasController } from './contas.controller.ts'
import { ContasService } from './contas.service.ts'

@Module({ controllers: [ContasController], providers: [ContasService], exports: [ContasService] })
export class ContasModule {}
