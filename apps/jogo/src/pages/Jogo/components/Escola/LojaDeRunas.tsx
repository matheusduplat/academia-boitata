import { comprarRuna, custoRuna, NOME_RUNA, runaDisponivel, RUNAS, SOBRE_RUNA, type Runa } from '@boitata/combate'
import { Lock } from 'lucide-react'
import { COR_ELEMENTO } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'
import { PedraRuna } from '../Runa/Pedra'
import { Preco } from './Preco'

const USO: Record<Runa, string> = { fogo: 'Dano e queimadura', agua: 'Escudo e grupo todo', vento: 'Lentidão e corte', vida: 'Cura', sombra: 'Dano máximo, com risco' }

/** A pedra na prateleira, com a luz do elemento em volta. */
function NaPrateleira({ runa, aberta }: { runa: Runa; aberta: boolean }) {
  return (
    <div className={`relative mx-auto grid h-26 w-24 place-items-center ${aberta ? '' : 'opacity-45 grayscale'}`}>
      <span className="absolute inset-0 rounded-full blur-xl" style={{ background: COR_ELEMENTO[runa], opacity: 0.38 }} aria-hidden />
      <PedraRuna runa={runa} className="relative size-full" enfeite />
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
        <p className="mt-1 max-w-[70ch] text-sm text-muted-foreground">Runas formam feitiços. Compre e encaixe na ficha de alunos e professores. <Ajuda alvo="O preço sobe a cada compra" titulo="Preço das runas">{['Cada compra soma 12% do preço inicial, até chegar ao triplo dele.', 'Você também acha runas de graça nas Ruínas e ao cumprir metas.']}</Ajuda>.</p>
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
          {RUNAS.map((r) => {
            const aberta = runaDisponivel(jogo, r)
            return (
              <li key={r} className="flex flex-col text-center max-sm:last:col-span-2">
                <NaPrateleira runa={r} aberta={aberta} />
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
