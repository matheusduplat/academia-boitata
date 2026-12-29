import { NOME_RUNA, type Runa } from '@boitata/combate'
import { Droplet, Flame, Leaf, Moon, Wind } from 'lucide-react'
import { COR_ELEMENTO } from '@/utility/enumsAndObject/visual'

const ICONE = { fogo: Flame, agua: Droplet, vento: Wind, vida: Leaf, sombra: Moon }

export function IconeRuna({ runa, className = 'size-5' }: { runa: Runa; className?: string }) {
  const Icone = ICONE[runa]
  return <Icone className={className} style={{ color: COR_ELEMENTO[runa] }} role="img" aria-label={NOME_RUNA[runa]} />
}
