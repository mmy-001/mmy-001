'use strict';

// GitHub's signed-out contribution grid already includes any anonymous totals
// the profile owner has chosen to display. No API keys or private repositories.
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
// Ordered by Beijing date, starting on 2026-12-30. Re-runs keep the day's design.
const renderers = new Map([
  ['train', require('./train.cjs')],
  ['gravity', require('./gravity.cjs')],
  ['koi', require('./koi.cjs')],
  ['arcade', require('./arcade.cjs')],
  ['iso', require('./iso.cjs')]
]);
const modes = [...renderers.keys()];
const day = 86400000;
const launch = Date.UTC(2026,11,30);
const uid = 'mmy-001';

function modeFor(now) {
  const delta = Math.floor((now.getTime() + 8*3600000 - launch)/day);
  return modes[((delta % modes.length) + modes.length) % modes.length];
}

function fetchCalendar(to) {
  return execFileSync('curl', [
    '--fail','--silent','--show-error','--max-time','30','--retry','3',
    '--retry-delay','7','--proto','=https','--header','Accept-Language: en-US',
    'https://github.com/users/'+uid+'/contributions'+(to?'?to='+to:'')
  ], {encoding:'utf8', maxBuffer: 4*1024*1024});
}

function readDays(html) {
  const header = html.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?\s+in/i);
  if (!header) throw Error('Contribution total unavailable');
  const total = Number(header[1].replaceAll(',',''));
  const counts = new Map();
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi)) {
    counts.set(m[1], m[2].toLowerCase()==='no'?0:Number(m[2].replaceAll(',','')));
  }
  const cells = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="\d{4}-\d\d-\d\d"[^>]*>/g)) {
    const date = tag.match(/data-date="([^"]+)"/)[1];
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const n = counts.get(id);
    if(!Number.isSafeInteger(n) || n<0) throw Error('Missing day in calendar');
    cells.push({date,n});
  }
  cells.sort((a,b)=>a.date.localeCompare(b.date));
  if (cells.length<365 || cells.length>371 || cells.reduce((a,c)=>a+c.n,0)!==total)
    throw Error('Incomplete contribution grid');
  const origin = Date.parse(cells[0].date);
  if (cells.some((c,i)=>Date.parse(c.date)!==origin+i*day)) throw Error('Unexpected date sequence');
  return cells;
}

function parseCalendar(html,now,load=fetchCalendar) {
  const cells=readDays(html);
  // A signed-out rolling calendar can still end on yesterday in UTC.
  // Take only the missing Beijing day from GitHub's public year view.
  if(now) {
    const today=new Date(now.getTime()+8*3600000).toISOString().slice(0,10);
    const end=cells.at(-1).date;
    if(end!==today) {
      if(Date.parse(today)-Date.parse(end)!==day) throw Error('Stale contribution calendar');
      const current=readDays(load(today)).find(c=>c.date===today);
      if(!current) throw Error('Missing Beijing day');
      cells.push(current);
      if(cells.length>371) cells.splice(0,7);
    }
  }
  const total=cells.reduce((a,c)=>a+c.n,0);
  const origin=Date.parse(cells[0].date);
  const offset = new Date(origin).getUTCDay();
  cells.forEach((c,i)=>{
    c.x = Math.floor((offset+i)/7);
    c.y = (offset+i)%7;
    if(c.x>52) throw Error('Invalid calendar width');
  });
  const first = cells[0].date.slice(0,4), last = cells.at(-1).date.slice(0,4);
  return {cells,total,label:first===last?first:first+'–'+last.slice(2)};
}

function render(data,style) {
  const draw = renderers.get(style);
  if (!draw) throw Error('Unknown contribution design');
  const result = draw({...data,style});
  const animated = typeof result === 'string' ? result : result.animated;
  // The custom renderers emit only CSS blocks and self-closing SMIL animations.
  const still = result.still ?? animated
    .replace(/<style>[\s\S]*?<\/style>/g, '')
    .replace(/<animate(?:Transform|Motion)?\b[^>]*\/>/g, '');
  if (still === animated || /<animate|@keyframes/i.test(still))
    throw Error('Unexpected animation format');
  for(const svg of [animated,still]){
    if(!svg.startsWith('<svg ') || !svg.trim().endsWith('</svg>') ||
       /NaN|Infinity|<script|<foreignObject|\bonload=|\bhref=(?!"#)/i.test(svg) ||
       Buffer.byteLength(svg)>1000000) throw Error('Invalid contribution image');
  }
  return {animated,still};
}

if (require.main===module) {
  const now=new Date();
  const data=parseCalendar(fetchCalendar(),now);
  const style=modeFor(now);
  const result=render(data,style);
  const art=path.join(__dirname,'..','art');
  fs.mkdirSync(art,{recursive:true});
  for(const name of ['animated','still']) fs.writeFileSync(path.join(art,name+'.svg'),result[name]);
  console.log(data.cells[0].date, data.cells.at(-1).date, data.total+' contributions', style);
}
module.exports={modeFor,parseCalendar,render};
