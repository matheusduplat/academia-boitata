import type { Materia } from '@boitata/combate'
import { Container } from 'pixi.js'
import { enfeiteDeTras, frente } from './aluno/cabeca'
import { visualDe } from './aluno/cores'
import { PEGADA } from './aluno/corpo'
import { folhaDe, Parte } from './aluno/montagem'
import { medir } from './aluno/pincel'
import { montar, sombra, type Figura } from './tracos'

/** Os pés ficam neste ponto do desenho. */
const PES = { x: 29, y: 70 }
/** De onde saem os feitiços. */
const PONTA: Record<Materia, readonly [number, number]> = { runas: [46, 50], elementos: [45.3, 13.5], alquimia: [47.5, 24], invocacao: [51, 18], ilusao: [50.3, 27.2] }

/** A base fica em y = 0 e a figura olha para a direita. */
export function desenharAluno(materia: Materia, id: string, nome: string, mestre: boolean): Figura {
  const v = visualDe({ id, nome, materia, mestre })
  const folha = folhaDe(v, `${materia}|${id}|${nome}|${mestre}`)
  const comEscudo = materia === 'runas'

  const capa = new Parte(26, 41).com(folha, 'capa')
  const cabelo = new Parte(30, 37).com(folha, 'cabelo')
  const tranca = new Parte(18, 32).com(folha, 'tranca')
  const outro = new Parte(comEscudo ? 33 : 23, 43).com(folha, 'outroBraco')
  const pernaT = new Parte(26, 57).com(folha, 'pernaDeTras')
  const pernaF = new Parte(32, 57).com(folha, 'pernaDaFrente')
  const tronco = new Parte(29, 52).com(folha, 'tronco')
  const ombro = new Parte(24, 43).com(folha, 'ombro')
  const cabeca = new Parte(30, 37).com(folha, 'cabeca')
  const abertos = new Parte(30, 37).com(folha, 'olhos')
  const fechados = new Parte(30, 37).com(folha, 'olhosFechados')
  const testa = new Parte(30, 37).com(folha, 'frente')
  // A cena gira este braço, e a arma vai na mão.
  const arma = new Parte(...PEGADA[materia]).com(folha, 'arma')
  const braco = new Parte(comEscudo ? 24 : 32.5, 42.5).com(folha, 'braco').levar(arma)
  fechados.cor.visible = false

  const partes = comEscudo
    ? [capa, cabelo, pernaT, pernaF, tronco, cabeca, abertos, fechados, testa, tranca, outro, braco, ombro]
    : [capa, cabelo, outro, pernaT, pernaF, tronco, cabeca, abertos, fechados, testa, tranca, ombro, braco]
  const corpo = new Container({ position: { x: -PES.x, y: -PES.y } })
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

  const escala = v.heroi ? 2.04 : 2
  const fase = id.length + nome.charCodeAt(0)
  let andando = 0
  let sobe = 0
  const [x, y] = PONTA[materia]
  // A barra de vida fica logo acima do chapéu ou da coroa.
  const topo = Math.min(66, PES.y - 4 - medir([...enfeiteDeTras(v), ...frente(v)]).y)
  return montar([sombra(17), corpo], escala, topo, 16.5, { x: x - PES.x, y: y - PES.y }, {
    braco: braco.cor,
    passo: (k, forca) => {
      andando = forca
      sobe = -Math.abs(Math.cos(k)) * 1.5 * forca
      pernaT.cor.rotation = Math.sin(k) * 0.62 * forca
      pernaF.cor.rotation = -Math.sin(k) * 0.62 * forca
      jeito.outro = Math.sin(k) * (comEscudo ? 0.06 : 0.35) * forca
      for (const p of [tronco, ombro, outro, braco, capa]) p.cor.y = p.py + sobe
    },
    quadro: (tempo) => {
      const s = Math.sin(tempo * 2.4 + fase)
      jeito.capa = Math.sin(tempo * (1.8 + andando * 7) + fase) * (0.05 + andando * 0.05) + andando * 0.34
      jeito.cabeca = Math.sin(tempo * 1.4 + fase) * 0.025
      jeito.tranca = Math.sin(tempo * (1.9 + andando * 6) + fase - 0.8) * (0.07 + andando * 0.1) + andando * 0.16
      cabeca.cor.position.set(cabeca.px + andando, cabeca.py + s * 0.35 + sobe)
      tranca.cor.position.set(tranca.px + andando, tranca.py + s * 0.35 + sobe)
      const pisca = (tempo + fase * 0.7) % 3.7 < 0.12
      abertos.cor.visible = !pisca
      fechados.cor.visible = pisca
    },
  })
}
