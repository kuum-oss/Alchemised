;(()=>{
 // The two impressions are a focus aid. They come from the same hand-drawn engraving.
 const X=132,Y=7,W=207,H=166,centre=[223,104],fang=[184,67],talons=[[274,25],[305,55]];
 const arc=(a,d=55)=>[Math.round(centre[0]+Math.cos(a)*d),Math.round(centre[1]+Math.sin(a)*d)];
 const gold='#ffda88',blue='#9cedda',iron='#1a1927',ochre='#916342';
 const plates=[];
 function engraving(){
  // Indexed inks. Keep the original pixels at all scales, including the inspection lens.
  const a=new Uint8Array(W*H);
  function px(x,y,c){a[(Math.round(y)-Y)*W+Math.round(x)-X]=c}
  function stroke(x,y,u,v,c,w=1){
   const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));
   for(let j=0;j<=n;j++)for(let k=0;k<w;k++)for(let l=0;l<w;l++)px(x+(u-x)*j/n+k,y+(v-y)*j/n+l,c)
  }
  function pen(c,...p){for(let k=2;k<p.length;k+=2)stroke(p[k-2],p[k-1],p[k],p[k+1],c)}
  function poly(c,...p){
   const ys=p.filter((_,j)=>j%2);
   for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
    const nodes=[];
    for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
     const b=p[j+1],e=p[k+1];
     if((b<=y&&y<e)||(b>y&&y>=e))nodes.push(p[j]+(p[k]-p[j])*(y-b)/(e-b))
    }
    nodes.sort((x,y)=>x-y);
    for(let i=0;i<nodes.length;i+=2)stroke(nodes[i],y,nodes[i+1],y,c)
   }
   pen(c,...p,p[0],p[1])
  }
  // Scales and spines, tapered where the tail enters the open jaw.
  for(let i=0;i<39;i++){
   const u=(i+1.4)*.142;
   if(u>3.44&&u<4.12)continue;
   poly(1,...arc(u-.06,61),...arc(u-.105,66-i%3),...arc(u+.07,61));
   pen(4,...arc(u-.06,62),...arc(u-.08,64-i%2))
  }
  for(let y=38;y<170;y++)for(let x=154;x<292;x++){
   const u=Math.atan2(y-104,x-223),h=Math.hypot(x-223,y-104)-55;
   const w=9*Math.min(1,.28+Math.abs(u+2.39)*1.35);
   if(Math.abs(h)>w)continue;
   const phase=(u*55+Math.abs(h)*.77+200)%7;
   let c=1;
   if(Math.abs(h)<w-1.3){
    if(h< -w*.55)c=phase>5.8?1:4;
    else if(phase<1)c=1;
    else if(phase<2.2)c=h>1?4:3;
    else c=phase<4?3:2
   }
   px(x,y,c)
  }
  // Snout, forked antlers, cheek plates and ivory fangs.
  poly(1,166,90,158,94,161,84,151,89,157,77,151,71,160,72,156,58,163,64,163,52,172,59,184,55,191,54,189,59,193,61,185,66,178,70,180,75,194,68,190,77,179,82,172,91);
  poly(2,159,83,165,71,159,63,166,68,165,57,172,63,181,58,186,58,178,64,174,74,183,80,172,82,162,89,166,79);
  poly(3,167,74,163,69,172,72,170,68,181,61,181,64,177,68,174,79);
  pen(4,157,74,166,77,160,86,169,80,169,85);
  pen(4,163,56,169,66,175,61,186,56);
  pen(4,180,76,187,74,192,70);
  pen(2,182,61,188,58,190,62);
  poly(1,178,63,182,62,184,74,180,69);
  poly(1,184,61,188,60,190,70,186,67);
  poly(5,179,64,181,63,183,71);
  poly(5,185,62,187,61,189,68);
  poly(1,169,65,177,62,173,69);
  pen(6,170,66,175,64,172,67);px(173,65,1);px(171,66,5);
  pen(3,188,57,189,56);
  // Wing membranes join at the diagonal. The two terminal hooks face away from the joint.
  poly(1,245,54,258,40,270,32,262,29,275,22,290,21,310,18,306,35,308,50,304,63,298,54,291,69,283,62,277,77,271,64,260,65);
  poly(3,248,52,262,39,282,31,299,25,274,42,260,57);
  poly(3,267,60,290,39,303,26,299,49,290,63,284,55,278,69,274,60);
  poly(1,253,54,301,21,307,22,267,68);
  poly(2,261,60,299,26,264,64);
  pen(4,253,52,274,38,301,24,291,27,273,28,267,29);
  pen(4,268,64,302,28,296,48,290,60);
  pen(4,278,67,283,52,302,31,302,46);
  pen(1,258,55,276,38,301,25,286,31,263,41,266,50);
  pen(1,274,61,283,51,301,31,288,53,284,58);
  pen(1,293,45,297,51,302,46);
  pen(3,273,26,278,24,293,24,304,20,306,36,304,52);
  poly(1,286,25,273,27,266,25,264,19,270,21,282,20);
  poly(5,277,23,270,24,266,21,270,22);
  poly(1,301,50,304,58,313,61,315,57,310,58,308,47);
  pen(5,305,52,306,58,310,59);
  for(let i=0;i<6;i++){
   const x=262+5*i,y=60-5*i;
   pen(4,x-2,y,x,y+2,x+2,y+1);pen(3,x,y-3,x+4,y)
  }
  return a
 }
 function parchment(){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d'),art=engraving();
  let seed=24078;
  const rand=n=>((seed=(seed*16807)%2147483647)%n);
  for(let y=0;y<H;y++){
   const edge=Math.min(y,H-1-y),n=Math.round((y/H)**3*46)+Math.max(0,6-edge)*6;
   c.fillStyle='rgb('+(237-n)+','+(206-n)+','+(150-n)+')';c.fillRect(0,y,W,1);
   for(let i=0;i<18;i++){
    c.fillStyle=i%2?'#6d412517':'#ffefc33a';c.fillRect(rand(W),y,1+rand(5),1)
   }
  }
  for(let j=0;j<5;j++)for(const x of [j,W-1-j]){
   c.fillStyle='#623a245c';c.fillRect(x,0,1,H)
  }
  const palette=['',iron,'#453848','#91644c','#c09863','#fff4c1','#ffb042'];
  for(let j=0;j<art.length;j++)if(art[j]){
   c.fillStyle=palette[art[j]];c.fillRect(j%W,Math.floor(j/W),1,1)
  }
  // Build a small set of optical levels once. A box blur spreads the engraved ink;
  // the large strokes outlast the hatching and define the circle and its arrow.
  const weight=[0,1,.84,.63,.38,0,.22],sums=new Float32Array((W+1)*(H+1));
  const sum=(x,y)=>sums[clamp(y,0,H)*(W+1)+clamp(x,0,W)];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   sums[(y+1)*(W+1)+x+1]=weight[art[y*W+x]]+sum(x+1,y)+sum(x,y+1)-sum(x,y)
  }
  for(let n=0;n<=7;n++){
   const buf=document.createElement('canvas');buf.width=W;buf.height=H;
   const ctx=buf.getContext('2d'),b=n+1;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const d=(sum(x+b,y+b)+sum(x-b,y-b)-sum(x+b,y-b)-sum(x-b,y+b))/(4*b*b);
    if(d<=.02)continue;
    const p=x+X,q=y+Y;
    const ring=Math.abs(Math.hypot(p-223,q-104)-55);
    const arrow=Math.min(Math.abs(p+q-327)*.707,p>270?Math.abs(q-23):100,q<60?Math.abs(p-304):100);
    const dist=p>=258&&q<=70&&q>=19&&p<=308?Math.min(ring,arrow):ring;
    const solid=clamp((6-dist)*.5,0,1);
    ctx.fillStyle='rgba(26,25,39,'+(d*(1-n/9)+solid*n/9)+')';
    ctx.fillRect(x,y,1,1)
   }
   plates.push(buf)
  }
  return canvas
 }
 let page;
 function init(m){
  Object.assign(m,{cx:223,cy:104,hint:false,focusX:0,focusY:0,aimX:7+rand(4),aimY:6+rand(5)})
 }
 const near=(x,y,[u,v],s=13)=>Math.hypot(x-u,y-v)<=s;
 function aim(m,x,y){
  m.cx=clamp(Math.round(x),X+3,X+W-4);m.cy=clamp(Math.round(y),Y+3,Y+H-4);m.feedback=''
 }
 const focus=m=>Math.max(Math.abs(m.aimX-m.focusX),Math.abs(m.aimY-m.focusY));
 function inspect(m){
  if(m.stage===0){
   if(!near(m.cx,m.cy,fang,16))return miss('Ищи длинные клыки там, где дракон кусает свой хвост.');
   aim(m,...fang);complete11(m,3)
  }else if(m.stage===1){
   const i=talons.findIndex(p=>near(m.cx,m.cy,p,16));
   if(i<0)return miss('Посмотри на загнутые когти по краям крыльев справа вверху.');
   aim(m,...talons[i]);complete11(m,3)
  }else{
   if(focus(m)>1)return miss(Math.abs(m.aimX-m.focusX)>1?'Сначала сдвинь нижний ползунок. Убери двоение по горизонтали.':'Теперь сдвинь правый ползунок. Убери двоение по вертикали.');
   m.focusX=m.aimX;m.focusY=m.aimY;complete11(m,3)
  }
 }
 function adjust(m,x,y){
  const old=focus(m);
  m.focusX=clamp(Math.round(x),0,14);m.focusY=clamp(Math.round(y),0,14);m.feedback='';
  if(focus(m)<=1&&old>1)tone(587,.3,.032)
 }
 const rail=(x,y)=>x>=340&&x<=380&&y<=174?'y':x>=130&&x<340&&y>=170?'x':'';
 function slide(m,axis,x,y){
  if(axis==='x')adjust(m,(x-151)/12,m.focusY);
  if(axis==='y')adjust(m,m.focusX,(156-y)/10)
 }
 function click(m,x,y){
  if(m.stage===2){
   if(rail(x,y))return slide(m,rail(x,y),x,y);
   if(x<X||x>X+W||y<Y||y>Y+H)return
  }else aim(m,x,y);
  inspect(m)
 }
 function drag(m,d,x,y){
  if(d.stage!==m.stage)return;
  if(m.stage===2)return slide(m,rail(d.u,d.v),x,y);
  aim(m,x,y)
 }
 function release(m,d,x,y){
  if(d.stage!==m.stage||x<0||x>480||y<0||y>198||m.stage===2)return;
  inspect(m)
 }
 function key(m,k,use){
  if(k==='KeyV'){m.hint=!m.hint;m.feedback='';return}
  if(use)return inspect(m);
  const dx=+(k==='ArrowRight')-+(k==='ArrowLeft'),dy=+(k==='ArrowDown')-+(k==='ArrowUp');
  if(!dx&&!dy)return;
  if(m.stage===2)return adjust(m,m.focusX+dx,m.focusY-dy);
  aim(m,m.cx+dx*10,m.cy+dy*10)
 }
 function spot(m){
  if(m.stage===0)return fang;
  return talons[0]
 }
 function glass(m){
  const {cx:x,cy:y}=m,p=spot(m);
  const live=m.stage===0?near(x,y,p,16):talons.some(v=>near(x,y,v,16));
  const edge=live?blue:gold;
  g.save();
  g.beginPath();g.ellipse(x,y,24,24,0,0,Math.PI*2);g.clip();
  oval(x,y,24,24,iron);oval(x,y,23,23,edge);oval(x,y,22,22,iron);
  g.beginPath();g.ellipse(x,y,21,21,0,0,Math.PI*2);g.clip();
  g.drawImage(page,2*X-x,2*Y-y,2*W,2*H);
  glow(x-11,y-16,20,.21,'255,252,218');g.restore();
  for(const j of [-1,1]){
   line(x+j*25,y,x+j*18,y,iron,2);line(x+j*25,y,x+j*18,y,edge);
   line(x,y+j*25,x,y+j*18,iron,2);line(x,y+j*25,x,y+j*18,edge)
  }
  if(m.hint&&!live){
   bracket(...p,13,13,iron);bracket(...p,12,12,gold);glow(...p,24,.32)
  }
 }
 function mark(x,y,col){
  diamond(x,y,5,iron);diamond(x,y,4,col);diamond(x,y,2,iron);diamond(x,y,1,col)
 }
 function rulers(m){
  const {aimX:x,aimY:y,focusX:u,focusY:v}=m;
  const a=Math.abs(x-u)<=1?blue:gold,b=Math.abs(y-v)<=1?blue:gold;
  rim9(138,176,195,16,ochre,iron);rim9(346,7,17,159,ochre,iron);
  line(151,183,319,183,a);line(354,16,354,156,b);
  for(let i=0;i<=14;i++){
   const n=i%7?2:4;
   line(151+i*12,183-n,151+i*12,183+n,ochre);
   line(354-n,156-10*i,354+n,156-10*i,ochre)
  }
  if(m.hint){
   diamond(151+x*12,175,3,blue);diamond(364,156-y*10,3,blue)
  }
  mark(151+u*12,183,a);mark(354,156-v*10,b)
 }
 function draw(m){
  if(!page)page=parchment();
  backdrop('cipher-1');r(0,0,480,270,'#06091993');glow(155,56,163,.26);
  r(X-2,Y+3,W+6,H+4,'#06061494');r(X-1,Y-1,W+2,H+2,ochre);
  g.drawImage(page,X,Y);
  for(const x of [X+8,X+W-8])for(const y of [Y+9,Y+H-10]){
   const i=x<230?1:-1,j=y<90?1:-1;
   line(x+i*6,y,x+i*20,y,ochre);line(x,y+j*6,x,y+j*19,ochre);
   diamond(x,y,4,ochre);diamond(x,y,3,'#e1be83');diamond(x,y,1,ochre)
  }
  if(m.skipped)return;
  if(m.stage<2){
   glass(m);
   return
  }
  const merged=focus(m)<=1,dx=merged?0:m.aimX-m.focusX,dy=merged?0:m.aimY-m.focusY;
  const q=merged?7:clamp(8-Math.max(Math.abs(dx),Math.abs(dy)),0,6);
  g.save();
  r(X+2,Y+2,W-4,H-4,'#e1bf86ee');
  g.globalAlpha=merged?1:.65;
  g.drawImage(plates[q],X+dx,Y+dy);
  if(!merged)g.drawImage(plates[q],X-dx,Y-dy);
  g.restore();
  if(merged)glow(...centre,100,.11+.05*Math.cos(m.clock*4),'255,226,156');
  if(!m.done)rulers(m)
 }
 function ui(m){
  const p=m.stage===2;
  const goal=[
   'Найди клыки у хвоста. Нажми на них или наведи лупу стрелками и нажми E.',
   'Найди крылья справа вверху и отметь один из когтей.',
   focus(m)<=1?'Контуры совпали. Нажми на герб или E, чтобы разглядеть знак.':
    m.hint?'Передвинь оба ползунка к бирюзовым меткам. Затем нажми на герб.':
    'Прищурься. Сведи два контура ползунками или стрелками, затем нажми на герб.'
  ];
  return {note:m.feedback||goal[m.stage],keys:['Left','Up','Down','Right'],
   extra:btn('KeyV',m.hint?'Скрыть　V':'Подсказка　V'),action:p?'Разглядеть':'Отметить',
   counter:(m.stage+1)+' из 3　 ·　'+['Клыки','Крылья','Фокус'][m.stage]}
 }
 mods11.ouroboros={init,key,click,draw,ui,drag,release}
})();
