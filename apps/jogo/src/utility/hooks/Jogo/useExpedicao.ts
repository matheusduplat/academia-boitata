import { avancar, concluirBatalha, concluirProva, decisaoAutomatica, iniciarExpedicao, iniciarProva, recuar } from '@boitata/combate'
import { useCallback, useEffect } from 'react'
import { toast } from 'sonner'
import { useJogo } from './useJogo'

/** Liga o fim da animação às regras do jogo e mantém o grupo descendo sozinho. */
export function useExpedicao() {
  const { jogo, andarEscolhido, recuarDepois, provaPendente, aplicar, definir } = useJogo()
  const { expedicao, prova, taticas } = jogo

  const terminouLuta = useCallback(() => {
    const { jogo: j } = useJogo.getState()
    if (j.prova) {
      const { id, nome } = j.prova.aluno
      aplicar(concluirProva)
      const passou = useJogo.getState().jogo.alunos.find((a) => a.id === id)?.mestre
      if (passou) toast.success(`${nome} passou na prova e agora é Mestre!`)
      else toast(`${nome} não passou desta vez. Equipamentos melhores ajudam.`)
    } else aplicar(concluirBatalha)
  }, [aplicar])

  // Entre uma luta e outra: avança, volta ou espera, se o automático estiver desligado.
  useEffect(() => {
    if (expedicao?.fase !== 'decisao') return
    const decisao = recuarDepois ? 'recuar' : decisaoAutomatica(useJogo.getState().jogo)
    if (!decisao) return
    const espera = setTimeout(() => aplicar(decisao === 'avancar' ? avancar : recuar), 900)
    return () => clearTimeout(espera)
  }, [expedicao, recuarDepois, taticas, aplicar])

  useEffect(() => {
    if (!expedicao && recuarDepois) definir({ recuarDepois: false })
  }, [expedicao, recuarDepois, definir])

  // Com o grupo de volta: faz a prova marcada ou desce de novo.
  useEffect(() => {
    if (expedicao || prova) return
    if (provaPendente) {
      definir({ provaPendente: null })
      aplicar((e) => iniciarProva(e, provaPendente))
      return
    }
    if (!taticas.automatico) return
    const espera = setTimeout(() => {
      definir({ andarEscolhido: null })
      // Escolher uma porta cancela o treino em andamento.
      aplicar((e) => (andarEscolhido === null ? iniciarExpedicao(e) : iniciarExpedicao({ ...e, treino: null }, andarEscolhido)))
    }, 1100)
    return () => clearTimeout(espera)
  }, [expedicao, prova, provaPendente, taticas.automatico, andarEscolhido, aplicar, definir])

  return { terminouLuta }
}
