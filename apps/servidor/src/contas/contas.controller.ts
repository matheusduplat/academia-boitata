import { Body, Controller, Get, Inject, Post, Req, Res, UseGuards } from '@nestjs/common'
import type { Request, Response } from 'express'
import { ContasService, type Pessoa } from './contas.service.ts'
import { Quem, SessaoGuard } from './sessao.guard.ts'

@Controller('api')
export class ContasController {
  constructor(@Inject(ContasService) private readonly contas: ContasService) {}

  /** O que a primeira tela precisa saber. Responde também a quem está fora. */
  @Get('eu')
  async eu(@Req() pedido: Request, @Res({ passthrough: true }) resposta: Response) {
    const r = await this.contas.resumo(await this.contas.quem(pedido, resposta))
    // O aparelho que foi posto para fora pergunta pela conta que tinha, para dizer à pessoa o que houve.
    const { era } = pedido.query
    return typeof era === 'string' && r.conta?.id !== era ? { ...r, apagada: await this.contas.apagada(era) } : r
  }

  @Post('conta/apagar')
  @UseGuards(SessaoGuard)
  async apagar(@Quem() p: Pessoa, @Req() pedido: Request, @Res() resposta: Response, @Body() corpo?: { senha?: unknown }) {
    const falta = await this.contas.apagar(p, pedido, corpo?.senha)
    resposta.status(falta?.status ?? 200).json(falta ? { code: falta.code } : { ok: true })
  }

  @Get('auth/*caminho')
  ler(@Req() pedido: Request, @Res() resposta: Response) { return this.contas.responder(pedido, resposta) }

  @Post('auth/*caminho')
  mandar(@Req() pedido: Request, @Res() resposta: Response) { return this.contas.responder(pedido, resposta) }
}
