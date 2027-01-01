import { useState, type FormEvent } from 'react'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { CAMPO } from '@/pages/Entrada'
import { avisar } from '@/utility/avisos'
import { apagarConta, contaDaAba, esquecer, reenviarConfirmacao, servico } from '@/utility/conta'
import { sairDaConta, salvarAgora, useNuvem } from '@/utility/hooks/Jogo/useNuvem'
import { pararDeSalvar } from '@/utility/salvamento'

const SITUACAO = {
  salvo: 'O progresso é salvo sozinho na conta.', salvando: 'Salvando na conta…',
  'sem-conexao': 'Sem conexão. O progresso está neste navegador e vai para a conta quando ela voltar.',
  sessao: 'Você saiu da conta. Recarregue a página e entre de novo.',
  recusada: 'A conta não aceitou este progresso. Guarde uma cópia em arquivo.',
}

/** Nos Ajustes: de quem é a conta, se o progresso já foi para ela, e o que dá para fazer com os dados. */
export function MinhaConta({ aoApagar }: { aoApagar: () => void }) {
  const conta = contaDaAba()!
  const situacao = useNuvem((s) => s.situacao)
  const [salvando, setSalvando] = useState(false)
  const [saindo, setSaindo] = useState(false)
  const sair = async () => {
    setSaindo(true)
    const erro = await sairDaConta()
    if (erro) { avisar.erro('Não deu para sair', { description: erro }); setSaindo(false) }
  }
  const salvar = async () => {
    setSalvando(true)
    const deu = await salvarAgora()
    setSalvando(false)
    if (deu) avisar('Progresso salvo na conta', { description: 'Você pode continuar daqui em qualquer aparelho.' })
    else avisar.erro('Ainda não deu para salvar', { description: 'O jogo continua tentando sozinho. Confira a internet.' })
  }
  const reenviar = async () => {
    const erro = await reenviarConfirmacao()
    if (erro) avisar.erro('Não deu para enviar', { description: erro })
    else avisar('E-mail enviado', { description: `Abra a mensagem que chegou em ${conta.email}.` })
  }
  return (
    <div>
      <p className="text-sm text-muted-foreground">Jogando como <strong className="text-foreground">{conta.nome}</strong></p>
      <p className="truncate text-sm text-muted-foreground" title={conta.email}>{conta.email}</p>
      <p className={`mt-1 text-sm ${situacao === 'salvo' || situacao === 'salvando' ? 'text-muted-foreground' : 'font-semibold text-[#ffd98a]'}`}>{SITUACAO[situacao]}</p>
      {servico.email && !conta.confirmado && <Button variant="link" className="h-11 px-0" onClick={reenviar}>Reenviar confirmação do e-mail</Button>}
      <div className="mt-1.5 grid grid-cols-2 gap-2">
        <Button className="h-11 px-1" disabled={salvando || saindo} onClick={salvar}>{salvando ? 'Salvando…' : 'Salvar agora'}</Button>
        <Button variant="secondary" className="h-11 px-1" disabled={saindo} onClick={sair}>{saindo ? 'Saindo…' : 'Sair da conta'}</Button>
      </div>
      <div className="mt-1 flex flex-wrap gap-x-4 text-sm">
        <a href="/api/dados" download className="flex min-h-11 items-center underline underline-offset-4">Baixar meus dados</a>
        <a href="/privacidade" target="_blank" rel="noreferrer" className="flex min-h-11 items-center underline underline-offset-4">Privacidade</a>
        <button type="button" className="min-h-11 cursor-pointer text-destructive underline underline-offset-4" onClick={aoApagar}>Apagar conta</button>
      </div>
    </div>
  )
}

export function ApagarConta({ aoFechar }: { aoFechar: () => void }) {
  const conta = contaDaAba()!
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [indo, setIndo] = useState(false)
  const apagar = async (e: FormEvent) => {
    e.preventDefault()
    if (conta.senha && !senha) return setErro('Digite sua senha.')
    setIndo(true)
    const r = await apagarConta(conta.senha ? senha : undefined)
    if (r) { setErro(r); setIndo(false); return }
    pararDeSalvar()
    esquecer(true)
    location.reload()
  }
  return (
    <AlertDialog open onOpenChange={(abre) => !abre && !indo && aoFechar()}>
      <AlertDialogContent>
        <form onSubmit={apagar} className="contents" noValidate>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar sua conta?</AlertDialogTitle>
            <AlertDialogDescription>Seu nome, seu e-mail e todo o progresso saem do servidor. Não dá para desfazer.</AlertDialogDescription>
          </AlertDialogHeader>
          {conta.senha && (
            <label className="flex flex-col gap-1.5 text-left font-semibold">Sua senha
              <input type="password" name="senha" autoComplete="current-password" value={senha} onChange={(e) => { setSenha(e.target.value); setErro('') }} aria-invalid={!!erro} className={CAMPO} />
            </label>
          )}
          {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={indo}>Manter</AlertDialogCancel>
            <Button type="submit" variant="destructive" className="h-11" disabled={indo}>{indo ? 'Apagando…' : 'Apagar conta'}</Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
