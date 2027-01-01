import { Module } from '@nestjs/common'
import { ContasModule } from '../contas/contas.module.ts'
import { PartidasController } from './partidas.controller.ts'

@Module({ imports: [ContasModule], controllers: [PartidasController] })
export class PartidasModule {}
