'use strict';

// Three projected faces per active day, rendered in back-to-front order.
// The caller supplies a public calendar. This renderer has no I/O or runtime dependencies.
module.exports = function renderCity({ cells, total, label, style = 'iso' }) {
  if (style !== 'iso') throw new Error('Expected iso style');
  const escape = (value) =>
    String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const year = escape(label);
  const count = escape(total);
  const noun = total === 1 ? 'public contribution' : 'public contributions';
  const fontSize = Math.min(164, Math.floor(465 / count.length));
  const captionX = Math.round(85 + count.length * fontSize * 0.57);
  const active = cells.filter((day) => day.n > 0).sort((a, b) => b.n - a.n || b.x - a.x || b.y - a.y);
  const peak = active[0]?.n || 1;
  // Scale the entire skyline together so adjacent busy weeks stay legible.
  const meanRoot = active.reduce((sum, day) => sum + Math.sqrt(day.n), 0) / Math.max(1, cells.length);
  const unit = Math.min(35.4, 296 / Math.sqrt(peak), 70 / Math.max(1, meanRoot));
  const skyline = active.slice(0, 3);
  const peaks = skyline.map((day) => escape(day.date) + ' (' + day.n + ')');
  const peakInfo = peaks.length ? ' Highest activity: ' + peaks.join(', ') + '.' : '';
  // Reuse a window pattern across dense calendars to keep the SVG compact.
  const detailed = new Set(active.slice(0, 30));
  const crowned = new Set(skyline.filter((day) => day.n >= peak * 0.24));
  // A local deterministic sequence keeps the sky stationary across refreshes.
  let seed = 23,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f = (n) => +n.toFixed(1),
    xy = ([x, y]) => f(x) + ',' + f(y),
    off = ([x, y], h) => [x, y - h],
    mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function P(x, y) {
    let z = 1 - 0.0094 * x + 0.002 * y;
    return [(300 + 8.98 * x - 34 * y) / z, (242 - 1.27 * x + 11 * y) / z];
  }
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="540" viewBox="0 0 1600 540" role="img" aria-labelledby="title desc">
<title id="title">${year} · ${count} ${noun}</title><desc id="desc">Each tile is one day. Height uses square-root scaling adjusted for perspective and available space.${peakInfo}</desc>
<defs>
<pattern id="windows" width="21" height="18" patternUnits="userSpaceOnUse" patternTransform="skewY(-15)">
<path d="M0 1H21M0 7H21M0 13H21" stroke="#0b1562" stroke-width="1.4" opacity=".54"/>
<path d="M1 3H4M8 3H11M15 9H19M5 15H8" stroke="#cbfbff" stroke-width="1.5" opacity=".7"/>
</pattern>
<linearGradient id="sea" x2="0" y2="1"><stop stop-color="#040817"/><stop offset=".63" stop-color="#101831"/><stop offset="1" stop-color="#040716"/></linearGradient>
<radialGradient id="mist"><stop stop-color="#4542e7" stop-opacity=".64"/><stop offset="1" stop-color="#3934c2" stop-opacity="0"/></radialGradient>
<radialGradient id="ice"><stop stop-color="#56e6ff" stop-opacity=".74"/><stop offset="1" stop-color="#2495fc" stop-opacity="0"/></radialGradient>
<linearGradient id="front" x2="0" y2="1"><stop stop-color="#7cfaff"/><stop offset=".18" stop-color="#3cbcff"/><stop offset=".56" stop-color="#2156df"/><stop offset="1" stop-color="#15185c"/></linearGradient>
<linearGradient id="side" x2=".25" y2="1"><stop stop-color="#693dff"/><stop offset=".5" stop-color="#3720b1"/><stop offset="1" stop-color="#141348"/></linearGradient>
<linearGradient id="roof" x2="1" y2=".2"><stop stop-color="#81b7ff"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#76ffff"/></linearGradient>
<linearGradient id="num" x2=".35" y2="1"><stop stop-color="#fff"/><stop offset=".62" stop-color="#dbf6ff"/><stop offset="1" stop-color="#86c5fb"/></linearGradient>
<style>
@media (prefers-reduced-motion:no-preference){
.flare{animation:breathe 3s ease-in-out infinite alternate}.blink{animation:breathe 1.9s ease-in-out -1s infinite alternate}
.train{animation:trace 8s linear infinite}.local{animation:trace 11s -4s linear infinite reverse}
}
@keyframes breathe{0%{opacity:.18}100%{opacity:1}}@keyframes trace{from{stroke-dashoffset:0}to{stroke-dashoffset:-1600}}
</style>
</defs>
<rect width="1600" height="540" fill="url(#sea)"/>`;
  function line(pts, stroke, width = 1, op = 1, other = '') {
    s += `<path d="M${pts.map(xy).join(' ')}" stroke="${stroke}" stroke-width="${width}" stroke-opacity="${op}" fill="none" ${other}/>`;
  }
  function poly(pts, fill, stroke = 'none', width = 0.8, op = 1) {
    s += `<path d="M${pts.map(xy).join(' ')}Z" fill="${fill}"${stroke == 'none' ? '' : ` stroke="${stroke}" stroke-width="${width}"`}${op === 1 ? '' : ` opacity="${op}"`}/>`;
  }
  function spot([x, y], rx, ry, color, op = 1, cl = '') {
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="${color}" opacity="${op}" ${cl}/>`;
  }
  spot([1260, 280], 720, 375, 'url(#mist)', 0.84);
  spot([800, 301], 700, 148, 'url(#ice)', 0.32);
  for (let i = 0; i < 330; i++) {
    let x = rand() * 1600,
      y = rand() * 535;
    if (x < captionX + 440 && y < 210) continue;
    let r = rand() ** 4 + 0.3;
    spot([x, y], f(r), f(r), '#c4ecff', f(0.13 + rand() * 0.66));
  }
  for (let d = -4; d <= 15; d++) line([P(-12, d), P(62, d)], '#639aff', 0.78, 0.13);
  for (let w = -12; w < 63; w += 2) line([P(w, -5), P(w, 20)], '#639aff', 0.8, 0.11);
  for (let k = 0; k < 3; k++)
    s += `<path d="M${-180 + k * 22} ${490 + k * 18} Q850 ${430 - k * 64} 1700 ${-60 + k * 58}" fill="none" stroke="#909fff" opacity=".17" stroke-width="1.1"/>`;
  spot([1120, 423], 620, 105, 'url(#mist)', 0.72);
  for (let i = 0; i <= 52; i++) {
    let a = P(i, 7.4),
      b = P(i, i % 13 ? 7.58 : 7.9);
    line([a, b], i % 13 ? '#496496' : '#a4eaff', i % 13 ? 1 : 2.2);
  }
  for (let j of [-0.16, 7.12]) {
    let road = [P(0.05, j), P(53.04, j)];
    line(road, '#719aff', 1.2, 0.45);
    line(
      road,
      '#c1ffff',
      2.2,
      0.94,
      `class="${j < 0 ? 'local' : 'train'}" stroke-dasharray="55 4 6 5 2 1528"`,
    );
  }
  function tile(day) {
    const { x: w, y: d, n, date } = day;
    let inset = 0.064,
      A = P(w + inset, d + inset),
      B = P(w + 1 - inset, d + inset),
      C = P(w + 1 - inset, d + 1 - inset),
      D = P(w + inset, d + 1 - inset),
      floor = [A, B, C, D],
      depth = 6 + w * 0.19;
    if (!n || w === 52 || d === 6) {
      poly([D, C, B, off(B, -depth), off(C, -depth), off(D, -depth)], '#101e43', '#25477c', 0.7);
      poly([C, B, off(B, -depth), off(C, -depth)], '#121938', '#27356b', 0.55);
      poly(floor, ['#192e4e', '#19294e', '#13264a', '#1a2d52'][Math.floor(rand() * 4)], '#416297', 0.9);
    }
    if (!n) return;
    s += `<g><title>${escape(date)} · ${n}</title>`;
    // Leave room for the caption and the mast, including when a peak moves to January.
    const mast = day === skyline[0] ? 46 : 27;
    const headroom = D[0] < captionX + 420 ? 196 : 26;
    const room = Math.max(1, A[1] - headroom);
    const crown = crowned.has(day) && room >= mast + 42;
    const nominal = Math.max(7, Math.sqrt(n) * unit * (0.57 + (0.43 * w) / 52));
    const h = Math.min(nominal, room - (crown ? mast : 0));
    const fine = detailed.has(day);

    let [a, b, c, e] = floor.map((p) => off(p, h));
    let o = mix(A, C, 0.5),
      top = off(o, h);
    if (fine) spot(o, 64, 24, 'url(#ice)', 0.8);
    poly([D, C, c, e], 'url(#front)', '#7ddaff', 1);
    poly([C, B, b, c], 'url(#side)', '#8774ff', 1.1);
    if (fine) {
      for (let i = 1; i < 4; i++) {
        line([mix(D, C, i / 4), mix(e, c, i / 4)], '#ddfdff', 0.65, 0.4);
        line([mix(C, B, i / 4), mix(c, b, i / 4)], '#aa9fff', 0.6, 0.45);
      }
      if (active.length <= 42 || crown) {
        for (let i = 5; i < h - 2; i += Math.max(5.5, h / 30)) {
          let v = off(e, -i),
            u = off(c, -i),
            z = off(b, -i);
          line([v, u, z], '#0b1562', 1.35, 0.58);
          for (let j = 0; j < 7; j++)
            if (rand() < 0.3)
              line(
                [mix(u, z, (j + 0.14) / 7), mix(u, z, (j + 0.81) / 7)],
                rand() < 0.25 ? '#7edaff' : '#cabfff',
                1.6,
                f(0.34 + rand() * 0.55),
              );
          if (rand() < 0.42)
            line([mix(v, u, rand() * 0.57), mix(v, u, 0.64 + rand() * 0.33)], '#c9ffff', 1.6, 0.79);
        }
      } else {
        poly([D, C, B, b, c, e], 'url(#windows)');
      }
      line([D, e, c, C], '#adf9ff', 1.35, 0.85);
      line([C, c, b, B], '#b3aaff', 1.13, 0.8);
    } else {
      poly([D, C, B, b, c, e], 'url(#windows)');
    }
    poly([a, b, c, e], 'url(#roof)', '#dcffff', 1.25);
    if (fine) spot(top, 80, 35, 'url(#ice)', 0.5);
    if (crown && h >= 40) {
      let inner = [a, b, c, e].map((t) => mix(t, top, 0.29));
      let cap = inner.map((p) => off(p, 11));
      poly([inner[3], inner[2], inner[1], cap[1], cap[2], cap[3]], '#1a5499', '#86faff');
      poly([inner[2], inner[1], cap[1], cap[2]], '#3526ae');
      poly(cap, '#a1f8ff', '#edffff', 1.4);
      for (let f of [4, 9, 26, h - 12])
        line([off(e, -f), off(c, -f), off(b, -f)], '#b5faff', 1.65, 0.88);
      let tip = off(top, mast);
      line([off(top, 11), tip], '#8af5ff', 1.6);
      spot(tip, 18, 18, 'url(#ice)', 1, 'class="blink"');
      spot(tip, 2.4, 2.4, '#fff');
      spot(off(top, 10), 128, 58, 'url(#ice)', 0.42, 'class="flare"');
    }
    s += '</g>';
  }
  [...cells].sort((a, b) => a.x - b.x || a.y - b.y).forEach(tile);
  s += `<g font-family="Helvetica Neue,Helvetica,Arial,sans-serif">
<text x="61" y="175" font-size="${fontSize}" font-weight="700" letter-spacing="-1.5" fill="url(#num)">${count}</text>
<text x="${captionX + 1}" y="108" font-size="30" font-weight="500" letter-spacing="5" fill="#76e6ff">${year}</text>
<text x="${captionX}" y="163" font-size="27" font-weight="500" letter-spacing="3.5" fill="#e0efff">${noun.toUpperCase()}</text>
</g></svg>`;
  return { animated: s, still: s.replace(/<style>[\s\S]*?<\/style>/, '') };
};
