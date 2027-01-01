import type { HeroiId } from '@boitata/combate'
import { cachos, coroa, pena } from '../aluno/cabeca'
import { ACO, AZUL, CONCHA, COURO, CREME, FOGO, OURO, RUBI, type Visual } from '../aluno/cores'
import { escuro } from '../aluno/corpo'
import type { Molde } from '../aluno/molde'
import type { Pecas } from '../aluno/montagem'
import { bola, chapa, forma, medir, mistura, rampaDe, risco, tubo, type Forma, type Rampa } from '../aluno/pincel'
import { olhosDeAdulto, olhosFechadosDeAdulto, passaro, passaroVoando, rostoAdulto, SORRISO } from './rosto'

/** Adultos: a cabeça tem o tamanho da dos alunos, mas o corpo abaixo dela é bem mais comprido. */
const PES = [29, 84] as const
const ESCALA = 1.76
const EIXOS: Molde['eixos'] = { capa: [26, 43], tranca: [19, 33], outroBraco: [22.5, 45], pernaDeTras: [26, 62], pernaDaFrente: [32, 62], tronco: [29, 60], ombro: [23, 45], braco: [34, 45], voo: [29, 20] }

const mao = (x: number, y: number, r: Rampa) => forma(bola(x, y, 2.5, 2.4), r, 3)
const pescoco = (v: Visual): Forma[] => [forma('M27.2 33L33.8 33L34.6 43L26.4 43Z', v.pele, 3), chapa('M27.3 37C30 40 32.5 40 33.9 37.6L34.1 40L27 40Z', v.pele[1], 0.5)]
/** Pontos pequenos com brilho: contas, lantejoulas e botões. */
const pontos = (cor: string, r: number, ...p: (readonly [number, number])[]) => p.map(([x, y]) => chapa(bola(x, y, r), cor))
const FERRO: Rampa = ['#14131f', '#2b2d42', '#434860', '#666d88', '#a9b2c8']
const MADEIRA: Rampa = ['#4a2a1a', '#8a5528', '#b97a3c', '#dca45c', '#f6d596']

type Desenho = Omit<Molde, 'pes' | 'escala' | 'eixos' | 'alto' | 'topo'> & { eixos?: Partial<Molde['eixos']>; coroa: number }

