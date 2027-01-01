import { StrictMode, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'sonner'
import { menosAnimacao, useAnimacao } from '@/utility/animacao'
import App from './App'
import './index.css'

// Antes do primeiro desenho, para nada se mexer à toa; depois, a cada troca nos Ajustes ou no sistema.
const marcar = () => document.documentElement.toggleAttribute('data-menos-animacao', menosAnimacao())
marcar()
useAnimacao.subscribe(marcar)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* Embaixo, acima da navegação do celular, para não cobrir a batalha. */}
    <Toaster theme="dark" position="bottom-right" expand visibleToasts={2} mobileOffset={{ bottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
      style={{ fontFamily: 'inherit', '--normal-bg': '#1b3f46', '--normal-text': '#eef6f1', '--normal-border': '#7a4a30' } as CSSProperties}
      toastOptions={{ classNames: { toast: 'border-2!', description: 'text-[#c9dcd8]!' }, actionButtonStyle: { background: '#ff8163', color: '#2b0d05' } }} />
  </StrictMode>,
)
