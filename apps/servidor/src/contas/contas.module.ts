import { Module } from '@nestjs/common'
import { ContasController } from './contas.controller.ts'
import { ContasService } from './contas.service.ts'
import { PrazoService } from './prazo.service.ts'

@Module({ controllers: [ContasController], providers: [ContasService, PrazoService], exports: [ContasService] })
export class ContasModule {}
