# Planejamento

Registrado em 29/12/2026 e atualizado em 01/01/2027. Nada desta lista foi construído ainda, salvo o que está marcado como pronto.

Este arquivo separa o que foi **pedido** do que é **proposta** de como fazer. As propostas ainda precisam de aprovação.

## Objetivo

Levar o jogo até um ponto pronto para jogar, com telas amigáveis, bons desenhos, boa usabilidade, boas práticas e segurança. Inclui o que falta: servidor e painel para gerenciar tudo.

## Pedidos

### Painel

- Projeto separado em `apps/painel`, com React e TypeScript. O servidor continua um só, com um módulo para o painel.
- Usuários próprios do painel, criados por quem administra, cada um com as permissões escolhidas. O servidor confere a permissão em cada ação.
- Ver os jogadores e o que cada um tem.
- Premiar um jogador específico.
- Criar códigos de prêmio, que o jogador resgata para ganhar itens.
- Ver os reportes dos jogadores.
- Gerenciar o restante do jogo. A lista completa ainda precisa ser definida.

### Reportes

- Um lugar no jogo para o jogador reportar problemas.
- Cada reporte vira um registro no GitHub, de forma legível, e aparece também no painel.

### Monitoramento

- Erros e falhas são registrados no GitHub automaticamente.

### Testes automáticos

- Só sobe para o servidor se todos os testes passarem.

### Condição para todos

- Não pesar: nem no jogo, nem no servidor.

## Propostas

### Prêmios e códigos

- O servidor decide e entrega o prêmio; o navegador só pede. Depende de contas e progresso online.
- Código com itens, validade, limite de usos e um resgate por jogador.
- Limite de tentativas, para ninguém adivinhar códigos.
- Prêmio individual e código usam a mesma entrega, com registro de quem deu, o quê, a quem e quando.

### Reportes e erros, sem pesar

- Tudo entra primeiro no banco e vai ao GitHub depois, em segundo plano. Se o GitHub estiver fora, nada se perde e o jogo não espera.
- Reporte: uma issue por reporte, com descrição, versão do jogo, tela e aparelho.
- Erro: uma issue por erro **diferente**. Repetições só somam na contagem do banco, para não criar centenas de issues iguais.
- Limite de envios por jogador, e no navegador só um coletor pequeno, sem biblioteca pesada.
- O painel lê do banco, e mostra o link e a situação da issue.
- A chave do GitHub fica só no servidor, com permissão apenas para issues.
- **Atenção:** o repositório é público, e as issues também. Nenhum dado pessoal do jogador vai para a issue, só um código interno que o painel reconhece. O texto escrito pelo jogador também ficaria público.

### Etapas do painel

Ordem aprovada em 01/01/2027. É a próxima parte do trabalho, a partir de 02/01/2027. Onde paramos: [retomada.md](retomada.md).

1. **Entrada e equipe:** login próprio com segundo fator, usuários do painel, permissões por pessoa e registro de tudo o que cada um fez.
2. **Reportes e erros:** lista com situação e link do GitHub. No jogo, o botão de reportar.
3. **Jogadores:** buscar por nome ou e-mail; ver último login, última vez que jogou, andar, ouro, alunos, itens e sinais de trapaça; bloquear, zerar ou apagar uma conta, sempre com motivo.
4. **Prêmios e códigos:** premiar um jogador e criar códigos com itens, validade e limite de usos. No jogo, a tela de resgate.
5. **Visão geral:** contas novas, quem jogou hoje, em que andar as pessoas param e a versão no ar.
6. **Avisos:** mensagem para todos dentro do jogo, como manutenção ou novidade.

Depois, junto com cada parte do jogo: Feira, ranking, temporadas, passe, chat, loja e pagamentos.

Permissões propostas, marcadas uma a uma por pessoa: ver jogadores, mexer em contas, premiar, criar códigos, cuidar de reportes, publicar avisos e cuidar da equipe.

### Segurança do painel

- Acesso separado do login dos jogadores, com segundo fator.
- Toda ação de gestão fica registrada.

### Testes

Pronto: cada push na `develop` e na `main` roda os testes das regras, os tipos, o build e os testes no navegador, em tela de computador e de celular. A Hostinger publica a `main` sem esperar: por isso, o merge só depois de tudo passar.

Falta:

- Testes no navegador de resgatar código e reportar, quando existirem. Entrar, lutar, trocar runas, equipar, matricular e Modo Soneca já têm.
- Testes do servidor para prêmios e permissões do painel. Login e salvamento já têm.
- Conferir o site logo depois de publicar.
- Voltar sozinho à versão anterior se essa conferência falhar.
- Impedir no GitHub o merge na `main` com testes falhando.

## Feira e venda por dinheiro real

Decidido em 31/12/2026: o jogo terá os dois, e a Feira vem primeiro.

