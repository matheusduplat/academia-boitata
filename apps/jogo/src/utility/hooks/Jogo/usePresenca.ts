import { faltaNoGrupo, grupoAtual, HEROIS, type EstadoJogo } from '@boitata/combate'
import { useEffect } from 'react'
import { create } from 'zustand'
import { avisar } from '@/utility/avisos'
import { numero } from '@/utility/enumsAndObject/visual'
import { depoisDaSoneca } from './depoisDaSoneca'
import { useJogo } from './useJogo'

/** Muda a cada volta à aba; `passou` é o ponto em que a luta está. */
export const useRetorno = create(() => ({ vez: 0, passou: 0 }))

let cena: { readonly ponto: number } | null = null
export const marcarCena = (c: typeof cena) => { cena = c }

const lista = (nomes: string[]) => (nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}` : nomes[0]!)

/** Partidas antigas podiam ter grupo sem professor, com vários ou sem aluno; conta o que mudou para acertar. */
function contarAcerto(antes: EstadoJogo, agora: EstadoJogo) {
  const falta = faltaNoGrupo(grupoAtual(antes))
  if (!falta) return
  const entrou = grupoAtual(agora).find((a) => !antes.grupo.includes(a.id))
  if (!entrou) return
  const novos = grupoAtual(agora).filter((a) => !antes.grupo.includes(a.id))
  const sairam = grupoAtual(antes).filter((a) => !agora.grupo.includes(a.id))
  if (falta === 'demais' || novos.length > 1) return depoisDaSoneca(() => avisar('Agora só um professor luta por vez', {
    description: `${grupoAtual(agora).find((a) => a.heroi)!.nome} fica no grupo. ${lista(novos.map((a) => a.nome))} ${novos.length > 1 ? 'entraram' : 'entrou'} no lugar de ${lista(sairam.map((a) => a.nome))}, com os equipamentos. Troque quando quiser, na aba Alunos.`, duration: 15_000, icone: 'pessoa',
  }))
  const saiu = grupoAtual(antes).find((a) => !agora.grupo.includes(a.id))
  const nivelAntes = antes.alunos.find((a) => a.id === entrou.id)?.nivel ?? entrou.nivel
  const subiu = entrou.nivel > nivelAntes ? ` Para acompanhar o grupo, subiu para o nível ${entrou.nivel}.` : ''
  depoisDaSoneca(() => avisar('Agora todo grupo tem professor e aluno', {
    description: saiu ? `${entrou.nome} entrou no lugar de ${saiu.nome}, que espera na reserva.${subiu} Troque quando quiser, na aba Alunos.` : `${entrou.nome} entrou no seu grupo.${subiu}`, duration: 15_000, icone: 'pessoa',
  }))
}

/** Com a aba visível, um salto maior que este é o aparelho dormindo, e não o relógio atrasado. Fica abaixo do mínimo da Soneca. */
const SALTO = 50

/**
 * Enquanto a página existe, o jogo está aberto: com a aba escondida, o navegador para a animação,
 * e as lutas seguem só pelas regras. O Modo Soneca é para quando a página foi fechada.
 */
export function usePresenca() {
  useEffect(() => {
    const { voltar, avancar, jogo: salvo } = useJogo.getState()
    voltar()
    contarAcerto(salvo, useJogo.getState().jogo)
    let ultima = Date.now()
    let fora = false
    let passou = 0
    let soma = { lutas: 0, vitorias: 0, ouro: 0 }
    let conhecidos: string[] = []
    let mestres: string[] = []

    const sair = () => {
      const { jogo } = useJogo.getState()
      fora = true
      passou = jogo.prova || jogo.expedicao?.fase === 'lutando' ? cena?.ponto ?? 0 : 0
      soma = { lutas: 0, vitorias: 0, ouro: 0 }
      conhecidos = jogo.alunos.map((a) => a.id)
      mestres = jogo.alunos.filter((a) => a.mestre).map((a) => a.id)
    }
    const render = () => {
      const agora = Date.now()
      const r = avancar((agora - ultima) / 1000, passou)
      ultima = agora
      passou = r.passou
      soma = { lutas: soma.lutas + r.lutas, vitorias: soma.vitorias + r.vitorias, ouro: soma.ouro + r.ouro }
    }
    const chegar = () => {
      fora = false
      useRetorno.setState((s) => ({ vez: s.vez + 1, passou }))
      const { alunos } = useJogo.getState().jogo
      const novos = alunos.flatMap((a) => (a.heroi && !conhecidos.includes(a.id) ? `${HEROIS[a.heroi].cargo} ${HEROIS[a.heroi].nome} entrou para a academia${useJogo.getState().jogo.grupo.includes(a.id) ? '' : ' e ficou na reserva'}!` : []))
      const achados = alunos.filter((a) => !a.heroi && !conhecidos.includes(a.id)).map((a) => `${a.nome}, um aluno perdido, entrou para a academia!`)
      const formados = alunos.filter((a) => a.mestre && !mestres.includes(a.id)).map((a) => a.nome)
      if (!soma.lutas && !formados.length) return
      const extras = [...novos, ...achados, ...formados.map((n) => `${n} agora é Mestre!`)]
      depoisDaSoneca(() => avisar('O grupo continuou lutando', {
        description: [`Lutas: ${numero(soma.lutas)}. Vitórias: ${numero(soma.vitorias)}. Ouro: +${numero(soma.ouro)}.`, ...extras].join(' '), duration: 8000, icone: 'luta',
      }))
    }

    const bater = () => {
      if (fora) return render()
      const salto = (Date.now() - ultima) / 1000
      if (salto > SALTO) { sair(); render(); chegar() } else { ultima = Date.now(); voltar() }
    }
    const mudou = () => {
      if (document.visibilityState === 'hidden') { bater(); if (!fora) sair() } else if (fora) { render(); chegar() }
    }
    if (document.visibilityState === 'hidden') sair()
    const relogio = setInterval(bater, 10_000)
    document.addEventListener('visibilitychange', mudou)
    return () => {
      clearInterval(relogio)
      document.removeEventListener('visibilitychange', mudou)
    }
  }, [])
}
