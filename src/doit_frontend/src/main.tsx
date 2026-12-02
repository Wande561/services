import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/account.css'
import './styles/marketplace.css'
import './styles/mobile.css'
import './styles/support-assistant.css'
import './styles/workspace.css'
import './styles/warm-theme.css'
import App from './App'
import { ThemeProvider } from './contexts/ThemeContext'

createRoot(document.getElementById('root')!).render(
  <ThemeProvider><App /></ThemeProvider>,
)

import './styles/provider-home.css';
import './styles/typography.css';
import './styles/warm-fixes.css';
import './styles/blue-theme.css';
import './styles/dark-theme.css';
