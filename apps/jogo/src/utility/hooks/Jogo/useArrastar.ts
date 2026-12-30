import { useCallback, useEffect, useRef, useState, type PointerEvent as ToqueReact } from 'react'

/** Onde o aluno está sendo solto: sobre outro aluno, em uma vaga ou na reserva. */
export type Alvo = { tipo: 'aluno'; id: string } | { tipo: 'vaga' } | { tipo: 'reserva' }

const FOLGA = 6
/** No toque, segurar um instante começa a arrastar; deslizar direto continua rolando a página. */
const SEGURAR = 260
const BORDA = 80

function alvoEm(x: number, y: number): Alvo | null {
  const el = document.elementFromPoint(x, y)
  const aluno = el?.closest<HTMLElement>('[data-aluno]')?.dataset.aluno
  if (aluno) return { tipo: 'aluno', id: aluno }
  if (el?.closest('[data-vaga]')) return { tipo: 'vaga' }
  return el?.closest('[data-reserva]') ? { tipo: 'reserva' } : null
}

/** Arrastar com mouse, caneta ou dedo. A figura que acompanha o ponteiro usa `fantasma` como ref. */
export function useArrastar(aoSoltar: (id: string, alvo: Alvo) => void) {
  const [arrastando, setArrastando] = useState<string | null>(null)
  const [sobre, setSobre] = useState<string | null>(null)
  const fantasma = useRef<HTMLDivElement>(null)
  const ponto = useRef({ x: 0, y: 0 })
  const ativo = useRef(false)
  const arrastou = useRef(false)
  const soltar = useRef(aoSoltar)
  const encerrar = useRef<(() => void) | null>(null)
  useEffect(() => { soltar.current = aoSoltar })

  const seguir = useCallback(() => {
    const { x, y } = ponto.current
    if (fantasma.current) fantasma.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -60%) rotate(-3deg)`
    const alvo = alvoEm(x, y)
    setSobre(alvo ? (alvo.tipo === 'aluno' ? alvo.id : alvo.tipo) : null)
  }, [])

  // Enquanto arrasta: põe a figura no lugar e rola a página perto das bordas.
  useEffect(() => {
    if (!arrastando) return
    seguir()
    const rolar = setInterval(() => {
      const { y } = ponto.current
      const passo = y < BORDA ? y - BORDA : y > innerHeight - BORDA ? y - (innerHeight - BORDA) : 0
      if (passo) { scrollBy(0, passo / 4); seguir() }
    }, 16)
    return () => clearInterval(rolar)
  }, [arrastando, seguir])

  useEffect(() => {
    const segurarPagina = (e: TouchEvent) => { if (ativo.current && e.cancelable) e.preventDefault() }
    document.addEventListener('touchmove', segurarPagina, { passive: false })
    return () => { document.removeEventListener('touchmove', segurarPagina); encerrar.current?.() }
  }, [])

  const pegar = (id: string) => ({
    onPointerDown: (e: ToqueReact) => {
      if (e.button !== 0 || !e.isPrimary) return
      encerrar.current?.()
      arrastou.current = false
      const inicio = { x: e.clientX, y: e.clientY }
      const toque = e.pointerType === 'touch'
      ponto.current = inicio
      const comecar = () => { ativo.current = true; arrastou.current = true; setArrastando(id) }
      const espera = toque ? setTimeout(comecar, SEGURAR) : undefined
      const mover = (m: PointerEvent) => {
        if (m.pointerId !== e.pointerId) return
        ponto.current = { x: m.clientX, y: m.clientY }
        const longe = Math.hypot(m.clientX - inicio.x, m.clientY - inicio.y) > FOLGA
        if (ativo.current) seguir()
        else if (longe && toque) fim()
        else if (longe) comecar()
      }
      const largar = (m: PointerEvent) => {
        if (m.pointerId !== e.pointerId) return
        const alvo = ativo.current ? alvoEm(m.clientX, m.clientY) : null
        fim()
        if (alvo && !(alvo.tipo === 'aluno' && alvo.id === id)) soltar.current(id, alvo)
      }
      const tecla = (k: KeyboardEvent) => { if (k.key === 'Escape') fim() }
      function fim() {
        clearTimeout(espera)
        ativo.current = false
        // O clique que vem junto com o soltar chega antes disso; os próximos valem normalmente.
        setTimeout(() => { arrastou.current = false }, 60)
        encerrar.current = null
        setArrastando(null)
        setSobre(null)
        window.removeEventListener('pointermove', mover)
        window.removeEventListener('pointerup', largar)
        window.removeEventListener('pointercancel', fim)
        window.removeEventListener('keydown', tecla)
      }
      encerrar.current = fim
      window.addEventListener('pointermove', mover)
      window.addEventListener('pointerup', largar)
      window.addEventListener('pointercancel', fim)
      window.addEventListener('keydown', tecla)
    },
    // Soltar não pode contar como clique na carta.
    onClickCapture: (e: React.MouseEvent) => { if (arrastou.current) { arrastou.current = false; e.preventDefault(); e.stopPropagation() } },
    onContextMenu: (e: React.MouseEvent) => { if (ativo.current) e.preventDefault() },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
  })

  return { arrastando, sobre, fantasma, pegar }
}
