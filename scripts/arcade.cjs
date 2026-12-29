'use strict';
// Three parallel balls. Each impact collects one row of three dated bricks.
module.exports = function arcade({cells,total}) {
 const days=cells.filter(d=>d.n>0);
 if(days.some(d=>!/^\d{4}-\d\d-\d\d$/.test(d.date)||!Number.isSafeInteger(d.n))||days.reduce((v,d)=>v+d.n,0)!==total)throw Error('Invalid calendar');
 const rows=Math.min(6,Math.max(1,Math.ceil(days.length/12))),cols=12,groups=4*rows;
 const period=Math.max(8,groups*.81+1.7),pace=(period-1.7)/groups;
 const t=i=>(i+.49)*pace, pc=s=>+(s*100/period).toFixed(4)+'%';
 let html='',css='',id=0,q=196;
 const rand=()=>((q=(q*16807)%2147483647)/2147483647);
 const add=s=>html+=s+'\n',box=(x,y,w,h,c,o=1)=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+o+'"/>');
 const anim=(kf,curve='linear',delay=0)=>{
   const a='a'+id++;css+='@keyframes '+a+'{'+kf+'}.'+a+'{animation:'+a+' '+period+'s '+curve+' '+delay+'s infinite}\n';return a
 };
 const move=(x,y,s=1)=>'transform:translate('+x+'px,'+y+'px) scale('+s+')';
 const star='M-4-16H4V-4H16V4H4V16H-4V4H-16V-4H-4Z';
 const glyph={
  0:'0e11131519110e',1:'040c140404041f',2:'1e01010e10101f',3:'1e01010e01011e',4:'02060a121f0202',
  5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',
  S:'0f10100e01011e',C:'0f10101010100f',O:'0e11111111110e',R:'1e11111e141211',E:'1f10101e10101f',
  M:'111b1515111111',Y:'1111110a040404','-':'0000001f000000',A:'0e11111f111111',T:'1f040404040404',
  G:'0f10101311110f',P:'1e11111e101010',U:'1111111111110e', '+':'0004041f040400',
  L:'1010101010101f','!':'04040404040004'
 };
 const stamp=(x,y,str,s,c,sp=1)=>{
  let d='';for(const [i,k] of Array.from(String(str)).entries())glyph[k].match(/../g).forEach((r,j)=>{
    let row=parseInt(r,16).toString(2).padStart(5,'0');
    for(const m of row.matchAll(/1+/g))d+='M'+((5+sp)*i+m.index)+' '+j+'h'+m[0].length+'v1h-'+m[0].length+'z'
  });
  add('<path transform="translate('+x+' '+y+') scale('+s+')" fill="'+c+'" d="'+d+'"/>')
 };
 const paper='#fff7d8',mint='#5dfce6',yellow='#ffde52',pink='#ff496b';
 const shades=[['#ff3e69','#ff8899','#a81548'],['#ff8c34','#ffcb76','#c54022'],['#ffdd44','#fffba6','#e18c28'],['#43f5cc','#b8ffe9','#0ba59e'],['#58b9ff','#b4e9ff','#3262d2'],['#be84ff','#e8c4ff','#6941b8']];
 const colors=rows===3?[0,2,3]:rows===2?[1,3]:rows===4?[0,1,2,3]:[0,1,2,3,4,5];
 add('<defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#0a0d1c"/><stop offset=".65" stop-color="#13132e"/><stop offset="1" stop-color="#0e1326"/></linearGradient><radialGradient id="glow"><stop stop-color="#469cff" stop-opacity=".55"/><stop offset="1" stop-color="#2461ff" stop-opacity="0"/></radialGradient><pattern id="crt" width="4" height="5" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#03061a" opacity=".085"/></pattern></defs>');
 box(0,0,1600,500,'url(#bg)');
 for(let i=0;i<90;i++){
  let x=420+Math.floor(rand()*1160),y=Math.floor(rand()*490),sz=i%5?3:5;
  box(x,y,sz,sz,i%2?'#6f7bac':'#fcd6a1',.5)
 }
 add('<g stroke="#35336a" fill="none" stroke-width="2" opacity=".65">');
 for(let x=-240;x<2300;x+=98)add('<path d="M'+(1010+(x-1010)*.42)+' 315L'+x+' 500"/>');
 for(let y of [315,323,335,351,374,404,445,498])add('<path d="M410 '+y+'H1600"/>');
 add('</g>');
 // HUD. Hand-drawn seven-row digits and a tiny, hopping comet.
 box(0,0,415,500,'#0b0c1c');
 box(409,30,4,440,'#38365c');
 for(let i=0;i<7;i++)box(407,49+i*65,8,10,i%3===0?mint:'#73719d');
 const heart='M1 0H4V1H5V0H8V1H9V4H8V5H7V6H6V7H5V8H4V7H3V6H2V5H1V4H0V1H1Z';
 for(let i=0;i<3;i++){
  add('<g transform="translate('+(208+i*56)+' 53) scale(4.6)"><path d="'+heart+'" fill="'+pink+'"/><path d="M1 1h2v1H2v1H1z" fill="#fff1de"/></g>')
 }
 stamp(45,56,'SCORE',4.2,paper,1.5);
 let score=0;
 const digits=Math.max(3,String(total).length),size=320/(6*digits-1);
 function showScore(i){
   const a=anim('0%{opacity:'+(i?0:1)+'}'+(i?pc(t(i-1))+'{opacity:1}':'')+(i<groups?pc(t(i))+'{opacity:0}':'')+'100%{opacity:'+(i===groups?1:0)+'}','steps(1,end)');
   // Show the final total when CSS animation is unavailable.
   add('<g class="'+a+'" opacity="'+(i===groups?1:0)+'">');
   const n=String(score).padStart(digits,'0'),y=179-3.5*size;
   stamp(45,y+8,n,size,'#d64e24');stamp(45,y,n,size,yellow);
   add('</g>');
 }
 showScore(0);
 stamp(47,279,'TARGET',4.6,'#9a9ec4',1.6);
 const tx=String(total),ts=Math.min(6,123/(6*tx.length-1));stamp(364-ts*(6*tx.length-1),275,tx,ts,mint);
 box(46,339,318,3,'#38365c');
 const sprite=[
 '          y     ','      o  yy     ','     oo yyy   o ','  o  oyyyyy  oo ','  ooyyyyyyyooo  ',' ooyyyyyyyyyyo  ',
 ' oyyywwyyywwyyo ',' oyywkkwywkkwyo ','ooyywkkwywkkwyoo','ooyyywwyyywwyyoo',' oyyyyyyyyyyyoo ',' ooyykkyyykkyoo ','  rooyykkkyyoo  ','   rrooooooor   ','    rrroorrr    '];
 css+='@keyframes bob{0%,100%{transform:translateY(1px)}50%{transform:translateY(-1px)}}.bob{animation:bob .73s ease-in-out infinite}';
 add('<g transform="translate(42 369) scale(6)"><g class="bob"><title>Starfire</title>');
 sprite.forEach((row,j)=>{for(const m of row.matchAll(/(.)\1*/g))if(m[1]!==' ')box(m.index,j,m[0].length,1,({y:yellow,r:pink,w:'#fff',k:'#17182d',o:'#ff762e'})[m[1]])});
 add('</g></g>');
 stamp(163,398,'MMY-001',4.9,paper);
 const step=92,left=496,padY=430,r=13,bottom=padY-r,H=Math.min(48,Math.floor(240/rows)-9),top=55;
 const bricks=Array.from({length:rows*cols},()=>[]);
 days.forEach((d,i)=>bricks[Math.floor(i*bricks.length/Math.max(days.length,bricks.length))].push(d));
 const points=[],paddle=[];
 const pl=(s,x,y)=>points.push([s,x,y]);
 const emit=(x,y,at,c,count)=>{
  add('<g transform="translate('+x+' '+y+')">');
  for(let i=0;i<count;i++){
   const dir=(i+.3)*2*Math.PI/count,dist=36+rand()*67,dx=Math.round(Math.cos(dir)*dist),dy=Math.round(Math.sin(dir)*dist),sz=5+Math.floor(rand()*9);
   const a=anim('0%,'+pc(at-.001)+'{opacity:0;'+move(0,0)+'}'+pc(at)+'{opacity:1;'+move(0,0)+'}'+pc(at+.13)+'{opacity:1;'+move(Math.round(dx*.7),Math.round(dy*.7-14))+'}'+pc(at+.36)+',100%{opacity:0;'+move(dx,dy+21,.25)+'}');
   add('<rect class="'+a+'" width="'+sz+'" height="'+sz+'" fill="'+(i%3?c:paper)+'" opacity="0"/>')
  }
  add('</g>');
 };
 const center=g=>left+step*(1+g*3);
 pl(0,center(0)+82,bottom);paddle.push([0,center(0)+82,padY]);
 for(let i=0;i<groups;i++){
  const row=rows-1-Math.floor(i/4),g=(rows-1-row)%2?3-i%4:i%4,x=center(g),y=top+row*(H+10),at=t(i);
  const [main,light,shadow]=shades[colors[row]],cut=anim('0%{opacity:1}'+pc(at)+'{opacity:0}'+pc(period-.23+row*.014)+'{opacity:1}100%{opacity:1}','steps(1,end)');
  for(let k=-1;k<=1;k++){
   const bx=x+step*k-42,b=bricks[row*cols+g*3+1+k],n=b.reduce((s,d)=>s+d.n,0);
   score+=n;
   add('<g transform="translate('+bx+' '+y+')"><title>'+b.map(d=>d.date+' · '+d.n).join(' / ')+'</title>');
   add('<path d="M5 0H79V5H84V'+(H-5)+'H79V'+H+'H5V'+(H-5)+'H0V5H5Z" fill="'+main+'" opacity=".1"/>');
   add('<g class="'+cut+'">');
   box(0,5,84,H-10,shadow);box(5,0,74,H,shadow);box(0,5,84,H-16,main);box(5,0,74,H-6,main);box(5,0,74,4,light);box(0,5,5,H-16,light);box(8,6,8,4,paper,.8);
   const num=String(n),sz=Math.min(3.5,(H-10)/7,58/(num.length*6-1));
   if(n)stamp(42-sz*(num.length*6-1)/2,(H-6-7*sz)/2,num,sz,'#181629');
   else add('<path d="'+star+'" transform="translate(42 '+(H/2-3)+') scale(.55)" fill="#171429"/>');
   add('</g></g>');emit(bx+42,y+H/2,at,main,8);
  }
  showScore(i+1);
  const dir=(rows-1-row)%2?-1:1;
  const nxt=i%4===3?x+dir*24:x+dir*138;
  pl(at,x,y+H+r);pl(at+pace*.5,nxt,bottom);
  paddle.push([at-.05,x,padY],[at+pace*.5,nxt,padY],[at+pace*.52,nxt,padY+4],[at+pace*.55,nxt,padY]);
  emit(nxt,padY,at+pace*.5,mint,4);
 }
 pl(period-.44,1010,92);paddle.push([period-.33,1010,padY]);
 const motion=(track,lag=0)=>anim(track.map(([s,x,y])=>pc(s)+'{'+move(x,y)+'}').join('')+'100%{'+move(...track.at(-1).slice(1))+'}','linear',lag);
 const fade=anim('0%,'+pc(period-.55)+'{opacity:1}'+pc(period-.21)+',100%{opacity:0}');
 add('<g class="'+fade+'">');
 const pad=motion(paddle);
 add('<g class="'+pad+'" transform="translate('+paddle[0][1]+' '+padY+')">');
 box(-133,6,266,17,'#268ba6');box(-127,0,254,28,'#268ba6');box(-127,0,254,21,mint);box(-125,0,250,5,'#fff');
 for(let side of [-1,1]){
  box(side<0?-135:103,5,32,19,'#f33f69');
  box(side<0?-129:103,0,26,18,'#ff6b50');box(side<0?-129:103,0,26,5,'#ffcf88')
 }
 for(let j=-2;j<3;j++)box(j*12-3,9,6,8,'#13759c');
 add('</g>');
 for(let z=8;z>=0;z--){
  const cl=motion(points,z*.014);
  add('<g class="'+cl+'" transform="translate('+points[0][1]+' '+bottom+')">');
  for(let k=-1;k<=1;k++){
    const x=step*k,c=[pink,yellow,mint][k+1];
    if(!z)add('<circle cx="'+x+'" r="46" fill="url(#glow)"/>');
    const sz=26-z*2;
    box(x-sz/2,-sz/2,sz,sz,c,+(1-z*.11).toFixed(2));
    if(!z){box(x-9,-11,18,22,paper);box(x-11,-8,22,16,paper)}
  }
  add('</g>');
 }
 add('</g>');
 // A brief result screen, with the score still visible on the left.
 const open=t(groups-1)+.28;
 const victory=anim('0%,'+pc(open)+'{opacity:0;'+move(0,12,.7)+'}'+pc(open+.17)+'{opacity:1;'+move(0,0,1.12)+'}'+pc(open+.28)+','+pc(period-.49)+'{opacity:1;'+move(0,0)+'}'+pc(period-.29)+',100%{opacity:0;'+move(0,-10,.91)+'}');
 add('<g transform="translate(1010 189)"><g class="'+victory+'" opacity="0">');
 stamp(-245,-38,'CLEAR!',14,'#170e23');
 stamp(-245,-42,'CLEAR!',14,'#ff5966');
 stamp(-245,-49,'CLEAR!',14,'#fff5b8');
 for(let k of [-1,1]){
   for(let [x,y,s,c] of [[306,-8,1.8,mint],[347,29,.9,pink],[357,-48,.63,yellow]])add('<path fill="'+c+'" d="'+star+'" transform="translate('+(k*x)+' '+y+') scale('+s+')"/>');
 }
 add('</g></g>');
 for(let i=0;i<6;i++)emit(542+(i%3)*123+(i>2?693:0),i%2?98:272,open+i*.11,[pink,mint,yellow][i%3],14);
 box(0,0,1600,500,'url(#crt)');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="500" viewBox="0 0 1600 500" role="img"><title>mmy-001 · '+total+' contributions · '+days.length+' active days</title><style>'+css+'</style>'+html+'</svg>';
};
