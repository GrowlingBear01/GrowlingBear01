/**
 * Generates kinetic halftone dot-matrix contribution SVGs (dark + light)
 * in the Crimson Ink poster style using live GitHub data.
 */
import fs from 'node:fs';
import path from 'node:path';

const USER = 'GrowlingBear01';
const OUT = path.resolve(process.cwd(), 'assets');
fs.mkdirSync(OUT, { recursive: true });

function getArg(name) {
  const idx = process.argv.indexOf(name);
  return idx !== -1 ? process.argv[idx + 1] : null;
}

async function loadData() {
  const inputFile = getArg('--input');
  let contribData;
  let publicRepos = getArg('--repos');

  if (inputFile && fs.existsSync(inputFile)) {
    contribData = JSON.parse(fs.readFileSync(inputFile, 'utf8').replace(/^\uFEFF/, ''));
  } else {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`);
    if (!res.ok) throw new Error(`Contributions API failed: ${res.status}`);
    contribData = await res.json();
  }

  if (!publicRepos) {
    try {
      const uRes = await fetch(`https://api.github.com/users/${USER}`, {
        headers: { 'User-Agent': 'profile-svg-generator' },
      });
      if (uRes.ok) {
        const userJson = await uRes.json();
        publicRepos = String(userJson.public_repos ?? '');
      }
    } catch {
      publicRepos = '';
    }
  }
  return { contribData, publicRepos: publicRepos || '—' };
}

function calcStreak(days) {
  let longest = 0;
  let cur = 0;
  for (const d of days) {
    if (d.count > 0) {
      cur++;
      if (cur > longest) longest = cur;
    } else cur = 0;
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current++;
    else if (i < days.length - 1) break;
  }
  const peak = days.reduce((best, d) => (d.count > best.count ? d : best), { count: 0, date: '' });
  return { longest, current, peak };
}

const THEMES = {
  dark: {
    bg: '#0A0A0A',
    line: '#2A2825',
    ink: '#ECEAE4',
    muted: '#8C8982',
    red: '#E6392E',
    dotColors: ['#22201E', '#6B2420', '#A82B24', '#E6392E', '#F5F2EB'],
    radii: [2.6, 4.4, 5.8, 7.2, 8.2],
  },
  light: {
    bg: '#F5F2EB',
    line: '#D1CCC0',
    ink: '#0A0A0A',
    muted: '#66625B',
    red: '#D6281E',
    dotColors: ['#D9D3C7', '#E69F9A', '#DC5C54', '#D6281E', '#0A0A0A'],
    radii: [2.6, 4.4, 5.8, 7.2, 8.2],
  },
};