/** Dona Quitéria: corpo largo, saia de chita até o tornozelo, uma mão na cintura e a panela na outra. */
function quiteria(v: Visual): Desenho {
  const chita = rampaDe('#d8463c')
  const linho: Rampa = ['#6b4a44', '#b99a80', '#e2cdae', '#fff6e2', '#ffffff']
  const flor = (x: number, y: number) => [...pontos('#ffd35c', 0.95, [x - 1.1, y], [x + 1.1, y], [x, y - 1.1], [x, y + 1.1]), chapa(bola(x, y, 0.7), '#3f7a3a')]
  return {
    comEscudo: false, passada: 0.45, vento: 0.5, pegada: [42.5, 55], ponta: [51, 47], coroa: 11,
    pecas: {
      // laço do avental, nas costas
      capa: [forma('M20 58C13 53 8.5 55 9 59C9.5 62.5 15 62 20 59.5Z', linho, 3), forma('M19 59C13.5 63 11.5 68 11 73L14.5 71.5L16.5 74.5C17 69 18.5 64 21.5 61Z', linho, 3)],
      cabelo: [forma(bola(17.6, 26.5, 5.6, 5.2), v.cabelo, 4), risco('M14.5 25C16 23 19 23 20.5 25M14.8 28C16.5 26.5 18.5 26.5 20 28', v.cabelo[1], 0.7), forma('M22 34C18 29 18.5 20 23 16L36 14L36 26L27 35Z', v.cabelo)],
      outroBraco: [forma(tubo([22, 45.5, 3.6], [14.5, 51, 3.3], [13.5, 53, 3]), linho, 3), forma(tubo([13.6, 54, 2.5], [17, 58, 2.3], [20, 59.5, 2.2]), v.pele, 3)],
      pernaDeTras: [forma('M22.5 77L28 77L31 82C31.8 84 30.5 84 29.5 84L22.2 84Z', escuro(COURO), 3)],
      pernaDaFrente: [forma('M30 77L36 77L40 82C40.8 84 39.5 84 38.5 84L30 84Z', COURO, 3)],
      tronco: [...pescoco(v),
        forma('M20.5 54C14 61 11.5 71 11.5 79C20 82.5 37 82.5 45.5 79C45.5 71 43 61 37.5 54Z', chita, 6), ...[[15.5, 72], [19.5, 63.5], [42, 74], [17.5, 78], [40.5, 65]].flatMap(([x, y]) => flor(x!, y!)),
        risco('M12.2 77.2C20.5 80.5 36.5 80.5 44.9 77.2', '#ffd35c', 1.1),
        forma('M22.5 41.5C19 44 18.3 50 20 56L38 56C39.5 50 39 44 35.5 41.5Z', linho, 5),
        // avental com barra bordada, bolso e a colher de pau
        forma('M24.5 45L35.5 45L37 56C40.5 62 42 69 42 74.5C35 77.5 26 77.5 20.5 74.5C20.5 68 21.5 61 23.5 56Z', rampaDe('#8fbf6a'), 5), risco('M21.3 72.5C27 75.3 35.5 75.3 41.3 72.5', linho[4], 1.2),
        forma(tubo([27.6, 66, 0.9], [26.5, 57, 0.9]), MADEIRA, 1), forma(bola(26, 53.5, 2.5, 3.3), MADEIRA, 3), forma('M24.5 62.5L35 62.5L34.5 70.5C31 72 28 72 25 70.5Z', rampaDe('#7aa957'), 3),
        forma('M20.8 55L38 55L38.3 58L20.5 58Z', linho, 2), forma('M24.5 40.5C27.5 44.5 32.5 44.5 36.5 40.5C37.8 44 34 47 30.5 46.5C27 46.5 23.5 44 24.5 40.5Z', RUBI, 3),
      ],
      cabeca: [...rostoAdulto(v, { boca: 'M30.5 34C32.5 36.2 35.2 35.8 36.3 33.7' }), risco('M29 32.8C28.7 34 28.8 35 29.3 35.7M25.2 28.5L24 29.3', v.pele[1], 0.55, 0.8)],
      olhos: olhosDeAdulto(v), olhosFechados: olhosFechadosDeAdulto(),
      frente: [
        forma('M22.5 29C20.5 24 22 19.5 25 18L35 17.5C31 21.5 27 22 25.5 23.5C24.6 25.5 24.3 27.5 23.8 29.5Z', v.cabelo, 3),
        forma('M20.8 24.5C18.5 13.5 23 9 31.5 9C40 9.3 43.2 14.5 41.4 21.5C35 16.5 27 18 20.8 24.5Z', RUBI), forma('M21.5 23C16.5 18.5 12.5 18.5 11.5 21C13 23.5 17 25 21 25.2Z', RUBI, 2), forma('M20.5 24C16 26 14 29.5 14.5 32.5C18 32 21 29 22.3 25.5Z', RUBI, 2),
        ...pontos('#fff6df', 1, [25, 15.5], [30.5, 12], [36.5, 13.5], [33, 15.8], [39.3, 17.5], [22.8, 20]),
        risco(bola(29.4, 27.3, 3.6, 3.3), OURO[2], 0.9), risco(bola(37, 27.3, 2.9, 3.2), OURO[2], 0.9), risco('M33 27L34.1 27M25.8 26.8L21.5 26', OURO[2], 0.9),
      ],
      arma: [
        forma(tubo([52, 52, 1.1], [56, 41, 1], [58.5, 34.5, 1.3]), MADEIRA, 1),
        forma('M42.5 51.5L61.5 51.5C62.5 58 61 64.5 57.5 66.5C54 67.8 50 67.8 46.5 66.5C43 64.5 41.5 58 42.5 51.5Z', FERRO, 6), forma(bola(52, 51.5, 10.3, 2.5), FERRO, 2), chapa(bola(52, 51.5, 8.6, 1.7), '#e8a23a'), ...pontos('#9be05f', 0.8, [48, 51.3], [53, 52.2], [56.5, 51.2]), ...pontos('#fff0b8', 0.6, [50.5, 51.7], [55, 51.6]),
        risco('M46 56C45.7 59.5 46.5 62.5 48 64', FERRO[4], 1.1, 0.8), forma('M61.5 54L65 54.5L65 58L61.8 58Z', FERRO, 1), risco('M47.5 47.5C45.5 45 49.5 43 47.5 40M52 46C50.5 44 53.5 42 52 39.5', '#ffffff', 1.3, 0.55),
      ],
      braco: [forma(tubo([34.5, 45.5, 3.7], [38, 50.5, 3.5]), linho, 3), forma(tubo([38.5, 52, 2.5], [40.5, 54.5, 2.4], [42.5, 55.5, 2.2]), v.pele, 3), mao(43, 56, v.pele)],
    },
  }
}

