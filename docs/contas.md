# Contas e progresso online

Escrito em 01/01/2027. Nada foi construído ainda. **Pedido** é o que foi decidido; **proposta** espera aprovação.

## Pedido

- Entrar com o Google, ou com e-mail e senha.
- Todo o progresso salvo no banco, por usuário: itens, alunos, ouro, runas e o resto.

## Proposta

### Como a pessoa vê

1. A tela do nome vira a tela de entrar: **Entrar com Google**, ou e-mail e senha, com **Criar conta** e **Esqueci a senha**.
2. Quem já joga neste navegador vê, no primeiro login, "Levar este progresso para a minha conta". A cópia do navegador não é apagada.
3. Se a conta já tiver partida, o jogo mostra as duas, com nível, andar e data, e a pessoa escolhe. Nada é trocado sem perguntar.
4. Entrou em outro aparelho, continua de onde parou. O Modo Soneca conta pela hora do servidor.
5. Sem internet, o jogo continua e envia quando ela voltar.
6. Em Ajustes: sair, baixar os dados e apagar a conta.

### Servidor

- Um programa só, em Node, no mesmo endereço do jogo: entrega as telas e responde em `/api`. Usa o `packages/combate`, então as regras são as mesmas dos dois lados.
- Banco MySQL da Hostinger, que só o servidor acessa.
- Login com uma biblioteca pronta e mantida, e não feito à mão. Candidata: Better Auth. Falta confirmar na prática o uso com MySQL.
- A sessão fica em cookie que o código da página não lê. Há limite de tentativas de senha e confirmação do e-mail.
- Segredos só no painel da Hostinger, nunca no repositório, que é público.

### Banco

| Tabela | Guarda |
| --- | --- |
| usuários, sessões e acessos | quem é, como entra, e-mail confirmado. A senha fica só embaralhada, sem volta |
| partidas | uma por usuário: ouro, runas, andar, metas, obras, feitiços descobertos, última vez e número da versão salva |
| alunos | um por linha: nível, experiência, matéria, runas encaixadas, se é Mestre ou professor |
| itens | um por linha: tipo, raridade, atributos, melhoria, travado e quem está usando |
| cópias | as últimas versões de cada partida, para desfazer um problema |

Alunos e itens em linhas próprias, e não num pacote fechado, porque o painel vai listar e a Feira vai trocar item de dono.

### Salvar sem pesar

- O jogo envia quando algo muda, no máximo uma vez a cada 15 segundos, e ao sair da página.
- Cada envio leva o número da versão. Se outro aparelho salvou antes, o servidor recusa e o jogo avisa, sem apagar nada.
- O envio grava tudo ou nada.

### Trapaça

- **Nesta etapa:** o servidor confere se a partida é possível: itens com atributos dentro do limite, nível e ouro compatíveis com o tempo jogado. Segura o óbvio, não tudo.
- **Antes da Feira:** o servidor passa a refazer as lutas e decidir o que cai. Dá para fazer, porque as lutas saem de uma semente e as regras já são compartilhadas.

### Dados pessoais

- Guardar só nome, e-mail e progresso. Página de privacidade em português simples, que o Google também pede.
- Apagar a conta apaga os dados.

## Ordem

1. Servidor e banco no PC, com entrar, criar conta e testes.
2. Salvar e carregar a partida, com a mudança do progresso do navegador.
3. Dois aparelhos, sem internet e conferência das partidas.
4. Google, e-mail de confirmação e de trocar a senha.
5. Publicar num endereço de teste, jogar e aprovar. Só então trocar o site.

## Depende do dono do projeto

- **Domínio definitivo**, antes do passo 4. O e-mail de confirmação precisa sair de uma caixa do domínio, e o progresso do navegador fica preso ao endereço: ao mudar de domínio, quem joga precisa levar a partida para a conta antes.
- **Plano da Hostinger:** conferir o nome e quantos sites ainda cabem, porque o servidor ocupa a vaga de um site.
- **Google:** criar o acesso no Google Cloud e colar as duas chaves no painel da Hostinger. Haverá um passo a passo.

## O que já foi conferido

Na [documentação da Hostinger](https://docs.hostinger.com/node.js/overview), em 01/01/2027:

- Os planos Web Hosting e Cloud rodam Node, e cada programa conta como um site do plano.
- O programa para quando ninguém usa e volta no próximo acesso: o primeiro pode demorar um pouco.
- Há MySQL, com cópia de segurança semanal, ou diária em alguns planos.
- Os números de memória, sites e bancos por plano não aparecem lá: só no painel da conta.
