import { lendarioDe, type Item, type Raridade, type TipoItem } from '@boitata/combate'
import { Sparkles } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { COR_RARIDADE } from '@/utility/enumsAndObject/visual'
import './brilho.css'

const T = { stroke: '#150f1c', strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

/** Haste em diagonal: contorno, madeira e um fio de luz. */
const haste = (d: string, cor: string, luz: string) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke="#150f1c" strokeWidth="9" /><path d={d} stroke={cor} strokeWidth="5.500" /><path d={d} stroke={luz} strokeWidth="1.600" transform="translate(-1 -1)" />
  </g>
)
const RETA = 'M13 57L40 24'
const faixa = (x: number, y: number, cor: string) => <path d={`M${x - 4} ${y - 3}l8 6.500`} stroke={cor} strokeWidth="3.500" strokeLinecap="round" />

/** Capa com capuz; os enfeites de cada manto vão por cima. */
const capa = (clara: string, escura: string, forro: string, enfeites: ReactNode) => <>
  <path d="M32 6C21 6 17 14 18 23C9 30 7 45 6 56q6 4 12 0q7 4 14 0q7 4 14 0q6 4 12 0C57 45 55 30 46 23C47 14 43 6 32 6z" fill={clara} {...T} />
  <path d="M46 23C55 30 57 45 58 56q-6 4-12 0q-5 3-9 1.500C43 46 42 33 38 27z" fill={escura} />
  <path d="M32 11c-7 0-9 6-8 12c2 4 5 6 8 6s6-2 8-6c1-6-1-12-8-12z" fill={forro} {...T} />
  {enfeites}
</>
const cordao = (cor: string) => <g fill="none" strokeLinecap="round"><path d="M12 6C12 24 22 33 32 34C42 33 52 24 52 6" stroke="#150f1c" strokeWidth="6" /><path d="M12 6C12 24 22 33 32 34C42 33 52 24 52 6" stroke={cor} strokeWidth="2.800" strokeDasharray="4 3" /></g>