function renderSvg({ mode, days, total, publicRepos, stats }) {
  const t = THEMES[mode];
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const cols = weeks.length;
  const stepX = 20;
  const stepY = 20;
  const gridW = (cols - 1) * stepX;
  const gridX = Math.round((1200 - gridW) / 2);
  const gridY = 82;

  const dots = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < weeks[c].length; r++) {
      const d = weeks[c][r];
      const lvl = Math.min(4, Math.max(0, d.level || 0));
      const cx = gridX + c * stepX;
      const cy = gridY + r * stepY;
      const delay = ((c * 0.055) + (r * 0.04)).toFixed(2);
      const cls = lvl > 0 ? 'dot-wave' : 'dot-bg';
      dots.push(
        `<circle class="${cls}" cx="${cx}" cy="${cy}" r="${t.radii[lvl]}" fill="${t.dotColors[lvl]}" style="animation-delay:${delay}s">` +
          `<title>${d.date}: ${d.count} contribution${d.count === 1 ? '' : 's'}</title></circle>`
      );
    }
  }

  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  let lastMonth = -1;
  let lastMonthCol = -99;
  const monthLabels = [];
  for (let c = 0; c < cols; c++) {
    const d = weeks[c][0];
    if (!d) continue;
    const m = Number(d.date.slice(5, 7)) - 1;
    if (m !== lastMonth) {
      if (c - lastMonthCol >= 3) {
        monthLabels.push(`<text x="${gridX + c * stepX}" y="${gridY - 22}" text-anchor="middle" class="mono" font-size="9.5" font-weight="700" fill="${t.muted}">${months[m]}</text>`);
        lastMonthCol = c;
      }
      lastMonth = m;
    }
  }

  const todayStr = days[days.length - 1]?.date ?? '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 270" width="1200" height="270" role="img" aria-label="${USER} GitHub contributions: ${total} in the last year">
  <defs>
    <style>
      .disp { font-family: "Arial Black", "Impact", "Helvetica Neue", Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .dot-wave { animation: pulseWave 4.6s ease-in-out infinite; }
      .pulse-red { animation: pulseR 2s ease-in-out infinite; }
      @keyframes pulseWave {
        0%, 100% { opacity: 0.78; }
        50% { opacity: 1; }
      }
      @keyframes pulseR { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
      @media (prefers-reduced-motion: reduce) { .dot-wave, .pulse-red { animation: none; } }
    </style>
  </defs>

  <rect width="1200" height="270" fill="${t.bg}"/>
  <line x1="0" y1="1" x2="1200" y2="1" stroke="${t.line}" stroke-width="1.5"/>
  <line x1="0" y1="269" x2="1200" y2="269" stroke="${t.line}" stroke-width="1.5"/>
  <rect x="0" y="0" width="6" height="270" fill="${t.red}"/>

  <!-- Header -->
  <g transform="translate(${gridX - 6}, 32)">
    <circle class="pulse-red" cx="5" cy="-4" r="4.5" fill="${t.red}"/>
    <text x="18" y="0" class="disp" font-size="14" font-weight="900" fill="${t.ink}" letter-spacing="1.8">HALFTONE OUTPUT</text>
    <text x="${gridW - 140}" y="0" class="mono" font-size="10.5" font-weight="700" fill="${t.muted}" letter-spacing="1">UPDATED ${todayStr}</text>
  </g>

  ${monthLabels.join('\n  ')}
  ${dots.join('\n  ')}

  <!-- Footer stats -->
  <line x1="${gridX - 6}" y1="224" x2="${gridX + gridW + 8}" y2="224" stroke="${t.line}" stroke-width="1"/>
  <g transform="translate(${gridX - 6}, 248)" class="mono" font-size="11.5">
    <text x="0" y="0" fill="${t.muted}">
      <tspan fill="${t.ink}" font-weight="800">${total}</tspan> COMMITS
      <tspan fill="${t.red}">  ●  </tspan>
      <tspan fill="${t.ink}" font-weight="800">${publicRepos}</tspan> REPOS
      <tspan fill="${t.red}">  ●  </tspan>
      <tspan fill="${t.ink}" font-weight="800">${stats.current}D</tspan> STREAK
      <tspan fill="${t.red}">  ●  </tspan>
      <tspan fill="${t.ink}" font-weight="800">${stats.longest}D</tspan> BEST
      <tspan fill="${t.red}">  ●  </tspan>
      PEAK <tspan fill="${t.red}" font-weight="800">${stats.peak.count}</tspan> (${stats.peak.date})
    </text>
  </g>
</svg>
`;
}

async function main() {
  const { contribData, publicRepos } = await loadData();
  const days = contribData.contributions || [];
  const total = contribData.total?.lastYear ?? days.reduce((s, d) => s + (d.count || 0), 0);
  const stats = calcStreak(days);

  for (const mode of ['dark', 'light']) {
    const svg = renderSvg({ mode, days, total, publicRepos, stats });
    fs.writeFileSync(path.join(OUT, `contrib-radar-${mode}.svg`), svg, 'utf8');
  }
  console.log(`Generated halftone contrib-radar-{dark,light}.svg (${total} commits, ${publicRepos} repos)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
