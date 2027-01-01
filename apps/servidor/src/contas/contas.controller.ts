import { Controller, Get, Inject, Post, Req, Res } from '@nestjs/common'
import type { Request, Response } from 'express'
import { ContasService } from './contas.service.ts'

@Controller('api')
export class ContasController {
  constructor(@Inject(ContasService) private readonly contas: ContasService) {}

  /** O que a primeira tela precisa saber. Responde também a quem está fora. */
  @Get('eu')
  async eu(@Req() pedido: Request, @Res({ passthrough: true }) resposta: Response) {
    return this.contas.resumo(await this.contas.quem(pedido, resposta))
  }

  @Get('auth/*caminho')
  ler(@Req() pedido: Request, @Res() resposta: Response) { return this.contas.responder(pedido, resposta) }

  @Post('auth/*caminho')
  mandar(@Req() pedido: Request, @Res() resposta: Response) { return this.contas.responder(pedido, resposta) }
}
