import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import 'inpsrcl/styles.css';
import { ThemeProvider, ToastProvider, type ThemeMode } from 'inpsrcl';
import App from './App.tsx';
import './index.css';

const THEME_STORAGE_KEY = 'inpsrcl-demos-theme-v1';

function getInitialMode(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted iframes.
  }
  return 'light';
}

function Root() {
  const [mode, setMode] = useState<ThemeMode>(getInitialMode);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage access errors.
    }
  }, [mode]);

  const isDark = mode === 'dark' || (mode === 'system' && systemDark);

  return (
    <ThemeProvider
      mode={mode}
      onModeChange={setMode}
      applyToRoot
      tokens={{
        colors: isDark
          ? {
              bg: '#0B0F17',
              bgSubtle: '#121824',
              surface: '#121824',
              surfaceRaised: '#172030',
              surfaceInteractive: '#1C2638',
              border: '#222B3B',
              borderStrong: '#334155',
              text: '#F1F5F9',
              muted: '#94A3B8',
              accent: '#2563EB',
              accentHover: '#3B82F6',
              accentActive: '#1D4ED8',
              accentSubtle: 'rgba(59, 130, 246, 0.16)',
              accentContrast: '#FFFFFF',
              focusRing: '#60A5FA',
            }
          : {
              bg: '#F7F8FA',
              bgSubtle: '#EFF2F6',
              surface: '#FFFFFF',
              surfaceRaised: '#FFFFFF',
              surfaceInteractive: '#F1F5F9',
              border: '#E2E6ED',
              borderStrong: '#CBD5E1',
              text: '#0F172A',
              muted: '#5B6472',
              accent: '#1D4ED8',
              accentHover: '#1E40AF',
              accentActive: '#1E3A8A',
              accentSubtle: '#EFF6FF',
              accentContrast: '#FFFFFF',
              focusRing: '#2563EB',
            },
        typography: {
          fontFamily: {
            sans: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
            mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
          },
        },
        radii: {
          md: '0.5rem',
          lg: '0.75rem',
        },
      }}
    >
      <ToastProvider placement="bottom-right" maxVisible={4}>
        <App />
      </ToastProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
