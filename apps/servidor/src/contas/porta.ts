import type { NextFunction, Request, Response } from 'express'
import type { ContasService, Pessoa } from './contas.service.ts'

export interface ComPessoa extends Request { pessoa?: Pessoa }

const JANELA = 60_000
/** Jogando, são uns 5 por minuto. */
const POR_JANELA = 90

/** Antes de ler o corpo: só quem tem conta pode mandar algo grande, e não sem parar. */
export function porta(contas: ContasService) {
  let inicio = 0
  let usos = new Map<string, number>()
  return async (pedido: ComPessoa, resposta: Response, seguir: NextFunction) => {
    try {
      const pessoa = await contas.quem(pedido, resposta)
      if (!pessoa) return void resposta.status(401).json({ erro: 'sessao' })
      if (Date.now() - inicio > JANELA) { inicio = Date.now(); usos = new Map() }
      const n = (usos.get(pessoa.id) ?? 0) + 1
      usos.set(pessoa.id, n)
      if (n > POR_JANELA) return void resposta.status(429).json({ erro: 'muitos pedidos' })
      pedido.pessoa = pessoa
      seguir()
    } catch (e) { seguir(e) }
  }
}
