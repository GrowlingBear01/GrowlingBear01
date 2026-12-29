/**
 * Generates bold graphic-poster animated SVG spreads for flagship projects
 * and a dual-band hollow/solid kinetic tech wordband marquee.
 * Original Crimson Ink aesthetic — matte #0A0A0A / gallery paper #F5F2EB / vermilion #E6392E.
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(process.cwd(), 'assets');
fs.mkdirSync(OUT, { recursive: true });

const THEMES = {
  dark: {
    bg: '#0A0A0A',
    surface: '#111110',
    line: '#2A2825',
    ink: '#ECEAE4',
    muted: '#8C8982',
    red: '#E6392E',
    ghostOp: '0.06',
    dotOp: '0.1',
  },
  light: {
    bg: '#F5F2EB',
    surface: '#ECE8DE',
    line: '#D1CCC0',
    ink: '#0A0A0A',
    muted: '#66625B',
    red: '#D6281E',
    ghostOp: '0.065',
    dotOp: '0.1',
  },
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function wrapPoster({ title, index, status, tagline, meta, art, t, idPrefix, invertAccent = false }) {
  const accentFill = invertAccent ? t.red : t.surface;
  const accentStroke = invertAccent ? t.red : t.line;
  const tagBg = status === 'PROTOTYPE' ? 'none' : t.red;
  const tagText = status === 'PROTOTYPE' ? t.red : '#F5F2EB';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 248" width="1200" height="248" role="img" aria-label="${esc(title)} — ${esc(status)} — ${esc(tagline)}">
  <defs>
    <pattern id="${idPrefix}-ht" width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="6" cy="6" r="1.15" fill="${t.ink}" fill-opacity="${t.dotOp}"/>
    </pattern>
    <clipPath id="${idPrefix}-c">
      <rect width="1200" height="248"/>
    </clipPath>
    <style>
      .disp { font-family: "Arial Black", "Impact", "Helvetica Neue", Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; }
      .spin { transform-origin: center; animation: spin 16s linear infinite; }
      .spin-r { transform-origin: center; animation: spinR 22s linear infinite; }
      .drift { animation: driftX 7s ease-in-out infinite; }
      .pulse { animation: pulse 2s ease-in-out infinite; }
      .slide { animation: slideX 3.4s ease-in-out infinite; }
      .slide2 { animation: slideY 3.6s ease-in-out infinite; }
      .dash { stroke-dasharray: 7 6; animation: dashMove 1.8s linear infinite; }
      .eq1 { transform-origin: bottom; animation: eq 1.1s ease-in-out infinite; }
      .eq2 { transform-origin: bottom; animation: eq 1.1s ease-in-out 0.15s infinite; }
      .eq3 { transform-origin: bottom; animation: eq 1.1s ease-in-out 0.3s infinite; }
      .eq4 { transform-origin: bottom; animation: eq 1.1s ease-in-out 0.45s infinite; }
      .eq5 { transform-origin: bottom; animation: eq 1.1s ease-in-out 0.6s infinite; }
      .eq6 { transform-origin: bottom; animation: eq 1.1s ease-in-out 0.75s infinite; }
      @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes spinR { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
      @keyframes driftX { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(18px); } }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.28; } }
      @keyframes slideX { 0%, 100% { transform: translateX(-18px); } 50% { transform: translateX(18px); } }
      @keyframes slideY { 0%, 100% { transform: translateY(-28px); } 50% { transform: translateY(28px); } }
      @keyframes dashMove { to { stroke-dashoffset: -26; } }
      @keyframes eq { 0%, 100% { transform: scaleY(0.28); } 50% { transform: scaleY(1); } }
      @media (prefers-reduced-motion: reduce) {
        .spin, .spin-r, .drift, .pulse, .slide, .slide2, .dash, .eq1, .eq2, .eq3, .eq4, .eq5, .eq6 { animation: none; }
      }
    </style>
  </defs>

  <g clip-path="url(#${idPrefix}-c)">
    <rect width="1200" height="248" fill="${t.bg}"/>
    <!-- Right graphic art panel -->
    <rect x="816" y="0" width="384" height="248" fill="${accentFill}"/>
    <rect x="816" y="0" width="384" height="248" fill="url(#${idPrefix}-ht)"/>
    <line x1="816" y1="0" x2="816" y2="248" stroke="${accentStroke}" stroke-width="1.5"/>

    <!-- Giant drifting ghosted issue number -->
    <text class="disp drift" x="560" y="218" font-size="220" font-weight="900" fill="${t.ink}" fill-opacity="${t.ghostOp}" letter-spacing="-10">${esc(index)}</text>

    <!-- Editorial top/bottom hairlines & registration marks -->
    <line x1="0" y1="1" x2="1200" y2="1" stroke="${t.line}" stroke-width="1.5"/>
    <line x1="0" y1="247" x2="1200" y2="247" stroke="${t.line}" stroke-width="1.5"/>
    <rect x="0" y="0" width="6" height="248" fill="${t.red}"/>

    <!-- Left poster typography -->
    <g transform="translate(46, 36)">
      <text x="0" y="13" class="mono" font-size="11" font-weight="800" fill="${t.red}" letter-spacing="2">NO. ${esc(index)}</text>
      <rect x="66" y="-1" width="${Math.round(status.length * 7.8 + 24)}" height="20" fill="${tagBg}" stroke="${t.red}" stroke-width="1.4"/>
      <text x="${66 + Math.round(status.length * 7.8 + 24) / 2}" y="12.5" text-anchor="middle" class="mono" font-size="10" font-weight="800" fill="${tagText}" letter-spacing="1.2">${esc(status)}</text>

      <text x="-2" y="88" class="disp" font-size="56" font-weight="900" fill="${t.ink}" letter-spacing="-2">${esc(title.toUpperCase())}</text>
      <text x="0" y="124" class="sans" font-size="15.5" font-weight="500" fill="${t.muted}">${esc(tagline)}</text>

      <line x1="0" y1="150" x2="710" y2="150" stroke="${t.line}" stroke-width="1"/>
      <text x="0" y="176" class="mono" font-size="11.5" font-weight="700" fill="${t.ink}" letter-spacing="0.9">${esc(meta)}</text>
      <circle class="pulse" cx="702" cy="172" r="4" fill="${t.red}"/>
    </g>

    <!-- Right kinetic poster artwork -->
    <g transform="translate(1008, 124)">
      ${art(t, invertAccent)}
    </g>
  </g>
</svg>
`;
}

const PROJECTS = [
  {
    file: 'card-kurocue',
    index: '01',
    title: 'Kurocue',
    status: 'LIVE',
    tagline: 'Real-time multimodal AI desktop assistant & serverless backend.',
    meta: 'ELECTRON  /  TYPESCRIPT  /  AWS LAMBDA  /  SUPABASE RLS  /  ONNX',
    invertAccent: false,
    art: (t) => `
      <g class="spin" style="transform-box:fill-box;">
        <circle r="86" fill="none" stroke="${t.red}" stroke-width="2" stroke-dasharray="14 8"/>
      </g>
      <g class="spin-r" style="transform-box:fill-box;">
        <circle r="62" fill="none" stroke="${t.ink}" stroke-width="1.5" stroke-dasharray="4 6"/>
        <circle cx="62" cy="0" r="6" fill="${t.red}"/>
      </g>
      <circle r="34" fill="none" stroke="${t.ink}" stroke-width="2"/>
      <text y="6" text-anchor="middle" class="mono" font-size="11" font-weight="800" fill="${t.ink}">&lt;400ms</text>
      <text y="106" text-anchor="middle" class="mono" font-size="9.5" font-weight="700" fill="${t.muted}" letter-spacing="1.6">STREAM ENGINE</text>
    `,
  },
  {
    file: 'card-twiggy',
    index: '02',
    title: 'Twiggy Genie',
    status: 'LIVE',
    tagline: 'Commerce API, remote MCP server & Twiggu web agent in one service.',
    meta: 'PYTHON  /  REMOTE MCP  /  STREAMABLE HTTP  /  NEON POSTGRES',
    invertAccent: true,
    art: () => `
      <circle r="80" fill="none" stroke="#F5F2EB" stroke-opacity="0.35" stroke-width="1.5"/>
      <g class="slide">
        <line x1="-68" y1="-22" x2="54" y2="-22" stroke="#F5F2EB" stroke-width="4"/>
        <polyline points="38,-38 58,-22 38,-6" fill="none" stroke="#F5F2EB" stroke-width="4"/>
      </g>
      <g class="slide" style="animation-direction:reverse;">
        <line x1="68" y1="22" x2="-54" y2="22" stroke="#0A0A0A" stroke-width="4"/>
        <polyline points="-38,6 -58,22 -38,38" fill="none" stroke="#0A0A0A" stroke-width="4"/>
      </g>
      <text y="4" text-anchor="middle" class="disp" font-size="16" font-weight="900" fill="#F5F2EB" letter-spacing="2">/MCP</text>
    `,
  },
  {
    file: 'card-matty',
    index: '03',
    title: 'Matty Studio',
    status: 'LIVE',
    tagline: 'Browser graphic editor & multi-slide .pptx presentation studio.',
    meta: 'REACT  /  VITE  /  KONVA.JS  /  EXPRESS  /  MONGODB',
    invertAccent: false,
    art: (t) => `
      <rect x="-86" y="-66" width="172" height="132" fill="none" stroke="${t.ink}" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="4 4"/>
      <g class="slide">
        <rect x="-56" y="-44" width="94" height="58" fill="${t.red}"/>
        <rect x="-46" y="-34" width="44" height="6" fill="#F5F2EB"/>
      </g>
      <g class="slide" style="animation-direction:reverse;">
        <rect x="-30" y="-12" width="94" height="58" fill="none" stroke="${t.ink}" stroke-width="2.5"/>
        <circle cx="-30" cy="-12" r="4.5" fill="${t.red}"/>
        <circle cx="64" cy="-12" r="4.5" fill="${t.red}"/>
        <circle cx="-30" cy="46" r="4.5" fill="${t.red}"/>
        <circle cx="64" cy="46" r="4.5" fill="${t.red}"/>
      </g>
      <text y="92" text-anchor="middle" class="mono" font-size="9.5" font-weight="700" fill="${t.muted}" letter-spacing="1.6">CANVAS · .PPTX</text>
    `,
  },
  {
    file: 'card-sahayak',
    index: '04',
    title: 'SahayakAI',
    status: 'PROTOTYPE',
    tagline: 'Bilingual (Hindi/English) voice assistant with human approval gate.',
    meta: 'PYTHON  /  VOICE UI  /  LLM PLANNER  /  HUMAN-IN-THE-LOOP',
    invertAccent: false,
    art: (t) => `
      <g transform="translate(-54, -46)">
        <rect class="eq1" x="0" y="0" width="12" height="82" fill="${t.ink}"/>
        <rect class="eq2" x="19" y="0" width="12" height="82" fill="${t.red}"/>
        <rect class="eq3" x="38" y="0" width="12" height="82" fill="${t.ink}"/>
        <rect class="eq4" x="57" y="0" width="12" height="82" fill="${t.red}"/>
        <rect class="eq5" x="76" y="0" width="12" height="82" fill="${t.ink}"/>
        <rect class="eq6" x="95" y="0" width="12" height="82" fill="${t.red}"/>
      </g>
      <text y="68" text-anchor="middle" class="mono" font-size="10" font-weight="800" fill="${t.ink}" letter-spacing="1.8">HI / EN VOICE</text>
    `,
  },
  {
    file: 'card-cropsafe',
    index: '05',
    title: 'CropSafe',
    status: 'LIVE DEMO',
    tagline: 'Multi-stage leaf disease detection (YOLOv11n) + LLM advisory.',
    meta: 'PYTORCH  /  YOLOV11N  /  EFFICIENTNET  /  HUGGING FACE',
    invertAccent: true,
    art: () => `
      <rect x="-66" y="-66" width="132" height="132" fill="none" stroke="#F5F2EB" stroke-opacity="0.4" stroke-width="1.5"/>
      <path d="M -66 -40 L -66 -66 L -40 -66 M 40 -66 L 66 -66 L 66 -40 M -66 40 L -66 66 L -40 66 M 40 66 L 66 66 L 66 40" fill="none" stroke="#F5F2EB" stroke-width="3.5"/>
      <path d="M 0 -46 C 36 -28 38 22 0 46 C -38 22 -36 -28 0 -46 Z" fill="none" stroke="#0A0A0A" stroke-width="3"/>
      <line x1="0" y1="-44" x2="0" y2="44" stroke="#0A0A0A" stroke-width="2"/>
      <line class="slide2" x1="-70" y1="0" x2="70" y2="0" stroke="#F5F2EB" stroke-width="3"/>
    `,
  },
];

for (const proj of PROJECTS) {
  for (const mode of ['dark', 'light']) {
    const svg = wrapPoster({
      ...proj,
      t: THEMES[mode],
      idPrefix: `${proj.file}-${mode}`,
    });
    fs.writeFileSync(path.join(OUT, `${proj.file}-${mode}.svg`), svg, 'utf8');
  }
}

// Kinetic hollow/solid poster wordband marquee
const BAND_1 = ['TYPESCRIPT', 'PYTHON', 'ELECTRON', 'AWS LAMBDA', 'REMOTE MCP', 'ONNX', 'SUPABASE', 'NEON'];
const BAND_2 = ['REACT', 'KONVA.JS', 'PYTORCH', 'YOLOV11N', 'OPENCV', 'FASTAPI', 'FLUTTER', 'DOCKER', 'MONGODB'];

function makeBand(words, y, outline, t, rev) {
  let x = 0;
  const items = words.map((w) => {
    const step = Math.round(w.length * 22 + 56);
    const el = outline
      ? `<text x="${x}" y="0" class="disp" font-size="30" font-weight="900" fill="none" stroke="${t.ink}" stroke-width="1.6" letter-spacing="1">${esc(w)} <tspan fill="${t.red}" stroke="none">•</tspan></text>`
      : `<text x="${x}" y="0" class="disp" font-size="30" font-weight="900" fill="${t.ink}" letter-spacing="1">${esc(w)} <tspan fill="${t.red}">/</tspan></text>`;
    x += step;
    return el;
  }).join('');
  return {
    width: x,
    svg: `<g transform="translate(0, ${y})">
      <g class="${rev ? 'wb-rev' : 'wb-fwd'}">
        <g transform="translate(0,0)">${items}</g>
        <g transform="translate(${x},0)">${items}</g>
      </g>
    </g>`,
  };
}

for (const mode of ['dark', 'light']) {
  const t = THEMES[mode];
  const b1 = makeBand(BAND_1, 44, false, t, false);
  const b2 = makeBand(BAND_2, 92, true, t, true);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 118" width="1200" height="118" role="img" aria-label="Tech stack kinetic marquee">
  <defs>
    <clipPath id="wb-c-${mode}"><rect width="1200" height="118"/></clipPath>
    <style>
      .disp { font-family: "Arial Black", "Impact", "Helvetica Neue", Helvetica, Arial, sans-serif; }
      .wb-fwd { animation: wf 28s linear infinite; }
      .wb-rev { animation: wr 32s linear infinite; }
      @keyframes wf { from { transform: translateX(0px); } to { transform: translateX(-${b1.width}px); } }
      @keyframes wr { from { transform: translateX(-${b2.width}px); } to { transform: translateX(0px); } }
      @media (prefers-reduced-motion: reduce) { .wb-fwd, .wb-rev { animation: none; } }
    </style>
  </defs>
  <g clip-path="url(#wb-c-${mode})">
    <rect width="1200" height="118" fill="${t.bg}"/>
    <line x1="0" y1="1" x2="1200" y2="1" stroke="${t.line}" stroke-width="1.5"/>
    <line x1="0" y1="58" x2="1200" y2="58" stroke="${t.line}" stroke-width="1"/>
    <line x1="0" y1="117" x2="1200" y2="117" stroke="${t.line}" stroke-width="1.5"/>
    ${b1.svg}
    ${b2.svg}
  </g>
</svg>
`;
  fs.writeFileSync(path.join(OUT, `tech-marquee-${mode}.svg`), svg, 'utf8');
}

console.log('Generated Crimson Ink poster cards & wordband marquee in', OUT);
