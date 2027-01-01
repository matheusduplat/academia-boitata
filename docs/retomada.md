# Retomada

Onde o trabalho parou em 01/01/2027, à noite, e por onde continuar em 02/01/2027.

## Como está

- **No ar:** Beta 0.1.1, com contas, PostgreSQL e e-mail ligado. A última publicação não derrubou o site.
- **E-mail conferido:** a mensagem de confirmar o e-mail chegou a um Hotmail em 01/01/2027. Falta conferir a de trocar a senha.
- **Suspenso:** login com Google.
- **Ainda sem:** domínio próprio. O endereço atual é temporário.

## Primeiro: o painel

Prioridade do dono do projeto, por ser importante para o lançamento da fase beta. A lista guardada entra depois, aos poucos. Detalhes em [planejamento.md](planejamento.md), "Etapas do painel".

1. **Entrada e equipe:** login próprio com segundo fator, usuários, permissões por pessoa e registro do que cada um fez.
2. **Reportes e erros:** lista no painel e botão de reportar no jogo.
3. **Jogadores:** buscar, ver, bloquear, zerar ou apagar, com motivo.
4. **Prêmios e códigos:** com a tela de resgate no jogo.
5. **Visão geral:** contas novas, quem jogou, onde as pessoas param e a versão no ar.
6. **Avisos:** mensagem para todos dentro do jogo.

Fica em `apps/painel`, com React e TypeScript. O servidor continua um só.

A decidir ao começar:
- como nasce o primeiro administrador. Proposta: um comando no servidor, nunca uma tela aberta;
- em que endereço o painel abre;
- se os reportes vão para o GitHub, já que o repositório é público.

## Junto com o painel

Pedido do dono do projeto: tudo o que ele pediu em 01/01/2027, à noite, entra na mesma leva do painel, sem esperar o fim dele.

### E-mails com cara profissional

Pedido de 01/01/2027. Hoje a mensagem é só texto, com um endereço enorme no meio, e parece golpe. Vale para as duas: confirmar o e-mail e trocar a senha.

Proposta:
- logo e cores da Academia, um título curto e uma frase dizendo por que a pessoa recebeu;
- um botão ("Confirmar meu e-mail", "Escolher nova senha") no lugar do endereço comprido, com um endereço curto embaixo para quem não consegue usar o botão;
- por quanto tempo vale, e o que fazer se não foi a pessoa que pediu;
- rodapé com o nome do jogo, a página de privacidade e o contato;
- versão só em texto junto, e teste em Gmail, Outlook e celular, no claro e no escuro.

O desenho resolve só uma parte. O remetente é um Gmail pessoal, e o endereço do site é temporário: com domínio próprio, a mensagem viria de algo como `jogo@` no domínio do jogo, o que mais passa confiança e ajuda a não cair no spam.

### Professores só com o chefão da Ruína

Pedido de 01/01/2027, à noite: professor novo só vem de graça ao vencer o chefe final de uma Ruína. Hoje os quatro que faltam chegam nos andares 4, 10, 16 e 22, ou antes, pagando 100 de ouro por andar.

- São 4 professores e só 3 Ruínas. Com uma por chefe, a Selma (a última em todos os começos) fica para a quarta Ruína, a fazer. Assim ninguém ganha dois de uma vez.
- Proposta: vem com certeza na primeira vitória, sem sorte.
- **Decidido:** a compra com ouro continua, para quem quer trazer o professor antes. Com ela, dá para ter a Selma mesmo sem a quarta Ruína.
- Preço a conferir: a conta de hoje (100 de ouro por andar) daria 1.000, 2.000, 3.000 e 4.000. Medir quanto ouro a pessoa tem em cada ponto, para a compra não virar o caminho normal nem ficar impossível.
- Quem já tem os professores fica com eles.
- Medir de novo o começo: o segundo professor passa do andar 4 para o 10, e a meta "Encontre um professor nas Ruínas" e os textos mudam junto.

### Mapa dos andares

Pedidos de 01/01/2027, à noite. São pequenos.

1. **Clicar duas vezes em um andar leva o grupo para lá na hora.** Hoje um toque só deixa marcado, e o grupo vai quando a luta acaba. O toque simples continua assim. Proposta: a luta interrompida não dá prêmio nem conta como derrota. No celular, valem dois toques; no teclado e no leitor de tela, um botão "Ir agora" no aviso do andar marcado.
2. **Caixa "Avançar sozinho".** Marcada, como hoje, o grupo segue para o próximo andar ao vencer. Desmarcada, repete o andar escolhido até a pessoa mudar. Proposta: começa marcada, fica salva na conta e vale também com o jogo em segundo plano e na Soneca.
3. **Os nomes "Ruínas" e "Andares" em cima.** "Ruínas" em cima dos botões (Porões do Casarão e as outras) e "Andares" em cima das portas, no computador e no celular. O pedido inicial era à esquerda; em cima também serve e fica igual nas duas telas.

Conferir no item 2 se repetir um andar com chefe ou de descanso não rende ouro e experiência demais.

### Novas fases e subida mais demorada

- **Novas fases com 10 a 12 andares.** Hoje são 3 Ruínas com 10 andares cada. O código supõe 10 em todas (`ANDARES_POR_RUINA`), e isso precisa mudar antes.
- **Demorar mais para subir os andares.** Hoje o jogo termina em cerca de 80 minutos.

Propostas para demorar mais, sem aprovação. Medir com simulações antes de escolher:
- a força dos monstros cresce mais entre uma Ruína e outra, e o grupo precisa de níveis e itens para passar;
- níveis mais longos a partir do meio do jogo;
- a porta da Ruína seguinte pede algo além de vencer o chefe, como um Mestre ou uma obra da escola;
- mais andares, com as Ruínas novas.

Cuidados: não prender quem está começando, não transformar a espera em sequência de derrotas e não deixar quem já passou voltar de andar. Antes, decidir quanto tempo uma Ruína deve durar.

## Lista guardada, para depois do painel

### Motivo para continuar jogando
- Ruínas mais difíceis, com prêmios melhores
- Torre dos Sonhos: desafio sem fim, com recorde
- Novas Ruínas: Curupira, Lobisomem e Saci
- Lousa da Semana: uma luta com regra diferente toda segunda

### Itens e luta
- Conjuntos de itens
- Juntar itens iguais para subir a raridade
- Dois grupos salvos
- Lição em Dupla, Encruzilhada, Nó na Fita e Panela da Dona Quitéria

### Vida na escola
- Tarefas do dia e da semana, e presença
- Festas do calendário e Mural de novidades
- Caderno de Causos e Hora do Recreio
- Recados da Escola, para quem está na reserva
- Prédios que crescem, roupa de Mestre e Sala das Lembranças
- Bichos companheiros (adiado)

### Com o servidor
- Lutas conferidas no servidor, antes de ranking, Feira e batalhas entre jogadores
- Ranking, Feira e batalhas entre jogadores, com elos
- Correio, chat, casas da academia e chefe do dia
- Passe, loja, moeda por dinheiro real e VIP

### Ideias novas, sem aprovação
Caminho do Mestre, Oficina de itens, chefes com segunda fase, ordens do grupo, Sala de Treino, rever a luta, missão de cada professor, títulos, colegas e aviso no celular.

Explicação de cada uma em [ideias.md](ideias.md) e [novidades-2027.md](novidades-2027.md).
