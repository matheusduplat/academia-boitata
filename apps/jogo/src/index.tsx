import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Avisos } from '@/components/Avisos'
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
    <Avisos />
  </StrictMode>,
)
