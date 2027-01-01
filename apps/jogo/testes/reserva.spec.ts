import { criarAluno, criarSorte } from '@boitata/combate'
import { abrirCom, expect, irPara, partida, test } from './apoio'

test('a Soneca conta quem subiu na reserva, e a aba Alunos explica a regra', async ({ page }) => {
  const base = partida({ maiorAndar: 8, parada: 8, ultimaVez: Date.now() - 8 * 3600_000 })
  const extras = [91, 92].map((n) => ({ ...criarAluno(`aluno-${n}`, 'ilusao', 1, criarSorte(n)), nome: `Calouro ${n}` }))
  await abrirCom(page, { ...base, alunos: [...base.alunos, ...extras] })
  const aviso = page.getByRole('alertdialog')
  await expect(aviso.getByLabel('Quem subiu de nível')).toContainText('2 pessoas da reserva também subiram.')
  await expect(aviso.getByRole('button', { name: 'Continuar' })).toBeInViewport()
  if (process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/soneca-${test.info().project.name}.png` })
  await aviso.getByRole('button', { name: 'Continuar' }).click()
  await irPara(page, 'Alunos')
  const reserva = page.getByRole('region', { name: 'Reserva' })
  await expect(reserva).toContainText('Quem espera aqui ganha metade da experiência do grupo.')
  await reserva.scrollIntoViewIfNeeded()
  if (process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/reserva-${test.info().project.name}.png` })
})
