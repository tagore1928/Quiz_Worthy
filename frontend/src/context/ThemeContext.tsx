import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeName = 'lime' | 'dark' | 'light';
export type TextSize = 'normal' | 'large';

export const THEMES: { id: ThemeName; label: string; description: string }[] = [
  { id: 'light', label: 'Light', description: 'Pale, easy on bright screens' },
  { id: 'lime', label: 'Lime', description: 'Graphite with a lime accent' },
  { id: 'dark', label: 'Dark', description: 'Pure black, monochrome' },
];

// Storage keys are also read by the inline script in index.html, which applies
// the saved theme before React loads to avoid a flash of the wrong colours.
const KEYS = { theme: 'qw-theme', text: 'qw-text-size', motion: 'qw-reduce-motion' };

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked (private mode); the setting still applies for this visit.
  }
};

interface ThemeContextValue {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  reduceMotion: boolean;
  setReduceMotion: (reduce: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeName>(() => {
    const saved = read(KEYS.theme);
    return saved === 'lime' || saved === 'dark' ? saved : 'light';
  });
  const [textSize, setTextSize] = useState<TextSize>(() => (read(KEYS.text) === 'large' ? 'large' : 'normal'));
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => read(KEYS.motion) === 'true');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', cssColor('--c-ink'));
    write(KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.text = textSize;
    write(KEYS.text, textSize);
  }, [textSize]);

  useEffect(() => {
    if (reduceMotion) document.documentElement.dataset.motion = 'reduce';
    else delete document.documentElement.dataset.motion;
    write(KEYS.motion, String(reduceMotion));
  }, [reduceMotion]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, textSize, setTextSize, reduceMotion, setReduceMotion }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};

// Resolves a theme colour variable (e.g. "--c-sky-400") to a CSS colour string,
// for places that need a literal colour: charts, canvas drawing and confetti.
export const cssColor = (variable: string, alpha = 1): string => {
  const channels = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  if (!channels) return alpha === 1 ? '#000000' : `rgba(0, 0, 0, ${alpha})`;
  const [r, g, b] = channels.split(/\s+/).map(Number);
  return alpha === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
};
