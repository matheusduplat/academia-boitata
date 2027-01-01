# Contas e progresso online

Aprovado e construído em 01/01/2027. Roda no computador de quem desenvolve; ainda não está no ar.

## Para quem joga

- Entra com Google ou com e-mail e senha. Pode confirmar o e-mail e trocar a senha esquecida.
- O progresso fica na conta, no banco: alunos, itens, ouro, runas, andar, metas, obras e a luta em andamento. Em qualquer aparelho, continua de onde parou.
- Ao criar a conta, quem já jogava só com o nome continua daquele progresso, sem precisar fazer nada. Com vários nomes no navegador, vai o jogado por último; o seguinte fica para a próxima conta criada ali. O do navegador não é apagado. Só funciona se o endereço do site continuar o mesmo.
- O jogo vale em um aparelho por vez. Ao abrir em outro, o primeiro para e avisa.
- O progresso é salvo sozinho, e também há **Salvar agora** nos Ajustes.
- Ao abrir, vale sempre o que está no banco. Sem servidor, o jogo não abre, para nunca mostrar um progresso velho daquele aparelho.
- Se a internet cair com o jogo aberto, ele continua, e o que falta é enviado quando ela volta. Se nesse meio tempo a pessoa jogou em outro aparelho, vale o que chegou ao andar mais alto, e o servidor guarda uma cópia do outro.
- O login fica salvo no aparelho. Quem decide se ele ainda vale é o servidor: vence depois de 30 dias sem jogar.
- Um e-mail é sempre uma conta só, com senha, com Google ou com os dois.
- Nos Ajustes: salvar agora, sair, baixar os próprios dados, começar do zero e apagar a conta.

## Apagar, voltar e começar do zero

| | Conta | Progresso | Registro |
|---|---|---|---|
| **Apagar a conta** | Fica na tabela, marcada com a data e quem apagou. Saem a senha, a ligação com o Google e os acessos. | Sai do banco na hora, com as cópias | `conta apagada` |
| **Cadastrar de novo** com o mesmo e-mail | A mesma conta volta a valer | Do zero | `conta reativada` |
| **Começar do zero** | Não muda | Sai do banco na hora, com as cópias | `progresso zerado` |

Cada registro tem quem pediu, a data, o IP e um resumo do que havia. Depois de um recomeço, nenhum aparelho consegue trazer o progresso antigo de volta.

### LGPD

A lei não proíbe excluir: ela dá à pessoa o direito de pedir a exclusão, e deixa guardar só o necessário, com motivo e prazo. Por isso fica apenas nome, e-mail e o registro do pedido, e o progresso, que não serve para comprovar nada, sai de verdade. A página de privacidade explica isso.

O prazo é de 6 meses. Ao ligar e uma vez por dia, o servidor apaga o nome, o e-mail e o IP de quem passou dele. Sobra só o registro, sem dizer de quem. Depois disso, o mesmo e-mail cria uma conta nova.

Falta conferir com quem entenda da lei, e combinar como atender quem pedir a eliminação antes do prazo.

## Por que ainda existe uma cópia no navegador

O banco é o lugar oficial. A cópia no navegador é temporária: guarda os segundos entre um envio e outro e o que for jogado sem internet. Ao sair da conta, ela some, a não ser que falte enviar algo.

## Como funciona

- **Servidor** em `apps/servidor`: NestJS e TypeScript, com Better Auth e PostgreSQL. Cada assunto é um módulo, e painel, Feira, PvP e chat entram como módulos novos. Entrega o jogo e responde em `/api`. Tudo o que muda de uma hospedagem para outra está no `.env.exemplo`. O plano falava em MySQL; ficou o PostgreSQL porque o mesmo banco roda dentro dos testes, sem instalar nada.
- **Tabelas:** `usuarios`, `sessoes`, `acessos`, `verificacoes` e `limites`, da biblioteca de login; `partidas`, `alunos`, `itens`, `copias` e `registros`, do jogo. Cada aluno e cada item é uma linha, para o painel e a Feira.
- **Envio:** a cada 15 segundos, ao sair da página e na hora quando vence um andar novo ou forma um Mestre. É tudo ou nada, e só as linhas que mudaram são gravadas.
- **Revisão:** cada envio diz sobre qual versão foi feito. O servidor recusa se houver uma mais nova, e abrir o jogo sobe a versão. É assim que um aparelho não grava por cima do outro. Ao fechar a página, o último envio sai sem esperar a resposta do anterior, e o servidor aceita se o que está lá é do mesmo aparelho.
- **Cópias:** as 10 últimas, uma por hora e sempre antes de trocar ou apagar a partida.
- **Modo Soneca:** o tempo fora é contado pelo relógio do servidor.

## Trapaça

Da biblioteca de login, só ficam abertas as rotas que o jogo usa. Progresso só é lido de quem está dentro da conta, com limite de pedidos por minuto.

O servidor recusa o impossível, como item forte demais, item repetido, nível ou andar acima do limite. Ganho rápido demais não é recusado: a partida fica marcada, para o painel mostrar.

Isso não impede quem altera o jogo com cuidado, porque as lutas ainda acontecem no navegador. Antes do ranking, da Feira e das batalhas entre jogadores, o servidor precisa fazer as lutas.

## Para colocar no ar

Depende do dono do projeto:

1. Escolher a hospedagem. O teste na atual, com o banco na Neon, está em [hospedagem.md](hospedagem.md).
2. Definir o domínio. Trocar depois faz quem joga só com nome perder o caminho direto para a conta.
3. Criar o acesso no Google Cloud. O passo a passo está no README.
4. Escolher por onde saem os e-mails.

Depois disso: publicar em um endereço de teste, jogar e aprovar.