/** Zuri das Marés: guardiã em pé firme, remo de pescador numa mão e, na outra, o escudo com a onda presa. */
function zuri(v: Visual): Desenho {
  const mar = v.traje
  const onda = rampaDe('#38b6c4')
  const concha = (x: number, y: number, k: number): Forma[] => [
    forma(`M${x - 3.2 * k} ${y + 1.5 * k}C${x - 5 * k} ${y - 4 * k} ${x - 2.5 * k} ${y - 7 * k} ${x} ${y - 7 * k}C${x + 2.5 * k} ${y - 7 * k} ${x + 5 * k} ${y - 4 * k} ${x + 3.2 * k} ${y + 1.5 * k}Z`, CONCHA, 4),
    risco(`M${x} ${y + k}L${x} ${y - 5 * k}M${x - 1.6 * k} ${y + k}L${x - 2.7 * k} ${y - 3.5 * k}M${x + 1.6 * k} ${y + k}L${x + 2.7 * k} ${y - 3.5 * k}`, CONCHA[2], 0.6),
  ]
  // Borda do escudo em gomos, como a de uma concha.
  const gomos = Array.from({ length: 12 }, (_, i) => bola(48 + Math.cos(i * Math.PI / 6) * 11, 60 + Math.sin(i * Math.PI / 6) * 11, 3.3)).join('')
  return {
    comEscudo: true, passada: 0.85, vento: 1, pegada: [12, 57], ponta: [48, 60], coroa: 10, eixos: { outroBraco: [34, 45], braco: [22.5, 45] },
    pecas: {
      capa: [forma('M20 43C12.5 52 8 65 5 78L10 76L13.5 80L18 76.5L23 80L30 72L32 45Z', espuma(v), 6), risco('M5.6 76L10 74L13.5 78L18 74.5L22.8 78', '#ffffff', 1.3), risco('M19 50C15 58 12.5 65 11.5 71M24 52C21 60 19.5 67 19 73', onda[1], 0.9)],
      cabelo: [forma('M20 34C14.5 28 15 17.5 23 14.5C30 11.5 39 13.5 40.5 21L38 33L26 38Z', v.cabelo)],
      tranca: [forma('M16.2 64C14 67 15 71 17 73.5C20 70 20 66.5 18.8 64Z', v.cabelo, 3), ...([[17.4, 60, 2.7], [17, 55, 3.2], [16.8, 49.5, 3.5], [17, 44, 3.7], [18.2, 38.5, 3.8]] as const).map(([x, y, r]) => forma(bola(x, y, r, r * 0.93), v.cabelo, 3)), forma(bola(17.5, 63.4, 2.3, 1.4), CONCHA, 2)],
      outroBraco: [forma(tubo([34.5, 45.5, 3], [39, 51, 2.9], [42, 56, 2.7]), v.pele, 3), forma(gomos, OURO, 3), forma(bola(48, 60, 10.8), AZUL, 6),
        chapa('M37.7 62C41.5 64 43.5 60 43 56.5C45.5 50.5 53.5 51.5 54.5 57.5C52 55.8 49.7 56.8 50.2 59.8C50.8 62.8 55 63.2 58.3 61.5C57.5 67 53 70.8 48 70.8C42.5 70.8 38.3 67 37.7 62Z', onda[3]), chapa('M39 65C43 67.5 46 64.5 49.5 66C52.5 67.2 55 66.5 57 65.2C55.5 68.7 52 70.8 48 70.8C44 70.8 40.5 68.5 39 65Z', onda[2]),
        risco('M37.9 62C41.5 64 43.5 60 43 56.5C45.5 50.5 53.5 51.5 54.5 57.5C52 55.8 49.7 56.8 50.2 59.8', '#ffffff', 1.3), ...pontos('#ffffff', 0.7, [41, 57.5], [56.5, 58], [53, 53])],
      pernaDeTras: [forma('M22.5 62L28.5 62L28 72L23.3 72Z', escuro(v.pele), 3), forma('M22.5 70.5L28.5 70.5L28.5 79.5L31 82C31.8 84 30.5 84 29.5 84L22.3 84Z', escuro(ACO), 4)],
      pernaDaFrente: [forma('M30 62L36.5 62L36.3 72L31 72Z', v.pele, 3), forma('M30 70L37 70L36.8 79.5L40.5 82C41.3 84 40 84 39 84L30 84Z', ACO, 4), forma('M31 69.5C31.5 66.5 36 66.5 36.5 69.5L35 73.5L32.5 73.5Z', CONCHA, 2), risco('M30.5 79.5L36.5 79.5', ACO[1], 0.9)],
      tronco: [...pescoco(v),
        forma('M21.5 56C19 61 17 65 16.5 70L20.5 68L24.5 72L29 68.5L33.5 72L37.5 68L41.5 70.5C41 65 39.5 61 37 56Z', mar, 5), risco('M17 68.3L20.5 66.5L24.5 70.5L29 67L33.5 70.5L37.5 66.5L41 68.6', CONCHA[3], 1.2),
        forma('M20.5 42.5C19.5 47 21.5 52.5 22.5 57L36.5 57C37.8 52.5 39 47 37 42.5C32 44.8 25.5 44.8 20.5 42.5Z', ACO, 5), risco('M29 47.5C26.3 49 26 52.2 28.5 53.2C31.2 53.8 32.8 51.5 31.2 50', AZUL[2], 1.2), risco('M22.3 46.5C24.5 47.6 26.3 48 27.5 48', ACO[4], 0.7),
        forma('M21.7 55.5L37.2 55.5L37 59L21.8 59Z', COURO, 2), ...concha(29.2, 59, 0.65),
        ...pontos(CONCHA[4], 1.1, [24.5, 42], [27, 43.7], [33, 43.7], [35.3, 42]), forma(bola(30, 44.5, 1.7), CONCHA, 1),
      ],
      cabeca: [...rostoAdulto(v, { boca: SORRISO, sobrancelha: 1.2 }), risco('M24.4 31L26.9 31.6M24.7 32.7L26.7 33.2M38 31.6L39.8 31.1', '#7fe6dc', 0.75), risco('M21.3 32.5L21.3 35', CONCHA[3], 1.6)],
      olhos: olhosDeAdulto(v), olhosFechados: olhosFechadosDeAdulto(),
      frente: [forma('M21.5 30C18.5 22 20.5 13 30 12.6C38 12.3 41.8 16.5 41 24C39.5 22.5 38.6 20.6 38 18.8C35 21.6 30 22.6 26 21.8C24.6 24 24.4 27 23.6 30Z', v.cabelo),
        ...concha(23.5, 17, 0.85), ...concha(39, 17, 0.8), ...concha(31.5, 15.3, 1.2), forma('M20.6 19C27 16 36 16 41.8 18.8L41.8 21.4C36 18.8 27 18.8 20.6 22Z', OURO, 2)],
      ombro: [forma(bola(22.8, 45.5, 4.7, 4.1), CONCHA, 4), risco('M22.8 48.5L22.8 42.5M20.2 48L19.5 43.5M25.4 48L26.1 43.5', CONCHA[2], 0.7)],
      arma: [forma(tubo([12, 83.5, 1.2], [12, 50, 1.2], [12, 24, 1.2]), MADEIRA, 2), forma('M12 0.5C16.5 2.5 17.8 9 17.2 16C16.8 21 14.5 25 12 26C9.5 25 7.2 21 6.8 16C6.2 9 7.5 2.5 12 0.5Z', MADEIRA, 4), chapa('M6.7 11.5L17.3 11.5L17.1 16.5L6.9 16.5Z', onda[3]), risco('M7.2 14L9.2 12.6L11 14.6L13 12.6L15 14.6L16.9 13', '#ffffff', 0.9), risco('M12 3L12 10', MADEIRA[1], 0.7), forma(bola(12, 28, 2, 1.2), CONCHA, 1)],
      braco: [forma(tubo([22.5, 46, 3], [16, 52, 2.9], [13, 56, 2.6]), v.pele, 3), forma(tubo([16.5, 51.6, 3.1], [14.2, 54.5, 2.9]), ACO, 2), mao(12, 57.5, v.pele)],
    },
  }
}
const espuma = (v: Visual): Rampa => rampaDe(mistura(v.capa[3], '#d8fff8', 0.2))

