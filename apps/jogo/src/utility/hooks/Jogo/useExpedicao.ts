import { concluirBatalha, concluirProva, HEROIS, iniciarExpedicao, iniciarProva, NOME_MATERIA, seguir } from '@boitata/combate'
import { useCallback, useEffect } from 'react'
import { avisar } from '@/utility/avisos'
import { depoisDaSoneca } from './depoisDaSoneca'
import { useJogo } from './useJogo'

/** Liga o fim da animação às regras do jogo e emenda uma luta na outra. */
export function useExpedicao() {
  const { jogo, andarEscolhido, provaPendente, aplicar, definir } = useJogo()
  const { expedicao, prova } = jogo

  const terminouLuta = useCallback(() => {
    const { jogo: j } = useJogo.getState()
    if (j.prova) {
      const { id, nome } = j.prova.aluno
      aplicar(concluirProva)
      const passou = useJogo.getState().jogo.alunos.find((a) => a.id === id)?.mestre
      depoisDaSoneca(() => (passou ? avisar.certo(`${nome} passou na prova e agora é Mestre!`) : avisar(`${nome} não passou desta vez. Equipamentos melhores ajudam.`)))
    } else {
      aplicar((e) => concluirBatalha(e))
      const { ultima, grupo, alunos } = useJogo.getState().jogo
      const achado = alunos.find((a) => a.id === ultima?.aluno)
      if (achado) depoisDaSoneca(() => avisar(`Vocês acharam um aluno perdido: ${achado.nome}!`, {
        description: `Estuda ${NOME_MATERIA[achado.materia]} e ${grupo.includes(achado.id) ? 'já está no grupo' : 'espera na reserva'}. Falta escolher as runas.`, duration: 9000, icone: 'pessoa', action: { label: 'Ver ficha', onClick: () => definir({ aba: 'alunos', alunoAberto: achado.id }) },
      }))
      const chegou = ultima?.heroi
      if (!chegou) return
      const { nome, cargo, historia } = HEROIS[chegou]
      const naReserva = grupo.includes(`heroi-${chegou}`) ? '' : `Só um professor luta por vez: ${cargo === 'Professora' ? 'ela' : 'ele'} espera na reserva. `
      depoisDaSoneca(() => avisar(`${cargo} na academia: ${nome}!`, { description: naReserva + historia, duration: 8000, icone: 'pessoa', action: { label: 'Conhecer', onClick: () => definir({ aba: 'alunos', alunoAberto: `heroi-${chegou}` }) } }))
    }
  }, [aplicar, definir])

  useEffect(() => {
    if (prova || expedicao?.fase === 'lutando') return
    // Depois de uma derrota, dá um tempo a mais para o jogador entender o que houve.
    const espera = setTimeout(() => {
      if (provaPendente) {
        definir({ provaPendente: null })
        aplicar((e) => iniciarProva(e, provaPendente))
      } else if (andarEscolhido !== null) {
        definir({ andarEscolhido: null })
        aplicar((e) => iniciarExpedicao(e, andarEscolhido))
      } else aplicar((e) => (e.expedicao ? seguir(e) : iniciarExpedicao(e)))
    }, expedicao?.fase === 'perdeu' ? 1700 : 900)
    return () => clearTimeout(espera)
  }, [expedicao, prova, provaPendente, andarEscolhido, aplicar, definir])

  return { terminouLuta }
}
