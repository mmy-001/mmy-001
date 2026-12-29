'use strict';

// A 400 × 125 pixel scene. Every point of light in the sky represents a contribution.
// For very large datasets, points aggregate adjacent contributions in chronological order.
module.exports = function sunsetTrain({ cells, total }) {
  let state = 249, rand = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const int=(a,b)=> Math.floor(a+rand()*(b-a+1)), pick = a=>a[int(0,a.length-1)];
  const count = Math.min(total, 590);
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="500" viewBox="0 0 400 125" shape-rendering="crispEdges" role="img" aria-labelledby="t d">
  <title id="t">落日列车 · ${total} contributions</title>
  <desc id="d">A passing coastal train at sunset. ${count === total ? 'Each star is one public contribution.' : count+' stars represent the public contributions in chronological order.'}</desc>
  <defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#252051"/><stop offset=".24" stop-color="#624793"/><stop offset=".51" stop-color="#db6491"/><stop offset=".72" stop-color="#ff9379"/><stop offset=".95" stop-color="#ffd57f"/></linearGradient>
  <radialGradient id="aura"><stop stop-color="#fffec9"/><stop offset=".28" stop-color="#ffbd76" stop-opacity=".86"/><stop offset="1" stop-color="#ff9456" stop-opacity="0"/></radialGradient>
  <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#e88988"/><stop offset=".38" stop-color="#9e6495"/><stop offset="1" stop-color="#3f3a74"/></linearGradient>
  <radialGradient id="lamp"><stop stop-color="#ffed8f" stop-opacity=".96"/><stop offset="1" stop-color="#ff562d" stop-opacity="0"/></radialGradient>
  <linearGradient id="lit" x2=".2" y2="1"><stop stop-color="#fff5b8"/><stop offset=".48" stop-color="#ffd781"/><stop offset="1" stop-color="#ef7156"/></linearGradient>
  </defs>`;
  const rect=(x,y,w,h,c,o=1)=>{svg+=`<path fill="${c}"${o===1?'':' opacity="'+o+'"'} d="M${x} ${y}h${w}v${h}h-${w}Z"/>`};
  const path=(d,c,stroke=0,o=1)=>{svg+=`<path ${stroke?'fill="none" stroke="'+c+'" stroke-width="'+stroke+'"':'fill="'+c+'"'} opacity="${o}" d="${d}"/>`};
  const glow=(x,y,a,b,c='lamp',o=1)=>{svg+=`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#${c})" opacity="${o}"/>`};
  const use=(id,x,y=0)=>{svg+=`<use xlink:href="#${id}" x="${x}" y="${y}"/>`};
  const move=(v,s,t=0)=>{svg+=`<animateTransform attributeName="transform" type="translate" values="${v}" dur="${s}s" begin="-${t}s" repeatCount="indefinite"/>`};
  const pulse=(v,s,t=0)=>{svg+=`<animate attributeName="opacity" values="${v}" dur="${s}s" begin="-${t}s" repeatCount="indefinite"/>`};
  const start=(position)=>{svg+=position?'<g transform="translate('+position+')">':'<g>'}, end=()=>{svg+='</g>'};
  // Rectangles of the same colour share a path.
  function batch(draw) {
    const by=new Map();
    draw((x,y,w,h,c)=>{if(!by.has(c))by.set(c,[]);by.get(c).push(`M${x} ${y}h${w}v${h}h-${w}Z`)});
    for(const [c,ds] of by)path(ds.join(''),c);
  }
  rect(0,0,400,68,'url(#sky)');
  glow(262,53,139,63,'aura');glow(262,50,60,42,'aura');
  // Pixel clouds assembled from circular lobes, shadow shelves and sunlit rims.
  function cloud(cx,cy,span,rise,palette){
    const lobes=[];
    for(let i=0;i<span/5;i++){
      const x=rand()*2-1,r=rise*(1-x*x)*(.25+.67*rand());
      lobes.push([cx+span*.42*x,cy-r*.29,Math.max(2,r*(.72+.66*rand())),r]);
    }
    const bounds = [];
    for(let x=cx-span;x<=cx+span;x++){
      let top=cy,bottom=cy-1;
      for(const [u,v,r,h] of lobes){
        const q=1-((x-u)/r)**2;if(q<=0)continue;
        top=Math.min(top,v-h*Math.sqrt(q));bottom=Math.max(bottom,v+.5*h*Math.sqrt(q));
      }
      if(top>=bottom)continue;
      bounds.push([x,Math.round(top),Math.round(bottom),Math.round((Math.sin(x*.39)+Math.cos(x*.18))*1.3)]);
    }
    batch(dot=>{
      for(const [x,a,b,k] of bounds){
        const deep=Math.min(8,Math.floor((b-a)*.34));
        for(let y=a;y<=b;y++){
          let idx=0;
          if(y>a+3 && y>cy-rise*.34+k)idx=1;
          if(y>b-deep+k*.58)idx=2;
          if(y===b || (y===a && x<260 && x>cx+span*.14))idx=3;
          if(y===b-1&&x%7<2)idx=3;
          if(idx===0||idx===1){let j=y;while(j<b && j+1<=b-deep+k*.58 && (idx===1||j+1<=cy-rise*.34+k))j++;dot(x,y,1,j-y+1,palette[idx]);y=j}
          else dot(x,y,1,1,palette[idx]);
        }
      }
      for(let i=0;i<span/6;i++)dot(cx+int(-span/2,span/2),cy+int(0,5),int(2,15),1,pick(palette.slice(1)));
    });
  }
  const deep=['#463073','#693a83','#b34e8a','#f68091'];
  const mid=['#a34781','#d86085','#f8817f','#ffb67b'];
  const low=['#ee777b','#ff9273','#ffad72','#ffe494'];
  svg+='<defs><g id="drift">';
  for(const [x,y,w,h,p] of [[12,32,130,27,deep],[78,40,94,19,mid],[147,26,66,8,deep],[203,42,84,9,mid],[323,39,64,18,mid],[394,30,100,29,deep],[432,41,120,14,mid],[59,50,124,10,low],[162,53,94,6,low],[295,55,82,5,low],[376,48,120,9,low]])cloud(x,y,w,h,p);
  for(let i=0;i<42;i++){let y=int(10,57);rect(int(0,425),y,int(4,37),1,y<33?'#f37f97':'#ffd08d',.52)}
  svg+='</g></defs>';
  start();move('0 0;-450 0',240,1);use('drift',-450);use('drift',0);use('drift',450);end();
  for(let y=-16;y<=16;y++){let w=Math.round(Math.sqrt(16.5**2-y*y));rect(262-w,50+y,2*w,1,y<9?'#fffee4':'#ffed9e')}
  glow(262,51,58,37,'aura',.45);
  for(let i=0;i<6;i++){let y=42+i*4;rect(int(220,248),y,int(23,56),1,'#ffc571',.76)}
  // One chronological sample per star. The busiest days sparkle most brightly.
  let ci=0, index=0;
  const stars=Array.from({length:6},()=>[]);
  for(let i=0;i<count;i++){
    const offset=Math.floor(i*total/count);
    while(ci+1<cells.length&&index+cells[ci].n<=offset) index+=cells[ci++].n;
    const x=int(1,398),y=int(1,25),bright=cells[ci].n>5;
    stars[i%6].push([x,y,bright]);
  }
  stars.forEach((points,i)=>{
    start();pulse('.35;1;.35',3+i*.45,i*.62);
    for(const [x,y,b] of points){
      const color=b?'#fff8db':'#cabbe9';
      rect(x,y,b?.55:.4,b?.57:.39,color);
      if(b&&rand()<.1){rect(x-1,y,2.5,.4,color,.8);rect(x,y-1,.45,2.5,color,.8)}
    }
    end()
  });
  // Distant headlands and the coastal skyline.
  function ridge(knots,c,base){
    const pts=[];
    for(let i=1;i<knots.length;i++){
      let [a,b]=knots[i-1], [x,y]=knots[i];
      for(let u=a;u<x;u++){
        let h=Math.round(b+(u-a)/(x-a)*(y-b)+Math.sin(u*.51)*.55+Math.sin(u*.22)*.6);
        pts.push('H'+u+'V'+h);
      }
    }
    path('M0 '+base+pts.join('')+'H400V'+base+'Z',c);
  }
  ridge([[0,38],[36,47],[63,39],[106,55],[152,44],[167,47],[176,46],[221,62],[249,68],[282,68],[321,54],[344,56],[399,39]],'#a95788',66);
  ridge([[0,52],[50,46],[92,57],[121,53],[161,58],[184,54],[234,66],[288,66],[334,60],[370,48],[400,51]],'#67477d',66);
  // Rooftop towers and the last rays on their west-facing windows.
  for(const x of [23,66,95,137,368]){
    const y=int(38,50);
    rect(x,y,5,66-y,'#554075');
    rect(x+1,y-2,3,3,'#554075');
    rect(x+2,y-7,.5,6,'#513769');
    rect(x+2,y-7,.8,.8,'#ffae92');
    for(let k=y+1;k<64;k+=2)rect(x+1,k,3,.65,'#ffa477',.75)
  }
  for(const [n,col] of [[0,'#584077'],[1,'#392e61']]){
    batch(dot=>{
      for(let x=0;x<400;x+=int(2,5)){
        const dist=Math.abs(260-x);if(dist<48+n*19)continue;
        let w=int(2,7),h=1+Math.floor(int(2,17)*Math.min(1,(dist-48)/95)*(1-.33*n)),y=66-h;
        dot(x,y,w,h,col);
        if(rand()<.43)dot(x+1,y-int(1,3),1,3,col);
        for(let a=x+1;a<x+w;a+=2)for(let k=y+1;k<65;k+=2)if(rand()<.36)dot(a,k,1,1,pick(['#ffa478','#ffc480','#b86484']));
      }
    });
  }
  rect(0,66,400,59,'url(#sea)');
  for(let i=0;i<3;i++){
    start();move(i===1?'0 0;-3 0;0 0':'0 0;3 0;0 0',4+i,i);pulse('.44;.98;.44',3+i,i);
    batch(dot=>{
      for(let j=0;j<205;j++){
        let x=int(0,400),y=int(66,105),c=y<72?'#ffb37d':pick(['#79588e','#c67592','#e08d94']);
        dot(x,y,int(1,9),1,c);
      }
      for(let y=66;y<=98;y++)for(let k=0;k<4;k++){
        let dx=int(-12,12)+int(-y+66,y-66)*.6;
        dot(Math.round(260+dx),y,int(2,10),1,Math.abs(dx)<8?'#fff2aa':'#ffb46d');
      }
    });end();
  }
  // Two small fishing boats offshore.
  for(let i of [0,1]){
    start();move(i?'0 0;8 -1;0 0':'0 0;-6 1;0 0',11+i,i*2);
    let x=i?305:200,y=i?72:75;
    rect(x,y,10,1,'#62395f');rect(x+1,y+1,8,1,'#62395f');rect(x+4,y-2,3,2,'#7d4368');rect(x+3,y-5,.6,5,'#62395f');rect(x+4,y-2,1,1,'#ffcda4');end();
  }
  // Migrating birds with separately phased wing beats.
  start('269 20');move('455 27;-60 7',36,13);
  for(const [x,y] of [[0,0],[11,-4],[21,-6],[14,3],[26,6],[39,4],[52,10]]){
    svg+=`<path fill="none" stroke="#33204a" stroke-width=".8" d="M${x} ${y}l2 2 3 -2"><animate attributeName="d" dur="1.5s" begin="-${(x%7)*.2}s" repeatCount="indefinite" values="M${x} ${y}l2 2 3 -2;M${x} ${y+2}l2 -1 3 1;M${x} ${y}l2 2 3 -2;M${x} ${y}l2 2 3 -2"/></path>`;
  }
  end();
  const ink='#1b193b',black='#100f28',purple='#3e3056';
  // Ballast and concrete supports.
  for(let x=-7;x<404;x+=38){
    rect(x,108,7,18,ink);rect(x-2,110,11,4,purple);rect(x,113,2,12,'#573253');
    path(`M${x+4} 122l12 -12h4l-16 15Z`,ink);
  }
  rect(0,107,400,5,ink); rect(0,107,400,1,'#fa9468');rect(0,110,400,1,'#533254');
  for(let i=0;i<400;i+=3)rect(i,106,2,1,black);
  rect(0,105,400,1,ink);
  for(let x=0;x<400;x+=9){rect(x,100,1,5,'#49274c');rect(x,100,9,.65,'#49274c')}
  // Catenary and stepped crossarms.
  for(let x=-52;x<430;x+=91){
    path(`M${x} 55q45 12 91 0M${x} 51q45 11 91 0M${x} 61q46 9 91 0`,ink,.62);
    for(let u of [13,34,57,78])rect(x+u,u===13||u===78?58:60,.48,17,ink,.7);
    rect(x,46,1.6,60,ink);rect(x-.5,49,3,1,ink);
    for(let y of [51,55,61]){rect(x-3,y,9,1,ink);for(let z of [-2,2,4])rect(x+z,y-1,1,1,ink)}
    path(`M${x} 74l11 -7h-11`,ink,.8);rect(x+9,67,.75,8,ink);
  }
  rect(0,75,400,.65,ink);
  // Five carriages. All fittings are drawn in local coordinates.
  function carriage(i) {
    const front=i===4,back=i===0;
    svg+=`<g transform="translate(${i*65} 0)">`;
    if(!front)rect(62,92,4,7,ink);
    rect(2,82,59,20,ink);rect(0,84,63,17,ink);
    rect(3,81,56,2,'#5f4666');rect(4,81,55,1,'#e39a78');
    for(let x of [9,25,46]){rect(x,79,9,2,purple);rect(x+1,79,7,.7,'#eeb180');rect(x+2,80,5,.65,ink)}
    if(i===1||i===3)path('M27 80l-5 -2 6 -3 6 3 -5 2M25 75h7',ink,.74);
    rect(1,84,61,15,'#146481');rect(1,85,61,9,'#f0c498');rect(1,94,61,1,'#ff8153');rect(1,95,61,1,'#813345');
    rect(1,96,61,1,'#25a0a3');rect(1,99,61,1,'#2b3b60');
    for(let x of [6,46]){rect(x,101,10,3,ink);rect(x+1,103,3,2,black);rect(x+6,103,3,2,black);rect(x+1,103,1,1,'#8e515b')}
    for(let x of [20,29,35])rect(x,102,5,2,'#362340');
    for(let x of [3,9,18,24,30,36,45,51,57]){
      if(x===9||x===36){
        rect(x-1,85,9,15,'#374067');rect(x,86,7,12,'#dfa784');rect(x,96,7,2,'#237484');rect(x+3,86,1,13,'#714263');
        for(let z of [x,x+4])rect(z,87,3,5,'url(#lit)');continue;
      }
      let w=x===57?4:5;
      rect(x-1,86,w+1,7,ink);rect(x,87,w,5,'url(#lit)');
      if(rand()<.72){const u=x+int(0,2);rect(u,90,2,2,'#70405a');rect(u,89,1.6,1.6,'#714159');rect(u,91,3,1,'#58395b')}
      rect(x,87,w,.7,'#fff8c3');
    }
    if(front||back){
      let x=front?61:0;
      rect(x,86,2,7,'#34263f');rect(x,97,2,1,'#ffe58e');rect(x,93,2,2,front?'#ffffc4':'#e43847');
      glow(x+1,94,front?13:6,front?6:4,'lamp',.77);
      if(front){path('M63 94l32 7v4l-32 -10Z','#ffd397',0,.22);rect(58,83,4,1,'#fff0ae')}
    }
    end();
  }
  start('64 0');move('-330 0;409 0',18,9.6);
  for(let i=0;i<5;i++)carriage(i);
  end();
  // In the foreground, a red scarf catches the wind beside a seated cat.
  const dark='#100e28';
  path('M0 115H32V113H50V116H76V118H140V122H210V124H273V120H296V115H323V111H356V108H400V125H0Z',dark);
  for(let x=291;x<401;x+=11){
    let y=108-Math.floor((x-291)*.08);rect(x,y,1,8,black);path(`M${x} ${y}l11 -1`,black,1)
  }
  // Backpack, windblown skirt, knees and hair.
  path('M330 111h3l1 -10h2v10h2l-1 -12 3 -1 -2 -6 -1 -7 -2 -2h-3l-2 3v9l-4 5h6Z',dark);
  rect(331,77,5,7,dark);rect(332,76,3,1,dark);rect(330,79,1,5,dark);
  path('M336 78l3 5v3h-5l-2 -5Z',ink);rect(330,80,1,2,'#ffe4ac');
  rect(336,86,4,8,'#201638');rect(337,86,2,1,'#993a54');
  path('M330 86v8l-4 6h3l3 -6v-8Z','#4f2e52');
  rect(330,84,7,2,'#f44852');
  svg+='<path fill="#eb384c" d="M336 84l7 -2 7 2 5 -3v2l-5 3 -7 -2 -7 2Z"><animate attributeName="d" values="M336 84l7 -2 7 2 5 -3v2l-5 3 -7 -2 -7 2Z;M336 84l7 1 7 -4 6 1v2l-6 -1 -7 4 -7 -1Z;M336 84l7 -2 7 2 5 -3v2l-5 3 -7 -2 -7 2Z" dur="2.1s" repeatCount="indefinite"/></path>';
  path('M318 112v-4l2 -3v-4l2 2h2l2 -2v4l-1 1 1 3v3Z',dark);
  path('M319 111q-6 1 -6 -4',dark,1.2);
  rect(320,103,.6,2,'#ffaf8a');rect(321,106,4,.75,'#ef5256');
  rect(331,78,.75,2,'#f1a387');rect(332,76,3,.55,'#ec937d');
  // Foreground summer foliage.
  for(let [cx,cy,r] of [[0,83,28],[23,102,18],[43,113,9],[384,109,19],[400,88,23],[374,105,10],[3,-4,22],[400,-7,28]]){
    for(let k=0;k<3;k++){
      const c=['#673156','#36204a',dark][k];
      batch(dot=>{for(let i=0;i<140;i++){
        let a=rand()*Math.PI*2,t=Math.sqrt(rand())*r;
        let x=Math.round(cx+Math.cos(a)*t), y=Math.round(cy+Math.sin(a)*t+k*3);
        dot(x,y,int(1,5),int(1,4),c)
      }})
    }
  }
  for(let i=0;i<46;i++){
    let x=int(-47,0),y=int(12,112),s=int(10,32);
    start(x+' '+y);move(`${x} ${y};130 ${y+8};260 ${y-2};420 ${y+13}`,s,int(0,s));pulse('.33;1;.33',2+i%3,i);
    rect(0,0,pick([1,1.5,2]),.65,pick(['#ffbd87','#ff8194','#ffe8aa']));end();
  }
  rect(0,113,97,12,dark);
  svg+=`<text x="9" y="121.3" font-family="Menlo,Consolas,monospace" font-size="5.25" font-weight="bold" letter-spacing=".8" fill="#ffd7b2" shape-rendering="auto">${total} CONTRIBUTIONS</text></svg>`;
  return svg;
};