/** Tico Assobio: magro, chapéu de palha, um bem-te-vi pousado na mão e outros dois em volta. */
function tico(v: Visual): Desenho {
  const palha = rampaDe('#f2c55f')
  const colete = v.traje
  const sanhaco = rampaDe('#6fa8e0')
  return {
    comEscudo: false, passada: 1, vento: 1, pegada: [46.5, 45], ponta: [49, 36], coroa: 13,
    pecas: {
      cabelo: [forma(cachos([[18.5, 23, 4.5], [18.5, 29, 4.3], [21, 34, 3.6]]), v.cabelo, 5), risco('M15.8 23C16.5 21 18 21 19.5 22M16 29C16.8 27.3 18.3 27.3 19.5 28', v.cabelo[4], 0.8, 0.8)],
      outroBraco: [forma(tubo([22, 45.5, 2.8], [18.5, 54, 2.6], [18.5, 57, 2.6]), escuro(CREME), 3), forma(tubo([18.6, 58.5, 2], [20, 64, 1.9]), escuro(v.pele), 2), mao(20.5, 65.5, escuro(v.pele))],
      pernaDeTras: [forma('M22.5 60L29 60L28 76L23.5 76Z', escuro(v.calca), 4), forma('M24 75.5L27.5 75.5L27.7 81L24 81Z', escuro(v.pele), 2), forma('M23.5 80.5L28 80.5L31 82.5C31.8 84 30.5 84 29.5 84L23.2 84Z', escuro(COURO), 2)],
      pernaDaFrente: [forma('M29.5 60L36.5 60L36.3 76L30.8 76Z', v.calca, 4), forma('M30.3 74.3L36.8 74.3L36.8 77L30.3 77Z', rampaDe('#8a6a3e'), 1), forma('M31.5 76.8L35.5 76.8L35.8 81L31.5 81Z', v.pele, 2), forma('M31 80.3L36 80.3L40 82.5C40.8 84 39.5 84 38.5 84L31 84Z', COURO, 2)],
      tronco: [...pescoco(v), forma('M22 42C20 47 21.5 55 21.8 62.5L37.2 62.5C37.5 55 38.5 47 36.5 42Z', CREME, 5),
        forma('M22 42C19.8 47 21.2 56 20.8 64.5L28 65.5C28.5 58 27.5 50 26.5 42Z', colete, 4), forma('M36.5 42C38.7 47 37.8 56 38.3 64.5L33.5 65.5C33 58 33.5 50 33.5 42Z', colete, 3), risco('M27 55L27.4 63.5M34 55L33.9 63.5', v.friso, 0.9),
        risco('M24 43.5C28.5 50 33.5 55 38 58.5', COURO[2], 1.6), forma('M33 57.5L42 57.5L42.5 66C39.5 68 35.5 68 32.8 66Z', rampaDe('#b98a4a'), 4), forma('M32.8 57.3L42.2 57.3L41 62C38.5 63.3 36 63.3 33.8 62Z', rampaDe('#cf9f58'), 2), ...pontos(OURO[4], 0.8, [37.5, 61.8]),
        forma('M24.5 40.5C27.5 44 33 44 36.3 40.5C37.3 43.5 34.5 45.5 32 45.5L33.5 50.5L30 48.5L28 50.5L28.5 45.5C26 45 24 43 24.5 40.5Z', RUBI, 3)],
      cabeca: [...rostoAdulto(v, { boca: 'M33.4 34.3L33.4 34.3', blush: false }),
        // barba curta e a boca de quem assobia
        forma('M22.6 27.5C23 34 27.8 38.8 32.3 39.3C35 39.3 38.8 36.5 40 31.5C38.8 32.3 37.8 32 36.8 31.9C34.5 31.2 31.5 31.6 29.8 32.8C27.5 33 25.3 31 24.3 27.5Z', v.cabelo, 3), chapa(bola(34.5, 34.9, 1.9, 1.7), v.pele[2]), chapa(bola(34.7, 34.9, 1, 1.1), '#4a1420')],
      olhos: olhosDeAdulto(v), olhosFechados: olhosFechadosDeAdulto(),
      frente: [forma(cachos([[23, 23, 2.6], [26, 20.5, 2.8], [31, 19.5, 2.8], [36, 19.5, 2.7], [39.5, 21, 2.1]]), v.cabelo, 3),
        forma('M22 17.5C21.5 8.5 25.5 7 31.5 7C37.5 7 41.5 9 40.8 17.5Z', palha), risco('M25 10.5L38 10.5M24 12.5L39.5 12.5', palha[2], 0.5), forma('M21.9 13.8C27.5 11.5 35.5 11.5 40.9 13.8L40.9 17.5C35 15.7 28 15.7 21.9 17.9Z', RUBI, 2),
        forma('M10.5 21C19 13.5 43 13 51 17.5C45 22.5 22 24 10.5 21Z', palha, 3), risco('M15 20C24 16.8 39 16.3 46.5 17.8', palha[2], 0.6), ...pena(24, 15.5, 14.5, 6.5, '#4f9de0')],
      arma: [...passaro(49, 43.5, rampaDe('#8a6a3c'), '#ffd83d', 1.05), risco('M49.8 34C51.5 33.3 53 33.6 54 34.3', '#ffffff', 0.8)],
      braco: [forma(tubo([34, 45.5, 2.9], [38.5, 52, 2.8], [42, 50.5, 2.6]), CREME, 3), forma(tubo([42.5, 50, 2.1], [45.8, 46.5, 2]), v.pele, 2), mao(47, 45, v.pele), risco('M47.5 44.3L51 43.7', v.pele[3], 1.7)],
      voo: [...passaroVoando(8, 51, sanhaco, '#cfe6ff'), ...passaroVoando(54, 12, rampaDe('#e0463a'), '#ff8a6a')],
    },
  }
}

