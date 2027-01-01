# Retomada

Onde o trabalho parou em 01/01/2027, à noite, e por onde continuar em 02/01/2027.

## Como está

- **No ar:** Beta 0.1.1, com contas, PostgreSQL e e-mail ligado. A última publicação não derrubou o site.
- **A confirmar:** se chegaram ao Gmail as duas mensagens de teste, de confirmar o e-mail e de trocar a senha. Depois, apagar a conta de teste usada nelas.
- **Suspenso:** login com Google.
- **Ainda sem:** domínio próprio. O endereço atual é temporário.

## Primeiro: o painel

Prioridade do dono do projeto, por ser importante para o lançamento da fase beta. O resto entra depois, aos poucos. Detalhes em [planejamento.md](planejamento.md), "Etapas do painel".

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

## Pedidos novos de 01/01/2027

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