const ARTE: Record<string, ReactNode> = {
  'Cajado de Jacarandá': <>
    {haste(RETA, '#6a4258', '#a87a94')}{faixa(23, 45, '#d9b8ff')}
    <g fill="#b48cf2" {...T}><ellipse cx="45" cy="8.500" rx="5" ry="6" /><ellipse cx="55" cy="16" rx="6" ry="5" /><ellipse cx="51" cy="28" rx="5" ry="6" /><ellipse cx="39" cy="28" rx="5" ry="6" transform="rotate(35 39 28)" /><ellipse cx="35" cy="16" rx="6" ry="5" /></g>
    <circle cx="45" cy="18.500" r="6" fill="#ffe08a" {...T} /><circle cx="43.500" cy="17" r="1.600" fill="#fff" />
  </>,
  'Cajado de Pau-Brasil': <>
    {haste('M12 57L37 27C43 19 41 9 49 7C58 6 60 17 53 20C49 21 47 18 49 15', '#c2452f', '#ff9470')}{faixa(22, 45, '#ffd35c')}{faixa(27, 39, '#ffd35c')}
    <path d="M36 9l5 6-5 7-5-7z" fill="#ff8a4c" {...T} /><path d="M36 11.500l-2.500 3.500h5z" fill="#ffd9a8" />
  </>,
  'Cajado Torto': <>
    {haste('M14 58L20 47L17 40L30 32L29 23L41 17', '#8a5f38', '#c79a68')}
    <path d="M20 39C9 37 7 30 8 26C17 26 21 31 20 39z" fill="#8fd45a" {...T} /><path d="M31 32C40 36 45 33 47 29C40 25 34 26 31 32z" fill="#6dbb45" {...T} />
    <path d="M47 4l8 7-2 11-9 3-7-8 2-9z" fill="#5fd0d8" {...T} /><path d="M47 4l-1 11 7 7M46 15l-9 2" stroke="#d8ffff" strokeWidth="1.600" fill="none" />
  </>,
  'Cajado do Zelador': <>
    {haste(RETA, '#5b6b78', '#a9bcc8')}{faixa(23, 45, '#e2b45c')}
    <path d="M37 27L49 9" stroke="#150f1c" strokeWidth="5" /><path d="M36 27h16l-2.500-15h-11z" fill="#ffd35c" {...T} /><path d="M44 25c-5-3-3-7 0-10c3 3 5 7 0 10" fill="#ff7a2e" /><path d="M34 13h20l-6-7h-8z" fill="#5b6b78" {...T} /><rect x="34" y="26" width="20" height="4.500" rx="1.500" fill="#5b6b78" {...T} />
    <g fill="none"><circle cx="37" cy="40" r="5" stroke="#150f1c" strokeWidth="5" /><circle cx="37" cy="40" r="5" stroke="#e2b45c" strokeWidth="2.400" /><path d="M39 45l3 12M42 53l4-1" stroke="#150f1c" strokeWidth="5.500" strokeLinecap="round" /><path d="M39 45l3 12M42 53l4-1" stroke="#e2b45c" strokeWidth="2.600" strokeLinecap="round" /></g>
  </>,
  'Manto de Linho': capa('#f0dfba', '#cdb384', '#8a6b45', <>
    <path d="M11 49q21 7 42 0M21 29l-5 20M43 29l5 20" stroke="#a5804f" strokeWidth="1.800" strokeDasharray="3.500 3" fill="none" /><circle cx="32" cy="31" r="3.600" fill="#c9773a" {...T} />
  </>),
  'Manto de Fuligem': capa('#5b5870', '#35334a', '#1a1828', <>
    <path d="M10 50q6-6 11-1t11-1t11 0t11 2" stroke="#8b87a6" strokeWidth="2" fill="none" /><g fill="#ff9a4c"><circle cx="17" cy="42" r="2" /><circle cx="25" cy="50" r="1.500" /><circle cx="44" cy="40" r="2" /><circle cx="36" cy="46" r="1.400" /><circle cx="50" cy="50" r="1.600" /></g><path d="M32 27.500l3.500 4-3.500 4-3.500-4z" fill="#ff7a2e" {...T} />
  </>),
  'Manto de Renda': capa('#ffe4ee', '#eaa9c4', '#a85a80', <>
    <g fill="none" stroke="#c9628f" strokeWidth="1.700"><path d="M9 45q4-5 8 0t8 0t7 0t7 0t8 0t8 0" /><path d="M8 51q4-5 8 0t8 0t8 0t8 0t8 0t8 0" /></g><g fill="#c9628f"><circle cx="17" cy="37" r="1.700" /><circle cx="24" cy="39" r="1.700" /><circle cx="40" cy="39" r="1.700" /><circle cx="47" cy="37" r="1.700" /></g>
    <path d="M32 31l-7-4v8zM32 31l7-4v8z" fill="#ff8fc6" {...T} /><circle cx="32" cy="31" r="2.400" fill="#ffe08a" {...T} strokeWidth="1.500" />
  </>),
  'Manto do Porão': capa('#3f8f86', '#22575a', '#12292e', <>
    <path d="M12 38l9-2 2 9-9 2zM41 44l8-1 1 8-8 1z" fill="#e0a64e" {...T} strokeWidth="1.500" /><path d="M14 41l6-1M43 47l5-.5" stroke="#7a4a30" strokeWidth="1.400" /><path d="M32 27a5 5 0 1 0 4.500 7a4 4 0 0 1-4.500-7" fill="#ffe08a" {...T} strokeWidth="1.600" />
  </>),
  'Amuleto de Concha': <>
    {cordao('#e2c48a')}
    <path d="M32 31C19 31 13 42 17 50l11 7h8l11-7C51 42 45 31 32 31z" fill="#ffc4ae" {...T} /><path d="M32 33v22M25 35l4 20M39 35l-4 20M19 42l9 13M45 42l-9 13" stroke="#e0785f" strokeWidth="1.700" fill="none" strokeLinecap="round" /><circle cx="32" cy="55" r="3" fill="#fff8ea" {...T} strokeWidth="1.500" />
  </>,
  'Amuleto de Cobre': <>
    {cordao('#8a5a3c')}
    <circle cx="32" cy="45" r="14.500" fill="#d9813f" {...T} /><path d="M41 34.500a14 14 0 0 1-13 23.500a14 14 0 0 0 13-23.500" fill="#a4552a" /><circle cx="32" cy="45" r="10" fill="none" stroke="#ffc48a" strokeWidth="1.500" strokeDasharray="2 2.500" /><path d="M32 45a2.500 2.500 0 1 1 3 2.500a5 5 0 1 1 2-6" fill="none" stroke="#5c2a12" strokeWidth="2.400" strokeLinecap="round" /><circle cx="26" cy="38" r="1.800" fill="#ffe6c8" />
  </>,
  'Fita Encantada': <>
    <g {...T}><path d="M27 27L13 53l7-1 3 7 12-28z" fill="#ff6d5a" /><path d="M37 27l14 26-7-1-3 7-12-28z" fill="#5cb0f0" /><path d="M28 28l-1 31 5-4 5 4-1-31z" fill="#ffd35c" /><path d="M32 23C22 9 10 10 9 18s10 13 23 5z" fill="#8fd45a" /><path d="M32 23C42 9 54 10 55 18s-10 13-23 5z" fill="#ff8fc6" /><circle cx="32" cy="24" r="5.500" fill="#fff6df" /></g>
    <path d="M32 20.500l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z" fill="#d9932a" />
  </>,
  'Amuleto de Brasa': <>
    {cordao('#4a3a3a')}
    <path d="M32 29l13 8v15L32 60 19 52V37z" fill="#3f3444" {...T} /><path d="M32 56c-10-4-9-12-3-20c1 4 4 4 4 0c7 6 9 16-1 20" fill="#ff6a24" /><path d="M32 55c-5-3-4-7-1-11c4 4 6 8 1 11" fill="#ffd35c" /><g fill="#ff9a4c"><circle cx="24" cy="41" r="1.300" /><circle cx="41" cy="47" r="1.300" /></g>
  </>,
  'Cajado do Boitatá': <>
    {haste(RETA, '#8a2f1c', '#ff8a4c')}{faixa(23, 45, '#ffd35c')}
    <path d="M30 33C24 22 30 10 40 5c-1 5 1 7 4 8c2-5 6-8 11-8c-2 5 0 8 3 11c4 9-2 20-12 21c-7 1-13 0-16-4z" fill="#f2541b" {...T} /><path d="M36 30c-3-7 1-13 6-15c1 4 4 4 7 3c4 6 1 13-4 15c-4 1-7 0-9-3z" fill="#ffb640" />
    <ellipse cx="43" cy="25" rx="6.500" ry="4.600" fill="#fff3c8" {...T} strokeWidth="1.600" /><ellipse cx="43" cy="25" rx="1.700" ry="3.800" fill="#150f1c" />
  </>,
  'Cajado do Saci': <>
    {haste(RETA, '#6b4a2c', '#b98a55')}{faixa(23, 45, '#e23b3b')}
    <g fill="none" strokeLinecap="round"><path d="M33 31C47 36 60 29 57 21C54 14 38 16 40 22C42 27 53 25 51 20" stroke="#150f1c" strokeWidth="7" /><path d="M33 31C47 36 60 29 57 21C54 14 38 16 40 22C42 27 53 25 51 20" stroke="#bdf3e2" strokeWidth="3.600" /></g>
    <path d="M35 15C36 6 46 2 56 7c3 2 3 5 0 6c-3 0-4-1-6-1c0 2 1 3 1 5c-5-2-11-2-16-2z" fill="#e23b3b" {...T} /><path d="M39 11c2-4 7-6 12-4" stroke="#ff9a8a" strokeWidth="1.800" fill="none" strokeLinecap="round" />
  </>,
  'Manto da Mula sem Cabeça': capa('#7a2f45', '#4d1b30', '#1d0c16', <>
    <path d="M24 24c-2-8 3-10 4-16c4 3 4 6 4 8c2-2 4-3 4-6c5 5 6 10 3 14c-3 5-13 5-15 0z" fill="#ff7a2e" {...T} /><path d="M28 24c-1-4 2-5 3-8c3 3 5 6 3 9c-2 2-5 2-6-1z" fill="#ffe08a" />
    <path d="M15 40l4 4-2 5M47 38l-4 5 3 5" stroke="#ff9a4c" strokeWidth="1.900" fill="none" strokeLinecap="round" /><path d="M25 36v5a7 7 0 0 0 14 0v-5h-3.500v5a3.500 3.500 0 0 1-7 0v-5z" fill="#ffd35c" {...T} strokeWidth="1.600" />
  </>),
  'Manto do Ipupiara': capa('#2f9c92', '#17605f', '#082a33', <>
    <path d="M46 23l9 3-3 4 6 4-4 4 4 6-6 1zM18 23l-9 3 3 4-6 4 4 4-4 6 6 1z" fill="#ff7b66" {...T} strokeWidth="1.600" />
    <path d="M20 39q3 4 6 0t6 0t6 0t6 0M17 46q3.500 4 7 0t7 0t7 0t7 0" stroke="#a8f0dc" strokeWidth="1.700" fill="none" strokeLinecap="round" /><path d="M7 55q4-6 8-1t8 0t9 0t9 0t8 0t8 1" stroke="#e6fbff" strokeWidth="2.400" fill="none" strokeLinecap="round" /><circle cx="32" cy="32" r="3.400" fill="#fff8ea" {...T} strokeWidth="1.600" />
  </>),
  'Amuleto da Iara': <>
    {cordao('#9be8f0')}
    <path d="M32 30C40 41 46 45 44 52C42 60 22 60 20 52C18 45 24 41 32 30z" fill="#35b6d6" {...T} /><path d="M26 50c0 5 8 7 13 3" stroke="#d8fbff" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M32 54V45M32 47c-6 1-8-2-8-5c5-1 8 1 8 5zM32 47c6 1 8-2 8-5c-5-1-8 1-8 5z" fill="#eafff4" {...T} strokeWidth="1.300" /><circle cx="17" cy="38" r="2.200" fill="#fff8ea" {...T} strokeWidth="1.300" /><circle cx="47" cy="38" r="2.200" fill="#fff8ea" {...T} strokeWidth="1.300" />
  </>,
  'Amuleto do Curupira': <>
    {cordao('#5f8a3a')}
    <path d="M32 29l14 7c2 12-4 20-14 25C22 56 16 48 18 36z" fill="#3f7d3a" {...T} /><path d="M32 33l10 5c1 8-3 14-10 18z" fill="#2b5a2b" />
    <path d="M29 53c-4-1-5-5-4-9c0-3 3-5 6-4c4 1 4 4 3 7s-1 7-5 6z" fill="#ffb640" {...T} strokeWidth="1.500" /><g fill="#ffb640" {...T} strokeWidth="1.100"><circle cx="26" cy="38" r="2" /><circle cx="31" cy="36.500" r="1.900" /><circle cx="35.500" cy="38" r="1.700" /><circle cx="38.500" cy="41" r="1.500" /></g>
  </>,
}
const RESERVA: Record<TipoItem, string> = { cajado: 'Cajado Torto', manto: 'Manto de Linho', amuleto: 'Amuleto de Cobre' }

