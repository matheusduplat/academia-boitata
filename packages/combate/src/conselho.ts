/** Depois de uma derrota, a mudança que mais ajuda e que o jogador pode fazer na hora. */
import { poderDeCombate } from './alunos.ts'
import { custoConstrucao } from './escola.ts'
import { grupoAtual, TAMANHO_GRUPO, type EstadoJogo } from './estado.ts'
import { feiticoDasRunas, FEITICOS } from './feiticos.ts'
import { custoRecrutar, faltaNaTroca, matriculados, MAXIMO_ALUNOS } from './grupo.ts'
import { custoMelhoria, MELHORIA_MAXIMA, TIPOS_ITEM } from './itens.ts'
import { melhoriasNaMochila, runasQueFaltam } from './mochila.ts'
import { ESPECIES, localDo } from './ruinas.ts'
import type { Aluno, Feitico, Item, Materia, TipoItem } from './tipos.ts'

export type Conselho =
  /** Sem `sai`, há vaga. */
  | { tipo: 'trocar'; entra: Aluno; sai?: Aluno }
  | { tipo: 'matricular'; materia: Materia; custo: number }
  /** Sem `feitico`, falta runa ou descoberta: a pessoa escolhe na ficha. */
  | { tipo: 'feitico'; aluno: Aluno; feitico?: Feitico }
  | { tipo: 'construir'; custo: number }
  | { tipo: 'equipar'; quantos: number }
  | { tipo: 'melhorar'; aluno: Aluno; item: Item; slot: TipoItem; custo: number }
  | { tipo: 'treinar'; andar: number }

const ESSENCIAIS: readonly Materia[] = ['runas', 'alquimia']
/** Quantos andares voltar para treinar: fácil o bastante para vencer, fundo o bastante para render. */
const VOLTAR = 3

const maisForte = (l: Aluno[]) => [...l].sort((a, b) => poderDeCombate(b) - poderDeCombate(a))[0]

/** Como trazer da reserva alguém da matéria, sem tirar quem é o único na defesa ou na cura. */
function trazer(e: EstadoJogo, serve: (a: Aluno) => boolean): Conselho | null {
  const grupo = grupoAtual(e)
  const unico = (a: Aluno) => ESSENCIAIS.includes(a.materia) && grupo.filter((b) => b.materia === a.materia).length === 1
  const trocas = e.alunos.filter((a) => !e.grupo.includes(a.id) && serve(a)).flatMap((entra): { entra: Aluno; sai?: Aluno }[] => {
    if (!entra.heroi && grupo.length < TAMANHO_GRUPO) return [{ entra }]
    const sai = grupo.filter((a) => !!a.heroi === !!entra.heroi && !unico(a) && !faltaNaTroca(e, entra.id, a.id)).sort((a, b) => poderDeCombate(a) - poderDeCombate(b))[0]
    return sai ? [{ entra, sai }] : []
  })
  const entra = maisForte(trocas.map((t) => t.entra))
  const t = trocas.find((x) => x.entra === entra)
  return t ? { tipo: 'trocar', ...t } : null
}

function porMateria(e: EstadoJogo, materia: Materia): Conselho | null {
  const daMateria = grupoAtual(e).filter((a) => a.materia === materia)
  if (!daMateria.length) {
    return trazer(e, (a) => a.materia === materia) ?? (matriculados(e) < MAXIMO_ALUNOS ? { tipo: 'matricular', materia, custo: custoRecrutar(e) } : null)
  }
  // Quem acabou de chegar ainda não tem feitiço que sirva.
  const util = (f?: Feitico) => !!f && (materia === 'alquimia' ? !!f.cura : true)
  if (daMateria.some((a) => util(feiticoDasRunas(a.runas)?.feitico))) return null
  const aluno = maisForte(daMateria)!
  const campo = materia === 'alquimia' ? 'cura' : 'escudo'
  const feitico = FEITICOS.filter((f) => f[campo] && e.descobertos.includes(f.id) && !runasQueFaltam(e, aluno.id, f.id).length)
    .sort((a, b) => b[campo]! * (b.alvo === 'aliados' ? 2 : 1) - a[campo]! * (a.alvo === 'aliados' ? 2 : 1))[0]
  return { tipo: 'feitico', aluno, feitico }
}

/** Troca o feitiço de quem está batendo em quem resiste a ele. */
function porResistencia(e: EstadoJogo): Conselho | null {
  const inimigos = localDo(e.parada).inimigos
  const resistem = (f: Feitico) => inimigos.some((i) => ESPECIES[i].resiste === f.elemento)
  const aluno = maisForte(grupoAtual(e).filter((a) => { const f = feiticoDasRunas(a.runas)?.feitico; return !!f?.dano && resistem(f) }))
  if (!aluno) return null
  const forca = (f: Feitico) => f.dano! * (f.alvo === 'inimigos' ? Math.min(3, inimigos.length) : 1) * (inimigos.some((i) => ESPECIES[i].fraco === f.elemento) ? 1.25 : 1)
  const feitico = FEITICOS.filter((f) => f.dano && !resistem(f) && e.descobertos.includes(f.id) && !runasQueFaltam(e, aluno.id, f.id).length).sort((a, b) => forca(b) - forca(a))[0]
  return { tipo: 'feitico', aluno, feitico }
}

function porForca(e: EstadoJogo): Conselho | null {
  const vaga = e.grupo.length < TAMANHO_GRUPO ? trazer(e, (a) => !a.heroi) : null
  if (vaga) return vaga
  const quantos = melhoriasNaMochila(e)
  if (quantos) return { tipo: 'equipar', quantos }
  const [barato] = grupoAtual(e).flatMap((aluno) => TIPOS_ITEM.flatMap((slot) => {
    const item = aluno.equipamentos[slot]
    return item && (item.melhoria ?? 0) < MELHORIA_MAXIMA && custoMelhoria(item) <= e.ouro ? [{ tipo: 'melhorar' as const, aluno, item, slot, custo: custoMelhoria(item) }] : []
  })).sort((a, b) => a.custo - b.custo)
  return barato ?? (e.parada > 1 ? { tipo: 'treinar', andar: Math.max(1, e.parada - VOLTAR) } : null)
}

/** Null sem derrota. Olha o grupo de agora: depois de aceitar um conselho, vem o próximo passo. */
export function conselhoPara(e: EstadoJogo): Conselho | null {
  const motivo = e.derrotas > 0 && e.ultima?.relatorio?.motivo?.tipo
  if (!motivo) return null
  const custo = custoConstrucao(e, 'laboratorio')
  return (motivo === 'cura' ? porMateria(e, 'alquimia') : motivo === 'defesa' ? porMateria(e, 'runas') : motivo === 'resistencia' ? porResistencia(e)
    : motivo === 'corrupcao' && custo !== null && custo <= e.ouro ? { tipo: 'construir' as const, custo } : null) ?? porForca(e)
}
