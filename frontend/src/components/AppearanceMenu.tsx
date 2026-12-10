import React, { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { THEMES, ThemeName, useTheme } from '../context/ThemeContext';

// Swatch colours for each theme preview (background, card, accent).
const SWATCH: Record<ThemeName, [string, string, string]> = {
  lime: ['#070908', '#1e2220', '#c8f135'],
  dark: ['#000000', '#222222', '#ececec'],
  light: ['#f4f5f0', '#dde0d7', '#4d7c0f'],
};

const Toggle: React.FC<{ label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }> = ({
  label,
  hint,
  checked,
  onChange,
}) => (
  <label className="flex items-center justify-between gap-3 py-2 cursor-pointer">
    <span>
      <span className="block text-sm text-slate-100">{label}</span>
      <span className="block text-[11px] text-slate-500">{hint}</span>
    </span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-9 h-5 rounded-full border transition-colors flex-shrink-0 ${
        checked ? 'bg-sky-400 border-sky-400' : 'bg-white/[0.06] border-white/15'
      }`}
    >
      <span
        className={`absolute top-0.5 w-3.5 h-3.5 rounded-full transition-all ${
          checked ? 'left-[18px] bg-ink' : 'left-0.5 bg-slate-400'
        }`}
      />
    </button>
  </label>
);

// Theme (Lime / Dark / Light) and accessibility settings.
// `inline` renders the panel directly (mobile menu); otherwise it's a popover.
export const AppearanceMenu: React.FC<{ inline?: boolean }> = ({ inline = false }) => {
  const { theme, setTheme, textSize, setTextSize, reduceMotion, setReduceMotion } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close the popover on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const panel = (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-slate-500">Theme</p>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Colour theme">
          {THEMES.map((t) => {
            const [bg, card, accent] = SWATCH[t.id];
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={active}
                title={t.description}
                onClick={() => setTheme(t.id)}
                className={`p-1.5 rounded-lg border text-left transition-colors ${
                  active ? 'border-sky-400 bg-sky-400/10' : 'border-white/10 hover:border-white/25'
                }`}
              >
                <span className="block h-9 rounded-md relative overflow-hidden border border-black/10" style={{ background: bg }}>
                  <span className="absolute left-1.5 top-1.5 right-4 h-2 rounded-sm" style={{ background: card }} />
                  <span className="absolute left-1.5 bottom-1.5 w-5 h-2 rounded-sm" style={{ background: accent }} />
                </span>
                <span className="mt-1.5 flex items-center justify-between text-xs text-slate-200">
                  {t.label}
                  {active && <Check className="w-3.5 h-3.5 text-sky-400" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="border-t border-white/[0.06] pt-2">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-slate-500 pt-1">Accessibility</p>
        <Toggle
          label="Larger text"
          hint="Increase text size across the site"
          checked={textSize === 'large'}
          onChange={(v) => setTextSize(v ? 'large' : 'normal')}
        />
        <Toggle
          label="Reduce motion"
          hint="Turn off animations and transitions"
          checked={reduceMotion}
          onChange={setReduceMotion}
        />
      </div>
    </div>
  );

  if (inline) {
    return <div className="px-3 py-3 rounded-lg border border-white/[0.06]">{panel}</div>;
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Appearance settings"
        title="Appearance"
        className={`p-1.5 rounded-md transition ${open ? 'text-white bg-white/[0.06]' : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'}`}
      >
        <Palette className="w-4 h-4" />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Appearance"
          className="absolute right-0 mt-2 w-72 p-4 rounded-xl border border-white/10 bg-panel shadow-elevated z-50 animate-fade-in"
        >
          {panel}
        </div>
      )}
    </div>
  );
};

export default AppearanceMenu;
