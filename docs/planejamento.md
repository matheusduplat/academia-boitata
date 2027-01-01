# Planejamento

Registrado em 29/12/2026. Nada desta lista foi construído ainda, salvo o que está marcado como pronto.

Este arquivo separa o que foi **pedido** do que é **proposta** de como fazer. As propostas ainda precisam de aprovação.

## Objetivo

Levar o jogo até um ponto pronto para jogar, com telas amigáveis, bons desenhos, boa usabilidade, boas práticas e segurança. Inclui o que falta: servidor e painel para gerenciar tudo.

## Pedidos

### Painel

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

### Segurança do painel

- Acesso separado do login dos jogadores, com segundo fator.
- Toda ação de gestão fica registrada.

### Testes

Pronto: cada push na `develop` e na `main` roda os testes das regras, os tipos, o build e os testes no navegador, em tela de computador e de celular. A `main` só publica se tudo passar.

Falta:

- Testes no navegador de resgatar código e reportar, quando existirem. Entrar, lutar, trocar runas, equipar, matricular e Modo Soneca já têm.
- Testes do servidor: login, salvamento, prêmios, permissões do painel.
- Conferir o site logo depois de publicar.
- Voltar à versão anterior se essa conferência falhar. Hoje isso não existe.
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

## Ordem sugerida

1. **Jogo redondo, ainda sem servidor:** telas, celular, início do jogo, conteúdo e testes no navegador.
2. **Contas e progresso online** ([plano](contas.md)): login e salvamento, com as regras conferidas no servidor, e testes do servidor.
3. **Reportes e monitoramento de erros.**
4. **Painel:** jogadores, prêmios, códigos, reportes e erros.
5. **Feira:** venda de itens entre jogadores, com ouro.
6. **Venda por dinheiro real**, depois da Feira.
7. **Revisão final:** segurança, desempenho e backup.

Parar no fim de cada etapa para jogar e aprovar.

## A decidir

- O que o jogo precisa ter para ser considerado pronto.
- Repositório: continuar público, tornar privado ou usar outro, privado, só para as issues.
- Onde o servidor e o banco vão rodar. Falta conferir o que o plano da Hostinger oferece.
- Números da Feira: taxa, limite de anúncios, prazo e faixa de preço. Definir perto da etapa, olhando quanto ouro os jogadores têm.
- O que será vendido por dinheiro real.
- Teto de uso por etapa. Sugestão: parar em 50% do limite semanal.
- Domínio definitivo. O progresso atual fica preso ao endereço temporário.
