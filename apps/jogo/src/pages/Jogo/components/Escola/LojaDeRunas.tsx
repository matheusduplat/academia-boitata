import { comprarRuna, custoRuna, NOME_RUNA, runaDisponivel, RUNAS, SOBRE_RUNA, type Runa } from '@boitata/combate'
import { Lock } from 'lucide-react'
import { COR_ELEMENTO } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'
import { IconeRuna } from '../Runa'
import { Preco } from './Preco'

const USO: Record<Runa, string> = { fogo: 'Dano e queimadura', agua: 'Escudo e grupo todo', vento: 'Lentidão e corte', vida: 'Cura', sombra: 'Dano máximo, com risco' }

/** Pedra talhada com o símbolo aceso. */
function Pedra({ runa, aberta }: { runa: Runa; aberta: boolean }) {
  const cor = COR_ELEMENTO[runa]
  return (
    <div className={`relative mx-auto grid h-22 w-20 place-items-center ${aberta ? '' : 'opacity-45 grayscale'}`} aria-hidden>
      <span className="absolute inset-0 rounded-full blur-xl" style={{ background: cor, opacity: 0.38 }} />
      <svg viewBox="0 0 80 88" className="absolute inset-0 size-full">
        <path d="M22 6 55 4l18 20 3 34-16 24-36 2L6 64 4 28z" fill="#5d6b78" stroke="#150f1c" strokeWidth="3" strokeLinejoin="round" />
        <path d="M22 6 55 4l18 20-15 6-34 1L4 28z" fill="#8fa3b5" /><path d="M58 30l15-6 3 34-16 24-3-14z" fill="#3d4957" />
        <path d="M24 31l34-1-1 38-33 1z" fill="#26323d" stroke={cor} strokeWidth="2" strokeLinejoin="round" />
        <path d="M14 40l5 9-4 8M34 10l8 6" stroke="#2f3a44" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
      <span className="relative -mt-0.5 mr-0.5" style={{ filter: `drop-shadow(0 0 6px ${cor})` }}><IconeRuna runa={runa} className="size-7" /></span>
    </div>
  )
}

/** Barraca de feira: toldo listrado, pedras na prateleira e o preço embaixo. */
export function LojaDeRunas() {
  const { jogo, aplicar } = useJogo()
  return (
    <section className="moldura overflow-hidden" aria-label="Loja de runas">
      <div className="relative z-10 h-9 bg-[repeating-linear-gradient(90deg,#e0583c_0_32px,#fff3dc_32px_64px)] shadow-[inset_0_6px_0_#0000001f] [mask:linear-gradient(#000_0_0)_top/100%_20px_no-repeat,radial-gradient(circle_at_16px_0,#000_15.5px,#0000_16px)_0_20px/32px_16px_repeat-x]" aria-hidden />
      <div className="p-4 pt-2">
        <h3 className="font-heading text-xl">Loja de runas</h3>
        <p className="mt-1 max-w-[70ch] text-sm text-muted-foreground">As runas formam os feitiços: compre a que falta e encaixe na ficha de um aluno. <Ajuda alvo="O preço sobe a cada compra" titulo="Preço das runas">{['Cada compra soma 12% do preço inicial, até chegar ao triplo dele.', 'Você também acha runas de graça nas Ruínas e ao cumprir metas.']}</Ajuda>.</p>
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
          {RUNAS.map((r) => {
            const aberta = runaDisponivel(jogo, r)
            return (
              <li key={r} className="flex flex-col text-center max-sm:last:col-span-2">
                <Pedra runa={r} aberta={aberta} />
                <div className="-mt-1.5 h-3.5 rounded-sm border-2 border-[#2a170f] bg-[linear-gradient(#b57b48,#7a4a30)] shadow-[0_4px_0_#0a1a1e]" aria-hidden />
                <div className="mx-1.5 flex flex-1 flex-col rounded-b-xl bg-muted p-2.5 pb-1.5">
                  <strong className="text-lg leading-tight" style={{ color: COR_ELEMENTO[r] }}><Ajuda alvo={NOME_RUNA[r]} titulo={`Runa de ${NOME_RUNA[r]}`} cor={COR_ELEMENTO[r]}>{SOBRE_RUNA[r]}</Ajuda></strong>
                  <span className="flex-1 text-sm">{USO[r]}</span>
                  <span className="mt-1 mb-2 text-xs text-muted-foreground">Você tem <strong className="text-foreground tabular-nums">{jogo.runas[r]}</strong></span>
                  {aberta ? <Preco acao="Comprar" custo={custoRuna(jogo, r)} rotulo={`Comprar Runa de ${NOME_RUNA[r]}`} aoComprar={() => aplicar((e) => comprarRuna(e, r))} />
                    : <p className="flex min-h-15 items-center justify-center gap-1.5 text-sm font-semibold text-muted-foreground"><Lock className="size-4 shrink-0" aria-hidden /> Vença o andar 4</p>}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
