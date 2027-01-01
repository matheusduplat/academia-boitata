import type { Materia } from '@boitata/combate'
import { Container, Graphics } from 'pixi.js'
import { moldeDe } from './aluno/molde'
import { folhaDe, Parte, type NomeDaPeca } from './aluno/montagem'
import { montar, sombra, type Figura } from './tracos'

/** Onde a cabeça se apoia no pescoço; é o mesmo ponto em alunos e professores. */
const PESCOCO = [30, 37] as const

/** Aluno ou professor. A base fica em y = 0 e a figura olha para a direita. */
export function desenharAluno(materia: Materia, id: string, nome: string, mestre: boolean): Figura {
  const m = moldeDe({ id, nome, materia, mestre })
  const { comEscudo, eixos, pes, escala } = m
  const folha = folhaDe(m.pecas, `${materia}|${id}|${nome}|${mestre}`)
  const parte = (nome: keyof typeof eixos) => new Parte(...eixos[nome]).com(folha, nome)
  const daCabeca = (nome: NomeDaPeca) => new Parte(...PESCOCO).com(folha, nome)

  const [capa, tranca, outro, pernaT, pernaF, tronco, ombro, voo] = [parte('capa'), parte('tranca'), parte('outroBraco'), parte('pernaDeTras'), parte('pernaDaFrente'), parte('tronco'), parte('ombro'), parte('voo')]
  const [cabelo, cabeca, abertos, fechados, testa] = [daCabeca('cabelo'), daCabeca('cabeca'), daCabeca('olhos'), daCabeca('olhosFechados'), daCabeca('frente')]
  // A cena gira este braço, e a arma vai na mão.
  const arma = new Parte(...m.pegada).com(folha, 'arma')
  const braco = parte('braco').levar(arma)
  fechados.cor.visible = false

  const partes = comEscudo
    ? [capa, cabelo, pernaT, pernaF, tronco, cabeca, abertos, fechados, testa, tranca, outro, braco, ombro]
    : [capa, cabelo, outro, pernaT, pernaF, tronco, cabeca, abertos, fechados, testa, tranca, ombro, braco]
  if (folha.voo) partes.push(voo)
  const corpo = new Container({ position: { x: -pes[0], y: -pes[1] } })
  corpo.addChild(...partes.map((p) => p.borda), ...partes.map((p) => p.cor))
  // Cada balanço da espera e da caminhada; o do golpe entra por cima, na hora de desenhar.
  const jeito = { cabeca: 0, capa: 0, outro: 0, tranca: 0 }
  corpo.onRender = () => {
    // O resto do corpo acompanha a arma, então golpe e feitiço não ficam só no braço.
    const golpe = braco.cor.rotation
    // Ao erguer, cajado, balão e espelho ficam em pé e não passam na frente do rosto; o martelo desce até a frente do escudo.
    arma.cor.rotation = comEscudo ? Math.max(0, golpe) * 0.75 : Math.max(0, -golpe)
    arma.copiar()
    cabeca.cor.rotation = jeito.cabeca + golpe * 0.07
    tronco.cor.rotation = ombro.cor.rotation = golpe * 0.045
    capa.cor.skew.x = jeito.capa + golpe * 0.12
    outro.cor.rotation = jeito.outro - golpe * (comEscudo ? 0.12 : 0.3)
    tranca.cor.rotation = jeito.tranca + golpe * 0.18
    for (const p of [cabelo, testa, abertos, fechados]) { p.cor.position.copyFrom(cabeca.cor.position); p.cor.rotation = cabeca.cor.rotation }
    for (const p of partes) p.copiar()
  }

  const fase = id.length + nome.charCodeAt(0)
  let andando = 0
  let sobe = 0
  // A sombra de um dos professores fugiu: no lugar dela fica a luz do lampião.
  const chao = m.semSombra ? new Graphics().ellipse(8, 0, 20, 4).fill({ color: '#ffc33d', alpha: 0.16 }).ellipse(10, 0, 12, 2.4).fill({ color: '#ffe9a0', alpha: 0.2 }) : sombra(17)
  return montar([chao, corpo], escala, m.topo, 33 / escala, { x: m.ponta[0] - pes[0], y: m.ponta[1] - pes[1] }, {
    braco: braco.cor,
    passo: (k, forca) => {
      andando = forca
      sobe = -Math.abs(Math.cos(k)) * 1.5 * forca
      pernaT.cor.rotation = Math.sin(k) * 0.62 * forca * m.passada
      pernaF.cor.rotation = -Math.sin(k) * 0.62 * forca * m.passada
      jeito.outro = Math.sin(k) * (comEscudo ? 0.06 : 0.35) * forca * m.passada
      for (const p of [tronco, ombro, outro, braco, capa]) p.cor.y = p.py + sobe
    },
    quadro: (tempo) => {
      const s = Math.sin(tempo * 2.4 + fase)
      jeito.capa = (Math.sin(tempo * (1.8 + andando * 7) + fase) * (0.05 + andando * 0.05) + andando * 0.34) * m.vento
      jeito.cabeca = Math.sin(tempo * 1.4 + fase) * 0.025
      jeito.tranca = Math.sin(tempo * (1.9 + andando * 6) + fase - 0.8) * (0.07 + andando * 0.1) + andando * 0.16
      cabeca.cor.position.set(cabeca.px + andando, cabeca.py + s * 0.35 + sobe)
      tranca.cor.position.set(tranca.px + andando, tranca.py + s * 0.35 + sobe)
      voo.cor.position.set(voo.px + Math.sin(tempo * 1.1 + fase) * 1.6, voo.py + Math.sin(tempo * 2.7) * 1.8)
      voo.cor.rotation = Math.sin(tempo * 1.7) * 0.06
      const pisca = (tempo + fase * 0.7) % 3.7 < 0.12
      abertos.cor.visible = !pisca
      fechados.cor.visible = pisca
    },
  })
}
