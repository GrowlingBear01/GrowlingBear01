/**
 * Generates live animated Output Waveform (last 90 days) + Giant Stat Spread
 * SVGs (light + dark) in the poster style using real GitHub data.
 * Auto-run daily by .github/workflows/update-profile.yml.
 */
import fs from 'node:fs';
import path from 'node:path';

const USER = 'GrowlingBear01';
const OUT = path.resolve(process.cwd(), 'assets');
fs.mkdirSync(OUT, { recursive: true });

const THEMES = {
  light: {
    bg: '#F5F2EB',
    line: '#D1CCC0',
    ink: '#0A0A0A',
    muted: '#66625B',
    red: '#D6281E',
    idle: '#D4CFC3',
  },
  dark: {
    bg: '#0A0A0A',
    line: '#2A2825',
    ink: '#ECEAE4',
    muted: '#8C8982',
    red: '#E6392E',
    idle: '#22201E',
  },
};

function calcStats(days) {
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
  const peak = days.reduce((b, d) => (d.count > b.count ? d : b), { count: 0, date: '' });
  return { longest, current, peak };
}

function renderSvg({ mode, total, publicRepos, stats, recent }) {
  const t = THEMES[mode];
  const maxC = Math.max(1, ...recent.map((d) => d.count));

  const chartX = 48;
  const chartW = 1104;
  const chartTop = 172;
  const chartH = 122;
  const slot = chartW / recent.length;
  const barW = Math.max(5, Math.floor(slot - 4));

  const bars = recent
    .map((d, i) => {
      const x = chartX + i * slot;
      const norm = d.count === 0 ? 0.045 : Math.max(0.14, Math.sqrt(d.count / maxC));
      const h = Math.round(norm * chartH);
      const y = chartTop + (chartH - h);
      const isPeak = d.date === stats.peak.date;
      const fill = d.count === 0 ? t.idle : isPeak || d.count >= 10 ? t.red : t.ink;
      const delay = (i * 0.035).toFixed(2);
      return `<rect class="${d.count > 0 ? 'bar-live' : 'bar-idle'}" x="${x.toFixed(1)}" y="${y}" width="${barW}" height="${h}" fill="${fill}" style="animation-delay:${delay}s"><title>${d.date}: ${d.count} commit${d.count === 1 ? '' : 's'}</title></rect>`;
    })
    .join('\n    ');

  const startStr = recent[0]?.date ?? '';
  const endStr = recent[recent.length - 1]?.date ?? '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 348" width="1200" height="348" role="img" aria-label="${USER} output waveform: ${total} commits, ${publicRepos} repos, ${stats.current}-day streak">
  <defs>
    <clipPath id="wf-clip-${mode}"><rect width="1200" height="348"/></clipPath>
    <style>
      .disp { font-family: "Arial Black", "Impact", "Helvetica Neue", Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .bar-live { transform-box: fill-box; transform-origin: bottom; animation: barPulse 3.6s ease-in-out infinite; }
      .playhead { animation: scanHead 7s linear infinite; }
      .pulse-red { animation: pRed 1.8s ease-in-out infinite; }
      @keyframes barPulse {
        0%, 100% { transform: scaleY(1); }
        50% { transform: scaleY(0.84); }
      }
      @keyframes scanHead {
        0% { transform: translateX(${chartX}px); opacity: 0; }
        5% { opacity: 1; }
        95% { opacity: 1; }
        100% { transform: translateX(${chartX + chartW}px); opacity: 0; }
      }
      @keyframes pRed { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
      @media (prefers-reduced-motion: reduce) { .bar-live, .playhead, .pulse-red { animation: none; } }
    </style>
  </defs>

  <g clip-path="url(#wf-clip-${mode})">
    <rect width="1200" height="348" fill="${t.bg}"/>
    <rect x="0" y="0" width="6" height="348" fill="${t.red}"/>
    <line x1="0" y1="1" x2="1200" y2="1" stroke="${t.line}" stroke-width="1.5"/>
    <line x1="0" y1="347" x2="1200" y2="347" stroke="${t.line}" stroke-width="1.5"/>

    <g transform="translate(48, 30)">
      <circle class="pulse-red" cx="5" cy="-4" r="4.5" fill="${t.red}"/>
      <text x="18" y="0" class="disp" font-size="13" font-weight="900" fill="${t.ink}" letter-spacing="1.8">OUTPUT WAVEFORM</text>
      <text x="1104" y="0" text-anchor="end" class="mono" font-size="10.5" font-weight="700" fill="${t.muted}" letter-spacing="1">LAST 90 DAYS  /  ${startStr} → ${endStr}</text>
    </g>

    <g transform="translate(48, 120)">
      <text x="0" y="0" class="disp" font-size="64" font-weight="900" fill="${t.ink}" letter-spacing="-2">${total}</text>
      <text x="2" y="20" class="mono" font-size="10.5" font-weight="800" fill="${t.muted}" letter-spacing="1.4">COMMITS (12M)</text>

      <line x1="255" y1="-54" x2="255" y2="24" stroke="${t.line}" stroke-width="1.5"/>
      <text x="290" y="0" class="disp" font-size="64" font-weight="900" fill="${t.ink}" letter-spacing="-2">${publicRepos}</text>
      <text x="292" y="20" class="mono" font-size="10.5" font-weight="800" fill="${t.muted}" letter-spacing="1.4">PUBLIC REPOS</text>

      <line x1="535" y1="-54" x2="535" y2="24" stroke="${t.line}" stroke-width="1.5"/>
      <text x="570" y="0" class="disp" font-size="64" font-weight="900" fill="${t.red}" letter-spacing="-2">${stats.current}D</text>
      <text x="572" y="20" class="mono" font-size="10.5" font-weight="800" fill="${t.muted}" letter-spacing="1.4">ACTIVE STREAK</text>

      <line x1="815" y1="-54" x2="815" y2="24" stroke="${t.line}" stroke-width="1.5"/>
      <text x="850" y="0" class="disp" font-size="64" font-weight="900" fill="${t.ink}" letter-spacing="-2">${stats.peak.count}</text>
      <text x="852" y="20" class="mono" font-size="10.5" font-weight="800" fill="${t.red}" letter-spacing="1.4">PEAK DAY (${stats.peak.date})</text>
    </g>

    <line x1="48" y1="158" x2="1152" y2="158" stroke="${t.line}" stroke-width="1"/>

    ${bars}

    <line x1="${chartX}" y1="${chartTop + chartH}" x2="${chartX + chartW}" y2="${chartTop + chartH}" stroke="${t.ink}" stroke-width="2"/>

    <g class="playhead">
      <line x1="0" y1="${chartTop - 4}" x2="0" y2="${chartTop + chartH + 4}" stroke="${t.red}" stroke-width="2.5"/>
      <polygon points="-5,${chartTop - 6} 5,${chartTop - 6} 0,${chartTop + 2}" fill="${t.red}"/>
    </g>

    <g transform="translate(48, 322)" class="mono" font-size="10" font-weight="700" fill="${t.muted}" letter-spacing="1">
      <text x="0" y="0">${startStr}</text>
      <text x="552" y="0" text-anchor="middle">DAILY COMMIT INTENSITY  ·  RED = 10+ COMMITS</text>
      <text x="1104" y="0" text-anchor="end">${endStr}</text>
    </g>
  </g>
</svg>
`;
}

async function main() {
  const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`);
  if (!res.ok) throw new Error(`Contributions API failed: ${res.status}`);
  const data = await res.json();
  const days = data.contributions || [];
  const total = data.total?.lastYear ?? days.reduce((s, d) => s + (d.count || 0), 0);

  let publicRepos = '—';
  try {
    const uRes = await fetch(`https://api.github.com/users/${USER}`, {
      headers: { 'User-Agent': 'profile-svg-generator' },
    });
    if (uRes.ok) publicRepos = String((await uRes.json()).public_repos ?? '—');
  } catch {}

  const stats = calcStats(days);
  const recent = days.slice(-90);

  for (const mode of ['light', 'dark']) {
    const svg = renderSvg({ mode, total, publicRepos, stats, recent });
    fs.writeFileSync(path.join(OUT, `contrib-radar-${mode}.svg`), svg, 'utf8');
  }
  console.log(`Generated Output Waveform contrib-radar-{light,dark}.svg (${total} commits, ${publicRepos} repos, ${stats.current}d streak)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
