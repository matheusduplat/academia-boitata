/** Com o jogo aberto: leva o progresso para a conta. */
import type { EstadoJogo } from '@boitata/combate'
import { useEffect } from 'react'
import { create } from 'zustand'
import { avisar } from '../../avisos'
import { contaDaAba, encerrarSessao, esquecer, marcaAtual, marcaCongelada, marcar, pedir, porQueSaiu, SEM_CONEXAO } from '../../conta'
import { pararDeSalvar, useOutraAba } from '../../salvamento'
import { useJogo, VERSAO } from './useJogo'

type Situacao = 'salvo' | 'salvando' | 'sem-conexao' | 'sessao' | 'recusada'
export const useNuvem = create<{ situacao: Situacao; /** O jogo foi aberto em outro aparelho. */ outroAparelho: boolean }>(() => ({ situacao: 'salvo', outroAparelho: false }))

const INTERVALO = 15_000
const ESPERA_MAXIMA = 2 * 60_000
/** O navegador só deixa um envio terminar depois de a página fechar se ele for pequeno. */
const LIMITE_AO_SAIR = 60_000

let relogio: ReturnType<typeof setTimeout> | undefined
let enviando: Promise<void> | null = null
let ultimoEnvio = 0
/** O último envio feito, e se ele chega mesmo com a página fechada. */
let ultimo: { jogo: EstadoJogo; seguro: boolean } | null = null
/** O que o servidor já tem com certeza, e o que pode ter por um envio sem resposta. */
let noServidor: EstadoJogo | null = null
const noAr = new Set<EstadoJogo>()

/** Os itens iguais aos do servidor vão só com o nome. */
function enxuto(jogo: EstadoJogo) {
  if (!noServidor) return jogo
  const la = [noServidor, ...noAr].map((e) => new Set(e.itens))
  return { ...jogo, itens: jogo.itens.map((i) => (la.every((e) => e.has(i)) ? i.id : i)) }
}
let falhas = 0

function agendar() {
  if (relogio !== undefined || enviando || useNuvem.getState().outroAparelho) return
  const espera = falhas ? Math.min(ESPERA_MAXIMA, INTERVALO * 2 ** (falhas - 1)) : INTERVALO
  relogio = setTimeout(() => { relogio = undefined; void enviar() }, Math.max(0, ultimoEnvio + espera - Date.now()))
}

/** O próximo envio não espera o intervalo. */
function jaJa() {
  falhas = 0
  ultimoEnvio = 0
  clearTimeout(relogio)
  relogio = undefined
}
const mestres = (e: EstadoJogo) => e.alunos.filter((a) => a.mestre).length

const parar = () => marcaCongelada() || useOutraAba.getState().aberta || useNuvem.getState().outroAparelho

function problema(situacao: Situacao, titulo: string, description: string) {
  if (useNuvem.getState().situacao !== situacao) avisar.erro(titulo, { description, duration: 15_000, alto: true })
  useNuvem.setState({ situacao })
}

export function enviar(aoSair = false): Promise<void> {
  // Ao fechar, o que está no ar pode ser cortado ou já estar velho: manda outro, com o que há agora.
  const coberto = ultimo?.seguro && ultimo.jogo === useJogo.getState().jogo
  if (enviando && (!aoSair || coberto)) return enviando
  clearTimeout(relogio)
  relogio = undefined
  const todos: Promise<void> = Promise.all([enviando, mandar(aoSair)]).then(() => {
    if (enviando !== todos) return
    enviando = null
    if (marcaAtual().desde !== null) agendar()
  })
  enviando = todos
  return todos
}

