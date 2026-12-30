import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'inpsrcl/styles.css';
import { ThemeProvider, ToastProvider } from 'inpsrcl';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider
      defaultMode="light"
      applyToRoot
      tokens={{
        colors: {
          accent: '#0f766e',
          accentHover: '#115e59',
          accentActive: '#134e4a',
          accentSubtle: '#f0fdfa',
          focusRing: '#0d9488',
        },
        radii: {
          md: '0.5rem',
          lg: '0.75rem',
        },
        typography: {
          fontFamily: {
            sans: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
            mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
          },
        },
      }}
    >
      <ToastProvider placement="bottom-right" maxVisible={4}>
        <App />
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>
);
