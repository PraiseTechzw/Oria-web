export interface ShareCardStyle {
  id: string;
  label: string;
  bgTop: string;
  bgBottom: string;
  glow: string;
  text: string;
  accent: string;
  subtle: string;
}

export interface ShareCardRatio {
  id: string;
  label: string;
  width: number;
  height: number;
  cssAspect: string;
}

export const SHARE_CARD_STYLES: ShareCardStyle[] = [
  { id: 'ivory', label: 'Ivory', bgTop: '#f6f2e9', bgBottom: '#e5ddd0', glow: '#ffffff', text: '#23201c', accent: '#9c7638', subtle: '#6e655a' },
  { id: 'sepia', label: 'Parchment', bgTop: '#f7ecd5', bgBottom: '#e1cca3', glow: '#fff8e8', text: '#33261a', accent: '#8c5b27', subtle: '#725a42' },
  { id: 'dawn', label: 'Dawn', bgTop: '#fbf0de', bgBottom: '#ebd0ae', glow: '#fff6e4', text: '#3a2818', accent: '#a46a28', subtle: '#7a5d41' },
  { id: 'sanctuary', label: 'Sanctuary', bgTop: '#1d2d44', bgBottom: '#0e1726', glow: '#2c4568', text: '#f2ede4', accent: '#d9b468', subtle: '#9eadbf' },
  { id: 'olive', label: 'Olive', bgTop: '#2a3429', bgBottom: '#181f17', glow: '#3c4d3b', text: '#f1eee6', accent: '#cdb172', subtle: '#a3ae9f' },
  { id: 'obsidian', label: 'Gold Night', bgTop: '#121418', bgBottom: '#040506', glow: '#25211b', text: '#f4efe6', accent: '#d9b266', subtle: '#9b9488' },
];

export const SHARE_CARD_RATIOS: ShareCardRatio[] = [
  { id: 'portrait', label: 'Post 4:5', width: 1080, height: 1350, cssAspect: '4 / 5' },
  { id: 'square', label: 'Square 1:1', width: 1080, height: 1080, cssAspect: '1 / 1' },
  { id: 'story', label: 'Story 9:16', width: 1080, height: 1920, cssAspect: '9 / 16' },
];

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function downloadShareCardPng(
  quote: string,
  reference: string,
  translationCode: string,
  style: ShareCardStyle,
  ratio: ShareCardRatio
): void {
  const canvas = document.createElement('canvas');
  canvas.width = ratio.width;
  canvas.height = ratio.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, ratio.height);
  grad.addColorStop(0, style.bgTop);
  grad.addColorStop(1, style.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ratio.width, ratio.height);

  // Soft radial light bloom
  const rad = ctx.createRadialGradient(
    ratio.width * 0.5,
    ratio.height * 0.34,
    0,
    ratio.width * 0.5,
    ratio.height * 0.34,
    ratio.width * 0.72
  );
  rad.addColorStop(0, `${style.glow}66`);
  rad.addColorStop(1, `${style.glow}00`);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, ratio.width, ratio.height);

  // Hairline editorial frame
  const inset = 64;
  ctx.strokeStyle = `${style.accent}55`;
  ctx.lineWidth = 2;
  ctx.strokeRect(inset, inset, ratio.width - inset * 2, ratio.height - inset * 2);

  // Top brand mark
  ctx.fillStyle = style.accent;
  ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('O R I A', ratio.width / 2, inset + 92);

  // Quote text
  const cleaned = quote.trim().replace(/^[“"]+|[”"]+$/g, '');
  const maxWidth = ratio.width - 210;
  const fontSize = cleaned.length > 220 ? 44 : cleaned.length > 140 ? 52 : 62;
  const lineHeight = Math.round(fontSize * 1.48);
  ctx.font = `500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = style.text;
  const lines = wrapText(ctx, `“${cleaned}”`, maxWidth);
  const totalHeight = lines.length * lineHeight;
  let y = ratio.height / 2 - totalHeight / 2 + fontSize * 0.25;
  for (const line of lines) {
    ctx.fillText(line, ratio.width / 2, y);
    y += lineHeight;
  }

  // Divider accent bar
  ctx.fillStyle = style.accent;
  ctx.fillRect(ratio.width / 2 - 42, y + 18, 84, 3);

  // Reference
  ctx.font = '600 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = style.subtle;
  ctx.fillText(`${reference}  ·  ${translationCode.toUpperCase()}`, ratio.width / 2, y + 84);

  // Footer
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = `${style.subtle}aa`;
  ctx.fillText('ORIA Bible Sanctuary', ratio.width / 2, ratio.height - inset - 54);

  const link = document.createElement('a');
  link.download = `ORIA-${reference.replace(/[^A-Za-z0-9]+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
