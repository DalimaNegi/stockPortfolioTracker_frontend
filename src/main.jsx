import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthHandler } from './contexts/AuthHandler.jsx'
import { PortfolioProvider } from './contexts/PortfolioContext.jsx';



createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthHandler>
      <PortfolioProvider>
        <App />
      </PortfolioProvider>
    </AuthHandler>
  </StrictMode>,
)
