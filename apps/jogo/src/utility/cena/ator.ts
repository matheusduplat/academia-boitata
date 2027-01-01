import type { Lutador } from '@boitata/combate'
import { Container, Graphics, Text, type Sprite } from 'pixi.js'
import { COR_ELEMENTO, COR_MATERIA } from '@/utility/enumsAndObject/visual'
import { brilho } from './efeitos'
import { desenharAluno } from './figuras/alunos'
import { desenharCriatura } from './figuras/criaturas'
import { desenharInimigo } from './figuras/monstros'
import type { Figura } from './figuras/tracos'

/** Um lutador em cena: a figura, a barra, o nome e onde ele está. */
export interface Ator {
  dados: Lutador
  raiz: Container
  figura: Container
  desenho: Figura
  luz: Sprite | null
  nome: Text
  barra: Graphics
  bolha: Graphics
  /** Lugar na formação. */
  x: number
  y: number
  /** Deslocamento de quem está chegando em cena. */
  entrada: number
  /** Solavanco ao levar um golpe. */
  tranco: number
  /** Conta os avanços, para um novo cancelar o anterior. */
  vez: number
  altura: number
  vida: number
  escudo: number
  fase: number
}

/** Brilho que acompanha a figura: tamanho e força por espécie. */
const LUZ_DA_ESPECIE: Partial<Record<NonNullable<Lutador['especie']>, readonly [string, number, number]>> = {
  vela: ['#ff9a4c', 150, 0.6], lampiao: ['#ff9a4c', 150, 0.6], mula: ['#ff7a2e', 320, 0.5], bonde: ['#9fe8ff', 300, 0.35], boitata: ['#ff7a2e', 420, 0.34],
  polvora: ['#ff9a4c', 130, 0.5], sentinela: ['#7ff0ff', 90, 0.4], capitao: ['#7fe6dc', 240, 0.3], ipupiara: ['#5fd0d8', 380, 0.34],
}
function luzDe(dados: Lutador) {
  if (dados.dono) return brilho(COR_ELEMENTO[dados.elemento ?? 'neutro'], 120, 0.5)
  if (dados.materia) return brilho(COR_MATERIA[dados.materia], 74, 0.6)
  const luz = dados.especie && LUZ_DA_ESPECIE[dados.especie]
  return luz ? brilho(...luz) : null
}

const CHEFES = new Set<Lutador['especie']>(['boitata', 'mula', 'ipupiara'])
/** Os donos das Ruínas e o eco da Prova: batem e caem com mais peso. */
export const ehChefe = (d: Lutador) => CHEFES.has(d.especie) || !!d.especie?.startsWith('eco-')
/** A barra do dono da Ruína fica no chão, abaixo do nome: no alto, cruzaria o rosto e o chifre. */
export const barraNoChao = (d: Lutador) => CHEFES.has(d.especie)
/** Cor que apresenta o chefe: a mesma da luz dele. */
export const corDoChefe = (d: Lutador) => (d.especie && LUZ_DA_ESPECIE[d.especie]?.[0]) ?? '#ffe08a'

export function criarAtor(dados: Lutador, i: number): Ator {
  const desenho = dados.materia ? desenharAluno(dados.materia, dados.id, dados.nome, !!dados.mestre) : dados.dono ? desenharCriatura(dados.elemento ?? 'neutro') : desenharInimigo(dados.especie!)
  const { raiz: figura, altura } = desenho
  const luz = luzDe(dados)
  if (luz) {
    luz.position.set(desenho.ponta.x, desenho.ponta.y)
    figura.addChild(luz)
  }
  desenho.quadro?.(i)
  const raiz = new Container()
  const barra = new Graphics()
  const bolha = new Graphics()
  const nome = new Text({ text: dados.nome, style: { fontFamily: 'Figtree Variable, sans-serif', fontSize: 13, fontWeight: '700', fill: '#eef6f1', stroke: { color: '#0a1218', width: 4, join: 'round' } }, resolution: 2 })
  nome.anchor.set(0.5, 0)
  // Os inimigos comuns ficam juntos demais para ter nome; a prévia do andar já os apresenta.
  nome.visible = dados.lado === 'grupo' ? !dados.dono : altura > 145
  raiz.addChild(figura, bolha, barra)
  return { dados, raiz, figura, desenho, luz, nome, barra, bolha, x: 0, y: 0, entrada: 0, tranco: 0, vez: 0, altura, vida: dados.vida, escudo: 0, fase: i * 1.7 }
}

/** Barra de vida, escudo e a bolha em volta de quem está protegido. */
export function desenharBarra(a: Ator) {
  const chefe = a.altura > 160
  const noChao = barraNoChao(a.dados)
  // No chão ela é mais grossa, para ser lida de longe no celular, e estreita o bastante para não entrar no nome do aluno da frente.
  const [w, h, borda, y] = noChao ? [160, 14, 3, 30] : [chefe ? 170 : 58, 7, 2, -a.altura - 14]
  const f = Math.max(0, a.vida / a.dados.vidaMaxima)
  a.barra.clear()
  if (a.vida <= 0) return
  a.barra.roundRect(-w / 2 - borda, y - borda, w + borda * 2, h + borda * 2, h / 2 + borda - 0.5).fill('#0a1d22')
  if (f > 0) a.barra.roundRect(-w / 2, y, Math.max(4, w * f), h, noChao ? 6 : 3).fill(a.dados.lado === 'grupo' ? (f < 0.35 ? '#ffd35c' : '#8fe07a') : '#ff6d6d')
  if (noChao && f > 0.06) a.barra.roundRect(-w / 2 + 4, y + 2.5, w * f - 8, 3, 1.5).fill({ color: '#ffffff', alpha: 0.35 })
  if (a.escudo > 0) a.barra.roundRect(-w / 2, y - 6, w * Math.min(1, (a.escudo / a.dados.vidaMaxima) * 2), 4, 2).fill('#8fd0ff')
  a.bolha.clear()
  if (a.escudo > 0) a.bolha.ellipse(2, -a.altura / 2 + 2, 42, a.altura / 2 + 8).fill({ color: '#8fd0ff', alpha: 0.1 }).stroke({ width: 2, color: '#bfe6ff', alpha: 0.42 }).moveTo(-24, -a.altura * 0.72).quadraticCurveTo(-20, -a.altura * 0.92, -2, -a.altura * 0.97).stroke({ width: 3.5, color: '#ffffff', alpha: 0.4, cap: 'round' })
}
