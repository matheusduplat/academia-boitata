# Academia Boitatá

Protótipo de um RPG idle de escola de magia. Roda só no navegador, sem servidor: a Ruína 1 (Porões do Casarão), com 10 andares e o Boitatá no fim.

## Rodar

```
npm install
npm run dev
```

Abra http://localhost:5173.

## Pastas

- `packages/combate`: todas as regras do jogo em TypeScript puro, sem interface. O servidor vai usar este mesmo pacote.
- `apps/jogo`: React para as telas e PixiJS para a batalha. A cena só anima a lista de eventos que o combate gera.

## Comandos

- `npm test`: testes das regras.
- `npm run typecheck`: verificação de tipos.
- `npm run balancear`: joga dezenas de partidas simuladas e mostra o ritmo do jogo.
- `node packages/combate/scripts/feiticos.ts`: compara os feitiços em cada matéria.
- `node packages/combate/scripts/provas.ts`: chance de passar na Prova de Mestre.

O balanceamento fica em `packages/combate/src/ruinas.ts` (inimigos e andares) e `alunos.ts` (atributos).
