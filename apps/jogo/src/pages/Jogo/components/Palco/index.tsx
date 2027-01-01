import { ANDARES_POR_RUINA, batalhaDaExpedicao, batalhaDaProva, grupoAtual, localDo, NOME_RARIDADE, NOME_RUNA, vidaMaximaDe, type Lutador } from '@boitata/combate'
import { Application } from 'pixi.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { COR_ELEMENTO, COR_RARIDADE, numero } from '@/utility/enumsAndObject/visual'
import { Ajuda } from '../Ajuda'
import { CenaBatalha } from '@/utility/cena/CenaBatalha'
import { soar, tocarMusicaDa } from '@/utility/som'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { marcarCena, useRetorno } from '@/utility/hooks/Jogo/usePresenca'
import { useVidas } from '@/utility/hooks/Jogo/useVidas'

/** Luta em que cada chefe apareceu por último nesta visita; se ele volta em outra, a apresentação é curta. */
const vistos = new Map<string, string>()

export function Palco({ aoTerminar }: { aoTerminar: () => void }) {
  const alvo = useRef<HTMLDivElement>(null)
  const [cena, setCena] = useState<CenaBatalha | null>(null)
  const [erro, setErro] = useState(false)
  const { jogo, aba } = useJogo()
  const { expedicao, prova } = jogo
  const naEscola = !expedicao && !prova
  const corrupcao = Math.round(expedicao?.corrupcao ?? 0)
  const lutando = !!prova || expedicao?.fase === 'lutando'

  useEffect(() => {
    const el = alvo.current!
    const app = new Application()
    let desmontado = false
    let nova: CenaBatalha | null = null
    const medir = () => {
      const { clientWidth: l, clientHeight: a } = el
      if (!nova || !l || !a) return
      app.renderer.resize(l, a)
      nova.redimensionar(l, a)
    }
    const observador = new ResizeObserver(medir)
    const pronto = Promise.all([
      app.init({ preference: 'webgl', background: '#0a1d22', antialias: true, autoDensity: true, resolution: Math.min(2, devicePixelRatio) }),
      document.fonts.load('600 14px "Figtree Variable"'),
      document.fonts.load('44px Caprasimo'),
    ]).then(() => {
      if (desmontado) return
      el.appendChild(app.canvas)
      nova = new CenaBatalha(app)
      nova.aoMudarVida = (id, v) => {
        const { vidas } = useVidas.getState()
        if (vidas[id] !== v) useVidas.setState({ vidas: { ...vidas, [id]: v } })
      }
      nova.aoSoar = soar
      medir()
      observador.observe(el)
      setCena(nova)
    }).catch(() => !desmontado && setErro(true))
    return () => {
      desmontado = true
      observador.disconnect()
      setCena(null)
      void pronto.then(() => {
        nova?.destruir()
        if (app.renderer) app.destroy({ removeView: true }, { children: true })
      })
    }
  }, [])

  const local = localDo(expedicao?.andar ?? jogo.parada)
  useEffect(() => cena?.definirLugar(local.indice), [cena, local.indice])
  useEffect(() => tocarMusicaDa(local.indice, local.chefe || !!prova), [local.indice, local.chefe, prova])

  // Uma luta é identificada pela semente e pelo andar: só recalcula quando começa outra.
  const chave = prova ? `prova-${prova.semente}` : expedicao ? `${expedicao.semente}-${expedicao.andar}` : null
  const batalha = useMemo(() => (prova ? batalhaDaProva(prova) : expedicao?.fase === 'lutando' ? batalhaDaExpedicao(expedicao) : null), [chave, lutando])

  useEffect(() => {
    if (!cena || !batalha) return
    if (prova || !local.chefe) return cena.tocar(batalha, aoTerminar, prova ? 'Prova de Mestre' : `Andar ${local.andar}`, !prova)
    const { chefe } = local.ruina
    const novo = (vistos.get(chefe) ?? chave) === chave && jogo.maiorAndar < expedicao!.andar
    vistos.set(chefe, chave!)
    cena.tocar(batalha, aoTerminar, chefe, true, novo ? 'inteira' : 'curta')
  }, [cena, batalha, aoTerminar])

  // De volta à aba: a cena pula para o ponto em que a luta está. Vem depois de `tocar`, que recomeça a cena.
  const { vez, passou } = useRetorno()
  useEffect(() => { if (vez) cena?.adiantar(passou) }, [cena, vez, passou])
  useEffect(() => { marcarCena(cena) }, [cena])

  // Mostra na cena o que a luta rendeu; ao abrir o jogo, o resultado antigo não reaparece.
  const { ultima } = jogo
  const mostrada = useRef(ultima)
  const volta = useRef(vez)
  useEffect(() => {
    if (!cena || !ultima || ultima === mostrada.current) return
    mostrada.current = ultima
    // Escondida, a cena não anda e os textos se empilhariam; na volta, o último aparece só por escrito: a festa é de quem estava vendo.
    if (document.visibilityState === 'hidden') return
    const longe = volta.current !== vez
    const festa = (['lendario', 'epico', 'raro'] as const).find((r) => ultima.itens.some((i) => i.raridade === r))
    const melhor = ultima.itens.find((i) => i.raridade === festa)
    if (festa) { if (!longe) soar(festa) } else if (ultima.itens.length + ultima.runas.length) soar('achado')
    cena.mostrarAchados([
      ...ultima.itens.map((i) => (i.raridade === 'comum' || i.raridade === 'incomum' ? { texto: i.nome, cor: COR_RARIDADE[i.raridade] } : { texto: `${NOME_RARIDADE[i.raridade]}: ${i.nome}`, cor: COR_RARIDADE[i.raridade], raridade: i.raridade })),
      ...ultima.runas.map((r) => ({ texto: `Runa de ${NOME_RUNA[r]}`, cor: COR_ELEMENTO[r] })),
      { texto: `+${numero(ultima.ouro)} de ouro`, cor: '#ffe08a' },
    ], ultima.vitoria, melhor && festa && !longe ? { tipo: melhor.tipo, raridade: festa } : undefined)
  }, [cena, ultima])
  useEffect(() => { volta.current = vez }, [vez])

  const parados = useMemo<Lutador[] | null>(
    () => naEscola ? grupoAtual(jogo).map((a) => ({ id: a.id, nome: a.nome, lado: 'grupo', materia: a.materia, mestre: a.mestre, vida: vidaMaximaDe(a), vidaMaxima: vidaMaximaDe(a) })) : null,
    [naEscola, jogo.alunos, jogo.grupo],
  )
  useEffect(() => {
    if (cena && parados) cena.descansar(parados)
  }, [cena, parados])

  return (
    <section className="moldura relative overflow-hidden" aria-label="Batalha">
      <div ref={alvo} className={cn('relative w-full', aba === 'batalha' ? 'h-[222px] sm:h-[360px] sm:[@media(max-height:780px)]:h-[300px]' : 'h-[180px] sm:h-[250px]')} role="img" aria-label={lutando ? `Seu grupo está lutando${!prova && local.chefe ? ` contra o chefe: ${local.ruina.chefe}` : ''}` : 'Seu grupo está parado'}>
        {erro && <p className="absolute inset-0 grid place-items-center p-6 text-center">Não foi possível abrir a cena de batalha. Ative a aceleração gráfica do navegador e recarregue a página.</p>}
      </div>
      <div className="pointer-events-none absolute inset-x-2 top-2 flex items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
        <div className="rounded-lg bg-[#0a1d22e0] px-3 py-1.5">
          <h2 className="text-sm font-bold sm:text-base">
            {prova ? `Prova de ${prova.aluno.nome}` : `${local.ruina.nome}, ${local.andar} de ${ANDARES_POR_RUINA}`}
          </h2>
          {expedicao && (
            <div className="mt-1 flex items-center gap-2 text-xs">
              <span id="rotulo-corrupcao" className="pointer-events-auto"><Ajuda alvo="Corrupção" titulo={`Corrupção em ${corrupcao}%`} cor="#d9c4ff">{[`Seus feitiços estão ${corrupcao}% mais fortes.`, 'O que passa do Controle de cada um vira chance de o feitiço falhar e ferir quem lançou.', 'Sobe a cada andar. O Laboratório, na Escola, deixa mais lenta.']}</Ajuda></span>
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted sm:w-24" role="meter" aria-labelledby="rotulo-corrupcao" aria-valuenow={corrupcao} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-[#bd9bff] transition-all" style={{ width: `${corrupcao}%` }} />
              </div>
              <span className="font-semibold tabular-nums">{corrupcao}%</span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
