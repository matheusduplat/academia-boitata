# Academia Boitatá

Protótipo de um RPG idle de escola de magia: três Ruínas, Porões do Casarão, Ladeiras Assombradas e Forte Esquecido, com 10 andares cada.

Quem começa escolhe um professor, e os dois primeiros alunos vêm com ele. O grupo tem até quatro pessoas, sempre com um professor só e de um a três alunos. Os outros professores são encontrados nas Ruínas.

## Rodar

```
npm install
npm run dev
```

Abra http://localhost:5173. Assim o jogo pede só um nome e guarda o progresso no navegador.

### Com contas

```
npm run build
npm run servidor
```

Abra http://localhost:3000. O servidor entrega o jogo e guarda contas e progresso. Sem configurar nada, ele usa um banco próprio em `apps/servidor/dados`, e os e-mails aparecem no terminal.

### Colocar o servidor no ar

Precisa de Node 22.18 ou mais novo, PostgreSQL 14 ou mais novo e HTTPS. Serve em qualquer hospedagem com os dois.

1. Copie `apps/servidor/.env.exemplo` para `.env`, na mesma pasta, e preencha. Ou cadastre as mesmas variáveis na hospedagem.
2. `npm ci`, `npm run build` e `npm run servidor`. As tabelas são criadas e atualizadas sozinhas quando ele liga.
3. Ligue o backup diário do PostgreSQL.

**Entrar com Google:** siga [docs/google.md](docs/google.md). Sem as duas chaves, o botão não aparece.

O site atual só recebe arquivos, sem servidor: lá o jogo continua pedindo um nome.

## Versão de teste

```
npm run versao-de-teste
```

Gera `versao-de-teste.zip`. Extraia na hospedagem, na raiz do site ou em uma subpasta; não precisa de PHP nem de banco. Quem joga digita só um nome, e o progresso fica no navegador de cada pessoa.

Para atualizar, gere de novo e substitua os arquivos. O progresso continua, desde que o endereço (domínio e http ou https) seja o mesmo.

## Branches e deploy

- `develop`: tudo que é novo entra aqui. Cada push roda testes das regras, do servidor e das telas, tipos e build, sem publicar.
- `main`: o que está no ar. A Hostinger acompanha esta branch e publica a cada push, **sem esperar os testes**.
- **Versão:** a que aparece no fim dos Ajustes está em `apps/jogo/src/utility/versao.ts`. Correção sobe o último número, novidade sobe o do meio, e a 1.0.0 é o lançamento. A temporada só aparece depois dele. Um PR para a `main` que mexe no jogo ou no servidor sem mudar a versão não passa.

Para lançar, abra um pull request da `develop` para a `main`, espere os testes passarem e faça o merge. Nunca envie direto para a `main`.

A configuração do Web app na Hostinger está em [docs/hospedagem.md](docs/hospedagem.md). O site antigo, só com nome, não recebe mais atualizações.

## Pastas

- `packages/combate`: todas as regras do jogo em TypeScript puro, sem interface. O servidor usa este mesmo pacote para conferir o que recebe. Um arquivo por assunto em `src`, com o teste de mesmo nome em `testes`.
- `apps/servidor`: contas e progresso no banco, com NestJS, Better Auth e PostgreSQL. Uma pasta por assunto: `contas` (login), `partidas` (gravar e ler), `site` (páginas) e `comum` (configuração, tabelas e e-mail).
- `apps/jogo`: React para as telas e PixiJS para a batalha.
  - `src/pages/Jogo/components`: uma pasta por parte da tela.
  - `src/utility/hooks`: estado do jogo e o que roda sozinho.
  - `src/utility/som`: efeitos e música feitos na hora, sem arquivos de áudio. A cena só pede o som pelo nome.
  - `src/utility/cena`: a batalha animada. `CenaBatalha` só exibe os eventos que o combate gera, `Cenario` cuida do fundo, `figuras` tem alunos e monstros, e `cenarios` tem as Ruínas.

### Para criar uma Ruína

1. Regras: inimigos e andares em `packages/combate/src/ruinas.ts`.
2. Monstros: um arquivo em `apps/jogo/src/utility/cena/figuras/monstros`, somado ao `index.ts` da pasta.
3. Cenário: um arquivo em `apps/jogo/src/utility/cena/cenarios`, somado ao `index.ts` da pasta.

O TypeScript acusa se faltar o desenho de algum monstro.

### Para oferecer mais um professor no começo

1. Some uma entrada em `INICIOS`, em `packages/combate/src/herois.ts`: o que ele faz de melhor, runas, os dois alunos e a ordem em que os outros professores chegam. A matéria dele precisa já nascer aberta.
2. Rode `npm run balancear` e compare o ritmo com o dos outros.

A regra do grupo está em um lugar só, `faltaNoGrupo`, em `estado.ts`. Partidas antigas que não a cumprem são acertadas ao abrir, por `acertarGrupo`, em `formacao.ts`.

## Comandos

- `npm test`: testes das regras.
- `npm run testar-telas`: gera o jogo e testa os caminhos principais no Chrome instalado, em tela de computador e de celular.
- `SEM_VIDEO=1 npm run testar-telas`: os mesmos testes sem placa de vídeo, como no GitHub.
- `npm run typecheck`: verificação de tipos.
- `npm run balancear`: joga partidas simuladas com cada professor do começo e mostra o ritmo do jogo. `npm run balancear -- 1000` joga mais partidas, e `npm run balancear -- 200 sozinho` mostra o jogo sem nenhum comando.
- `node packages/combate/scripts/feiticos.ts`: compara os feitiços em cada matéria.
- `node packages/combate/scripts/analisar.ts 10 20`: dano, cura e vitórias de vários grupos em cada andar.
- `node packages/combate/scripts/recomendar.ts 21 30`: poder sugerido por andar.
- `node packages/combate/scripts/provas.ts`: chance de passar na Prova de Mestre.

O balanceamento fica em `packages/combate/src/ruinas.ts` (inimigos e andares) e `alunos.ts` (atributos).
