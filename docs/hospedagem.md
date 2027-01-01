# Web app na Hostinger, com PostgreSQL de fora

Conferido na documentação da Hostinger e da Neon em 01/01/2027, mas ainda não feito de verdade. O jogo e o servidor ficam em um **Web app** da Hostinger. O banco fica na Neon, porque a Hostinger só garante MySQL.

O site antigo, só com nome, fica em outro endereço e não recebe mais atualizações. O progresso de quem jogou nele fica no navegador, preso àquele endereço: não passa para o novo.

## 1. Banco na Neon

1. Crie a conta em https://neon.com e um projeto chamado `boitata`, na região **São Paulo (aws-sa-east-1)**. A região não muda depois.
2. Em **Connect**, copie o endereço do banco (começa com `postgresql://`), com a opção de *connection pooling* desligada.
3. No fim dele, troque `sslmode=require` por `sslmode=verify-full`.

Esse endereço tem a senha do banco: não mande por mensagem nem em print.

## 2. Web app na Hostinger

Em **Sites > Adicionar site > Web app**, com um endereço temporário novo, ligue o GitHub e escolha o repositório do jogo:

| Campo | Valor |
|---|---|
| Framework preset | NestJS |
| Branch | `main` |
| Node.js version | 24 |
| Root directory | vazio |
| Build command | `npm run build` |
| Package manager | npm |
| Output directory | `dist` |
| Entry file | `main.js` |

O `npm run build` junta tudo na pasta `dist`, que liga sozinha, sem `node_modules`. O arquivo de entrada conta a partir dela: `dist/main.js` daria erro.

Variáveis de ambiente:

| Nome | Valor |
|---|---|
| `ENDERECO` | o endereço novo, com `https://` e sem barra no fim |
| `BANCO` | o endereço copiado da Neon |
| `SEGREDO` | 32 letras ou mais, ao acaso |
| `INTERMEDIARIOS` | `1`, a conferir depois de ligado |
| `CONTATO` | o e-mail que aparece na página de privacidade |

Não coloque `NODE_ENV`. Para criar o `SEGREDO`, rode no PC e copie o resultado direto para a Hostinger:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

As tabelas são criadas sozinhas na primeira vez que o servidor liga. Google e e-mail entram depois, com as variáveis do `apps/servidor/.env.exemplo`.

### E-mail pelo Gmail

Serve enquanto não há domínio próprio. Limites: cerca de 500 mensagens por dia, e os jogadores veem o endereço do Gmail.

1. Ligue a verificação em duas etapas da conta Google e crie uma [senha de app](https://myaccount.google.com/apppasswords). A senha normal não funciona.
2. Cadastre na Hostinger, trocando `@` do usuário por `%40` e tirando os espaços da senha de app:

| Chave | Valor |
| --- | --- |
| `SMTP` | `smtps://SEU_USUARIO%40gmail.com:SENHA_DE_APP@smtp.gmail.com:465` |
| `EMAIL_DE` | `Academia Boitatá <SEU_USUARIO@gmail.com>` |

## 3. Conferir antes de usar

- `/api/saude` responde `{"ok":true}`.
- Criar conta, jogar, abrir em outro aparelho, apagar a conta.
- Quantos intermediários existem na frente do servidor, para o limite de tentativas contar cada pessoa.
- Deixar parado até o aplicativo dormir, e ver quanto demora para acordar.

## Limites do plano grátis da Neon

1 GB guardado, 5 GB de tráfego e 100 horas de uso por mês. O banco gasta enquanto houver alguém jogando: no menor tamanho, de 0,25, as 100 horas dão umas 400 horas por mês. **Serve para começar, não para muita gente:** ao acabar, ninguém entra até o mês seguinte. O plano pago cobra pelo uso, a US$ 0,106 por hora de computação: ligado o mês inteiro no menor tamanho, cerca de US$ 19. Volta no tempo de até 6 horas no grátis, e de até 7 dias no pago.
