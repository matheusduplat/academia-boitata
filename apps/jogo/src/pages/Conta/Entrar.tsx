import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { Button } from '@/components/ui/button'
import { CAMPO, Fachada } from '@/pages/Entrada'
import { criarConta, entrarComGoogle, entrarNaConta, esqueciSenha, servico, trocarSenha } from '@/utility/conta'
import { limparNome, NOME_MAXIMO, NOME_MINIMO } from '@/utility/jogador'

type Modo = 'entrar' | 'criar' | 'esqueci' | 'nova'
const TITULO: Record<Modo, string> = { entrar: 'Entrar', criar: 'Criar conta', esqueci: 'Esqueci a senha', nova: 'Escolha uma senha nova' }
const BOTAO: Record<Modo, string> = { entrar: 'Entrar', criar: 'Criar conta', esqueci: 'Enviar e-mail', nova: 'Trocar a senha' }
const SENHA_MINIMA = 8
const SENHA_MAXIMA = 128

const parametros = new URLSearchParams(location.search)
const TOKEN = parametros.get('senha')
/** Volta do Google ou da confirmação do e-mail sem dar certo. */
const ERRO_DE_FORA = !parametros.has('error') ? '' : parametros.get('error') === 'conta_apagada' ? 'Esta conta foi apagada. Para voltar a jogar, crie uma conta; com o mesmo e-mail, ela volta do zero.' : /token/i.test(parametros.get('error')!) ? 'O endereço de confirmação venceu. Entre na conta e peça outro nos Ajustes.' : parametros.get('error') === 'account_not_linked'
  ? 'Já existe uma conta com este e-mail, criada com senha. Entre com a senha e confirme o e-mail; depois o Google também funciona.'
  : 'Não deu para entrar com o Google. Tente de novo.'

function Campo({ rotulo, ajuda, ...resto }: { rotulo: string; ajuda?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5 font-semibold">{rotulo}
      <input {...resto} className={CAMPO} />
      {ajuda && <span className="text-sm font-normal text-muted-foreground">{ajuda}</span>}
    </label>
  )
}

export function Entrar({ aoEntrar }: { aoEntrar: () => void }) {
  const [modo, setModo] = useState<Modo>(TOKEN ? 'nova' : 'entrar')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(ERRO_DE_FORA)
  const [recado, setRecado] = useState('')
  const [indo, setIndo] = useState(false)

  const ir = (m: Modo, r = '') => { setModo(m); setErro(''); setRecado(r); setSenha('') }
  /** O que falta preencher, antes de perguntar ao servidor. */
  const falta = () => {
    if (modo === 'criar' && limparNome(nome).length < NOME_MINIMO) return `Escreva um nome com pelo menos ${NOME_MINIMO} letras.`
    if (modo !== 'nova' && !/^\S+@\S+\.\S+$/.test(email.trim())) return 'Confira o e-mail: ele não parece completo.'
    if ((modo === 'criar' || modo === 'nova') && senha.length < SENHA_MINIMA) return `Use uma senha com pelo menos ${SENHA_MINIMA} letras ou números.`
    if (senha.length > SENHA_MAXIMA) return `Use uma senha com até ${SENHA_MAXIMA} letras ou números.`
    return modo === 'entrar' && !senha ? 'Digite sua senha.' : ''
  }
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const f = falta()
    if (f || indo) return setErro(f)
    setIndo(true)
    setErro('')
    setRecado('')
    // O aviso de fora já foi lido: recarregar não precisa repetir.
    if (modo !== 'nova' && location.search) history.replaceState(null, '', location.pathname)
    const para = email.trim()
    const r = await (modo === 'entrar' ? entrarNaConta(para, senha) : modo === 'criar' ? criarConta(limparNome(nome), para, senha) : modo === 'esqueci' ? esqueciSenha(para) : trocarSenha(TOKEN!, senha))
    setIndo(false)
    if (r) return setErro(r)
    if (modo === 'esqueci') return ir('entrar', `Se ${para} tiver uma conta, chegará um e-mail com o endereço para trocar a senha. Ele vale por 1 hora.`)
    // O endereço com o token não fica à vista nem no histórico.
    if (location.search) history.replaceState(null, '', location.pathname)
    if (modo === 'nova') return ir('entrar', 'Senha trocada. Entre com a nova.')
    aoEntrar()
  }
  const google = async () => {
    setIndo(true)
    const r = await entrarComGoogle()
    if (r) { setErro(r); setIndo(false) }
  }
  const mudar = (fn: (v: string) => void) => ({ onChange: (e: { target: { value: string } }) => { fn(e.target.value); setErro('') } })

  return (
    <Fachada>
      <form onSubmit={enviar} className="moldura flex flex-col gap-3 p-4" noValidate aria-labelledby="titulo-entrar">
        <h2 id="titulo-entrar" className="font-heading text-2xl">{TITULO[modo]}</h2>
        {recado && <p role="status" className="rounded-lg bg-muted px-3 py-2 text-sm">{recado}</p>}
        {servico.google && (modo === 'entrar' || modo === 'criar') && (
          <>
            <Button type="button" variant="secondary" className="h-12 gap-2.5 text-lg" disabled={indo} onClick={google}>
              <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              Entrar com Google
            </Button>
            <p className="text-center text-sm text-muted-foreground">ou com e-mail e senha</p>
          </>
        )}
        {modo === 'esqueci' && <p className="text-sm text-muted-foreground">Diga o e-mail da conta. Enviamos um endereço para você escolher outra senha.</p>}
        {modo === 'criar' && <Campo rotulo="Como quer ser chamado?" name="nome" value={nome} maxLength={NOME_MAXIMO} autoComplete="nickname" autoCapitalize="words" {...mudar(setNome)} />}
        {modo !== 'nova' && <Campo rotulo="E-mail" name="email" type="email" inputMode="email" value={email} maxLength={254} autoComplete="username" autoCapitalize="none" spellCheck={false} {...mudar(setEmail)} />}
        {modo !== 'esqueci' && <Campo rotulo="Senha" name="senha" type="password" value={senha} autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} ajuda={modo === 'entrar' ? undefined : `Pelo menos ${SENHA_MINIMA} letras ou números.`} {...mudar(setSenha)} />}
        {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
        <Button type="submit" className="h-12 text-lg" disabled={indo}>{indo ? 'Um instante…' : BOTAO[modo]}</Button>
        {modo === 'entrar' && servico.email && <Button type="button" variant="link" className="h-11" onClick={() => ir('esqueci')}>Esqueci a senha</Button>}
      </form>
      <div className="flex flex-col items-center text-sm">
        {modo === 'entrar'
          ? <Button variant="secondary" className="h-11 px-4" onClick={() => ir('criar')}>Ainda não tenho conta</Button>
          : <Button variant="secondary" className="h-11 px-4" onClick={() => (modo === 'nova' ? location.replace('/') : ir('entrar'))}>{modo === 'criar' ? 'Já tenho conta' : 'Voltar para entrar'}</Button>}
        <a href="/privacidade" className="mt-2 flex min-h-11 items-center text-muted-foreground underline underline-offset-4">Privacidade: o que guardamos sobre você</a>
      </div>
    </Fachada>
  )
}