async function mandar(aoSair: boolean) {
  const m = marcaAtual()
  const { jogo, andarEscolhido, guia, escolhendo } = useJogo.getState()
  if (parar() || m.desde === null || escolhendo) return
  const envio = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
  const escrever = (o: object) => JSON.stringify({ conta: contaDaAba()!.id, recomeco: m.recomeco, revisao: m.revisao, envio, pendentes: m.pendentes, versao: VERSAO, ha: Date.now() - jogo.ultimaVez, estado: { jogo: o, andarEscolhido, guia }, troca: m.troca })
  const cabe = (c: string) => new Blob([c]).size < LIMITE_AO_SAIR
  let corpo = escrever(jogo)
  if (aoSair && !cabe(corpo)) corpo = escrever(enxuto(jogo))
  const seguro = aoSair && cabe(corpo)
  ultimo = { jogo, seguro }
  noAr.add(jogo)
  // Tempo demais sem resposta: volta a mandar tudo inteiro.
  if (noAr.size > 20) { noAr.clear(); noServidor = null }
  // Anotado antes: se a resposta se perder, dá para reconhecer o próprio envio depois.
  marcar({ pendentes: [...m.pendentes, envio].slice(-20) })
  ultimoEnvio = Date.now()
  let status = 0
  let r: { revisao?: number; envio?: string; aberta?: number } = {}
  try {
    const resposta = await pedir('/partida', undefined, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: corpo, keepalive: seguro })
    r = await resposta.json() as typeof r
    status = resposta.status
  } catch { /* Sem resposta: tenta de novo depois. */ }
  // Sem resposta, ele pode ter chegado: continua contando até um mais novo ser aceito.
  if (status && status !== 200) noAr.delete(jogo)
  if (parar()) return

  if (status === 200) {
    // A resposta de um envio mais novo chegou antes desta.
    if (r.revisao! <= marcaAtual().revisao) return
    noServidor = jogo
    for (const e of noAr) { noAr.delete(e); if (e === jogo) break }
    const { pendentes } = marcaAtual()
    falhas = 0
    const agora = useJogo.getState()
    const igual = agora.jogo === jogo && agora.andarEscolhido === andarEscolhido && agora.guia === guia
    marcar({ revisao: r.revisao!, envio: r.envio!, pendentes: pendentes.slice(pendentes.indexOf(envio) + 1), desde: igual ? null : ultimoEnvio, troca: false })
    useNuvem.setState({ situacao: 'salvo' })
  } else if (status === 409) {
    // O que está lá saiu daqui: um envio mais novo passou na frente deste, e ninguém abriu o jogo depois.
    const agora = marcaAtual()
    if (r.envio && r.aberta! <= m.revisao && [agora.envio, ...agora.pendentes].includes(r.envio)) return
    pararDeSalvar()
    useNuvem.setState({ outroAparelho: true })
  } else {
    falhas++
    if (status === 401) {
      const motivo = await porQueSaiu()
      if (!marcaCongelada()) problema('sessao', 'Você saiu da conta', motivo === SEM_CONEXAO ? motivo : 'O progresso continua guardado neste navegador. Recarregue a página e entre de novo para enviar para a conta.')
    }
    else if (status === 422 || status === 413) problema('recusada', 'A conta não aceitou este progresso', 'O jogo continua tentando. Se este aviso voltar, recarregue a página.')
    else useNuvem.setState({ situacao: 'sem-conexao' })
  }
}

/** O botão dos Ajustes. Diz se tudo o que foi jogado até agora chegou à conta. */
export async function salvarAgora(): Promise<boolean> {
  await enviando
  const antes = ultimoEnvio
  if (marcaAtual().desde === null) marcar({ desde: Date.now() })
  await enviar()
  return ultimoEnvio !== antes && useNuvem.getState().situacao === 'salvo' && !parar()
}

/** Envia o que falta e sai. O que não deu para enviar fica neste navegador, à espera da mesma conta. */
export async function sairDaConta() {
  await enviando
  await enviar()
  const falta = marcaAtual().desde !== null
  const erro = await encerrarSessao()
  if (erro) return erro
  pararDeSalvar()
  esquecer(!falta)
  location.reload()
  return null
}

export function useEnvioParaConta() {
  useEffect(() => {
    if (!contaDaAba()) return
    const tirar = useJogo.subscribe((s, antes) => {
      if (parar()) return
      const mudou = s.jogo !== antes.jogo || s.andarEscolhido !== antes.andarEscolhido || s.guia !== antes.guia
      if (!mudou || s.escolhendo) return
      if (marcaAtual().desde === null) marcar({ desde: Date.now() })
      // Andar novo, Mestre novo ou partida nova não esperam a vez.
      if (s.jogo.maiorAndar > antes.jogo.maiorAndar || s.escolhendo !== antes.escolhendo || mestres(s.jogo) > mestres(antes.jogo)) jaJa()
      agendar()
    })
    if (marcaAtual().desde !== null) agendar()
    // Ao voltar, pergunta na hora se o jogo continuou em outro aparelho.
    const esconder = () => {
      const saiu = document.visibilityState === 'hidden'
      if (!saiu && marcaAtual().desde === null && !useJogo.getState().escolhendo) marcar({ desde: Date.now() })
      void enviar(saiu)
    }
    const fechar = () => void enviar(true)
    const voltou = () => { jaJa(); if (marcaAtual().desde !== null) agendar() }
    document.addEventListener('visibilitychange', esconder)
    addEventListener('pagehide', fechar)
    addEventListener('online', voltou)
    return () => {
      tirar()
      document.removeEventListener('visibilitychange', esconder)
      removeEventListener('pagehide', fechar)
      removeEventListener('online', voltou)
    }
  }, [])
}
