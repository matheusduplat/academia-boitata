import type { Construcao } from '@boitata/combate'

const T = { stroke: '#150f1c', strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const DESENHO = {
  biblioteca: <>
    <path d="M22 86V40h76v46z" fill="#e8b25a" {...T} /><path d="M14 42 60 14l46 28z" fill="#c4553c" {...T} /><path d="M18 40h84" stroke="#fff3dc" strokeWidth="4" />
    {[28, 48, 72, 92].map((x) => <path key={x} d={`M${x - 4} 84V46h8v38z`} fill="#fff3dc" {...T} strokeWidth="1.8" />)}
    <path d="M54 86V62a6 6 0 0 1 12 0v24z" fill="#5a3320" {...T} /><path d="M34 74V56h9v18zM77 74V56h9v18z" fill="#ffe9a0" {...T} strokeWidth="1.8" />
    <path d="M46 34q7-5 14 0 7-5 14 0v-9q-7-5-14 0-7-5-14 0z" fill="#fffaf0" {...T} strokeWidth="1.8" /><path d="M60 34v-9" stroke="#150f1c" strokeWidth="1.8" />
    <path d="M10 88h100" stroke="#8f8570" strokeWidth="6" strokeLinecap="round" />
    <g {...T} strokeWidth="1.6"><path d="M96 84v-5h14v5z" fill="#5cb8b2" /><path d="M98 79v-5h13v5z" fill="#d59bff" /></g>
  </>,
  laboratorio: <>
    <path d="M24 86V46h54v40z" fill="#5cb8b2" {...T} /><path d="M18 48 51 24l33 24z" fill="#2f6b7a" {...T} />
    <path d="M66 34V14h11v28z" fill="#a8683a" {...T} /><circle cx="73" cy="7" r="5" fill="#bd9bff" opacity=".8" /><circle cx="83" cy="3" r="3.500" fill="#bd9bff" opacity=".5" />
    <path d="M32 86V64a7 7 0 0 1 14 0v22z" fill="#5a3320" {...T} /><circle cx="63" cy="64" r="8.500" fill="#ffe9a0" {...T} /><path d="M63 56v17M54 64h18" stroke="#150f1c" strokeWidth="1.8" />
    <path d="M91 50h10v12l11 20q2 5-4 5H84q-6 0-4-5l11-20z" fill="#dff6ff" {...T} /><path d="M86 72h20l5 10q1 3-3 3H84q-4 0-3-3z" fill="#bd9bff" /><circle cx="93" cy="77" r="2.400" fill="#fff" /><circle cx="101" cy="80" r="1.800" fill="#fff" /><path d="M89 50h14" stroke="#150f1c" strokeWidth="4" strokeLinecap="round" />
    <path d="M10 88h100" stroke="#8f8570" strokeWidth="6" strokeLinecap="round" />
  </>,
  enfermaria: <>
    <path d="M20 86V44h80v42z" fill="#f4ead6" {...T} /><path d="M14 46 28 24h64l14 22z" fill="#48a47c" {...T} /><path d="M24 35h72" stroke="#2f7a5a" strokeWidth="2" />
    <path d="M52 86V66a8 8 0 0 1 16 0v20z" fill="#2f7a5a" {...T} /><path d="M28 74V56h15v18zM77 74V56h15v18z" fill="#ffe9a0" {...T} strokeWidth="2" /><path d="M35.500 56v18M84.500 56v18" stroke="#150f1c" strokeWidth="1.6" />
    <circle cx="60" cy="28" r="14" fill="#fffaf0" {...T} /><path d="M60 37c-12-8-8-15-4-15q3 0 4 4 1-4 4-4c4 0 8 7-4 15" fill="#ff6d6d" />
    <path d="M10 88h100" stroke="#8f8570" strokeWidth="6" strokeLinecap="round" />
    <g fill="#9be05f" {...T} strokeWidth="1.6"><path d="M18 86q-8-3-7-12 8 2 7 12zM18 86q0-10 8-12 0 9-8 12zM102 86q-8-3-7-12 8 2 7 12zM102 86q0-10 8-12 0 9-8 12z" /></g>
  </>,
} satisfies Record<Construcao, React.ReactNode>

/** Cada prédio da escola. Antes de construir, aparece só o vulto. */
export function ArtePredio({ qual, pronto }: { qual: Construcao; pronto: boolean }) {
  return (
    <svg viewBox="0 0 120 94" className={`h-24 w-full transition-[filter,opacity] ${pronto ? '' : 'opacity-50 grayscale'}`} aria-hidden>{DESENHO[qual]}</svg>
  )
}
