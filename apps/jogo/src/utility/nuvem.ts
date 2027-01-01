/** Antes de o jogo abrir: decide se vale o progresso da conta ou o que ficou neste navegador. */
import type { StorageValue } from 'zustand/middleware'
import { chaveDaConta, contaDaAba, marcaAtual, marcar, pedir } from './conta'
import { chaveDoJogo, jogadores, SEM_NOME } from './jogador'
import { abrir, guardarAoLado, type Salvo } from './salvamento'

interface DaConta { recomeco: number; revisao: number; envio: string; versao: number; ha: number; salvaHa: number; estado: Salvo | null }
export interface Preparo { tipo: 'pronto' | 'sem-conexao' | 'sessao' | 'sem-espaco' }

/** Progressos só com nome que já foram para alguma conta. */
const LEVADOS = 'academia-boitata-levados'

const levados = (): string[] => { try { const l: unknown = JSON.parse(localStorage.getItem(LEVADOS) ?? '[]'); return Array.isArray(l) ? l.filter((c) => typeof c === 'string') : [] } catch { return [] } }

/** O progresso de antes das contas jogado por último neste navegador. */
function semConta(): { chave: string; texto: string; salvo: StorageValue<Salvo> } | undefined {
  const ja = levados()
  return [...jogadores().map(chaveDoJogo), SEM_NOME].flatMap((chave) => {
    const texto = ja.includes(chave) ? null : localStorage.getItem(chave)
    const salvo = texto === null ? null : abrir(texto)
    return texto !== null && salvo ? [{ chave, texto, salvo }] : []
  }).sort((a, b) => b.salvo.state.jogo.ultimaVez - a.salvo.state.jogo.ultimaVez)[0]
}

function maisLonge({ jogo }: Salvo, { revisao, estado, salvaHa }: DaConta) {
  if (revisao === 0) return true
  const daConta = estado?.jogo.maiorAndar ?? -1
  return jogo.maiorAndar !== daConta ? jogo.maiorAndar > daConta && estado !== null : jogo.ultimaVez > Date.now() - salvaHa
}

export async function preparar(): Promise<Preparo> {
  const chave = chaveDaConta()!
  const texto = localStorage.getItem(chave)
  const local = texto === null ? null : abrir(texto)
  let r: DaConta
  try {
    const resposta = await pedir('/partida/abrir', { conta: contaDaAba()!.id })
    if (resposta.status === 401) return { tipo: 'sessao' }
    if (!resposta.ok) throw new Error(String(resposta.status))
    r = await resposta.json() as DaConta
  } catch { return { tipo: 'sem-conexao' } }

  const m = marcaAtual()
  const daqui = r.envio === m.envio || m.pendentes.includes(r.envio)
  const falta = m.desde !== null
  const base = { recomeco: r.recomeco, revisao: r.revisao, envio: r.envio, pendentes: [] }
  /** Continua o que está aqui; o que falta é enviado com o jogo aberto. */
  const manter = (troca: boolean) => marcar({ ...base, ...(troca && { troca: true, desde: m.desde ?? Date.now() }) })
  const baixar = () => {
    if (!r.estado) localStorage.removeItem(chave)
    // O tempo fora é contado pelo relógio do servidor.
    else localStorage.setItem(chave, JSON.stringify({ version: r.versao, state: { ...r.estado, jogo: { ...r.estado.jogo, ultimaVez: Date.now() - r.ha } } }))
    marcar({ ...base, desde: null, troca: false })
  }

  try {
    if (texto !== null && !local) guardarAoLado(chave, texto)
    // A revisão sempre sobe ao abrir. Se não subiu, o banco voltou no tempo.
    const voltou = m.revisao > 0 && r.revisao <= m.revisao
    // Recomeçou, aqui ou em outro aparelho: o que ficou neste navegador é de antes e não volta.
    if (r.recomeco > m.recomeco) baixar()
    else if (!voltou && falta && daqui && local) manter(false)
    // Jogado aqui sem chegar à conta, e a conta mudou: só vale se foi mais longe, para ninguém voltar de andar. O servidor guarda uma cópia do outro.
    else if (local && (voltou || falta) && maisLonge(local.state, r)) manter(true)
    else {
      // Conta que nunca teve partida: continua o que a pessoa já jogava aqui só com o nome.
      const antigo = r.revisao === 0 && r.recomeco === 0 && !voltou ? semConta() : undefined
      baixar()
      if (antigo) {
        // Com a versão que já tinha: é o jogo que sabe completar o que falta nas antigas.
        localStorage.setItem(chave, antigo.texto)
        localStorage.setItem(LEVADOS, JSON.stringify([...levados(), antigo.chave]))
        marcar({ troca: true, desde: Date.now() })
      }
    }
    return { tipo: 'pronto' }
  } catch { return { tipo: 'sem-espaco' } }
}
