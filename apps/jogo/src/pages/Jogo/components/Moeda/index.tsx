import { cn } from '@/lib/utils'

/** A moeda do jogo. É desenhada, e não um ícone de linha, para ficar amarela e visível em qualquer fundo. */
export function Moeda({ className, rotulo }: { className?: string; rotulo?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('size-5 shrink-0', className)} {...(rotulo ? { role: 'img', 'aria-label': rotulo } : { 'aria-hidden': true })}>
      <circle cx="12" cy="12" r="10.500" fill="#d9932a" stroke="#5c3208" strokeWidth="1.800" />
      <circle cx="12" cy="11.200" r="8.200" fill="#ffd35c" />
      <path d="M6 9.500a6.500 6.500 0 0 1 6-4.300" stroke="#fff6cf" strokeWidth="1.800" strokeLinecap="round" fill="none" />
      <path d="M12.500 5.800c1 3.200 4 4.300 4 7.300a4.500 4.500 0 0 1-9 0c0-2.200 1.300-3.100 1.800-4.700 1 .8 1.200 1.500 1.200 2.300 1.300-1.300 2-2.800 2-4.900z" fill="#c4701c" />
    </svg>
  )
}
