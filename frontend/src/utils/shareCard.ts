import { cssColor } from '../context/ThemeContext';

export interface ShareCardData {
  mode: string; // e.g. "Daily Challenge", "DBMS quiz", "Mock interview"
  subtitle: string; // e.g. "Java · Exceptions"
  score: string; // e.g. "80/100" or "12/15"
  detail: string; // e.g. "Level 3: Advanced" or "Accuracy 80% · 11m 20s"
  name: string;
}

export const siteUrl = (): string => window.location.origin;

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

// Draws a 1200x630 result card (the size social sites use for link previews)
// in the current theme's colours and returns it as a PNG blob.
export const renderShareCard = async (data: ShareCardData): Promise<Blob> => {
  await document.fonts?.ready;
  const W = 1200;
  const H = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const bg = cssColor('--c-ink');
  const panel = cssColor('--c-panel');
  const accent = cssColor('--c-sky-400');
  const text = cssColor('--c-white');
  const muted = cssColor('--c-slate-400');
  const line = cssColor('--c-white', 0.08);
  const sans = 'Geist, system-ui, sans-serif';
  const mono = '"Geist Mono", ui-monospace, monospace';

  // Background with a faint grid and an accent glow
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = cssColor('--c-white', 0.04);
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(W - 160, 80, 0, W - 160, 80, 520);
  glow.addColorStop(0, cssColor('--c-glow', 0.22));
  glow.addColorStop(1, cssColor('--c-glow', 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Card
  roundRect(ctx, 56, 56, W - 112, H - 112, 18);
  ctx.fillStyle = panel;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.stroke();

  // Brand mark: Q on an accent tile
  roundRect(ctx, 104, 100, 52, 52, 12);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.strokeStyle = bg;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(128, 124, 11.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(134, 130);
  ctx.lineTo(144, 140);
  ctx.stroke();
  ctx.fillStyle = text;
  ctx.font = `600 30px ${sans}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('Quiz Worthy', 174, 127);

  // Mode label
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = accent;
  ctx.fillRect(104, 222, 10, 10);
  ctx.fillStyle = muted;
  ctx.font = `500 22px ${mono}`;
  ctx.fillText(data.mode.toUpperCase(), 128, 233);
  ctx.fillStyle = text;
  ctx.font = `600 40px ${sans}`;
  ctx.fillText(data.subtitle, 104, 292, 640);

  // Score
  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = `600 132px ${mono}`;
  ctx.fillText(data.score, W - 104, 330);
  ctx.fillStyle = muted;
  ctx.font = `500 24px ${mono}`;
  ctx.fillText(data.detail, W - 104, 380, 520);
  ctx.textAlign = 'left';

  // Footer
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(104, 462.5);
  ctx.lineTo(W - 104, 462.5);
  ctx.stroke();
  ctx.fillStyle = text;
  ctx.font = `500 26px ${sans}`;
  ctx.fillText(data.name, 104, 520, 560);
  ctx.fillStyle = muted;
  ctx.font = `400 20px ${sans}`;
  ctx.fillText(new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), 104, 550);
  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = `500 22px ${mono}`;
  ctx.fillText(siteUrl().replace(/^https?:\/\//, ''), W - 104, 535);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not create image'))), 'image/png')
  );
};
