import { StrictMode } from 'react' // só em desenvolvimento: corre renders/efeitos 2x para apanhar bugs (no build não faz nada)
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // ativa o React Router: lê o URL do browser para escolher a página (tem de envolver a app toda)
import 'remixicon/fonts/remixicon.css'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from './context/ThemeContext.tsx'
import { AuthProvider } from './context/AuthContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
