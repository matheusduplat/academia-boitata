import { Global, Inject, Module, type DynamicModule, type OnApplicationShutdown } from '@nestjs/common'
import { atualizarContas } from '../contas/login.ts'
import { abrirBanco, atualizarBanco, type Banco } from './banco.ts'
import type { Config } from './config.ts'
import type { Enviar } from './email.ts'

export const CONFIG = Symbol('config')
export const BANCO = Symbol('banco')
/** Null quando não há como enviar e-mail. */
export const CORREIO = Symbol('correio')

/** O que todo o servidor usa: configuração, banco já atualizado e envio de e-mail. */
@Global()
@Module({})
export class ComumModule implements OnApplicationShutdown {
  constructor(@Inject(BANCO) private readonly db: Banco) {}
  onApplicationShutdown() { return this.db.destroy() }

  static com(config: Config, enviar: Enviar | null): DynamicModule {
    const abrir = async () => {
      const db = await abrirBanco(config.banco, config.pastaDoBanco)
      await atualizarContas(config, db)
      await atualizarBanco(db)
      return db
    }
    return {
      module: ComumModule,
      providers: [{ provide: CONFIG, useValue: config }, { provide: CORREIO, useValue: enviar }, { provide: BANCO, useFactory: abrir }],
      exports: [CONFIG, CORREIO, BANCO],
    }
  }
}