/** Ícaro Lampião: alto e estreito, casaca comprida, cartola e a vara com o lampião aceso. */
function icaro(v: Visual): Desenho {
  const casaca = rampaDe('#5a5288')
  const forro = rampaDe('#ff9d3c')
  return {
    comEscudo: false, passada: 0.9, vento: 0.8, semSombra: true, pegada: [47.5, 54], ponta: [50.5, 16], coroa: 13.5, eixos: { capa: [27, 56], tranca: [20, 32] },
    pecas: {
      capa: [forma('M20.5 54C17.5 62 14 70 11 78.5L17 77L20.5 81L28 66L30 55Z', casaca, 5), forma('M20 78.5L27.5 62L30 70L23.5 79Z', forro, 3)],
      cabelo: [forma('M21 35C17 29 17.5 19 23 16L36 14L37 26L27 36Z', v.cabelo)],
      tranca: [forma('M21.5 31C16.5 34 15 40 14.5 46C14.2 50 15.5 52.5 17.5 54C20.5 49.5 22.5 42 24 35Z', v.cabelo, 4), risco('M20 36C18 41 17.2 45 17.3 49', v.cabelo[4], 0.8, 0.7), forma('M18.5 33L23.5 35.5L22.5 38.5L17.3 36Z', forro, 2)],
      outroBraco: [forma(tubo([22.3, 45.5, 2.8], [17.5, 53, 2.7], [22, 58.5, 2.4]), escuro(casaca), 3)],
      pernaDeTras: [forma('M23.5 60L28.5 60L27.8 77L24.2 77Z', escuro(v.calca), 3), forma('M23.6 75L28.4 75L28.6 80L32 82.3C32.8 84 31.5 84 30.5 84L23.3 84Z', escuro(COURO), 3)],
      pernaDaFrente: [forma('M30 60L35.5 60L35 77L31 77Z', rampaDe('#4a4270'), 3), forma('M30.3 74.5L35.8 74.5L36 80L41 82.3C41.8 84 40.5 84 39.5 84L30.2 84Z', COURO, 3), risco('M30.8 76L35.5 76', OURO[2], 0.9)],
      tronco: [...pescoco(v), forma('M22.5 42C20.8 47 22.5 53 23 58C21.5 62.5 20 67.5 19.5 73L26.5 71L29.5 60L35.8 60C36 53 38 47 36 42Z', casaca, 5),
        forma('M27 42L35.5 42C36.5 47 35.5 54 35.8 61L31.5 64L28.5 61C28 54 26.5 47 27 42Z', forro, 4), ...pontos(OURO[4], 0.8, [31.8, 49], [31.9, 53], [32, 57]), risco('M23 73L27 71L30 60.5', v.friso, 0.9),
        forma('M22.5 41.5L27.5 40.5L31 52L26.5 48.5L24.5 49.5Z', casaca, 3), forma('M27.3 40L35.3 40L33 43.5L34.5 49L31 51.5L28.8 48L30 43.5Z', CREME, 2), forma(bola(31.5, 43, 1.5), FOGO, 1)],
      cabeca: [...rostoAdulto(v, { boca: 'M33 35.3C34 35.9 35 35.7 35.7 35.1', blush: false, sobrancelha: 1.3 }),
        // bigode de pontas viradas e cavanhaque
        forma('M34.5 32C32.5 31.3 30.5 33.8 27.8 32.8C28.8 35.3 32.3 35.3 34.5 33.8C36.3 35.2 39 34.8 40.2 32.3C38 33.3 36.5 31.3 34.5 32Z', v.cabelo, 2), forma('M32 37L36 36.8C36 39.5 35 41.5 33.5 42.5C32.3 41.5 31.8 39.5 32 37Z', v.cabelo, 2)],
      olhos: olhosDeAdulto(v), olhosFechados: olhosFechadosDeAdulto(),
      frente: [forma('M22 32C19.5 24 20.5 18 25 16.5L38 16.5C41 18 41.5 21 40.8 24C38.5 23 36.5 21.5 35.5 20C32.5 22 28 22.5 26 23C24.8 25.5 24.8 29 24 32.5Z', v.cabelo, 4),
        forma('M23.2 17.5L22 1.5C27 -0.8 35.5 -0.8 40.8 1.3L40 17.5Z', casaca), risco('M25.5 3.5L26.3 11', casaca[4], 1, 0.8), forma('M22.9 12.5C28 10.3 35.5 10.3 40.4 12.3L40.2 16.5C35 14.7 28 14.7 23.1 17Z', forro, 2),
        forma('M17 19.5C23.5 14.5 38.5 14.3 44.5 18.5C39 22 24 22.5 17 19.5Z', casaca, 3), forma('M26.5 5.5C29.3 8.5 29.5 12 27.5 14.5C24.5 15 22.8 12.5 24 10C24.7 10.7 25.7 10 26.5 5.5Z', FOGO, 2)],
      arma: [forma(tubo([49.5, 83.5, 1.1], [49.5, 50, 1.1], [50, 26, 1.1]), FERRO, 2), forma(bola(49.9, 29, 1.9, 1.3), OURO, 1),
        // vidro, fogo e a armação por cima
        forma('M45 9.5L56 9.5L54 24L47 24Z', rampaDe('#ffd76a'), 4), chapa(bola(50.5, 17.5, 4.3, 5.5), '#fff3b8', 0.8), forma('M50.5 10.5C54 14.5 53.8 18.5 51.8 21C49.5 21.7 47.2 20 47.5 17C48.5 17.8 49.8 16 50.5 10.5Z', FOGO, 2, true), risco('M50.5 9.5L50.5 11', FERRO[1], 0.8),
        forma('M43.5 10L46.5 5.5L54.5 5.5L57.5 10Z', FERRO, 2), forma('M48.5 5.5C48.5 3 52.5 3 52.5 5.5Z', FERRO, 1), forma('M46 23.3L55 23.3L53.5 26.5L47.5 26.5Z', FERRO, 1), risco('M45.2 10L47.2 23.5M55.8 10L53.8 23.5', FERRO[1], 1.2)],
      braco: [forma(tubo([34.5, 45.5, 2.9], [39.5, 53, 2.8], [44, 53.5, 2.5]), casaca, 3), forma('M42.5 50.3L45 50.5L45 56.3L42.3 56Z', forro, 2), mao(47.8, 54, CREME)],
    },
  }
}

