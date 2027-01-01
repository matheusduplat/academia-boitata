import { createParamDecorator, Inject, Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from '@nestjs/common'
import type { Request, Response } from 'express'
import { ContasService, type Pessoa } from './contas.service.ts'

interface ComPessoa extends Request { pessoa?: Pessoa }

/** Só passa quem está dentro de uma conta. */
@Injectable()
export class SessaoGuard implements CanActivate {
  constructor(@Inject(ContasService) private readonly contas: ContasService) {}
  async canActivate(c: ExecutionContext) {
    const pedido = c.switchToHttp().getRequest<ComPessoa>()
    const pessoa = await this.contas.quem(pedido, c.switchToHttp().getResponse<Response>())
    if (!pessoa) throw new UnauthorizedException()
    pedido.pessoa = pessoa
    return true
  }
}

/** A conta de quem pede. Só existe em rotas com o SessaoGuard. */
export const Quem = createParamDecorator((_: unknown, c: ExecutionContext) => c.switchToHttp().getRequest<ComPessoa>().pessoa!)
