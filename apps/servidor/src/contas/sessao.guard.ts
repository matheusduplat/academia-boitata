import { createParamDecorator, Inject, Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from '@nestjs/common'
import type { Response } from 'express'
import { ContasService } from './contas.service.ts'
import type { ComPessoa } from './porta.ts'

/** Só passa quem está dentro de uma conta. */
@Injectable()
export class SessaoGuard implements CanActivate {
  constructor(@Inject(ContasService) private readonly contas: ContasService) {}
  async canActivate(c: ExecutionContext) {
    const pedido = c.switchToHttp().getRequest<ComPessoa>()
    const pessoa = pedido.pessoa ?? await this.contas.quem(pedido, c.switchToHttp().getResponse<Response>())
    if (!pessoa) throw new UnauthorizedException()
    pedido.pessoa = pessoa
    return true
  }
}

/** A conta de quem pede. Só existe em rotas com o SessaoGuard. */
export const Quem = createParamDecorator((_: unknown, c: ExecutionContext) => c.switchToHttp().getRequest<ComPessoa>().pessoa!)
