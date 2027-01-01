# Academia Boitatá

Protótipo de um RPG idle de escola de magia. Roda só no navegador, sem servidor: três Ruínas, Porões do Casarão, Ladeiras Assombradas e Forte Esquecido, com 10 andares cada.

Quem começa escolhe um professor, e os dois primeiros alunos vêm com ele. O grupo tem até quatro pessoas, sempre com pelo menos um professor e um aluno; o resto é livre. Os outros professores são encontrados nas Ruínas.

## Rodar

```
npm install
npm run dev
```

Abra http://localhost:5173.

## Versão de teste

```
npm run versao-de-teste
```

Gera `versao-de-teste.zip`. Extraia na hospedagem, na raiz do site ou em uma subpasta; não precisa de PHP nem de banco. Quem joga digita só um nome, e o progresso fica no navegador de cada pessoa.

Para atualizar, gere de novo e substitua os arquivos. O progresso continua, desde que o endereço (domínio e http ou https) seja o mesmo. Para levá-lo a outro endereço, navegador ou aparelho, use **Guardar cópia** e **Restaurar cópia** nos Ajustes do jogo.

## Branches e deploy

- `develop`: tudo que é novo entra aqui. Cada push roda testes das regras e das telas, tipos e build, sem publicar.
- `main`: o que está no ar. Cada push faz a mesma conferência e, se passar, publica na Hostinger.

Para lançar, abra um pull request da `develop` para a `main` e faça o merge.

O envio usa SSH, com uma chave só para o deploy, e precisa destes secrets no GitHub, em Settings > Secrets and variables > Actions:

- `SSH_SERVIDOR`, `SSH_PORTA` e `SSH_USUARIO`.
- `SSH_CHAVE`: a chave privada inteira. A pública fica cadastrada na Hostinger.
- `SSH_KNOWN_HOSTS`: a identidade do servidor, que `ssh-keyscan -t ed25519 -p PORTA SERVIDOR` mostra.

Na hospedagem, essa chave só consegue rodar uma cópia do `scripts/receber-deploy.sh`, que aceita apenas os tipos de arquivo do jogo. A pasta do site está na linha da chave, em `~/.ssh/authorized_keys`. Precisam ser atualizados à mão no servidor:

- o próprio `receber-deploy.sh`, em `~/deploy`;
- o `.htaccess` do site: se ele mudar aqui, o deploy é recusado até a cópia de lá ser trocada;
- a pasta do site, ao trocar de domínio.

O deploy não apaga arquivos antigos do servidor.

## Pastas

- `packages/combate`: todas as regras do jogo em TypeScript puro, sem interface. O servidor vai usar este mesmo pacote. Um arquivo por assunto em `src`, com o teste de mesmo nome em `testes`.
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
