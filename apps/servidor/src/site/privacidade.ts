import { MESES_GUARDADOS } from '../contas/registros.ts'
const seguro = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** Página simples, que também abre sem o jogo: o Google pede o endereço dela. */
export const privacidade = (contato?: string) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Privacidade na Academia Boitatá</title>
<link rel="icon" type="image/svg+xml" href="/icone.svg">
<style>
body { margin: 0; background: #0e2429; color: #f4ead6; font: 1.0625rem/1.6 system-ui, sans-serif }
main { max-width: 40rem; margin: 0 auto; padding: 2rem 1rem 4rem }
h1 { font-size: 1.75rem; line-height: 1.2 } h2 { font-size: 1.25rem; margin: 2rem 0 .5rem; color: #ffd98a }
a { color: #ffb199 } li { margin: .35rem 0 }
</style>
</head>
<body><main>
<h1>Privacidade na Academia Boitatá</h1>
<p>Guardamos só o necessário para você entrar e continuar sua partida.</p>
<h2>O que guardamos</h2>
<ul>
<li>Seu nome ou apelido e seu e-mail.</li>
<li>Sua senha, embaralhada de um jeito que nem nós conseguimos ler. Quem entra pelo Google não tem senha aqui.</li>
<li>Se você entra pelo Google: a identificação da sua conta, o endereço da foto do perfil e as chaves de acesso que ele nos dá. Não lemos seus e-mails, contatos ou arquivos.</li>
<li>Seu progresso: alunos, itens, ouro, runas e o resto da partida, com as últimas cópias.</li>
<li>De cada acesso, e do último login: a data, o endereço de internet (IP) e o navegador, para proteger a conta.</li>
</ul>
<h2>Para que usamos</h2>
<p>Para você entrar, continuar de onde parou em qualquer aparelho e trocar a senha. Não vendemos nem repassamos seus dados, não mostramos anúncios e não acompanhamos você em outros sites. O jogo usa cookies apenas para manter você dentro da conta.</p>
<h2>O que você pode fazer</h2>
<ul>
<li>Baixar tudo o que guardamos sobre você, nos Ajustes do jogo.</li>
<li>Começar do zero, nos Ajustes. Todo o progresso sai do banco na hora.</li>
<li>Apagar a conta, também nos Ajustes. O progresso, a senha e a ligação com o Google saem do banco na hora, e ninguém mais entra nela. Veja abaixo o que fica.</li>
</ul>
<h2>O que fica depois de apagar a conta</h2>
<p>Por ${MESES_GUARDADOS} meses, guardamos seu nome, seu e-mail e o registro do pedido, com data, hora e endereço de internet (IP), para comprovar o que foi feito e para você poder voltar. Não usamos esses dados para mais nada. Se você se cadastrar de novo com o mesmo e-mail nesse prazo, a conta volta com o progresso zerado. Depois dele, nome, e-mail e IP são apagados, e sobra só o registro de que uma conta foi apagada, sem dizer de quem. Também registramos quando alguém pede para começar do zero.</p>
<p>A Lei Geral de Proteção de Dados (LGPD) dá a você o direito de pedir a eliminação antes desse prazo.${contato ? '' : ' Fale com quem mantém o jogo.'}</p>
${contato ? `<h2>Falar com a gente</h2>\n<p>Dúvidas ou pedidos sobre seus dados: <a href="mailto:${seguro(contato)}">${seguro(contato)}</a>.</p>` : ''}
<p><a href="/">Voltar ao jogo</a></p>
</main></body></html>`
