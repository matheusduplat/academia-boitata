import type { Feitico } from '@boitata/combate'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { COR_ELEMENTO } from '@/utility/enumsAndObject/visual'

const T = { stroke: '#150f1c', strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const [FOGO, OURO, AGUA, MAR, VENTO, VIDA, MATO, SOMBRA, ROXO, BRANCO] = ['#ff7a2e', '#ffe08a', '#5cbcff', '#2a6fc0', '#b4f3dc', '#a6ec5f', '#4c9a35', '#bd9bff', '#5a3fa0', '#ffffff']
const gota = (x: number, y: number, k: number, cor: string) => <path d={`M${x} ${y - 9 * k}q${7 * k} ${8 * k} ${7 * k} ${12 * k}a${7 * k} ${7 * k} 0 0 1 ${-14 * k} 0q0 ${-4 * k} ${7 * k} ${-12 * k}`} fill={cor} {...T} strokeWidth="2" />
const chama = <><path d="M34 8c3 11 15 15 15 30a17 17 0 0 1-34 0c0-9 5-13 7-19 3 3 4 5 4 9 5-5 8-11 8-20z" fill={FOGO} {...T} /><path d="M33 28c2 6 8 8 8 15a9 9 0 0 1-18 0c0-4 2-6 4-9 2 2 2 3 2 5 2-3 4-6 4-11z" fill={OURO} /></>
const coracao = (x: number, y: number, k: number, cor: string) => <path d={`M${x} ${y + 11 * k}c${-15 * k} ${-9 * k} ${-11 * k} ${-20 * k} ${-5 * k} ${-20 * k}q${4 * k} 0 ${5 * k} ${5 * k} ${k} ${-5 * k} ${5 * k} ${-5 * k}c${6 * k} 0 ${10 * k} ${11 * k} ${-5 * k} ${20 * k}`} fill={cor} {...T} strokeWidth="2" />
const nuvem = (cor: string, y = 0) => <path d={`M16 ${32 + y}a9 9 0 0 1 2-17a13 13 0 0 1 25-2a10 10 0 0 1 5 19z`} fill={cor} {...T} />

/** Um desenho para cada receita do grimório, pela chave das runas. */
const DESENHO: Record<string, ReactNode> = {
  fogo: <><path d="M32 8l5 16 17 3-14 9 5 18-13-11-14 11 5-18-14-9 17-3z" fill={FOGO} {...T} /><circle cx="32" cy="33" r="7" fill={OURO} /></>,
  agua: <><circle cx="30" cy="35" r="19" fill={AGUA} fillOpacity=".75" {...T} /><path d="M19 32q2-9 11-10" stroke={BRANCO} strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx="52" cy="15" r="6" fill={AGUA} {...T} strokeWidth="2" /></>,
  vento: <g fill="none" strokeLinecap="round"><path d="M8 26h30a8 8 0 1 0-8-9M8 37h42a7 7 0 1 1-7 8M12 48h18" stroke="#150f1c" strokeWidth="9" /><path d="M8 26h30a8 8 0 1 0-8-9M8 37h42a7 7 0 1 1-7 8M12 48h18" stroke={VENTO} strokeWidth="4.500" /></g>,
  vida: <><path d="M32 56V30" stroke="#150f1c" strokeWidth="7" strokeLinecap="round" /><path d="M32 56V30" stroke={MATO} strokeWidth="3" /><path d="M32 34C14 34 10 22 11 12c14 0 21 8 21 22z" fill={VIDA} {...T} /><path d="M32 42c14 0 19-8 19-18-12 0-19 7-19 18z" fill={MATO} {...T} /></>,
  sombra: <><path d="M12 54V28a20 20 0 0 1 40 0v26l-7-6-6 6-7-6-7 6-6-6z" fill={ROXO} {...T} /><ellipse cx="25" cy="28" rx="4" ry="6" fill={BRANCO} /><ellipse cx="40" cy="28" rx="4" ry="6" fill={BRANCO} /><path d="M28 40q4 4 8 0" stroke={BRANCO} strokeWidth="2.600" fill="none" strokeLinecap="round" /></>,
  'fogo+fogo': <><path d="M58 6Q34 8 20 22a18 18 0 1 0 24 24Q56 30 58 6z" fill={FOGO} {...T} /><path d="M46 18Q32 20 25 28a12 12 0 1 0 14 14q7-9 7-24z" fill={OURO} /><circle cx="28" cy="39" r="6" fill={BRANCO} /></>,
  'agua+agua': <><path d="M6 54V34q0-22 24-24 18 0 22 14-10-6-16 1-5 8 4 13 10 4 18-1v17z" fill={AGUA} {...T} /><path d="M14 48V36q1-14 14-17M24 50q-2-10 3-18" stroke={BRANCO} strokeWidth="3" fill="none" strokeLinecap="round" /></>,
  'vento+vento': <>{[[0, 0], [12, 12], [-10, 14]].map(([x, y]) => <path key={x} transform={`translate(${x} ${y})`} d="M16 34Q22 12 48 6 30 18 28 38z" fill={VENTO} {...T} strokeWidth="2.200" />)}</>,
  'vida+vida': <>{coracao(32, 32, 1.75, VIDA)}<path d="M32 22v18M23 31h18" stroke={BRANCO} strokeWidth="6" strokeLinecap="round" /></>,
  'sombra+sombra': <><path d="M14 56V26a18 18 0 0 1 36 0v30z" fill="#1c1433" {...T} /><path d="M14 56V26a18 18 0 0 1 36 0v30" fill="none" stroke={SOMBRA} strokeWidth="3" /><path d="M20 30q12-8 24 0-12 9-24 0z" fill={SOMBRA} /><circle cx="32" cy="30" r="3.500" fill="#150f1c" /><path d="M22 44q5-4 10 0t10 0M24 51q4-3 8 0t8 0" stroke={SOMBRA} strokeWidth="2.400" fill="none" strokeLinecap="round" /></>,
  'fogo+agua': <>{nuvem('#dff3ff', 2)}<path d="M20 40q-5 6 0 11M32 40q-5 7 0 14M44 40q-5 6 0 11" stroke={FOGO} strokeWidth="4.500" fill="none" strokeLinecap="round" /></>,
  'fogo+vento': <>{[[20, 18, 0.55], [44, 14, 0.42], [36, 36, 0.62], [14, 42, 0.4], [54, 40, 0.36]].map(([x, y, k]) => <g key={x} transform={`translate(${x! - 32 * k!} ${y! - 30 * k!}) scale(${k})`}>{chama}</g>)}</>,
  'fogo+vida': <>{chama}{coracao(32, 40, 0.75, '#ff6d8a')}</>,
  'fogo+sombra': <><path d="M34 6c3 12 17 16 17 33a19 19 0 0 1-38 0c0-10 6-14 8-21 3 3 4 6 4 10 6-6 9-12 9-22z" fill="#241a3d" stroke={SOMBRA} strokeWidth="3" strokeLinejoin="round" /><path d="M33 30c2 6 8 8 8 14a9 9 0 0 1-18 0c0-4 2-6 4-8 2 2 2 3 2 4 2-2 4-5 4-10z" fill={FOGO} /></>,
  'agua+vento': <>{nuvem('#8fb0c8')}<path d="M34 30l-9 14h8l-5 14 15-19h-8l6-9z" fill={OURO} {...T} strokeWidth="2" /><path d="M16 38l-3 9M50 38l-3 9" stroke={AGUA} strokeWidth="4" strokeLinecap="round" /></>,
  'agua+vida': <>{gota(32, 20, 1.15, VIDA)}{gota(16, 40, 0.8, VIDA)}{gota(48, 40, 0.8, VIDA)}<path d="M32 17v10M27 22h10" stroke={BRANCO} strokeWidth="3.400" strokeLinecap="round" /><path d="M22 56h20" stroke={MATO} strokeWidth="4" strokeLinecap="round" /></>,
  'agua+sombra': <g strokeLinecap="round">{[16, 28, 40, 52].map((y, i) => <g key={y}><path d={`M${i % 2 ? 14 : 8} ${y}q8-7 16 0t16 0 ${i % 2 ? 12 : 16} 0`} fill="none" stroke="#150f1c" strokeWidth="10" /><path d={`M${i % 2 ? 14 : 8} ${y}q8-7 16 0t16 0 ${i % 2 ? 12 : 16} 0`} fill="none" stroke={i % 2 ? AGUA : SOMBRA} strokeWidth="5.500" /></g>)}</g>,
  'vento+vida': <><path d="M32 6l20 7v16c0 14-9 23-20 28C21 52 12 43 12 29V13z" fill="#3f8a6a" {...T} /><path d="M32 46C18 40 20 24 40 18c4 16 0 26-8 28zM32 46q-1-12 5-20" fill={VIDA} {...T} strokeWidth="2" /><path d="M4 24h9M3 34h11M52 40h9" stroke={VENTO} strokeWidth="3.400" strokeLinecap="round" /></>,
  'vento+sombra': <><path d="M46 6A26 26 0 1 0 56 44 21 21 0 0 1 46 6z" fill={SOMBRA} {...T} /><path d="M12 56L44 22l6 6-34 32z" fill="#e8ddff" {...T} /><path d="M14 46l8 8" stroke="#150f1c" strokeWidth="5" strokeLinecap="round" /></>,
  'vida+sombra': <>{gota(32, 26, 1.8, '#c93a5a')}<path d="M16 6q16 9 32 0l-6 16-5-7-5 6-5-6-5 7z" fill={ROXO} {...T} strokeWidth="2.200" /><path d="M32 30v14M26 38l6 6 6-6" stroke={VIDA} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>,
  'fogo+fogo+sombra': <><path d="M34 3c3 13 20 17 20 36a22 22 0 0 1-44 0c0-12 7-16 9-24 4 4 5 7 5 11 6-6 10-13 10-23z" fill={ROXO} {...T} /><path d="M33 14c2 9 13 13 13 25a14 14 0 0 1-28 0c0-7 4-10 6-14 2 2 3 4 3 6 4-4 6-9 6-17z" fill={FOGO} /><path d="M20 40l5 4 4-4 4 4 4-4 4 4 4-4q-2 14-13 14T20 40z" fill="#150f1c" /><circle cx="26" cy="33" r="2.600" fill={OURO} /><circle cx="38" cy="33" r="2.600" fill={OURO} /></>,
  'agua+agua+vida': <><path d="M4 52V38q8-10 16-2t16 0 24 0v16z" fill={AGUA} {...T} /><path d="M4 56v-9q8-6 16 0t16 0 24 0v9z" fill={MAR} {...T} /><path d="M32 34C18 30 16 18 18 8c12 2 17 12 14 26zM33 32c2-12 9-16 18-16 0 11-7 17-18 16z" fill={VIDA} {...T} /></>,
  'agua+agua+vento': <><path d="M8 12q24-10 48 0-4 8-12 10 4 4-2 9 2 4-3 8l-5 17q-6-8-9-17-5-4-2-8-6-4-3-9-9-2-12-10z" fill={AGUA} {...T} /><path d="M16 14q16 7 32 0M23 25q9 4 18 0M26 35q6 3 11 0" stroke={BRANCO} strokeWidth="3" fill="none" strokeLinecap="round" /></>,
  'fogo+vento+vento': <><path d="M8 12q24-10 48 0-4 8-12 10 4 4-2 9 2 4-3 8l-5 17q-6-8-9-17-5-4-2-8-6-4-3-9-9-2-12-10z" fill={FOGO} {...T} /><path d="M16 14q16 7 32 0M23 25q9 4 18 0M26 35q6 3 11 0" stroke={OURO} strokeWidth="3.400" fill="none" strokeLinecap="round" /><path d="M10 34q-4-6 1-11 5 6-1 11zM54 40q-4-6 1-11 5 6-1 11z" fill={FOGO} {...T} strokeWidth="1.800" /></>,
}

export function ArteFeitico({ feitico: f, className }: { feitico: Pick<Feitico, 'id' | 'elemento'>; className?: string }) {
  const cor = COR_ELEMENTO[f.elemento]
  return (
    <span className={cn('grid size-14 shrink-0 place-items-center rounded-lg border-2', className)} style={{ borderColor: cor, background: `radial-gradient(circle at 50% 40%, ${cor}66, #10272d 75%)` }} aria-hidden>
      <svg viewBox="0 0 64 64" className="size-[84%]">{DESENHO[f.id]}</svg>
    </span>
  )
}
