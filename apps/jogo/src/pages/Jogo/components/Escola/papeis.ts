import type { Materia } from '@boitata/combate'

/** O que cada matéria faz na luta, para quem ainda não conhece o jogo. */
export const PAPEL: Record<Materia, { nome: string; texto: string }> = {
  runas: { nome: 'Defesa', texto: 'Fica na frente, aguenta os golpes e protege com escudos.' },
  elementos: { nome: 'Dano', texto: 'Causa muito dano, mas é frágil.' },
  alquimia: { nome: 'Cura', texto: 'Cura o grupo e resiste à corrupção.' },
  invocacao: { nome: 'Criatura', texto: 'Traz uma criatura que luta junto.' },
  ilusao: { nome: 'Truques', texto: 'Faz os inimigos errarem e acha mais itens e runas.' },
}
