import { ANDAR_DA_MATERIA, CHANCE_DE_ALUNO, contratarProfessor, criarAluno, criarHeroi, criarSorte, custoRecrutar, grupoAtual, HEROIS, localDo, materiaLiberada, matriculados, MATERIAS, MAXIMO_ALUNOS, NOME_MATERIA, professoresPorVir, recrutar, SOBRE_MATERIA, TAMANHO_GRUPO, type HeroiId, type Materia } from '@boitata/combate'
import { GraduationCap, Lock } from 'lucide-react'
import { avisar } from '@/utility/avisos'
import { COR_MATERIA, COR_TEXTO_MATERIA } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'
import { Retrato } from '../Retrato'
import { PAPEL } from './papeis'
import { Preco } from './Preco'

const MODELOS = Object.fromEntries(MATERIAS.map((m) => [m, criarAluno(`modelo-${m}`, m, 1, criarSorte(m.length * 7))])) as Record<Materia, ReturnType<typeof criarAluno>>

/** Quem ainda vai chegar: de graça ao vencer o andar, ou antes, com ouro. */
function Professores() {
  const { jogo, aplicar, definir } = useJogo()
  const porVir = professoresPorVir(jogo)
  if (!porVir.length) return null
  const contratar = (id: HeroiId) => {
    aplicar((e) => contratarProfessor(e, id))
    avisar.certo(`${HEROIS[id].nome} entrou para a academia!`, {
      description: 'Está na reserva. Só um professor luta por vez: para usar, troque com o de agora.', duration: 9000, icone: 'pessoa', action: { label: 'Conhecer', onClick: () => definir({ aba: 'alunos', alunoAberto: `heroi-${id}` }) },
    })
  }
  return (
    <section className="moldura p-4" aria-label="Professores por vir">
      <h3 className="font-heading text-xl">Professores</h3>
      <p className="mt-1 max-w-[70ch] text-sm text-muted-foreground">Cada um chega de graça quando o grupo vence o andar dele. Com pressa, chame antes com ouro. Só um professor luta por vez.</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {porVir.map(({ id, andar, custo }) => {
          const h = HEROIS[id]
          const { ruina, andar: n } = localDo(andar)
          return (
            <li key={id} className="flex gap-3 rounded-xl border-2 bg-muted p-2.5" style={{ borderColor: COR_MATERIA[h.materia] }}>
              <Retrato aluno={criarHeroi(id, 1)} className="size-20 shrink-0 rounded-lg" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <strong className="leading-tight">{h.nome}</strong>
                <span className="text-sm font-semibold" style={{ color: COR_TEXTO_MATERIA[h.materia] }}>{NOME_MATERIA[h.materia]}</span>
                <span className="flex-1 text-sm leading-snug text-muted-foreground">De graça no andar {n}, {ruina.nome}</span>
                <Preco acao="Chamar" custo={custo} rotulo={`Chamar ${h.nome}`} aoComprar={() => contratar(id)} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Contratar um aluno novo: o que acontece, quanto custa e o que cada matéria faz. */
export function Matricula() {
  const { jogo, aplicar, definir } = useJogo()
  const grupo = grupoAtual(jogo)
  const vagas = TAMANHO_GRUPO - grupo.length
  const lugares = MAXIMO_ALUNOS - matriculados(jogo)
  const custo = custoRecrutar(jogo)

  const matricular = (m: Materia) => {
    const antes = jogo.alunos.length
    aplicar((e) => recrutar(e, m))
    const { alunos, grupo: g } = useJogo.getState().jogo
    const novo = alunos[antes]
    if (!novo) return
    avisar.certo(`${novo.nome} entrou para a academia!`, {
      description: `${g.includes(novo.id) ? 'Já está no grupo e luta a partir da próxima batalha.' : 'Está na reserva. Para lutar, troque com alguém do grupo.'} Falta escolher as runas do feitiço.`,
      duration: 9000, icone: 'pessoa', action: { label: 'Ver ficha', onClick: () => definir({ aba: 'alunos', alunoAberto: novo.id }) },
    })
  }

  return (
    <div className="flex flex-col gap-4">
    <section className="moldura p-4" aria-label="Matricular aluno">
      <h3 className="font-heading text-xl">Matricular aluno</h3>
      <p className="mt-1 max-w-[70ch] text-sm text-muted-foreground">
        {lugares <= 0 ? `Todas as ${MAXIMO_ALUNOS} vagas estão ocupadas. Professores não ocupam vaga.`
          : <>Lutam até {TAMANHO_GRUPO - 1} alunos e um professor; os outros esperam na reserva. {vagas > 0 ? <strong className="text-foreground">Seu grupo tem {vagas === 1 ? '1 vaga' : `${vagas} vagas`}: quem chega já luta.</strong> : 'Seu grupo está completo: quem chega vai para a reserva.'}</>}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2 text-sm">
        <li className="rounded-md bg-muted px-2.5 py-1">No grupo: <strong className="tabular-nums">{grupo.length} de {TAMANHO_GRUPO}</strong></li>
        <li className="rounded-md bg-muted px-2.5 py-1"><Ajuda alvo="Matriculados" titulo="Alunos matriculados">{[`A academia tem lugar para ${MAXIMO_ALUNOS} alunos.`, 'Professores entram de graça e não contam aqui.', 'O aluno novo começa um pouco abaixo do nível do grupo.', 'As matrículas vão ficando mais caras.', `A cada vitória com o jogo aberto, há ${CHANCE_DE_ALUNO}% de chance de achar um aluno perdido, de graça. É igual para todos, em qualquer andar.`]}</Ajuda>: <strong className="tabular-nums">{matriculados(jogo)} de {MAXIMO_ALUNOS}</strong></li>
      </ul>
      {lugares > 0 && <>
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-muted p-3">
          <GraduationCap className="mt-0.5 size-6 shrink-0 text-[#ffd98a]" aria-hidden />
          <p className="max-w-[75ch] text-sm leading-snug"><strong className="block text-base">Escolha a matéria do aluno</strong>É o que ele estuda na escola de magia, e decide o papel dele na luta. Misture: um na defesa, um na cura e o resto no dano.</p>
        </div>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {MATERIAS.map((m) => {
            const aberta = materiaLiberada(jogo, m)
            const cor = COR_MATERIA[m]
            const falta = (m === 'runas' || m === 'alquimia') && !grupo.some((a) => a.materia === m)
            return (
              <li key={m} className="flex overflow-hidden rounded-xl border-2 bg-muted lg:flex-col" style={{ borderColor: aberta ? cor : 'var(--border)' }}>
                <div className={`relative w-28 shrink-0 lg:aspect-[5/4] lg:w-full ${aberta ? '' : 'opacity-45 grayscale'}`} aria-hidden>
                  <Retrato aluno={MODELOS[m]} className="absolute inset-0 size-full" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3 pb-2">
                  <p className="flex flex-wrap items-center justify-between gap-1.5 lg:block">
                    <strong style={{ color: COR_TEXTO_MATERIA[m] }}><Ajuda alvo={NOME_MATERIA[m]} titulo={NOME_MATERIA[m]} cor={cor}>{SOBRE_MATERIA[m]}</Ajuda></strong>
                    <span className="rounded bg-background px-1.5 py-0.5 text-xs font-semibold lg:float-right">{PAPEL[m].nome}</span>
                  </p>
                  <p className="flex-1 text-sm leading-snug">{PAPEL[m].texto}{falta && aberta && <span className="block font-semibold text-[#ffd98a]">Falta no seu grupo.</span>}</p>
                  {aberta ? <Preco acao="Matricular" custo={custo} rotulo={`Matricular aluno de ${NOME_MATERIA[m]}`} aoComprar={() => matricular(m)} />
                    : <p className="flex min-h-11 items-center justify-center gap-1.5 text-center text-sm font-semibold text-muted-foreground"><Lock className="size-4 shrink-0" aria-hidden /> Abre ao vencer o andar {ANDAR_DA_MATERIA[m]}</p>}
                </div>
              </li>
            )
          })}
        </ul>
      </>}
    </section>
    <Professores />
    </div>
  )
}
