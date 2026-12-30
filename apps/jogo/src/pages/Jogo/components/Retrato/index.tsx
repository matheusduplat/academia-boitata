import type { Aluno, HeroiId } from '@boitata/combate'
import { aparencia, corDaCapa, trajeDe } from '@/utility/enumsAndObject/visual'

const TRAS = [
  'M22 52C16 22 32 12 50 12s34 10 28 40l-4 30H26z',
  'M18 46a16 16 0 0 1 8-26a18 18 0 0 1 24-10a18 18 0 0 1 24 10a16 16 0 0 1 8 26a15 15 0 0 1-6 24H24a15 15 0 0 1-6-24',
  'M26 46C24 22 36 14 50 14s26 8 24 32z',
  'M24 50C20 22 34 12 50 12s30 10 26 38l6 38H66L62 60H38l-4 28H18z',
]
const FRANJA = [
  'M29 42C30 24 42 20 52 21c12 1 19 9 19 21c-8-3-13-8-16-13c-6 8-15 12-26 13',
  'M28 40a9 9 0 0 1 6-14a10 10 0 0 1 16-5a10 10 0 0 1 16 5a9 9 0 0 1 6 14c-8-6-14-8-22-8s-14 2-22 8',
  'M29 38c1-14 10-19 21-19s20 5 21 19c-6-6-12-8-21-8s-15 2-21 8',
  'M29 44C28 26 38 19 50 19v12c-8 2-15 6-21 13M71 44C72 26 62 19 50 19v12c8 2 15 6 21 13',
]

/** Busto desenhado em SVG; os traços vêm do próprio aluno, então o rosto é sempre o mesmo. */
export function Retrato({ aluno, className }: { aluno: Aluno; className?: string }) {
  const { pele, cabelo, penteado } = aparencia(aluno.id, aluno.nome)
  const cor = corDaCapa(aluno.id, aluno.materia)
  const [claro, escuro] = trajeDe(aluno.id, aluno.materia)
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={`Retrato de ${aluno.nome}`} preserveAspectRatio="xMidYMin slice">
      <rect width="100" height="100" fill="#17424b" />
      <path d="M14 100V46a36 36 0 0 1 72 0v54z" fill={cor} opacity=".28" />
      <path d="M22 100V48a28 28 0 0 1 56 0v52z" fill={cor} opacity=".22" />
      <path d={TRAS[penteado]} fill={cabelo} />
      <path d="M8 100c2-20 16-26 32-28h20c16 2 30 8 32 28z" fill={escuro} />
      <path d="M58 72h2c16 2 30 8 32 28H66z" fill={claro} />
      <path d="M42 62h16v12q-8 8-16 0z" fill={pele} />
      <path d="M42 66q8 7 16 0v4q-8 7-16 0z" fill="#000" opacity=".18" />
      <path d="M36 72l14 12 14-12 6 3-20 19-20-19z" fill={cor} />
      <ellipse cx="29.500" cy="47" rx="4" ry="6" fill={pele} /><ellipse cx="70.500" cy="47" rx="4" ry="6" fill={pele} />
      <path d="M30 40c0-14 8-20 20-20s20 6 20 20c0 16-9 27-20 27s-20-11-20-27" fill={pele} />
      <path d="M58 22c8 3 12 9 12 18c0 16-9 27-20 27c12-6 14-28 8-45" fill="#000" opacity=".1" />
      <path d={FRANJA[penteado]} fill={cabelo} />
      <g fill="#fff"><ellipse cx="41.500" cy="46" rx="4.500" ry="4" /><ellipse cx="58.500" cy="46" rx="4.500" ry="4" /></g>
      <g fill="#1c1410"><circle cx="42" cy="46.500" r="2.700" /><circle cx="59" cy="46.500" r="2.700" /></g>
      <g fill="#fff"><circle cx="43" cy="45.500" r=".9" /><circle cx="60" cy="45.500" r=".9" /></g>
      <g fill="none" stroke={cabelo} strokeWidth="2" strokeLinecap="round"><path d="M37 40q4-3 8-1M55 39q4-2 8 1" /></g>
      <path d="M44 57q6 5 12 0" fill="none" stroke="#4a1f16" strokeWidth="2" strokeLinecap="round" />
      {!aluno.heroi && aluno.materia === 'runas' && <><path d="M28 33q22-9 44 0v6q-22-9-44 0z" fill={cor} /><path d="M50 27l4 5-4 5-4-5z" fill="#fff" /></>}
      {!aluno.heroi && aluno.materia === 'elementos' && <path d="M50 88c-7-4-6-10-1-15c1 4 7 6 6 11c0 2-2 4-5 4" fill="#ffd35c" />}
      {!aluno.heroi && aluno.materia === 'alquimia' && <><path d="M18 32q32-14 64 0q-32 9-64 0" fill="#24506a" /><path d="M31 29C33 12 40 4 58 2c-6 6 8 14 11 27q-19-6-38 0" fill="#2f6a8a" /><path d="M31 29q19-6 38 0l-1-5q-18-5-36 0z" fill={cor} /></>}
      {!aluno.heroi && aluno.materia === 'invocacao' && <><path d="M28 32q22-9 44 0v6q-22-9-44 0z" fill="#c93a30" /><path d="M45 33h10l-5 14z" fill="#fff6df" /><g stroke="#150f1c" strokeWidth="1"><circle cx="38" cy="76" r="3" fill="#e0453a" /><circle cx="44" cy="81" r="3" fill="#2f7be0" /><circle cx="50" cy="83" r="3" fill="#ffd76a" /><circle cx="56" cy="81" r="3" fill="#4fae3a" /><circle cx="62" cy="76" r="3" fill="#e0453a" /></g></>}
      {!aluno.heroi && aluno.materia === 'ilusao' && <><path fillRule="evenodd" d="M31 39q19-8 38 0q2 10-5 15q-7 1-10-4h-8q-3 5-10 4q-7-5-5-15M41.500 41.500a5 5 0 1 0 .01 0M58.500 41.500a5 5 0 1 0 .01 0" fill="#ffe3a0" stroke="#7a4a30" /><path d="M46 36l4-11 4 11z" fill="#d59bff" /></>}
      {aluno.heroi && <Enfeite heroi={aluno.heroi} />}
      {aluno.mestre && <path d="M34 14l3-11 7 7 6-9 6 9 7-7 3 11q-16-4-32 0" fill="#ffe08a" stroke="#7a4a30" strokeWidth="1.500" />}
    </svg>
  )
}

