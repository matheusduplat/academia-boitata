import { Catch, HttpException, Logger, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common'
import type { Request, Response } from 'express'

const NOMES: Record<number, string> = { 400: 'formato', 401: 'sessao', 403: 'origem', 404: 'nada aqui', 413: 'tamanho', 415: 'formato' }

/** Toda recusa sai no mesmo formato, e nenhum detalhe interno vai para quem pediu. */
@Catch()
export class ErrosFilter implements ExceptionFilter {
  private readonly log = new Logger('Erro')
  catch(e: unknown, host: ArgumentsHost) {
    const [pedido, resposta] = [host.switchToHttp().getRequest<Request>(), host.switchToHttp().getResponse<Response>()]
    const status = e instanceof HttpException ? e.getStatus() : 500
    if (status >= 500) this.log.error(`${pedido.method} ${pedido.path}`, e instanceof Error ? e.stack : String(e))
    if (!resposta.headersSent) resposta.status(status).json({ erro: NOMES[status] ?? 'servidor' })
  }
}
