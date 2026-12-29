'use strict';

// Pure renderer. Only the public calendar totals supplied by the caller are used.
module.exports = function renderSnake({cells, total, label, style = 'snake'}) {
  const W = 53, H = 7;
  const key = ({x,y}) => y*100+x;
  const pair = (x,y) => ({x,y});
  const D = [[1,0],[0,1],[-1,0],[0,-1]];
  const angle = (a,b) => D.findIndex(([x,y]) => a.x-b.x===x && a.y-b.y===y)*90;
  if (!Array.isArray(cells) || cells.length>W*H || typeof label !== 'string' ||
      !/^\d{4}(?:[–-]\d{2})?$/.test(label) ||
      !['snake','classic','ink','neon'].includes(style)) throw Error('Invalid calendar or style');
  const seen = new Set();
  for (const c of cells) {
    if (!Number.isInteger(c.x) || c.x<0 || c.x>=W || !Number.isInteger(c.y) || c.y<0 || c.y>=H ||
        !Number.isSafeInteger(c.n) || c.n<0 || typeof c.date !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(c.date) ||
        seen.has(key(c))) throw Error('Invalid or duplicate calendar cell');
    seen.add(key(c));
  }
  if (!Number.isSafeInteger(total) || cells.reduce((a,c)=>a+c.n,0)!==total)
    throw Error('Public count does not match the calendar');
  const fruit = cells.filter(c=>c.n);
  const target = Math.max(0,...fruit.map(c=>c.x));

  function run(body) {
    const left = new Map(fruit.map(c=>[key(c),c]));
    const frames = [{body,score:0}];
    function advance(z) {
      const bite = left.get(key(z));
      if (bite) left.delete(key(z));
      const score = frames.at(-1).score+(bite?.n || 0);
      const grow = bite && (fruit.length-left.size)%2===0 && body.length<26;
      body = [z,...body.slice(0,grow?body.length:body.length-1)];
      frames.push({body,score,bite});
    }
    return {frames,left,advance};
  }

  // Cover the first two rows in a loop. On step 28 the starting head
  // tile is free again (body length <= 26), even on a full calendar.
  // Then snake through the remaining rows. Every tile gets a pickup.
  function sweep() {
    const {frames,left,advance} = run(Array.from({length:12},(_,i)=>pair(13+i,0)));
    const route = [];
    for (let x=12;x>=0;x--) route.push(pair(x,0));
    for (let x=0;x<=13;x++) route.push(pair(x,1));
    route.push(pair(13,0));
    for (let x=14;x<W;x++) route.push(pair(x,x%2),pair(x,1-x%2));
    for (let y=2;y<H;y++) {
      for (let j=0;j<W;j++) route.push(pair(y%2?j:W-1-j,y));
    }
    for (const cell of route) {
      advance(cell);
      if (!left.size) break;
    }
    return frames;
  }

  function plan() {
    let initial = [[12,5],[11,5],[10,5],[9,5],[8,5],[8,4],[8,3],[8,2],[7,2],[6,2],[5,2],[4,2]].map(a=>pair(...a));
    if (!fruit.length) {
      const {advance,frames} = run(initial);
      for (let x=13;x<W;x++) advance(pair(x,5));
      for (let y=4;y>0;y--) advance(pair(W-1,y));
      for (let x=W-2;x>=0;x--) advance(pair(x,1));
      return frames;
    }
    if (fruit.length>70) return sweep();
    // Leave the first pickup in front of the head instead of underneath it.
    if (fruit.some(c=>key(c)===key(initial[0]))) {
      initial = initial.map(c=>pair(c.x-1,c.y));
      if (fruit.some(c=>key(c)===key(initial[0]))) return sweep();
    }
    let best;
    for (let seed=2;seed<16;seed++) {
      let state = seed;
      const random = ()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
      const {frames,left,advance} = run(initial);
      while (left.size && frames.length<196) {
        const body = frames.at(-1).body;
        const queue = [{p:body[0],parent:null,steps:0}], visited = new Set(body.map(key));
        let chosen, min = Infinity;
        for (const node of queue) {
          const {p,steps} = node;
          if (left.has(key(p))) {
            const price = steps + random()*4 + p.x*.58 + (p.x===target?12:0);
            if (price<min) {min=price;chosen=node;}
          }
          const dir = Math.floor(random()*4);
          for (let i=0;i<4;i++) {
            const [dx,dy] = D[(dir+i)%4], z = pair(p.x+dx,p.y+dy);
            if (z.x<0 || z.x>=W || z.y<0 || z.y>=H || visited.has(key(z))) continue;
            visited.add(key(z));
            queue.push({p:z,parent:node,steps:steps+1});
          }
        }
        if (!chosen) break;
        const path = [];
        for (let n=chosen;n.parent;n=n.parent) path.push(n.p);
        for (const z of path.reverse()) {
          advance(z);
          if (frames.at(-1).bite) break;
        }
      }
      if (!left.size && frames.length<=196 && (!best || frames.length<best.length)) best=frames;
    }
    return best || sweep();
  }

  const frames = plan();
  for (let i=0;i<frames.length;i++) {
    const {body} = frames[i];
    if (new Set(body.map(key)).size!==body.length ||
        (i>0 && angle(body[0],frames[i-1].body[0])<0)) throw Error('Invalid snake path');
  }
  if (frames.at(-1).score!==total) throw Error('Incomplete snake path');
  const bites = frames.flatMap((f,i)=>f.bite?[{...f.bite,t:i,score:f.score}]:[]);
  const when = new Map(bites.map(b=>[key(b),b.t]));
  const last = frames.length-1, L = last+18;
  const sec = +(Math.min(L*.114,32)).toFixed(3);
  const pct = t=>+(t/L*100).toFixed(4)+'%';

  // Separate styling from the common route and timing.
  const themes={
    snake:{bg:'#0d1117',dim:'#161f2a',text:'#dce7f5',weak:'#8594a8',s0:[50,118,255],s1:[146,245,255],colors:['#15803d','#20af51','#33d661','#a6f665'],bar:'#59dc80',cherry:'#ff5466'},
    ink:{bg:'#efece3',dim:'#dedcd2',text:'#181c20',weak:'#6d6a62',s0:[109,112,101],s1:[21,23,22],colors:['#f4976a','#fb6235','#ee3922','#bc1718'],bar:'#ef4527',cherry:'#fd4025'},
    neon:{bg:'#100e20',dim:'#24203b',text:'#fcf3d2',weak:'#9b96ba',s0:[147,64,255],s1:[255,83,159],colors:['#1b9eaa','#26d6d0','#6cfce0','#fef585'],bar:'#ffe963',cherry:'#ff4383'}
  }
  const rgb=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')'
  const font={
    '0':'01110 10001 10011 10101 11001 10001 01110','1':'00100 01100 00100 00100 00100 00100 01110','2':'11110 00001 00001 01110 10000 10000 11111','3':'11110 00001 00001 01110 00001 00001 11110','4':'00010 00110 01010 10010 11111 00010 00010','5':'11111 10000 10000 11110 00001 00001 11110','6':'01110 10000 10000 11110 10001 10001 01110','7':'11111 00001 00010 00100 01000 01000 01000','8':'01110 10001 10001 01110 10001 10001 01110','9':'01110 10001 10001 01111 00001 00001 01110',
    'M':'10001 11011 10101 10101 10001 10001 10001','Y':'10001 10001 01010 00100 00100 00100 00100','-':'00000 00000 00000 11111 00000 00000 00000','/':'00001 00001 00010 00100 01000 10000 10000'
  }

  const plain = style==='classic';
  const v = themes[plain?'snake':style];
  let s='',css='',push=t=>s+=t+'\n'
  const W0=1600,h=plain?282:428,x0=46,y0=plain?45:155,step=29
  const pos=({x,y})=>[x0+step*x,y0+step*y]
  const green=n=>v.colors[n===1?0:n<5?1:n<20?2:3]
  const moving=(name,rules,curve='linear')=>{css+='@keyframes '+name+'{'+rules+'}.'+name+'{animation:'+name+' '+sec+'s '+curve+' infinite}\n';return name}
  function txt(x,y,t,size,color=v.weak,extra=''){push('<text x="'+x+'" y="'+y+'" font-family="SFMono-Regular,Menlo,Consolas,monospace" font-size="'+size+'" fill="'+color+'" '+extra+'>'+t+'</text>')}
  function pixel(x,y,t,k,color,extra=''){
    let d=''
    for(const [i,c] of Array.from(t).entries())for(const [j,row] of font[c].split(' ').entries())for(const match of row.matchAll(/1+/g)){
      const w=match[0].length;d+='M'+(x+(i*6+match.index)*k)+' '+(y+j*k)+'h'+k*w+'v'+k+'h-'+k*w+'Z'
    }
    push('<path fill="'+color+'" shape-rendering="crispEdges" d="'+d+'" '+extra+'/>')
  }

  // Reuse the ten pixel glyphs across all frames. Scale wide counters to fit.
  const digits = Math.max(3,String(total).length)
  const dial = n=>String(n).padStart(digits,'0')
  const k = Math.min(5,Math.floor(1120/(6*digits))/10)
  function number(x,n,color,attr=''){
    const glyphs = Array.from(dial(n),(c,i)=>'<use href="#d'+c+'" x="'+i*6+'"/>').join('')
    push('<g transform="translate('+x+' '+(53.5-3.5*k)+') scale('+k+')" fill="'+color+'" '+attr+'>'+glyphs+'</g>')
  }
  push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W0+' '+h+'" width="'+W0+'" height="'+h+'" role="img" aria-label="mmy-001 · '+label+' · '+total+' public contributions">')
  push('<title>mmy-001 • '+total+' contributions on '+fruit.length+' days • '+label+'</title>')
  push('<rect width="1600" height="'+h+'" rx="'+(plain?0:20)+'" fill="'+v.bg+'"/>')
  if(!plain){
    pixel(36,33,'MMY-001',6,v.text)
    push('<defs>')
    for(let i=0;i<10;i++)pixel(0,0,String(i),1,'inherit','id="d'+i+'"')
    push('</defs>')
    txt(323,66,label,32,v.weak,'letter-spacing="3"')
    push('<g transform="translate('+Math.min(1192,1370-(digits*6+5)*k-80)+' 28) scale(3.6)"><path fill="'+v.bar+'" d="M5 0h4v2H5V1H3V0Zm3 2h2v1H8zM7 2h1v3H7v2H5V6h1V4h1ZM9 3h1v1h1v1h1v3h-1V6h-1V5H9Z"/><path fill="'+v.cherry+'" d="M2 6h4v1h1v4H6v1H2v-1H1V7h1ZM10 8h4v1h1v4h-1v1h-4v-1H9V9h1Z"/><path fill="#fff" d="M2 7h2v1H3v1H2ZM10 9h2v1h-1v1h-1Z"/></g>')
    const scores=[{t:0,score:0},...bites]
    scores.forEach((b,i)=>{
      let t=b.t,e=scores[i+1]?.t??L
      const begin = (i===0?'':'0%{opacity:0}')+pct(t)+'{opacity:1}'
      const end = (e===L?'100%':pct(e)+',100%')+'{opacity:0}'
      const className=moving('v'+i,begin+end,'steps(1,end)')
      number(1371-digits*6*k,b.score,v.bar,'class="'+className+'" opacity="'+(i===0?1:0)+'"')
    })
    pixel(1393,36,'/',5,v.weak)
    number(1453,total,v.text)
    push('<path d="M34 96H1566" stroke="'+v.dim+'" stroke-width="3"/>')
    const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
    // At either boundary a partial month may share a column with a full
    // month. Drop the short label instead of hiding the next full month.
    const starts = cells.filter((c,i)=>i===0 || c.date.slice(0,7)!==cells[i-1].date.slice(0,7))
    if (starts.length>1 && starts[1].x-starts[0].x<2) starts.shift()
    if (starts.length>1 && starts.at(-1).x-starts.at(-2).x<2) starts.pop()
    for (const {date,x} of starts) {
      txt(x0-12+x*step,128,months[Number(date.slice(5,7))-1],20,v.weak,'letter-spacing="2"')
    }
  }

  for(const c of cells){
    const [x,y]=pos(c)
    push('<rect x="'+(x-11.5)+'" y="'+(y-11.5)+'" width="23" height="23" rx="4" fill="'+v.dim+'"/>')
    if(!c.n)continue
    const t=when.get(key(c)),color=green(c.n)
    const className=moving('b'+t,'0%,'+pct(t-.48)+'{opacity:1}'+pct(t+.05)+','+pct(last+9)+'{opacity:0}'+pct(L-3)+',100%{opacity:1}')
    push('<g transform="translate('+x+' '+y+')"><rect x="-11.5" y="-11.5" width="23" height="23" rx="4" class="'+className+'" fill="'+color+'"><title>'+c.date+' · '+c.n+'</title></rect>')
    const flare=moving('f'+t,'0%,'+pct(t-.3)+'{opacity:0;transform:scale(.38)}'+pct(t+.55)+'{opacity:1}'+pct(t+3.5)+',100%{opacity:0;transform:scale(1.45)}')
    push('<path d="M-13 -13l-6 -6M13 13l6 6M13 -13l6 -6M-13 13l-6 6M0 -18v-6M0 18v6" stroke="'+v.bar+'" stroke-width="3.5" opacity="0" class="'+flare+'"/></g>')
  }

  const by=plain?254:382
  push('<rect x="34" y="'+by+'" width="1531" height="8" rx="4" fill="'+v.dim+'"/>')
  bites.forEach(({score,n,t})=>{
    let c=moving('p'+t,'0%,'+pct(t-.5)+'{opacity:0}'+pct(t+.5)+','+pct(last+10)+'{opacity:1}'+pct(L-2)+',100%{opacity:0}')
    push('<rect class="'+c+'" x="'+(34+Math.round((score-n)*1531/total))+'" y="'+by+'" width="'+Math.max(1,Math.round(score*1531/total)-Math.round((score-n)*1531/total)-1)+'" height="8" fill="'+green(n)+'" opacity="0"/>')
  })

  // A straight run needs only its endpoints. Interpolation supplies the rest.
  const length=frames.at(-1).body.length
  const group=moving('reset','0%{opacity:1}'+pct(last+6)+'{opacity:1}'+pct(last+13)+',100%{opacity:0}')
  push('<g class="'+group+'">')
  for(let i=length-1;i>=0;i--){
    const ps=frames.map(f=>f.body[i]?pos(f.body[i]):null)
    let path=''
    for(let n=0;n<ps.length;n++){
      const b=ps[n],a=ps[n-1],c=ps[n+1];if(!b)continue
      if(a&&c&&2*b[0]===a[0]+c[0]&&2*b[1]===a[1]+c[1])continue
      path+=pct(n)+'{transform:translate('+b[0]+'px,'+b[1]+'px)}'
    }
    let start=ps.findIndex(Boolean);if(start>0)path='0%,'+pct(start-.01)+'{opacity:0;transform:translate('+ps[start][0]+'px,'+ps[start][1]+'px)}'+pct(start)+'{opacity:1}'+path
    path+='100%{transform:translate('+ps.at(-1)[0]+'px,'+ps.at(-1)[1]+'px)}'
    let c=moving('r'+i,path)
    let sz=i?Math.max(14,26-.47*i):30,fill=rgb(v.s0,v.s1,Math.max(0,1-i/15))
    push('<g class="'+c+'" transform="translate('+(ps[0]||[-120,-120]).join(' ')+')"><rect x="'+(-sz/2)+'" y="'+(-sz/2)+'" width="'+sz+'" height="'+sz+'" rx="'+(i?6:9)+'" fill="'+fill+'"/>')
    if(!i){
      let turns='',a=-1
      frames.forEach((f,j)=>{let dir=angle(f.body[0],f.body[1]); if(dir!==a){turns+=pct(Math.max(0,j-.9))+'{transform:rotate('+dir+'deg)}';a=dir}})
      moving('face',turns+'100%{transform:rotate('+a+'deg)}','steps(1,end)')
      push('<g class="face" transform="rotate('+angle(frames[0].body[0],frames[0].body[1])+')"><path d="M14 0h8l5 -4m-5 4 5 4" fill="none" stroke="'+v.cherry+'" stroke-width="3.6"/><path d="M1 -10h7v6H1ZM1 4h7v6H1Z" fill="'+v.bg+'"/></g>')
    }
    push('</g>')
  }
  push('</g></svg>')
  const still=s
  const animated=s.replace('</title>','</title>\n<style>'+css+'</style>')
  return {animated,still}
}