/** O mesmo enfeite de cabeça que o herói usa na batalha. */
function Enfeite({ heroi }: { heroi: HeroiId }) {
  const t = { stroke: '#150f1c', strokeWidth: 1.5, strokeLinejoin: 'round' as const }
  if (heroi === 'quiteria') return <><path d="M28 38C26 14 40 8 50 8s24 6 22 30q-22-12-44 0" fill="#d8443a" {...t} /><g fill="#fff6df"><circle cx="38" cy="20" r="2" /><circle cx="50" cy="14" r="2" /><circle cx="62" cy="20" r="2" /><circle cx="44" cy="26" r="2" /><circle cx="57" cy="26" r="2" /></g><g fill="none" stroke="#e2b45c" strokeWidth="2"><circle cx="41.500" cy="46" r="7" /><circle cx="58.500" cy="46" r="7" /><path d="M48.500 46h3" /></g></>
  if (heroi === 'zuri') return <><path d="M28 32q22-10 44 0v5q-22-10-44 0z" fill="#d8f5f5" {...t} /><g fill="#ffb8a6" {...t}><path d="M32 32q-3-11 5-12q8 1 5 11z" /><path d="M43 29q-4-14 7-15q11 1 7 15z" /><path d="M58 31q-3-10 5-11q8 1 5 12z" /></g></>
  if (heroi === 'tico') return <><path d="M32 28q0-20 18-20t18 20z" fill="#f2c865" {...t} /><path d="M32 25q18-7 36 0" fill="none" stroke="#c93a30" strokeWidth="5" /><path d="M14 33q36-17 72 0q-36 8-72 0" fill="#e2b04a" {...t} /><path d="M58 12q-2-9 6-10q8 0 7 8q-5 5-13 2" fill="#5cb0f0" {...t} /><circle cx="67" cy="5" r="1" /></>
  if (heroi === 'icaro') return <><path d="M34 28L36 6q14-4 28 0l2 22z" fill="#3d3860" {...t} /><path d="M34.500 24q15-5 31 0" fill="none" stroke="#ffb347" strokeWidth="5" /><path d="M20 32q30-13 60 0q-30 6-60 0" fill="#2b2745" {...t} /></>
  return <><g {...t}><path d="M34 32Q14 18 20 4Q36 12 42 30z" fill="#ffe08a" /><path d="M42 30Q30 10 40 0Q50 12 48 30z" fill="#7fe6dc" /><path d="M52 30Q50 12 60 0Q70 10 58 30z" fill="#ff8fc6" /><path d="M58 30Q64 12 80 4Q86 18 66 32z" fill="#ffe08a" /></g><path d="M28 34q22-10 44 0v5q-22-10-44 0z" fill="#e2b04a" {...t} /><circle cx="50" cy="31" r="3" fill="#e0453a" {...t} /></>
}
