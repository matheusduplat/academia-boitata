import { chaveDoJogo, jogadorDaAba } from './jogador'

/** O progresso como está guardado no navegador, para quando o jogo não abre. */
export const textoGuardado = () => localStorage.getItem(chaveDoJogo(jogadorDaAba() ?? ''))

/** Baixa o progresso em um arquivo, para levar a outro navegador ou aparelho. */
export function baixarCopia(texto: string) {
  // Alguns sinais não podem entrar em nome de arquivo.
  const jogador = (jogadorDaAba() ?? 'jogador').replace(/[\\/:*?"<>|\s]+/g, '-')
  // Na Suécia, a data já se escreve como AAAA-MM-DD.
  const dia = new Date().toLocaleDateString('sv-SE')
  const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }))
  Object.assign(document.createElement('a'), { href: url, download: `academia-boitata-${jogador}-${dia}.json` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