/** Cartão em volta do item: o comum some no fundo para os melhores aparecerem. Fundo mais forte tira a leitura do texto. */
export function cartaoDaRaridade(raridade: Raridade): CSSProperties {
  const cor = COR_RARIDADE[raridade]
  if (raridade === 'comum') return { borderColor: 'var(--border)' }
  if (raridade === 'incomum') return { borderColor: `${cor}4d` }
  if (raridade === 'raro') return { borderColor: `${cor}99` }
  return { borderColor: cor, background: `linear-gradient(${cor}14, transparent 70%), var(--muted)` }
}

/** Desenho do item em um quadro com a cor e o brilho da raridade. */
export function ArteItem({ item, className }: { item: Item; className?: string }) {
  return (
    <span data-raridade={item.raridade} className={cn('arte-item grid size-14 shrink-0 place-items-center rounded-lg border-2', className)} style={{ '--cor': COR_RARIDADE[item.raridade] } as CSSProperties}>
      <svg viewBox="0 0 64 64" className="size-[88%]" aria-hidden>{ARTE[item.nome] ?? ARTE[RESERVA[item.tipo]]}</svg>
      {(item.raridade === 'epico' || item.raridade === 'lendario') && <span className="arte-item-luz" aria-hidden />}
    </span>
  )
}

/** O que o lendário faz na luta; nos outros itens, nada. */
export function PoderLendario({ item, className }: { item: Item; className?: string }) {
  const l = lendarioDe(item)
  return l ? <p className={cn('flex items-start gap-1.5 leading-snug font-semibold text-[#ffd08a]', className)}><Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden /> {l.descricao}</p> : null
}
