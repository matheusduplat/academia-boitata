import { andarParaRepetir, avancar, concluirBatalha, concluirProva, decisaoAutomatica, iniciarExpedicao, recuar } from '@boitata/combate'
import { useCallback, useEffect } from 'react'
import { toast } from 'sonner'
import { useJogo } from './useJogo'

/** Liga o fim da animação às regras do jogo e executa as táticas automáticas. */
export function useExpedicao() {
  const { jogo, velocidade, andarEscolhido, recuarDepois, aplicar, definir } = useJogo()
  const { expedicao, relatorio, taticas } = jogo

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

  useEffect(() => {
    if (expedicao?.fase !== 'decisao') return
    if (recuarDepois) {
      aplicar(recuar)
      return
    }
    const decisao = decisaoAutomatica(useJogo.getState().jogo)
    if (!decisao) return
    const espera = setTimeout(() => aplicar(decisao === 'avancar' ? avancar : recuar), 900 / velocidade)
    return () => clearTimeout(espera)
  }, [expedicao, recuarDepois, taticas, velocidade, aplicar])

  useEffect(() => {
    if (!expedicao && recuarDepois) definir({ recuarDepois: false })
  }, [expedicao, recuarDepois, definir])

  // Sem repetição, a escolha de andar vale para uma expedição só.
  useEffect(() => {
    if (relatorio && !useJogo.getState().jogo.taticas.repetirExpedicao) definir({ andarEscolhido: null })
  }, [relatorio, definir])

  useEffect(() => {
    if (!relatorio || !taticas.repetirExpedicao || expedicao) return
    const espera = setTimeout(() => aplicar((e) => iniciarExpedicao(e, andarEscolhido ?? andarParaRepetir(e))), 3000 / velocidade)
    return () => clearTimeout(espera)
  }, [relatorio, taticas.repetirExpedicao, expedicao, andarEscolhido, velocidade, aplicar])

  return { terminouLuta }
}
