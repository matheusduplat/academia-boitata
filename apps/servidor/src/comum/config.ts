/** Tudo o que muda de um servidor para outro vem daqui. Veja o .env.exemplo. */
export interface Config {
  /** Algumas hospedagens dão um caminho no lugar do número. */
  porta: number | string
  /** Endereço público, sem barra no fim. */
  endereco: string
  /** Endereço do PostgreSQL. Sem ele, um banco de desenvolvimento na pasta `dados`. */
  banco?: string
  /** Onde fica o banco de desenvolvimento. Sem ela, só na memória. */
  pastaDoBanco?: string
  segredo: string
  google?: { id: string; segredo: string }
  email?: { servidor: string; porta: number; usuario: string; senha: string; de: string }
  /** Quantos intermediários confiáveis há na frente. São eles que dizem o IP de quem acessa. */
  intermediarios: number
  producao: boolean
  /** E-mail que aparece na página de privacidade. */
  contato?: string
  /** Pasta do jogo já gerado. */
  telas?: string
}

export function lerConfig(env: NodeJS.ProcessEnv): Config {
  // Só a origem: sem https:// na frente ou com algo sobrando no fim, também serve.
  const site = env.ENDERECO?.trim() && new URL(/^https?:\/\//i.test(env.ENDERECO.trim()) ? env.ENDERECO.trim() : `https://${env.ENDERECO.trim()}`)
  // Fora deste computador, nunca com o segredo de desenvolvimento, mesmo que esqueçam o NODE_ENV.
  const producao = env.NODE_ENV === 'production' || !!env.BANCO || (!!site && !['localhost', '127.0.0.1'].includes(site.hostname))
  if (producao) {
    const faltam = ['ENDERECO', 'BANCO', 'SEGREDO'].filter((n) => !env[n])
    if (faltam.length) throw new Error(`Falta configurar: ${faltam.join(', ')}. Veja apps/servidor/.env.exemplo.`)
    if (env.SEGREDO!.length < 32) throw new Error('SEGREDO precisa de pelo menos 32 letras.')
  }
  const porta = /\D/.test(env.PORT ?? '') ? env.PORT! : Number(env.PORT || 3000)
  return {
    porta, producao,
    endereco: site ? site.origin : `http://localhost:${porta}`,
    banco: env.BANCO || undefined,
    segredo: env.SEGREDO || 'so-para-desenvolver-neste-computador',
    google: env.GOOGLE_ID && env.GOOGLE_SEGREDO ? { id: env.GOOGLE_ID, segredo: env.GOOGLE_SEGREDO } : undefined,
    email: env.EMAIL_SERVIDOR && env.EMAIL_USUARIO && env.EMAIL_SENHA
      ? { servidor: env.EMAIL_SERVIDOR, porta: Number(env.EMAIL_PORTA) || 465, usuario: env.EMAIL_USUARIO, senha: env.EMAIL_SENHA, de: env.EMAIL_DE || `Academia Boitatá <${env.EMAIL_USUARIO}>` } : undefined,
    contato: env.CONTATO || undefined,
    intermediarios: Math.max(0, Math.floor(Number(env.INTERMEDIARIOS) || 0)),
  }
}
