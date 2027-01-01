import type { Request } from 'express'

/** Cada intermediário soma ao fim da lista quem falou com ele; o que vier antes, quem acessa pode inventar. */
export const ipDe = (pedido: Request, intermediarios: number) =>
  (intermediarios && String(pedido.headers['x-forwarded-for'] ?? '').split(',').at(-intermediarios)?.trim()) || pedido.socket.remoteAddress || ''