/** Selma Espelho: rainha do bloco, leque de plumas nas costas, saia de babados e o espelho oval. */
function selma(v: Visual): Desenho {
  const rosa = v.traje
  const agua = rampaDe('#4fcfc6')
  const raiz = [26, 50] as const
  const leque = ([[-1, 47, 1], [-1.5, 35.5, 0], [1, 24.5, 2], [6, 15, 1], [13, 7.5, 0], [20.5, 2, 2], [30, -0.5, 1], [39.5, 1, 0], [48, 6, 2]] as const).flatMap(([x, y, c]) => pena(raiz[0], raiz[1], x, y, ['#ff6fb5', '#ffd05a', '#4fcfc6'][c]!))
  return {
    comEscudo: false, costasNoRetrato: true, passada: 0.6, vento: 0.35, pegada: [46, 54], ponta: [52, 33], coroa: 14.5,
    pecas: {
      capa: leque,
      cabelo: [forma(cachos([[18.5, 21, 5.3], [16.5, 28.5, 5.3], [18.5, 36, 4.8], [22, 41, 3.8], [23, 14.5, 5.5], [30, 12, 5.8], [37, 13.8, 5.2], [41, 19, 3.8]]), v.cabelo, 6), risco('M14 21C14.8 19 16.5 18.5 18 19M12.8 28.5C13.8 26.5 15.5 26.3 17 27.2M15.5 36C16.5 34.5 18 34.3 19.5 35', v.cabelo[4], 0.8, 0.8)],
      outroBraco: [forma(tubo([22.3, 45.5, 2.5], [16.5, 52.5, 2.3]), escuro(v.pele), 3), forma(tubo([16.5, 52.5, 2.4], [19.5, 58, 2.2], [21.5, 59, 2]), escuro(agua), 2)],
      pernaDeTras: [forma('M22.5 79L27 79L31 82.5C31.5 84 30.5 84 29.5 84L27 83L23.5 84Z', escuro(OURO), 2)],
      pernaDaFrente: [forma('M31.5 62L37 62L36.5 74L35.5 80L32.5 80Z', v.pele, 3), forma('M32 78.5L36 78.5L41 82.5C41.5 84 40.5 84 39.5 84L36.5 83L33 84Z', OURO, 2)],
      tronco: [...pescoco(v),
        // babados em três cores, abertos na frente
        forma('M22.5 58C17 65 13 73 11.5 81C17 83.5 25 83 31 79.5C31.5 73 33 67 36.5 61Z', rampaDe('#ffc23d'), 5), forma('M22.5 58C17.5 63.5 14.5 69.5 13 75.5C19 78 26.5 77 31.5 73.5C32.5 69 34 65 36.5 61Z', agua, 5), forma('M22.5 57C18.5 61 16 65.5 15 70C20.5 72 28 71 33 67.5C34.5 65 36.5 63 37.8 61L36 57Z', rosa, 5),
        risco('M15.6 68.6C21 70.4 28 69.4 32.8 66.3M13.6 74.2C19.5 76.3 26.5 75.4 31.3 72.2', '#fff3d6', 0.9),
        forma('M23 43.5C21.5 48 23.5 53 23 59L36.5 59C36 53 38 48 36.3 43.5C33.5 46 31.5 46 30 44.5C28 46 25.5 46 23 43.5Z', rosa, 5),
        ...pontos(OURO[4], 0.7, [25.5, 49], [28.5, 48.5], [31.5, 48.5], [34.5, 49], [27, 52], [30, 52], [33, 52], [28.5, 55.3], [31.5, 55.3]), forma('M22.8 57L36.7 57L37.3 60.5L22.3 60.5Z', OURO, 2), forma(bola(30, 58.7, 1.7), RUBI, 1),
        forma('M25 40.5C28 44 33 44 36 40.5L36.5 43C33 46.5 28 46.5 24.5 43Z', OURO, 2), ...pontos(agua[3], 0.9, [28, 44], [30.7, 44.8], [33.3, 44])],
      cabeca: [...rostoAdulto(v, { boca: SORRISO }), chapa('M31.2 34.2C32.3 33.5 33.3 33.6 33.8 33.9C34.5 33.5 35.3 33.3 36 33.8C35.2 36 32.5 36.2 31.2 34.2Z', '#c22a5c'),
        // meia máscara só de um lado
        forma('M33.9 22.8C36 20.8 39.5 20.6 41.8 21.8C42.6 27.5 40.6 31.5 37.4 31C34.5 30.3 33.3 26.5 33.9 22.8Z', CREME, 2), risco('M34.6 23.5C36.5 21.9 39.3 21.7 41.2 22.6', OURO[2], 0.8), ...pontos(OURO[3], 0.6, [25, 30.5], [26.3, 31.7], [27.9, 32.2]), risco('M21.3 32.5L21.3 36', OURO[3], 1.6)],
      olhos: olhosDeAdulto(v, '#4fcfc6'), olhosFechados: olhosFechadosDeAdulto(),
      frente: [forma(cachos([[22, 23.4, 3], [24, 18.6, 3.9], [29, 16, 4.2], [34.6, 15.8, 4], [39.4, 18.8, 2.9]]), v.cabelo, 4), risco('M22 18C22.5 16 24.5 15.8 25.5 16.8M27.5 14.8C28.5 13.3 30.5 13.5 31.3 14.8', v.cabelo[4], 0.8, 0.8),
        forma('M20.8 19.5C24.5 17 28 16 30 15.8L32.5 9.5L35 15.8C38 16.2 40 17.3 41.8 19L41.8 21.5C36 18.8 27 18.8 20.6 22.5Z', OURO, 2), forma(bola(32.5, 16.3, 1.7), RUBI, 2), ...pontos(agua[3], 0.8, [26.5, 18.4], [38.2, 18.4])],
      arma: [forma(tubo([45, 58.5, 1.2], [46.5, 51, 1.2], [49.5, 43, 1.3]), OURO, 2), forma(bola(52.5, 32, 9.3, 12.2), OURO, 4), forma(bola(52.5, 32, 7, 9.8), rampaDe('#b9a4f5'), 5),
        // o reflexo dela, que vive do outro lado
        chapa('M47.5 38C47.8 34.5 50 33.8 50.3 32C48 30.5 48.3 26.5 51.3 25.7C54.5 25 56.5 28 55.3 30.5C54.7 32 54.3 32.5 54.6 33.7C56.8 34.5 57.5 36 57.6 38C55.5 42.5 49.8 42.5 47.5 38Z', '#7d5fd0', 0.75), risco('M47.3 31.5L52 24.5M55.5 38.5L58 34.5', '#ffffff', 1.2, 0.85),
        ...([[52.5, 19.5], [61.8, 32], [43.2, 32], [52.5, 44.3]] as const).map(([x, y]) => forma(bola(x, y, 1.7), RUBI, 1))],
      braco: [forma(tubo([34.5, 45.5, 2.6], [38.5, 53, 2.4]), v.pele, 3), forma(tubo([38, 52, 2.6], [40.5, 55, 2.5], [44.5, 54.5, 2.2]), agua, 3), mao(46, 54.2, agua)],
    },
  }
}

const DESENHOS: Record<HeroiId, (v: Visual) => Desenho> = { quiteria, zuri, tico, icaro, selma }

export function moldeDoProfessor(id: HeroiId, v: Visual): Molde {
  const { coroa: altura, pecas, eixos, ...d } = DESENHOS[id](v)
  const frente = [...pecas.frente!, ...(v.mestre ? coroa(altura) : [])]
  // Conta também as plumas das costas, para a barra de vida não passar na frente delas.
  const topo = PES[1] - 4 - medir([...frente, ...(pecas.capa ?? [])]).y
  return { ...d, topo, pecas: { ...pecas, frente } satisfies Pecas, pes: PES, escala: ESCALA, eixos: { ...EIXOS, ...eixos }, alto: medir(frente).y }
}
