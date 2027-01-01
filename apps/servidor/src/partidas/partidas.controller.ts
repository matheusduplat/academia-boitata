import { Body, Controller, Get, Header, HttpCode, Inject, Post, Put, Res, UnauthorizedException, UseGuards } from '@nestjs/common'
import type { Response } from 'express'
import type { Banco } from '../comum/banco.ts'
import { BANCO } from '../comum/comum.module.ts'
import type { Pessoa } from '../contas/contas.service.ts'
import { Quem, SessaoGuard } from '../contas/sessao.guard.ts'
import { EnvioPipe, type EnvioDaConta } from './envio.pipe.ts'
import { abrirPartida, dadosDe, salvarPartida } from './gravacao.ts'

const STATUS = { salva: 200, conflito: 409, recusada: 422 }
/** Outra aba pode ter entrado com outra conta: o navegador diz de quem é o progresso, e precisa bater. */
const conferirDono = (p: Pessoa, conta: unknown) => { if (conta !== p.id) throw new UnauthorizedException() }

@Controller('api')
@UseGuards(SessaoGuard)
export class PartidasController {
  constructor(@Inject(BANCO) private readonly db: Banco) {}

  @Post('partida/abrir')
  @HttpCode(200)
  abrir(@Quem() p: Pessoa, @Body() corpo?: { conta?: unknown }) {
    conferirDono(p, corpo?.conta)
    return abrirPartida(this.db, p.id)
  }

  @Put('partida')
  async salvar(@Quem() p: Pessoa, @Body(EnvioPipe) { conta, ...envio }: EnvioDaConta, @Res({ passthrough: true }) resposta: Response) {
    conferirDono(p, conta)
    const r = await salvarPartida(this.db, p.id, envio)
    resposta.status(STATUS[r.tipo])
    return r
  }

  /** Tudo o que há sobre a pessoa, em um arquivo. */
  @Get('dados')
  @Header('Content-Type', 'application/json')
  @Header('Content-Disposition', 'attachment; filename="academia-boitata-meus-dados.json"')
  async dados(@Quem() p: Pessoa) {
    return JSON.stringify({ conta: { nome: p.name, email: p.email, criadaEm: p.createdAt }, ...(await dadosDe(this.db, p.id)) }, null, 2)
  }
}
