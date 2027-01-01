import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Controller, Get, Header, Inject, NotFoundException } from '@nestjs/common'
import { sql } from 'kysely'
import type { Banco } from '../comum/banco.ts'
import { BANCO, CONFIG } from '../comum/comum.module.ts'
import type { Config } from '../comum/config.ts'
import { privacidade } from './privacidade.ts'

/** A página do jogo e a de privacidade. Os outros arquivos do jogo são entregues direto. */
@Controller()
export class SiteController {
  private readonly pagina: string | null = null
  constructor(@Inject(CONFIG) private readonly config: Config, @Inject(BANCO) private readonly db: Banco) {
    if (!config.telas) return
    const arquivo = join(config.telas, 'index.html')
    if (!existsSync(arquivo)) throw new Error('Falta gerar o jogo: rode npm run build.')
    // A marca diz ao jogo que aqui existem contas. Sem ela, ele pede só um nome e guarda tudo no navegador.
    this.pagina = readFileSync(arquivo, 'utf8').replace('<head>', '<head><meta name="contas" content="1">')
  }

  @Get(['/', 'index.html'])
  @Header('Cache-Control', 'no-cache')
  inicio() {
    if (!this.pagina) throw new NotFoundException()
    return this.pagina
  }

  @Get('privacidade')
  privacidade() { return privacidade(this.config.contato) }

  /** Para a hospedagem saber se está tudo de pé. */
  @Get('api/saude')
  async saude() {
    await sql`select 1`.execute(this.db)
    return { ok: true }
  }
}
