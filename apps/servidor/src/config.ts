/** Tudo o que muda de um servidor para outro vem daqui. Veja o .env.exemplo. */
export interface Config {
  porta: number
  /** Endereço público, sem barra no fim. */
  endereco: string
  /** Endereço do PostgreSQL. Sem ele, um banco de desenvolvimento na pasta `dados`. */
  banco?: string
  segredo: string
  google?: { id: string; segredo: string }
  email?: { smtp: string; de: string }
  /** Há um intermediário confiável na frente, e é ele que diz o IP de quem acessa. */
  atrasDeProxy: boolean
  producao: boolean
  /** E-mail que aparece na página de privacidade. */
  contato?: string
  /** Pasta do jogo já gerado. */
  telas?: string
}

export function lerConfig(env: NodeJS.ProcessEnv): Config {
  const producao = env.NODE_ENV === 'production'
  if (producao) {
    const faltam = ['ENDERECO', 'BANCO', 'SEGREDO'].filter((n) => !env[n])
    if (faltam.length) throw new Error(`Falta configurar: ${faltam.join(', ')}. Veja apps/servidor/.env.exemplo.`)
    if (env.SEGREDO!.length < 32) throw new Error('SEGREDO precisa de pelo menos 32 letras.')
  }
  const porta = Number(env.PORT ?? 3000)
  return {
    porta, producao,
    endereco: (env.ENDERECO ?? `http://localhost:${porta}`).replace(/\/+$/, ''),
    banco: env.BANCO || undefined,
    segredo: env.SEGREDO || 'so-para-desenvolver-neste-computador',
    google: env.GOOGLE_ID && env.GOOGLE_SEGREDO ? { id: env.GOOGLE_ID, segredo: env.GOOGLE_SEGREDO } : undefined,
    email: env.SMTP && env.EMAIL_DE ? { smtp: env.SMTP, de: env.EMAIL_DE } : undefined,
    contato: env.CONTATO || undefined,
    atrasDeProxy: env.ATRAS_DE_PROXY === '1',
  }
}
