'use strict';
module.exports = function pond({cells,total}) {
  const tau=2*Math.PI, cos=Math.cos,sin=Math.sin, round=Math.round;
  if (!Number.isSafeInteger(total) || total<0 || !Array.isArray(cells) || cells.length>371 ||
      cells.some(c=>typeof c.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(c.date)||!Number.isSafeInteger(c.n)||c.n<0))
    throw Error('Expected public contribution dates and nonnegative counts');
  const ink='#182f36', red='#d93d1b', paper='#f4eddd';
  let seed=84952;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let out='';
  const add=s=>{out+=s+'\n'};
  const use=(id,transform,other='')=>add('<use href="#'+id+'" transform="'+transform+'" '+other+'/>');
  add(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 500" width="1600" height="500" role="img" aria-label="锦鲤 · ${total} contributions"><title>锦鲤 · ${total} contributions</title>
<defs>
<radialGradient id="paper" cx=".49" cy=".4" r=".8"><stop stop-color="#faf5e9"/><stop offset="1" stop-color="#e9dfca"/></radialGradient>
<linearGradient id="leaf" x1=".2" x2=".8" y2="1"><stop stop-color="#486a61"/><stop offset=".78" stop-color="#234541"/><stop offset="1" stop-color="#1e3534"/></linearGradient>
<linearGradient id="blossom" x2="1" y2=".3"><stop stop-color="#fff8dd"/><stop offset=".6" stop-color="#fffbf0"/><stop offset="1" stop-color="#eaa99a"/></linearGradient>
<linearGradient id="white" x1="0" x2=".8" y2="1"><stop stop-color="#e1d8c5"/><stop offset=".52" stop-color="#fffef7"/><stop offset="1" stop-color="#dfdacb"/></linearGradient>
<linearGradient id="vermilion" x2=".4" y2="1"><stop stop-color="#ff6c27"/><stop offset="1" stop-color="#c52616"/></linearGradient>
<pattern id="grain" width="179" height="163" patternUnits="userSpaceOnUse">`);
  for(let i=0;i<128;i++) add(`<path d="M${round(rand()*178)} ${round(rand()*162)}l${(rand()*3).toFixed(1)} .5" stroke="#7e693a" opacity=".${10+round(rand()*9)}" stroke-width=".${5+round(rand()*4)}"/>`);
  add(`</pattern>
<g id="pad"><path d="M0 0L-63 -58Q-96 -24 -83 11Q-81 66 -29 77T49 68Q89 46 85 11Q92 -38 57 -60Q36 -88 -4 -77Q-28 -82 -50 -66Z" fill="url(#leaf)" stroke="#183d3a" stroke-width="1.2"/>`);
  for(let j=0;j<14;j++){let a=j*24-111;add(`<path transform="rotate(${a})" d="M0 0Q32 -3 73 0M33 -1l22 12M48 -1l13 -8M62 0l7 7" fill="none" stroke="#cfc38d" opacity=".49" stroke-width=".96"/>`);}
  add(`<circle r="4" fill="#ddc887"/><circle cx="39" cy="14" r="5" fill="#e7fff4" opacity=".38"/><circle cx="40" cy="12" r="2" fill="#fff"/><circle cx="47" cy="20" r="1.7" fill="#fff" opacity=".8"/></g>
<g id="lotus">`);
  for(let i=0;i<22;i++)add(`<path transform="rotate(${i*40+(i>8?19:0)+3*sin(i*17)}) scale(${(i<9?1:i<18?.78:.51)*(1+.08*sin(i*12))})" fill="url(#blossom)" stroke="#d49277" stroke-width=".9" d="M0 0Q13 -19 37 -12Q56 -8 68 0Q59 2 45 10Q23 24 0 0Z"/>`);
  for(let i=0;i<24;i++)add(`<path transform="rotate(${i*15})" stroke="#db8622" stroke-linecap="round" stroke-width="3.4" d="M5 0l${9+round(rand()*5)} 1"/>`);
  add(`<circle r="10" fill="#ffc249"/></g><path id="petal" d="M-12 -1Q-2 -8 9 -3L13 0L8 1L11 4Q0 9 -12 -1" fill="currentColor"/>
</defs><rect width="1600" height="500" fill="url(#paper)"/><rect width="1600" height="500" fill="url(#grain)"/>`);
  // Woodblock ripples, with generous space around the inscription.
  for(const [x,y,rx,ry,a,n] of [[1380,200,104,64,5,10],[597,314,117,72,-21,8],[857,-19,154,67,3,12],[1075,512,171,56,-7,7],[1510,430,155,77,14,9],[93,474,280,57,6,7]]) {
    add(`<g transform="translate(${x} ${y}) rotate(${a})" stroke="#698e81" fill="none">`);
    for(let j=0;j<n;j++)add(`<ellipse rx="${rx+j*11}" ry="${ry+j*7}" opacity=".${22-j}" stroke-width="${j%5===0?1.5:.9}" stroke-dasharray="${round(rx*2.6)} 54 158 97" stroke-dashoffset="${j*5}"/>`);
    add('</g>');
  }
  for(const [x,y] of [[572,295],[1323,163],[904,347],[1154,88]])for(let j=0;j<2;j++)
    add(`<ellipse cx="${x}" cy="${y}" rx="35" ry="19" fill="none" stroke="#446e69" stroke-width="1.4" opacity="0"><animate attributeName="rx" values="8;104" dur="5s" begin="-${j*2.5+x%4}s" repeatCount="indefinite"/><animate attributeName="ry" values="5;57" dur="5s" begin="-${j*2.5+x%4}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.4;0" dur="5s" begin="-${j*2.5+x%4}s" repeatCount="indefinite"/></ellipse>`);
  // A rounded stream, parameterised by distance. Each cross-section follows
  // the head's earlier path, with a travelling lateral wave strongest at the tail.
  const R=126, A=759,B=1186, S=B-A, P=2*S+tau*R;
  function track(s){
    s=(s%P+P)%P;
    if(s<S)return [B-s,250-R,Math.PI];
    s-=S;
    if(s<Math.PI*R){const a=Math.PI+s/R;return [A+R*sin(a),250+R*cos(a),a]}
    s-=Math.PI*R;
    if(s<S)return [A+s,250+R,0];
    const a=(s-S)/R;
    return [B+R*sin(a),250+R*cos(a),a]
  }
  function fish(scale,offset,dark){
    const N=132,dur=23, frames=Array.from({length:N+1},(_,i)=>i/N);
    const base=dark?'#1c2d33':'url(#white)', line=dark?'#091c24':'#9a8060';
    const spot='url(#vermilion)', pale='#fffaf0';
    function loc(t,u,v=0,precise=false){
      const s=P*t+offset-u*scale;
      const [x,y,a]=track(s);
      const phase=tau*(8*t-u/435+(dark?.37:0));
      const wave=(3+Math.pow(u/485,2.15)*42)*sin(phase);
      const d=R*(.093*sin(tau*s/P*3+.75)+.052*sin(tau*s/P*2))+scale*(v+wave);
      return precise ? [x+sin(a)*d,y+cos(a)*d] : [round(x+sin(a)*d),round(y+cos(a)*d)]
    }
    const animation=(field,values)=>`<animate attributeName="${field}" dur="${dur}s" repeatCount="indefinite" values="${values.join(';')}"/>`;
    function paint(d,fill,stroke='none',sw=1,opacity=1){
      const pts=[];
      const parts=d.split(/(-?\d+),(-?\d+)/);
      for(let i=1;i<parts.length;i+=3)pts.push([Number(parts[i]),Number(parts[i+1]),parts[i+2]]);
      const paths=frames.map(t=>parts[0]+pts.map(([u,v,s])=>loc(t,u,v).join(' ')+s).join(''));
      add(`<path fill="${fill}" stroke="${stroke}" stroke-width="${sw*scale}" opacity="${opacity}" d="${paths[0]}">${animation('d',paths)}</path>`)
    }
    function anchor(u,v,angle,body){
      const p=frames.map(t=>loc(t,u,v).join(' ')),angles=[];
      for(const t of frames){
        const l=loc(t,u-10,0,true),r=loc(t,u+10,0,true);
        let a=Math.atan2(r[1]-l[1],r[0]-l[0])*180/Math.PI+angle(t);
        if(angles.length){const prev=angles.at(-1);while(a-prev>180)a-=360;while(a-prev< -180)a+=360}
        angles.push(round(a))
      }
      add(`<g transform="translate(${p[0]})"><animateTransform attributeName="transform" type="translate" values="${p.join(';')}" dur="${dur}s" repeatCount="indefinite"/><g transform="rotate(${angles[0]})"><animateTransform attributeName="transform" type="rotate" values="${angles.join(';')}" dur="${dur}s" repeatCount="indefinite"/><g transform="scale(${scale})">${body}</g></g></g>`);
    }
    // A soft offset silhouette separates the fish from the surface.
    add('<g transform="translate(9 16)">')
    paint('M2,0 Q12,-42 94,-56 Q155,-56 209,-43 Q286,-21 369,-9 Q440,-60 484,-50 Q456,-10 445,0 L488,48 Q436,53 368,10 Q288,26 213,39 Q101,71 54,50 Q9,33 2,0Z','#4b574a','none',1,.095);
    add('</g>');
    // Fan-shaped paired fins and individual fin rays.
    for(const side of [-1,1])for(const u of [90,241]){
      const small=u>100;
      let path=`<g transform="scale(${small?.62:.86} ${side*(small?.62:.86)})"><path d="M-9 -3Q-19 43 3 62Q25 76 57 63Q59 40 44 11L26 -10Z" fill="${dark?'#657676':'#fffbec'}" stroke="${line}" stroke-width="1.5" opacity=".85"/><path fill="${dark?'#263b3e':'#e79049'}" opacity=".63" d="M-9 8Q-8 37 10 49Q24 53 32 39L40 32L28 6Z"/>`;
      for(let i=0;i<8;i++)path+=`<path d="M${i*3} 0Q${i*7-9} 29 ${i*7+3} ${61+round(6*sin(i*.45))}" fill="none" stroke="${line}" opacity=".53" stroke-width="1.2"/>`;
      anchor(u,-side*(small?28:34),t=>side*(12+13*sin(tau*8*t+u*.02)),path+'</g>')
    }
    paint('M355,-9 Q386,-15 410,-37 Q445,-65 494,-52 Q467,-34 448,0 Q466,35 494,52 Q449,65 410,37 Q388,13 355,9Z',dark?'#394d52':'#fffbed',line,1.5,.95);
    paint('M375,-4 Q403,-14 416,-23 Q406,-8 429,-4 L436,12 Q402,9 411,25 L377,6Z',dark?'#162c30':'#ec7e42','none',1,.71);
    for(const i of [-1,1]){
      paint(`M370,${i*6} Q412,${i*14} 472,${i*51} M384,${i*11} Q420,${i*33} 452,${i*52} M394,${i*14} Q423,${i*18} 451,${i*26}`,'none',dark?'#d7d4bb':'#ae8b65',1,.75);
    }
    const skin='M2,0 Q3,-25 39,-43 Q71,-58 112,-56 Q152,-56 193,-48 Q228,-42 260,-32 Q296,-22 328,-16 Q350,-11 377,-11 L377,11 Q350,11 328,16 Q297,22 260,32 Q228,42 193,48 Q152,56 112,56 Q71,58 39,43 Q3,25 2,0Z';
    paint(skin,base,line,1.6);
    paint('M74,-42 Q108,-63 143,-39 Q153,-27 160,-12 Q189,-12 195,18 Q197,37 164,44 Q142,55 122,44 Q116,29 98,34 Q89,12 63,12 Q78,-13 74,-42Z',dark?pale:spot);
    paint('M158,-43 Q183,-52 196,-39 Q203,-30 214,-28 Q217,-9 198,-3 Q178,-9 167,-22Z',dark?spot:ink);
    paint('M210,33 Q214,-5 237,-24 Q262,-37 277,-20 Q276,-1 297,3 Q292,22 268,20 Q250,34 235,24Z',dark?pale:spot);
    paint('M304,-16 Q326,-8 347,-9 L338,10 Q321,6 310,14Z',dark?red:ink);
    paint('M31,31 Q67,56 112,51 Q183,51 233,33 Q280,20 333,13 Q282,14 240,24 Q178,34 115,38 Q72,42 31,31Z','#58472e','none',1,.13);
    paint('M67,-38 Q110,-55 161,-39 M184,-35 Q220,-31 253,-20','none','#fdf3cf',3,.48);
    paint('M103,-3 Q138,-16 173,-8 Q203,-14 239,0 Q218,9 182,3 Q146,10 103,-3Z',dark?'#66787b':'#fff8df',line,1,.6);
    paint('M111,-4 Q159,3 216,-2 M133,-8 Q173,-7 202,-6','none',pale,2,.65);
    for(const u of [109,183,249]){
      let scales='';
      for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)scales+=`M${j*12+(i%2===0?6:0)} ${i*13-6} q11 6 0 13`;
      anchor(u,0,()=>0,`<path stroke="${dark?'#caa36c':'#9c511f'}" stroke-width="1.2" fill="none" opacity=".36" transform="scale(${u===249?.72:.93})" d="${scales}"/>`)
    }
    let head=`<path fill="${spot}" d="${dark?'M-11 -18 Q-3 -33 20 -27 Q28 -15 15 -11 L20 4 Q-10 11 -11 -18Z':'M-24 -1Q-20 -21 -3 -24Q15 -26 23 -10Q17 1 22 13Q2 29 -15 14Z'}"/><path d="M-25 -10Q-31 0 -25 10" fill="none" stroke="${dark?'#e8d2b1':'#bb7358'}" stroke-width="2.4"/><path d="M-8 -15Q-2 -19 7 -16" fill="none" stroke="#fff4d8" opacity=".59" stroke-linecap="round" stroke-width="2"/>`;
    for(const side of [-1,1])head+=`<g transform="scale(1 ${side})"><path d="M23 12Q44 35 14 45M-27 10Q-51 10 -56 28M-26 17Q-39 20 -44 28" fill="none" stroke="${dark?'#c2b493':line}" stroke-width="1.8" stroke-linecap="round"/><ellipse cy="31" rx="8" ry="6" fill="#d4a454" stroke="#492f20" stroke-width="1.8"/><circle cy="31" r="4.8" fill="#101913"/><circle cx="-1.7" cy="29" r="1.9" fill="#fff"/><circle cx="-17" cy="19" r="1.8" fill="${line}"/></g>`;
    anchor(31,0,()=>0,head);
  }
  fish(1,S+162,false);
  fish(.77,S+162+P*.5,true);
  for(const [x,y,a,z] of [[363,-42,16,1.04],[534,12,63,1.2],[450,61,-31,.71],[1620,335,-55,.98],[1487,510,16,1.57],[1589,445,-74,1.21],[1381,479,151,.8],[1439,390,92,.64],[62,550,67,1.12],[-32,442,104,.81]])
    use('pad',`translate(${x} ${y}) rotate(${a}) scale(${z})`);
  use('lotus','translate(1487 413) rotate(-14) scale(1.25)');
  use('lotus','translate(489 65) rotate(11) scale(.83)');
  const active=cells.filter(c=>c.n>0), span=Math.max(1,active.length-1);
  for(const [i,c] of active.entries()){
    const u=i/span, x=425+u*1135+rand()*65, y=256+122*sin(u*tau*1.29+1.95)+rand()*202-102;
    const a=round(rand()*160),s=(Math.min(1.29,.55+.12*Math.log2(c.n+1)+rand()*.22)*(active.length>100?.64:1)).toFixed(2);
    const dt=(5+rand()*6).toFixed(2);
    add(`<g transform="translate(${round(x)} ${round(y)})" opacity="${(.51+rand()*.48).toFixed(2)}" color="${i%3?red:'#ec8453'}"><title>${c.date} · ${c.n}</title><g><animateTransform attributeName="transform" type="translate" dur="${dt}s" repeatCount="indefinite" values="0 0;18 -9;4 -13;-9 -4;0 0"/><use href="#petal" transform="rotate(${a}) scale(${s})"/></g></g>`);
  }
  const size=Math.min(178,Math.floor(607/String(total).length));
  add(`<g fill="${ink}"><text x="89" y="275" font-family="Baskerville,Georgia,Times New Roman,serif" font-size="${size}" letter-spacing="-5">${total}</text><text x="97" y="327" font-family="Georgia,Times New Roman,serif" font-size="21" letter-spacing="5">CONTRIBUTIONS</text></g>
<path d="M100 360H356" stroke="#96825a" opacity=".48"/>
<g transform="translate(93 89) rotate(-4)"><rect width="39" height="39" rx="5" fill="#bb3521"/><rect x="3" y="3" width="33" height="33" rx="3" fill="none" stroke="${paper}" stroke-width="1"/><text x="19" y="29" text-anchor="middle" font-family="Songti SC,STSong,serif" font-size="26" fill="${paper}">鯉</text></g>
</svg>`);
  return out;
};
