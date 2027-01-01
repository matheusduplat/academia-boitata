# Ligar o "Entrar com Google"

Conferido na documentação do Google em 01/01/2027. O jogo pede só nome, e-mail e foto do perfil.

## O que você precisa antes

- Uma conta Google sua, para ser a dona do cadastro.
- O endereço definitivo do jogo, com `https`. Para testar neste computador, não precisa: o Google aceita `localhost`.
- Um e-mail de contato, que aparece para quem entra.

## Passo a passo

1. Abra https://console.cloud.google.com/auth/clients e entre com a sua conta. Se pedir, crie um projeto chamado **Academia Boitatá**.
2. Se pedir para registrar o aplicativo (menu **Branding**):
   - Nome do app: **Academia Boitatá**
   - E-mail de suporte e e-mail de contato: os seus
   - Página inicial: o endereço do jogo
   - Política de privacidade: o endereço do jogo com `/privacidade` no fim
   - Domínio autorizado: o domínio do jogo
   - O logo pode ficar para depois. Com ele, o Google pode pedir uma verificação.
3. Em **Audience**, escolha **External**, para qualquer pessoa com conta Google poder entrar.
4. Em **Clients**, clique em **Create client** e escolha **Web application**.
5. Em **Authorized redirect URIs**, coloque os dois, sem barra no fim:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://SEU-DOMINIO/api/auth/callback/google`
6. Clique em **Create** e guarde o **Client ID** e o **Client secret**. O segredo só aparece dessa vez.
7. Quando o jogo for ao ar, volte em **Audience** e clique em **Publish app**.

## Onde colocar

No arquivo `apps/servidor/.env`, que nunca vai para o GitHub, ou nas variáveis da hospedagem:

```
GOOGLE_ID=o Client ID
GOOGLE_SEGREDO=o Client secret
```

Não mande o segredo por mensagem nem em print. Com os dois preenchidos, o botão aparece sozinho.

## Se der problema

- `redirect_uri_mismatch`: o endereço cadastrado precisa ser idêntico ao do jogo, com `https` e sem barra no fim. Uma mudança pode levar de 5 minutos a algumas horas para valer.
- O Google apaga um cadastro sem uso por seis meses, e avisa por e-mail 30 dias antes.
- Perdeu o segredo: em **Clients**, crie outro com **Add secret**, troque no servidor e apague o antigo.
