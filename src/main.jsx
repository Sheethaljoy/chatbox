import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

async function start() {
  if (import.meta.env.DEV) {
    try {
      const { startWorker } = await import('./mocks/browser')
      await startWorker()
    } catch (error) {
    }
  }

  const root = createRoot(document.getElementById('root'))
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}

start()
