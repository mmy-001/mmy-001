'use strict';
// Perspective fluid orbits and a lensed far side, drawn without scripts inside the image.
module.exports=function gravity({cells,total,label}){
 let r=611;const rng=()=>((r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296),pick=(a,b)=>a+rng()*(b-a),round=n=>Math.round(n*10)/10, days=cells.filter(c=>c.n),top=Math.max(1,...days.map(d=>d.n));
 const duration=(a,b)=>round(pick(a,b))+'s';
 let out=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="500" viewBox="0 0 1600 500" role="img" aria-label="mmy-001 · ${total} contributions · ${days.length} active days">
 <title>mmy-001 · 事件视界 · ${total} contributions · ${label}</title><defs>
 <radialGradient id="sky"><stop stop-color="#362522"/><stop offset=".39" stop-color="#130f11"/><stop offset=".87" stop-color="#07080b"/><stop offset="1" stop-color="#040508"/></radialGradient>
 <radialGradient id="halo"><stop offset=".33" stop-color="#ffd3ac" stop-opacity=".95"/><stop offset=".41" stop-color="#ff8d49" stop-opacity=".63"/><stop offset=".61" stop-color="#ca5921" stop-opacity=".13"/><stop offset="1" stop-color="#a84222" stop-opacity="0"/></radialGradient>
 <radialGradient id="rim"><stop stop-color="#010204"/><stop offset=".78" stop-color="#030304"/><stop offset=".90" stop-color="#0c0b10"/><stop offset=".96" stop-color="#5b2919"/><stop offset=".99" stop-color="#ec8948"/><stop offset="1" stop-color="#ffe9bb"/></radialGradient>
 <linearGradient id="light" x1="0" x2="1"><stop stop-color="#e17843" stop-opacity="0"/><stop offset=".15" stop-color="#9f5938" stop-opacity=".38"/><stop offset=".32" stop-color="#ffae67"/><stop offset=".40" stop-color="#fff9e7"/><stop offset=".51" stop-color="#ffefce"/><stop offset=".60" stop-color="#ffbb76"/><stop offset=".73" stop-color="#b45523" stop-opacity=".61"/><stop offset="1" stop-color="#ff9955" stop-opacity="0"/></linearGradient>
 <linearGradient id="spark"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".31" stop-color="#ebf7ff" stop-opacity=".72"/><stop offset=".46" stop-color="#fff"/><stop offset=".69" stop-color="#ffde9c" stop-opacity=".57"/><stop offset="1" stop-color="#eb7147" stop-opacity="0"/></linearGradient>
 <linearGradient id="haze"><stop offset=".15" stop-color="#08090d" stop-opacity=".78"/><stop offset=".4" stop-color="#08090d" stop-opacity="0"/></linearGradient>
 <path id="star" d="M-17 0Q-1 -1 0 -12Q1 -1 17 0Q1 1 0 12Q-1 1 -17 0" fill="#fff4d8"/>
 <filter id="diffuse" x="-20%" y="-50%" width="140%" height="200%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="9"/></filter>
 </defs>
 <rect width="1600" height="500" fill="url(#sky)"/>`;
 const add=s=>out+=s+'\n';
 for(let b=0;b<6;b++){
  let d='';
  for(let i=0;i<210;i++){
   d+='M'+round(rng()*1600)+' '+round(rng()*500)+'h.1'
  }
  add(`<path d="${d}" stroke="${b%2?'#c9dbff':'#fff4d8'}" stroke-width="${.7+b*.17}" opacity="${round(.18+b*.07)}" stroke-linecap="round"/>`);
 }
 for(let i=0;i<22;i++){
  add(`<use href="#star" transform="translate(${round(pick(18,1580))} ${round(pick(10,475))}) scale(${round(pick(.16,.53))})"><animate attributeName="opacity" values=".85;.25;.85" begin="-${duration(0,3)}" dur="${duration(2,5)}" repeatCount="indefinite"/></use>`)
 }
 add('<g transform="translate(920 253) rotate(-11)"><circle r="356" fill="url(#halo)"/><ellipse cy="9" rx="805" ry="114" fill="url(#halo)" opacity=".68"/>');
 const span=(i,x)=>round(x+i*rng());
 const lens=(f,pathType)=>{ // f is the distance of the ring from its bright edge
  const w=round(190+f*160),h=round((pathType===0?144:130)+f*(pathType===0?85:63)),k=pathType===0?-1:1;
  let y=round(7+f*(pathType===0?-34:45)),t=round(w*.74),a=round(w*.41);
  return `M-924 ${y}C-630 ${y} -${w} ${y} -${t} ${round(k*h*.47)}C-${a} ${round(k*h*1.21)} ${a} ${round(k*h*1.21)} ${t} ${round(k*h*.47)}C${w} ${y} 560 ${y} 874 ${y}`;
 };
 const front=f=>`M-920 ${round(-7+27*f)}Q-503 ${round(-14-36*f)} -247 ${round(3+48*f)}Q-43 ${round(6+106*f)} 235 ${round(4+43*f)}Q445 ${round(4-23*f)} 899 ${round(-8+25*f)}`;
 function luminous(d,alpha,w){add(`<path d="${d}" stroke="url(#light)" stroke-width="${w}" opacity="${alpha}" filter="url(#diffuse)"/>`)}
 function torrent(route,rows,alpha,dir){
  for(let i=0;i<rows;i++){
   const f=rng()**1.85, d=route(f), op=round(alpha*pick(.35,.99)*(1-f*.65)), sw=round(pick(.55,2.3));
   add(`<path d="${d}" stroke="url(#light)" stroke-width="${sw}" opacity="${op}"/>`)
   if(i%3===0){
    const gap=Math.round(pick(50,270)),chunk=Math.round(pick(5,100)),len=dir*(gap+chunk);
    add(`<path d="${d}" stroke="url(#spark)" stroke-width="${round(sw*.86)}" opacity="${round(pick(.26,.86))}" stroke-dasharray="${chunk} ${gap}"><animate attributeName="stroke-dashoffset" from="0" to="${len}" dur="${round(Math.abs(len)/pick(130,390))}s" repeatCount="indefinite"/></path>`)
   }
  }
 }
 add('<g fill="none">');
 luminous(lens(.12,0),.88,21);luminous(lens(.08,1),.36,9);
 torrent(f=>lens(f,0),97,.81,1);torrent(f=>lens(f,1),57,.57,-1);
 add('</g><circle r="128" fill="url(#rim)"/><circle r="130" stroke="#ffdeaf" fill="none" stroke-width="1.2"/><circle r="135" stroke="#ffce84" fill="none" opacity=".51" stroke-width=".9"/>')
 add('<g fill="none">');
 luminous(front(.21),.91,30);luminous(front(.42),.78,17);
 torrent(front,101,.79,-1);
 // Scattered dust filaments.
 for (let i=0;i<36;i++){
  let x=round(pick(-320,350)),d=`M${x} ${round(pick(7,23))}q${span(44,9)} 0 ${span(155,69)} ${round(pick(-5,15))}`;
  add(`<path d="${d}" stroke="#ffdea5" stroke-width=".8" opacity=".45" stroke-dasharray="1 9 4 7"/>`);
 }
 add('</g>');
 const backdrop=out;
 let stillSparks="";
 for(let i=0;i<days.length;i++){
  const c=days[i], f=Math.sqrt(c.n/top),size=round(1.2+f*3.4),dur=round(5.2+c.y*.82+(c.x%8)*.45);
  const y=round(19+c.y*9), rad=round(325+((c.x*113)%463));
  const path=`M-${rad} 0 Q0 ${2*y} ${rad} 0 C${rad} -27 187 -12 137 -84 C69 -184 -69 -184 -137 -84 C-187 -12 -${rad} -27 -${rad} 0Z`
  const spark=`<title>${c.date} · ${c.n}</title><circle r="${round(size*3)}" fill="#ffb46b" opacity=".13"/><circle r="${size}" fill="#fff8e7"/>${f>.25?'<use href="#star" transform="scale('+round(f*1.35)+')"/>':''}`;
  const t=(i*.61803399)%1;
  stillSparks+=`<g transform="translate(${round(rad*(2*t-1))} ${round(4*y*t*(1-t))})">${spark}</g>`;
  add(`<g>${spark}<animateMotion path="${path}" begin="-${round(dur*t)}s" dur="${dur}s" repeatCount="indefinite"/></g>`)
 }
 const orbitEnd=out.length;
 add('</g><rect width="1600" height="500" fill="url(#haze)"/>');
 add(`<g fill="#f7f3ed" font-family="Menlo,Consolas,monospace"><text x="66" y="74" font-size="21" letter-spacing="5">MMY–001</text><text x="1534" y="458" font-size="16" letter-spacing="4" text-anchor="end" fill="#c5bcad">${label}</text>
 <g transform="translate(66 425)"><text y="-31" x="-6" font-family="Helvetica Neue,Arial,sans-serif" font-weight="300" font-size="${Math.min(120,408/String(total).length)}" letter-spacing="-6">${total}</text><text y="8" font-size="17" letter-spacing="5" fill="#dfd9ce">CONTRIBUTIONS</text></g>
 <path d="M1511 68h26m-13-13v26" stroke="#d4b99c" stroke-width="2"/></g></svg>`);
 // Without motion, every orbiting spark would stack at the origin.
 return { animated: out, still: (backdrop+stillSparks+out.slice(orbitEnd)).replace(/<animate\b[^>]*\/>/g,'') };
}
