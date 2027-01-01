import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common'
import type { Banco } from '../comum/banco.ts'
import { BANCO } from '../comum/comum.module.ts'
import { esquecerPessoas } from './registros.ts'

const DIA = 24 * 3600_000

/** Ao ligar e uma vez por dia, tira os dados de quem apagou a conta e passou do prazo. */
@Injectable()
export class PrazoService implements OnApplicationBootstrap, OnApplicationShutdown {
  private relogio?: NodeJS.Timeout
  constructor(@Inject(BANCO) private readonly db: Banco) {}

  async onApplicationBootstrap() {
    await this.conferir()
    this.relogio = setInterval(() => void this.conferir(), DIA)
    this.relogio.unref()
  }

  onApplicationShutdown() { clearInterval(this.relogio) }

  /** Se falhar, o servidor continua, e a conferência do dia seguinte tenta de novo. */
  private async conferir() {
    try { await esquecerPessoas(this.db) } catch (e) { console.error('Não deu para tirar os dados das contas apagadas:', e) }
  }
}
