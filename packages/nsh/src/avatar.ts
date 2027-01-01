// Marble geometry and transforms adapted from boring-avatars 2.0.4 (MIT).
// See ../boring-avatars-LICENSE.txt. Keep the same seed and palette on both renderers.
import { avatarColors } from './tokens';

const shapes = [
  'M32.414 59.35L50.376 70.5H72.5v-71H33.728L26.5 13.381l19.057 27.08L32.414 59.35z',
  'M22.216 24L0 46.75l14.108 38.129L78 86l-3.081-59.276-22.378 4.005 12.972 20.186-23.35 27.395L22.215 24z',
];

export function marble(name: string, colors?: string[]) {
  const seed = name.trim().replaceAll(/[\s"'()#\\]+/g, '_');
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  hash = Math.abs(hash);
  const palette = colors?.length ? colors : avatarColors;
  const color = (index: number) => {
    const value = palette[(hash + index) % palette.length];
    return /^[\w#.,%() -]+$/.test(value) ? value : avatarColors[index];
  };
  const scale = 1.2 + ((hash * 3) % 4) / 10;
  const layers = shapes.map((path, i) => {
    const n = hash * (i + 2);
    const sign = (position: number) => (Math.floor(n / position) % 2 === 0 ? -1 : 1);
    const x = sign(10) * (n % 8);
    const y = sign(100) * (n % 8);
    const rotate = sign(10) * (n % 360);
    const blend = i === 1 ? 'style="mix-blend-mode:overlay"' : '';
    return `<path d="${path}" fill="${color(i + 1)}" transform="translate(${x} ${y}) rotate(${rotate} 40 40) scale(${scale})" filter="url(#blur)" ${blend}/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
    <defs><filter id="blur" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="7"/></filter></defs>
    <rect width="80" height="80" fill="${color(0)}"/>${layers.join('')}</svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
