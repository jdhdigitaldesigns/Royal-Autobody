// Generates the PLACEHOLDER photos for the sample cars (20 per car).
// Real photos uploaded by the client will replace these.
import type { Vehicle, BodyType } from '../data/vehicles';

export const PHOTO_LABELS = [
  'Front 3/4 – Driver side', 'Driver side', 'Rear 3/4 – Driver side', 'Rear',
  'Passenger side', 'Front', 'Front 3/4 – Passenger side', 'Dashboard',
  'Steering wheel', 'Gauge cluster', 'Touchscreen', 'Front seats',
  'Rear seats', 'Cargo area', 'Engine bay', 'Wheel & tire',
  'Headlight', 'Taillight', 'Odometer', 'Keys & window sticker',
];

const EXTERIOR = new Set([0, 1, 2, 3, 4, 5, 6, 15, 16, 17]);
const MIRRORED = new Set([4, 6]);

// Side profiles facing left, in an 800 x 500 box. [body, ...windows]
const PROFILES: Record<BodyType, string[]> = {
  Sedan: [
    'M110,360 L110,320 Q115,290 160,282 L260,270 Q300,215 360,205 L500,205 Q560,210 610,268 L690,282 Q715,290 715,320 L715,360 Z',
    'M285,268 Q320,222 365,218 L430,218 L430,268 Z',
    'M445,218 L495,218 Q545,222 585,268 L445,268 Z',
  ],
  Coupe: [
    'M105,360 L105,322 Q110,294 160,286 L290,272 Q340,222 400,214 L470,214 Q540,222 625,276 L695,286 Q718,294 718,322 L718,360 Z',
    'M318,270 Q350,232 400,226 L455,226 L455,270 Z',
    'M468,226 Q525,232 590,272 L468,272 Z',
  ],
  Truck: [
    'M100,360 L100,300 Q105,280 140,275 L250,268 L280,195 Q285,185 300,185 L430,185 L440,270 L720,270 L720,360 Z',
    'M290,262 L310,200 L360,200 L360,262 Z',
    'M372,200 L422,200 L428,262 L372,262 Z',
  ],
  SUV: [
    'M100,360 L100,300 Q105,278 150,272 L240,262 Q275,190 320,180 L650,180 Q685,182 695,230 L710,280 Q715,300 715,360 Z',
    'M265,258 Q295,198 330,195 L430,195 L430,258 Z',
    'M445,195 L560,195 L560,258 L445,258 Z',
    'M572,195 L645,195 Q670,200 680,258 L572,258 Z',
  ],
  'Van/Minivan': [
    'M95,360 L95,290 Q100,265 140,255 L210,240 Q250,170 300,160 L670,160 Q700,162 705,200 L712,300 L712,360 Z',
    'M235,236 Q265,180 305,176 L400,176 L400,236 Z',
    'M415,176 L545,176 L545,236 L415,236 Z',
    'M560,176 L665,176 Q685,180 690,236 L560,236 Z',
  ],
  Hatchback: [
    'M130,360 L130,315 Q135,288 175,280 L260,270 Q300,212 355,205 L560,205 Q610,210 640,260 L680,285 L680,360 Z',
    'M285,266 Q320,220 360,218 L440,218 L440,266 Z',
    'M455,218 L555,218 Q595,222 620,266 L455,266 Z',
  ],
  Convertible: [
    'M110,360 L110,320 Q115,292 160,285 L300,276 L360,225 L372,228 L330,276 L690,282 Q715,290 715,320 L715,360 Z',
    'M420,276 Q430,250 455,248 Q478,250 482,276 Z',
  ],
  Wagon: [
    'M105,360 L105,318 Q110,290 155,282 L255,270 Q295,212 350,205 L640,205 Q680,208 700,262 L712,290 L712,360 Z',
    'M280,266 Q315,220 355,218 L430,218 L430,266 Z',
    'M445,218 L540,218 L540,266 L445,266 Z',
    'M552,218 L635,218 Q665,222 680,266 L552,266 Z',
  ],
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function wheel(cx: number) {
  return `<circle cx="${cx}" cy="362" r="54" fill="#111"/><circle cx="${cx}" cy="362" r="30" fill="#9aa0a6"/><circle cx="${cx}" cy="362" r="9" fill="#444"/>`;
}

function exterior(v: Vehicle, index: number) {
  const [body, ...windows] = PROFILES[v.body];
  const flip = MIRRORED.has(index) ? ' transform="translate(800,0) scale(-1,1)"' : '';
  const zoom =
    index === 15 ? ' transform="translate(-260,-420) scale(2.2)"'
    : index === 16 ? ' transform="translate(-120,-380) scale(2)"'
    : index === 17 ? ' transform="translate(-1000,-380) scale(2)"'
    : '';
  return `
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe6ee"/><stop offset="1" stop-color="#f6f7f9"/></linearGradient></defs>
  <rect width="800" height="500" fill="url(#sky)"/>
  <rect y="400" width="800" height="100" fill="#c9cdd2"/>
  <ellipse cx="410" cy="414" rx="330" ry="16" fill="#000" opacity=".18"/>
  <g${zoom}><g${flip}>
    <path d="${body}" fill="${v.extHex}" stroke="#222" stroke-width="3"/>
    ${windows.map((w) => `<path d="${w}" fill="#2b3440" opacity=".85"/>`).join('')}
    ${wheel(230)}${wheel(590)}
  </g></g>`;
}

function interior(index: number) {
  return `
  <rect width="800" height="500" fill="#2a2d31"/>
  <path d="M0,330 Q400,230 800,330 L800,500 L0,500 Z" fill="#1c1e21"/>
  <circle cx="400" cy="250" r="90" fill="none" stroke="#4a4e54" stroke-width="16"/>
  <rect x="330" y="${index === 10 ? 140 : 300}" width="140" height="80" rx="8" fill="#3b4047"/>`;
}

export function photoSvg(v: Vehicle, index: number) {
  const label = PHOTO_LABELS[index] ?? `Photo ${index + 1}`;
  const scene = EXTERIOR.has(index) ? exterior(v, index) : interior(index);
  const dark = !EXTERIOR.has(index);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  ${scene}
  <rect x="16" y="16" rx="6" width="178" height="30" fill="#b3191f"/>
  <text x="105" y="37" fill="#fff" font-family="Arial, sans-serif" font-size="15" font-weight="700" text-anchor="middle">SAMPLE PHOTO</text>
  <text x="784" y="38" fill="${dark ? '#fff' : '#222'}" font-family="Arial, sans-serif" font-size="16" text-anchor="end">${index + 1} of ${v.photoCount}</text>
  <text x="400" y="472" fill="${dark ? '#e8e8e8' : '#333'}" font-family="Arial, sans-serif" font-size="22" font-weight="700" text-anchor="middle">${esc(`${v.year} ${v.make} ${v.model}`)} · ${esc(label)}</text>
</svg>`;
}
