
// Theme configuration (customize colors, radii, timings)
// Use hex codes exclusively as requested
(function applyTheme() {
  const theme = {
    primary: '#7c3aed',
    primaryStrong: '#6d28d9',
    primarySoft: '#a78bfa',
    background: '#0a0a0a',
    surface: '#101010',
    border: '#1a1a1a',
    text: '#e5e7eb',
    muted: '#9ca3af',
    success: '#22c55e',
    error: '#ef4444',
    radiusLg: '16px',
    radiusMd: '12px',
    radiusSm: '8px',
    inputHeight: '56px',
    buttonHeight: '56px',
    transitionFast: '120ms',
    transitionSlow: '320ms'
  };

  const root = document.documentElement;
  root.style.setProperty('--color-primary', theme.primary);
  root.style.setProperty('--color-primary-strong', theme.primaryStrong);
  root.style.setProperty('--color-primary-soft', theme.primarySoft);
  root.style.setProperty('--color-bg', theme.background);
  root.style.setProperty('--color-surface', theme.surface);
  root.style.setProperty('--color-border', theme.border);
  root.style.setProperty('--color-text', theme.text);
  root.style.setProperty('--color-muted', theme.muted);
  root.style.setProperty('--color-success', theme.success);
  root.style.setProperty('--color-error', theme.error);
  root.style.setProperty('--radius-lg', theme.radiusLg);
  root.style.setProperty('--radius-md', theme.radiusMd);
  root.style.setProperty('--radius-sm', theme.radiusSm);
  root.style.setProperty('--input-height', theme.inputHeight);
  root.style.setProperty('--button-height', theme.buttonHeight);
  root.style.setProperty('--transition-fast', theme.transitionFast);
  root.style.setProperty('--transition-slow', theme.transitionSlow);
})();


