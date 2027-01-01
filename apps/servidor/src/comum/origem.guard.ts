import { Inject, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common'
import type { Request } from 'express'
import { CONFIG } from './comum.module.ts'
import type { Config } from './config.ts'

/** Outro site não pode mexer na conta de quem está com o jogo aberto. O navegador sempre diz de onde vem o que não é GET. */
@Injectable()
export class OrigemGuard implements CanActivate {
  private readonly origem: string
  constructor(@Inject(CONFIG) config: Config) { this.origem = new URL(config.endereco).origin }
  canActivate(c: ExecutionContext) {
    const { method, headers } = c.switchToHttp().getRequest<Request>()
    return method === 'GET' || headers.origin === this.origem
  }
}
