import { BadRequestException, Injectable, type PipeTransform } from '@nestjs/common'
import type { Envio } from './gravacao.ts'

const inteiro = (x: unknown): x is number => Number.isInteger(x) && Number(x) >= 0 && Number(x) < 2 ** 31 - 1
const DEZ_ANOS = 10 * 365 * 24 * 3600_000
export interface EnvioDaConta extends Envio { conta: unknown }

/** Confere a forma do pedido. Se a partida pode existir, quem diz é a gravação. */
@Injectable()
export class EnvioPipe implements PipeTransform<unknown, EnvioDaConta> {
  transform(x: unknown): EnvioDaConta {
    if (typeof x !== 'object' || x === null) throw new BadRequestException()
    const { conta, recomeco, revisao, envio, versao, ha, estado, troca, pendentes = [] } = x as Record<string, unknown>
    if (!inteiro(recomeco) || !inteiro(revisao) || !inteiro(versao) || typeof ha !== 'number' || !(Math.abs(ha) < DEZ_ANOS) || typeof envio !== 'string' || !/^[\w-]{8,64}$/.test(envio) || !Array.isArray(pendentes) || pendentes.length > 40 || typeof estado !== 'object' || estado === null) throw new BadRequestException()
    const { jogo, andarEscolhido, guia } = estado as Record<string, unknown>
    return { conta, recomeco, revisao, envio, versao, ha, pendentes: pendentes as string[], troca: troca === true, estado: { jogo: jogo as never, andarEscolhido: inteiro(andarEscolhido) ? andarEscolhido : null, guia: guia !== false } }
  }
}