### Feira: venda entre jogadores, com ouro

Só depois das contas e do progresso online. Com o progresso no navegador, dá para alterar ouro e itens.

Regras aprovadas em 31/12/2026:

- O jogador anuncia um item da mochila por um preço em ouro. O item sai da mochila enquanto está à venda.
- Item travado ou em uso não pode ser anunciado.
- Compra direta pelo preço pedido, sem leilão e sem conversa entre jogadores.
- Busca por tipo, raridade e preço.
- Uma parte do ouro de cada venda some como taxa, para o ouro não perder valor.
- Limite de anúncios por jogador e prazo para vender. Sem comprador, o item volta.
- Preço mínimo e máximo por item, para dificultar passar ouro de uma conta para outra.
- O servidor faz a troca inteira ou nada, e guarda quem vendeu, quem comprou, o quê, por quanto e quando.
- O painel mostra as vendas e permite cancelar um anúncio.

### Venda por dinheiro real

Só depois da Feira funcionando. Falta decidir o que será vendido.

- Recomendação: vender só aparência ou apoio ao projeto, e nada que dê força.
- O que for comprado com dinheiro não entra na Feira, para o ouro não virar dinheiro.
- Antes de começar: conferir as regras legais, como reembolso e compras por menores de idade, e escolher o meio de pagamento.

## Ideias de 01/01/2027

Pedidas pelo dono do projeto, que deixou a prioridade em aberto. A ordem está em "Ordem sugerida".

- **Código de recompensa:** criado no painel, onde se escolhe o que ele dá. Detalhes em "Prêmios e códigos".
- **Ranking** dos jogadores.
- **Batalhas entre jogadores, com elos.** Não precisam ser em tempo real: o grupo de um luta contra o grupo salvo do outro, e o servidor faz a luta.
- **Chat geral**, para conversar e anunciar o que está à venda. Precisa de denúncia, bloqueio, filtro e limite de mensagens desde o primeiro dia, e de alguém para moderar.
- **Passe**, com recompensas por temporada.
- **Duas lojas:**
  - dos jogadores, que anunciam itens, alunos e outras coisas. É a Feira, começando por itens;
  - do próprio jogo, com aparências, outra moeda, pacotes, itens raros e outros.
- **Moeda comprada com dinheiro real**, para usar na loja, e **VIP**.

Pontos a decidir antes de construir:

- Itens raros, pacotes e VIP pagos dão vantagem a quem paga. Isso vai contra a decisão de manter as chances iguais para todos. Proposta: dinheiro compra aparência e conforto, nunca força.
- Pacote pago com prêmio sorteado tem regras próprias no Brasil, ainda mais com menores de idade. Conferir a lei antes, ou vender só com o conteúdo à mostra.
- Vender alunos na Feira: o que acontece com nível, itens e título de Mestre.

## Ordem sugerida

1. **Jogo redondo, ainda sem servidor:** telas, celular, início do jogo, conteúdo e testes no navegador.
2. **Contas e progresso online** ([plano](contas.md)): no ar desde 01/01/2027. O envio de e-mail está ligado. O login com Google está suspenso por enquanto.
3. **Reportes e monitoramento de erros:** com gente de fora jogando, é como se descobre o que quebrou.
4. **Painel e códigos de recompensa:** jogadores, prêmios, códigos, reportes e erros.
5. **Lutas conferidas no servidor:** sem isso, ranking, Feira e batalhas entre jogadores premiam quem altera o jogo.
6. **Ranking.** É pequeno e já aproveita a etapa 5.
7. **Feira:** venda entre jogadores, com ouro. Primeiro itens, depois alunos.
8. **Batalhas entre jogadores, com elos.**
9. **Chat geral**, quando houver gente suficiente para conversar e quem modere.
10. **Passe:** primeiro gratuito, para acertar as recompensas.
11. **Loja do jogo, moeda por dinheiro real e VIP.** Por último, porque envolve pagamento, lei e reembolso.
12. **Revisão final:** segurança, desempenho e backup. Uma parte dela acontece a cada etapa.

Parar no fim de cada etapa para jogar e aprovar.

## A decidir

- O que o jogo precisa ter para ser considerado pronto.
- Repositório: continuar público, tornar privado ou usar outro, privado, só para as issues.
- Onde o servidor e o banco vão rodar. A Hostinger atual será trocada; o novo lugar precisa de Node e PostgreSQL. Para crescer, dá para ligar várias cópias do servidor no mesmo banco.
- Números da Feira: taxa, limite de anúncios, prazo e faixa de preço. Definir perto da etapa, olhando quanto ouro os jogadores têm.
- O que será vendido por dinheiro real.
- Teto de uso por etapa. Sugestão: parar em 50% do limite semanal.
- Domínio definitivo. O progresso atual fica preso ao endereço temporário.
