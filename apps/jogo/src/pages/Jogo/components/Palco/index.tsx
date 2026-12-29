import { batalhaDaExpedicao, batalhaDaProva, grupoAtual, NOME_RUNA, RUINA, vidaMaximaDe, type Lutador } from '@boitata/combate'
import { Brush, Grid3x3 } from 'lucide-react'
import { Application } from 'pixi.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { COR_ELEMENTO, COR_RARIDADE, numero } from '@/utility/enumsAndObject/visual'
import { CenaBatalha } from '@/utility/cena/CenaBatalha'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'

export function Palco({ aoTerminar }: { aoTerminar: () => void }) {
  const alvo = useRef<HTMLDivElement>(null)
  const [cena, setCena] = useState<CenaBatalha | null>(null)
  const [erro, setErro] = useState(false)
  const { jogo, velocidade, aba, estilo, definir } = useJogo()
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
        const { vidas } = useJogo.getState()
        if (vidas[id] !== v) definir({ vidas: { ...vidas, [id]: v } })
      }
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

  // Uma luta é identificada pela semente e pelo andar: só recalcula quando começa outra.
  const chave = prova ? `prova-${prova.semente}` : expedicao ? `${expedicao.semente}-${expedicao.andar}` : null
  const batalha = useMemo(() => (prova ? batalhaDaProva(prova) : expedicao?.fase === 'lutando' ? batalhaDaExpedicao(expedicao) : null), [chave, lutando])

  useEffect(() => {
    if (cena && batalha) cena.tocar(batalha, aoTerminar, prova ? 'Prova de Mestre' : expedicao?.andar === RUINA.andares ? 'Boitatá' : `Andar ${expedicao?.andar}`, !prova)
  }, [cena, batalha, aoTerminar])

  // Compara a bolsa antes e depois da luta para mostrar o que este andar rendeu.
  const bolsa = expedicao?.bolsa
  const anterior = useRef(bolsa)
  useEffect(() => {
    const antes = anterior.current
    anterior.current = bolsa
    if (!cena || !bolsa || !antes || bolsa.ouro <= antes.ouro) return
    cena.mostrarAchados([
      { texto: `+${numero(bolsa.ouro - antes.ouro)} de ouro`, cor: '#ffe08a' },
      ...bolsa.itens.slice(antes.itens.length).map((i) => ({ texto: i.nome, cor: COR_RARIDADE[i.raridade] })),
      ...bolsa.runas.slice(antes.runas.length).map((r) => ({ texto: `Runa de ${NOME_RUNA[r]}`, cor: COR_ELEMENTO[r] })),
    ])
  }, [cena, bolsa])

  const parados = useMemo<Lutador[] | null>(
    () => naEscola ? grupoAtual(jogo).map((a) => ({ id: a.id, nome: a.nome, lado: 'grupo', materia: a.materia, mestre: a.mestre, vida: vidaMaximaDe(a), vidaMaxima: vidaMaximaDe(a) })) : null,
    [naEscola, jogo.alunos, jogo.grupo],
  )
  useEffect(() => {
    if (cena && parados) cena.descansar(parados)
  }, [cena, parados])

  useEffect(() => cena?.definirEstilo(estilo), [cena, estilo])

  useEffect(() => {
    if (cena) cena.velocidade = velocidade
  }, [cena, velocidade])

  return (
    <section className="moldura relative overflow-hidden" aria-label="Batalha">
      <div ref={alvo} className={cn('relative w-full', aba === 'batalha' ? 'h-[222px] sm:h-[360px]' : 'h-[180px] sm:h-[250px]')} role="img" aria-label={lutando ? 'Seu grupo está lutando' : 'Seu grupo está parado no porão'}>
        {erro && <p className="absolute inset-0 grid place-items-center p-6 text-center">Não foi possível abrir a cena de batalha. Ative a aceleração gráfica do navegador e recarregue a página.</p>}
      </div>
      <div className="pointer-events-none absolute inset-x-2 top-2 flex items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
        <div className="rounded-lg bg-[#0a1d22e0] px-3 py-1.5">
          <h2 className="text-sm font-bold sm:text-base">
            {prova ? `Prova de ${prova.aluno.nome}` : expedicao ? `Andar ${expedicao.andar} de ${RUINA.andares}` : 'Na escola'}
          </h2>
          {expedicao && (
            <div className="mt-1 flex items-center gap-2 text-xs">
              <span id="rotulo-corrupcao">Corrupção</span>
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted sm:w-24" role="meter" aria-labelledby="rotulo-corrupcao" aria-valuenow={corrupcao} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-[#bd9bff] transition-all" style={{ width: `${corrupcao}%` }} />
              </div>
              <span className="font-semibold tabular-nums">{corrupcao}%</span>
            </div>
          )}
        </div>
        <div className="pointer-events-auto flex gap-2">
        <Button variant="secondary" className="h-10 px-3" aria-label={`Estilo ${estilo}; trocar para ${estilo === 'pixel' ? 'desenho' : 'pixel'}`} onClick={() => definir({ estilo: estilo === 'pixel' ? 'desenho' : 'pixel' })}>
          {estilo === 'pixel' ? <Brush className="size-4" aria-hidden /> : <Grid3x3 className="size-4" aria-hidden />}<span className="max-sm:hidden">{estilo === 'pixel' ? 'Desenho' : 'Pixel'}</span>
        </Button>
        <Button variant="secondary" className=" h-10 min-w-11 text-base" aria-label={`Velocidade ${velocidade}x; trocar`} onClick={() => definir({ velocidade: velocidade === 1 ? 2 : 1 })}>{velocidade}x</Button>
        </div>
      </div>
    </section>
  )
}
