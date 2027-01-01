import { BadRequestException, Injectable, type PipeTransform } from '@nestjs/common'
import type { Envio } from './gravacao.ts'

const inteiro = (x: unknown): x is number => Number.isSafeInteger(x) && Number(x) >= 0
export interface EnvioDaConta extends Envio { conta: unknown }

/** Confere a forma do pedido. Se a partida pode existir, quem diz é a gravação. */
@Injectable()
export class EnvioPipe implements PipeTransform<unknown, EnvioDaConta> {
  transform(x: unknown): EnvioDaConta {
    if (typeof x !== 'object' || x === null) throw new BadRequestException()
    const { conta, revisao, envio, versao, ha, estado, troca } = x as Record<string, unknown>
    if (!inteiro(revisao) || !inteiro(versao) || typeof ha !== 'number' || !Number.isFinite(ha) || typeof envio !== 'string' || !/^[\w-]{8,64}$/.test(envio) || typeof estado !== 'object') throw new BadRequestException()
    if (estado === null) return { conta, revisao, envio, versao, ha, estado }
    const { jogo, andarEscolhido, guia } = estado as Record<string, unknown>
    return { conta, revisao, envio, versao, ha, troca: troca === true, estado: { jogo: jogo as never, andarEscolhido: inteiro(andarEscolhido) ? andarEscolhido : null, guia: guia !== false } }
  }
}
