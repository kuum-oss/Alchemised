;(()=>{
 // Three circles of sound. A turn carries the nested circles with it, so
 // tuning from the outside in always works. The clock only paints the haze.
 const x=118,y=101,step=Math.PI/6,radius=i=>73-21*i;
 const wrap=a=>((a%12)+12)%12;
 const delta=(a,b)=>wrap(b-a+6)-6;
 const point=(angle,d)=>[x+Math.round(Math.sin(angle*step)*d),y-Math.round(Math.cos(angle*step)*d)];
 const layers=['Внешнее кольцо','Среднее кольцо','Внутреннее кольцо'];
 const pitch=[146.83,196,293.66];
 function init(m){
  const [a,b,c]=m.listen;
  const target=[a+c,b+4,c-4].map(wrap);
  const offsets=[-a,b-11,-(3+c%3)];
  m.rose={target,turns:target.map((v,i)=>wrap(v+offsets[i])),ring:0}
 }
 function gap(m){
  return m.rose.turns.map((n,i)=>delta(n,m.rose.target[i]))
 }
 function turn(m,i,n){
  const h=m.rose;
  if(i<0||i>=h.turns.length)return;
  h.ring=i;m.feedback='';
  const stepBy=delta(h.turns[i],n);
  if(!stepBy)return;
  for(let j=i;j<h.turns.length;j++)h.turns[j]=wrap(h.turns[j]+stepBy);
  const off=Math.abs(gap(m)[i]);
  tone(pitch[i],.25,.017);
  if(off)tone(pitch[i]+off*3,.16,.009);
  else tone(pitch[i]*2,.46,.019)
 }
 function hear(m){
  const h=m.rose,g=gap(m),i=g.findIndex(n=>n!==0);
  if(i!==-1){
   h.ring=i;
   const n=g[i];
   return miss(layers[i]+' не совпало. Поверни '+(n>0?'вправо →':'влево ←')+' на '+Math.abs(n)+' '+(Math.abs(n)===1?'шаг.':Math.abs(n)<5?'шага.':'шагов.'))
  }
  complete11(m,1)
 }
 function key(m,k,use){
  if(m.done)return;
  if(use)return hear(m);
  const h=m.rose,i=h.ring;
  if(k==='ArrowUp'||k==='ArrowDown'){
   h.ring=clamp(i+(k==='ArrowUp'?-1:1),0,h.turns.length-1);m.feedback='';
   if(h.ring!==i)tone(pitch[h.ring],.15,.013)
  }
  if(k==='ArrowLeft'||k==='ArrowRight')turn(m,i,h.turns[i]+(k==='ArrowRight'?1:-1))
 }
 function ring(u,v){
  const d=Math.hypot(u-x,v-y);
  return d<21?-1:d>88?4:clamp(Math.round((73-d)/21),0,2)
 }
 function aim(m,i,u,v){
  if(Math.hypot(u-x,v-y)<18)return;
  turn(m,i,Math.round(Math.atan2(u-x,y-v)/step))
 }
 function click(m,u,v){
  if(m.done)return;
  const i=ring(u,v);
  if(i===-1)return hear(m);
  if(i<m.rose.turns.length)aim(m,i,u,v)
 }
 function drag(m,d,u,v){
  if(m.done||m.stage!==d.stage)return;
  const i=ring(d.u,d.v);
  if(i>=0&&i<m.rose.turns.length)aim(m,i,u,v)
 }
 // Precompute pixel outlines once. The high crest has a short echo on
 // each side. A dotted silhouette stays visible without relying on colour.
 const rings=new Map(),waves=new Map();
 function circle(d,c){
  if(!rings.has(d)){
   const pts=[];
   for(let j=0;j<7*d;j++)pts.push(point(j*12/(7*d),d));
   rings.set(d,pts)
  }
  for(const [u,v] of rings.get(d))r(u,v,1,1,c)
 }
 function contour(i,a,c,dotted){
  const id=12*i+a;
  if(!waves.has(id)){
   const pts=[];
   for(let j=0;j<576;j++){
    const t=j/48-6,w=Math.exp(-.4*t*t)*Math.cos((3+i*.75)*t);
    pts.push(point(t+a,radius(i)-1+Math.round(6*w)))
   }
   waves.set(id,pts)
  }
  const pts=waves.get(id);
  for(let j=0;j<576;j++){
   if(dotted&&j%12>=8)continue;
   const [u,v]=pts[j];r(u,v,dotted?2:1,dotted?2:1,c)
  }
 }
 function medallion(m,gaps){
  const h=m.rose,ready=gaps.every(n=>!n);
  glow(x,y,110,.26,'92,182,190');
  oval(x,y,86,86,'#050a17ee');
  circle(85,'#7d5736');circle(83,'#cc9d62');
  for(let i=0;i<12;i++){
   for(const side of [-1,1]){
    const [u,v]=point(i+.36*side,85),[a,b]=point(i+.12*side,90);
    line(u,v,a,b,'#996f43');line(a,b,...point(i,85),'#bd945c');
    line(a,b,...point(i+.29*side,88),'#c5975c');
    diamond(a,b,1,'#866c4d')
   }
   line(...point(i,84),...point(i,92),'#b19260');diamond(...point(i,92),1,'#f3cf98')
  }
  for(let i=0;i<3;i++){
   const d=radius(i),active=h.ring===i;
   const c=active?'#c79755':'#47566b';
   if(active){
    oval(x,y,d+9,d+9,'#37262c');
    oval(x,y,d-10,d-10,'#090e1b')
   }
   circle(d+9,c);circle(d-10,c);
   for(let j=0;j<12;j++){
    const [u,v]=point(j,d-8);
    r(u,v,1,1,c);
   }
   if(i>=h.turns.length)continue;
   const goal=h.target[i],angle=h.turns[i],off=gaps[i];
   const [U,V]=point(goal,d+5),[u,v]=point(angle,d+5);
   contour(i,goal,off?sea9:'#479d92',true);
   diamond(U,V,7,ink);diamond(U,V,6,sea9);diamond(U,V,4,ink);
   contour(i,angle,off?brass9:light9,false);
   glow(u,v,off?16:21,.5,off?'244,155,68':'66,231,209');
   diamond(u,v,5,ink);diamond(u,v,4,off?brass9:light9);
   diamond(u,v,2,off?'#ce671f':'#3fb8af');diamond(u-1,v-1,1,light9)
  }
  const c=ready?light9:brass9;
  oval(x,y,19,19,ready?'#154a45':'#151a2a');circle(19,c);circle(16,'#6f664c');
  if(ready)glow(x,y,29,.28,'140,247,227');
  for(let j=-3;j<=3;j++){
   const d=Math.round((4-Math.abs(j))*(1.6+.6*Math.cos(3*m.clock+j)));
   r(x+3*j-1,y-d,2,2*d+1,c)
  }
 }
 function draw(m){
  backdrop(tests[m.n][4]);
  if(m.done)return;
  const gaps=gap(m),ready=gaps.every(n=>!n);
  const haze=gaps.reduce((sum,n)=>sum+Math.abs(n),0)/(6*gaps.length);
  const noise=.96*haze;
  const t=m.clock;
  r(0,0,480,198,'rgba(5,9,23,'+(.05+noise*.7)+')');
  for(let j=0;j<64;j++){
   const u=(77*j+t*(3+j%4))%480,v=(43*j+Math.sin(j+t*.7)*3)%195;
   if(j%7===0)glow(u,v,8,.15);
   r(u,v,j%7?1:2,1,j%7?'#a6cbd166':'#ffe6ab99')
  }
  medallion(m,gaps);
  const c=ready?sea9:'#b18452';
  rim9(223,131,241,57,c,'#06111ded');
  // The smaller waveform gradually resolves into a single flowing line.
  for(let i=0;i<=212;i++){
   const u=237+i,f=i/212;
   const b=Math.sin(Math.PI*f),v=168+Math.round(10*b*Math.sin(f*9-t*1.75));
   const d=Math.round(noise*(6+5*Math.sin(i*2+t*2)+3*Math.cos(i*.37-t))*b);
   if(d>0)r(u,v-d,1,d*2+1,'#456078');
   r(u,v,1,2,ready?sea9:brass9);
   if(i===Math.floor((t*.24%1)*212)){glow(u,v,11,.45);diamond(u,v,2,light9)}
  }
 }
 function ui(m){
  const g=gap(m),i=m.rose.ring,ready=g.every(n=>!n),next=g.findIndex(n=>n!==0);
  const note=ready?'Волны совпали. Коснись центра узора или нажми E.':
   m.feedback||(
   !g[i]?'Это кольцо настроено. Выбери другое клавишей '+(next<i?'↑':'↓')+' или потяни его золотой ромб.':
   'Совмести золотые ромбы с бирюзовыми. Начни с внешнего кольца. ↑ ↓ выбор, ← → поворот.');
  const tag=(x,s,c)=>'<div style="pointer-events:none;position:absolute;white-space:nowrap;left:'+x/4.8+'%;top:53.7%;transform:translate(-50%,-50%);font:1.82cqw/1 Georgia,serif;color:'+c+'">'+s+'</div>';
  return {note,overlay:tag(285,'Голос Феррона',light9)+tag(401,ready?'Совпало':layers[i],ready?sea9:brass9),
   counter:g.filter(v=>!v).length+' из '+g.length,keys:['Left','Up','Down','Right'],action:'Слушать'}
 }
 mods11.breath={init,key,click,drag,draw,ui};
})();
