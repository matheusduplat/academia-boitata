/** A conta de quem joga e a marca de até onde o progresso deste navegador já foi para ela. */
import { pararDeSalvar } from './salvamento'
export interface Conta { id: string; nome: string; email: string; confirmado: boolean; senha: boolean }
interface Servico { google: boolean; email: boolean }

/** Só o servidor põe esta marca na página. Sem ela, não há contas: o jogo pede um nome e guarda tudo no navegador. */
export const TEM_CONTAS = document.querySelector('meta[name="contas"]') !== null

const chaveDa = (id: string) => `academia-boitata-conta:${id}`

let conta: Conta | null = null
export const contaDaAba = () => conta
export const chaveDaConta = () => (conta ? chaveDa(conta.id) : null)

interface Marca {
  /** O servidor só aceita um envio feito sobre a revisão mais nova. */
  revisao: number
  /** Nome do envio de onde veio o progresso deste navegador. */
  envio: string
  /** Envios sem resposta: podem ter chegado ou não. */
  pendentes: string[]
  /** Quando começou o que ainda não foi enviado; null se foi tudo. */
  desde: number | null
  /** A partida daqui entra no lugar de outra; o servidor guarda uma cópia da que sai. */
  troca: boolean
  /** Quantas vezes a pessoa recomeçou, até onde este navegador sabe. */
  recomeco: number
}
const VAZIA: Marca = { revisao: 0, envio: '', pendentes: [], desde: null, troca: false, recomeco: 0 }
let marca = VAZIA
/** A página vai recarregar: no instante que ainda vive, não pode enviar nem anotar mais nada. */
let congelada = false
export const marcaCongelada = () => congelada
export const marcaAtual = () => marca

export function marcar(mudanca: Partial<Marca>) {
  if (!conta || congelada) return
  marca = { ...marca, ...mudanca }
  try { localStorage.setItem(`${chaveDa(conta.id)}:marca`, JSON.stringify(marca)) } catch { /* Sem espaço, o aviso de quem grava o progresso já aparece. */ }
}
export const marcarTroca = () => marcar({ troca: true, desde: marca.desde ?? Date.now() })

function usar(c: Conta) {
  conta = c
  try { marca = { ...VAZIA, ...(JSON.parse(localStorage.getItem(`${chaveDa(c.id)}:marca`) ?? '{}') as Partial<Marca>) } } catch { marca = VAZIA }
}

/** Tira deste navegador o que é da conta. */
export function esquecer(comProgresso: boolean) {
  congelada = true
  marca = VAZIA
  if (conta && comProgresso) for (const fim of ['', ':marca', ':copia', ':copia-2', ':copia-3']) localStorage.removeItem(chaveDa(conta.id) + fim)
}

const ESPERA = 20_000
export async function pedir(caminho: string, corpo?: unknown, mais: RequestInit = {}): Promise<Response> {
  return fetch(`/api${caminho}`, {
    method: corpo === undefined ? 'GET' : 'POST', credentials: 'same-origin', signal: AbortSignal.timeout(ESPERA),
    ...(corpo !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }), ...mais,
  })
}

export let servico: Servico = { google: false, email: false }
/** Quem está dentro. Só o servidor diz: sem ele, o jogo não abre, para nunca mostrar um progresso velho deste navegador. */
export async function reconhecer(): Promise<'dentro' | 'fora' | 'sem-conexao'> {
  try {
    const r = await pedir('/eu')
    if (!r.ok) throw new Error(String(r.status))
    const { conta: c, google, email } = await r.json() as Servico & { conta: Conta | null }
    servico = { google, email }
    if (!c) return 'fora'
    usar(c)
    return 'dentro'
  } catch { return 'sem-conexao' }
}

const ERROS: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'E-mail ou senha errados.',
  INVALID_EMAIL: 'Confira o e-mail: ele não parece completo.',
  VALIDATION_ERROR: 'Confira o e-mail: ele não parece completo.',
  INVALID_PASSWORD: 'Senha errada.',
  PASSWORD_TOO_SHORT: 'Use uma senha com pelo menos 8 letras ou números.',
  PASSWORD_TOO_LONG: 'Use uma senha com até 128 letras ou números.',
  USER_ALREADY_EXISTS: 'Já existe uma conta com este e-mail. Volte e entre com a senha ou com o Google.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Já existe uma conta com este e-mail. Volte e entre com a senha ou com o Google.',
  INVALID_TOKEN: 'Este endereço já foi usado ou venceu. Peça outro em "Esqueci a senha".',
  SESSION_EXPIRED: 'Por segurança, saia, entre de novo e tente outra vez.',
  SESSION_NOT_FRESH: 'Por segurança, saia, entre de novo e tente outra vez.',
}
export const SEM_CONEXAO = 'Não deu para falar com o servidor. Confira a internet e tente de novo.'

/** O servidor não reconhece mais quem está jogando. Se a conta foi apagada, aqui ou em outro aparelho, volta para a entrada. */
export async function porQueSaiu(): Promise<string> {
  try {
    const { apagada } = await (await pedir(`/eu?era=${encodeURIComponent(conta!.id)}`)).json() as { apagada?: boolean }
    if (!apagada) return 'Você saiu da conta. Recarregue a página e entre de novo.'
  } catch { return SEM_CONEXAO }
  pararDeSalvar()
  esquecer(true)
  location.replace('/?error=conta_apagada')
  return 'Esta conta foi apagada.'
}

async function tentar(caminho: string, corpo: object): Promise<{ erro: string } | { erro: null; dados: Record<string, unknown> }> {
  try {
    const r = await pedir(caminho, corpo)
    const dados = (await r.json().catch(() => null) ?? {}) as Record<string, unknown>
    if (r.ok) return { erro: null, dados }
    if (r.status === 401 && conta) return { erro: await porQueSaiu() }
    if (r.status === 429) return { erro: 'Foram muitas tentativas. Espere um pouco e tente de novo.' }
    return { erro: ERROS[String(dados.code)] ?? 'Não deu certo agora. Tente de novo daqui a pouco.' }
  } catch { return { erro: SEM_CONEXAO } }
}
/** Null quando deu certo; senão, o que mostrar. */
const erroDe = async (caminho: string, corpo: object) => (await tentar(`/auth${caminho}`, corpo)).erro

export const entrarNaConta = (email: string, password: string) => erroDe('/sign-in/email', { email, password })
export const criarConta = (name: string, email: string, password: string) => erroDe('/sign-up/email', { name, email, password })
export const esqueciSenha = (email: string) => erroDe('/request-password-reset', { email })
export const trocarSenha = (token: string, newPassword: string) => erroDe('/reset-password', { token, newPassword })
export const reenviarConfirmacao = () => erroDe('/send-verification-email', { email: conta!.email, callbackURL: '/' })
export const apagarConta = async (senha?: string) => (await tentar('/conta/apagar', { senha })).erro
export const comecarDoZero = async () => (await tentar('/partida/zerar', { conta: conta!.id })).erro
export const encerrarSessao = () => erroDe('/sign-out', {})
export async function entrarComGoogle(): Promise<string | null> {
  const r = await tentar('/auth/sign-in/social', { provider: 'google', callbackURL: '/', errorCallbackURL: '/' })
  if (r.erro !== null) return r.erro
  location.href = String(r.dados.url)
  return null
}
