;(()=>{
 // A link exists only where two adjacent patches of light meet. The same
 // graph drives the projection, controls and undo, with no hidden right answer.
 const paths=[
  [[0],[-1,1],[-2,2],[-1,3],[-2,0],[-3,1],[0,2],[-1,3],[-2,0],[-3,1],[0]],
  [[0],[-1,1],[0,2],[-1,1,3],[-2,2],[-3,-1],[0,-2],[1,-3],[0,2],[-1,3],[0]],
  [[0],[-1,1],[-2,2],[-3,-1,1],[-2,2],[-3,1,3],[0,2],[-1,3],[-2,0],[-3,1],[0]]
 ];
 const last=paths[0].length-1,adj=(m,j,c)=>(m.lights[j+1]||[]).filter(k=>Math.abs(k-c)===1);
 const options=m=>adj(m,m.stage,m.lane);
 function init(m){
  const side=Math.random()<.5?-1:1;
  m.lights=paths[Math.floor(Math.random()*paths.length)].map(row=>row.map(x=>x?side*x:0));
  m.footsteps=[0];m.stage=0;m.lane=0;m.i=0;m.facing=1;m.walks=[];m.pan=null;
 }
 // All coordinates converge at the end of the photographed floor. Move the
 // camera around that same point (including the background) as Helena walks.
 const vx=325,vy=84,zoom=j=>Math.pow(1.078,j);
 function point(j,c,z){
  const scale=z*Math.pow(.89,j);
  return [vx+(42*c-124)*scale,vy+96*scale,scale]
 }
 function clock(m){
  // The engine freezes the game clock on success. Let the final stride land.
  const tail=m.done&&!m.skipped?t-m.landed:0;
  return m.clock+(tail>=0?tail:2)
 }
 function camera(m,row){
  if(!m.pan)return zoom(row);
  const f=clamp((clock(m)-m.pan.resume)/m.pan.time,0,1);
  return m.pan.z+(zoom(row)-m.pan.z)*f*f*(3-2*f)
 }
 function motion(m){
  const now=clock(m);
  for(const a of m.walks)if(now<a.time+a.duration){
   const f=clamp((now-a.time)/a.duration,0,1),s=f*f*(3-2*f);
   return {row:a.j+(a.k-a.j)*s,col:a.c+(a.d-a.c)*s,frame:1+Math.floor(f*4)%4,face:a.face}
  }
  return {row:m.stage,col:m.lane,frame:0,face:m.facing}
 }
 function walk(m,j,c){
  m.walks=m.walks.filter(a=>a.time+a.duration>m.clock);
  const before=m.walks[m.walks.length-1],face=c>m.lane?1:-1;
  const time=before?before.time+before.duration:m.clock;
  m.walks.push({time,duration:.32,j:m.stage,k:j,c:m.lane,d:c,face});
  // Keep the whole stroke, even if the player traces it faster than the animation.
  if(time-m.clock>.28){
   let start=m.clock;
   const ratio=.54/(time+.32-m.clock);
   for(const a of m.walks){
    const passed=clamp((m.clock-a.time)/a.duration,0,1);
    a.duration*=ratio;a.time=start-a.duration*passed;start=a.time+a.duration
   }
  }
  m.lane=c;m.facing=face;m.i=0;m.feedback=''
 }
 function back(m){
  if(!m.stage)return;
  // A dead end can span several steps. Retrace every stride to the last
  // fork in one gesture, then point to its other branch.
  const retrace=!options(m).length;
  do{
   const c=m.footsteps[m.stage-1],from=m.lane;
   walk(m,m.stage-1,c);m.footsteps.pop();m.stage--;
   if(options(m).length>1)m.i=c-from
  }while(retrace&&m.stage&&options(m).length===1);
  tone(174,.18,.016)
 }
 function step(m,dx){
  const c=m.lane+dx;
  if(!options(m).includes(c)){
   if(!dx)m.feedback='Выбери направление стрелкой ← или →, затем сделай шаг клавишей E.';
   else miss('Здесь тень. Посмотри, куда тянется светлая полоса от ног Хелены.');
   return
  }
  walk(m,m.stage+1,c);m.footsteps.push(c);
  if(m.stage+1===last)m.landed=t;
  complete11(m,last)
 }
 function key(m,k,use){
  if(m.done)return;
  m.feedback='';
  if(k==='ArrowDown')return back(m);
  if(k==='ArrowLeft'||k==='ArrowRight'){m.i=k==='ArrowLeft'?-1:1;return}
  if(use||k==='ArrowUp'){
   if(!options(m).length)return back(m);
   step(m,m.i)
  }
 }
 function target(m,u,v,canBack,stroke=false){
  const z=camera(m,motion(m).row),j=m.stage,c=m.lane;
  let best=1,chosen=0;
  function tryPoint(row,lane,value){
   const [x,y,s]=point(row,lane,z);
   const w=stroke?19*s:Math.max(16,29*s),h=stroke?7*s:Math.max(7,10*s);
   const d=((u-x)/w)**2+((v-y)/h)**2;
   if(d<best){best=d;chosen=value}
  }
  if(canBack&&j)tryPoint(j-1,m.footsteps[j-1],2);
  for(const dir of [-1,1])tryPoint(j+1,c+dir,dir);
  return chosen
 }
 function click(m,u,v){
  if(m.done)return;
  const d=target(m,u,v,true);
  if(d===2)return back(m);
  if(!options(m).length)return;
  if(!d){m.feedback='Нажми на ближайшее светлое пятно слева или справа от Хелены.';return}
  m.i=d;step(m,d)
 }
 function drag(m,d,u,v){
  if(m.done||d.back||u<0||u>480||v<0||v>198)return;
  // Hold the floor still under the pointer. The fallback time also handles
  // a pointer cancelled outside the window, with no release callback.
  if(d.pin==null)d.pin=camera(m,motion(m).row);
  m.pan={z:d.pin,resume:m.clock+1.1,time:.4};
  const n=Math.max(1,Math.ceil(Math.hypot(u-d.x,v-d.y)/2));
  for(let q=1;q<=n&&!m.done;q++){
   const dir=target(m,d.x+(u-d.x)*q/n,d.y+(v-d.y)*q/n,!d.steps,true);
   if(dir===2){d.back=true;back(m);return}
   if(!dir||!options(m).includes(m.lane+dir))continue;
   step(m,dir);d.steps=(d.steps||0)+1;
   m.pan.time=Math.max(.32,d.steps*.077);
   if(m.done)m.pan.resume=m.clock
  }
 }
 function release(m,d,u,v){
  if(m.pan)m.pan.resume=m.clock;
  if(!m.done&&!d.steps&&!d.back&&v<=198)click(m,u,v)
 }
 // Paint window reflections one scan line at a time, including the clipped
 // lead lines, so their edges stay crisp on the game's indexed pixel raster.
 function band(a,b,lit,chosen){
  const [x,y,s]=a,[X,Y,S]=b;
  for(let h=Math.floor(Y);h<=Math.floor(y);h++){
   const f=clamp((y-h)/(y-Y),0,1),cx=x+(X-x)*f,w=(s+(S-s)*f)*16;
   const l=Math.round(cx-w),right=Math.round(cx+w);
   r(l,h,right-l,1,lit?'#e1f4ffa8':'#badfff62');
   r(l,h,1,1,'#e9f8ffbf');r(right,h,1,1,'#e9f8ffbf');
   r(Math.round(cx-w*.38),h,1,1,'#192b48aa');
   if(chosen)r(Math.round(cx+w*.9),h,1,1,brass9)
  }
 }
 function patch(j,c,z,active,visited){
  const [x,y,s]=point(j,c,z),w=Math.round(18*s),h=Math.max(2,Math.round(4*s));
  for(let i=-h;i<=h;i++){
   const edge=Math.round(x-w+i*(c*42-124)/96);
   r(edge,y+i,w*2,1,i===-h||i===h?'#f0fbffca':active?'#e8f9fff0':'#d0eaffaf');
   r(edge+Math.round(w*.6),y+i,1,1,'#35516d92');
   r(edge+Math.round(w*1.4),y+i,1,1,'#35516d92')
  }
  if(visited){
   for(const k of [-1,1]){
    oval(x+3*k,y-k,2,1,'#182337');r(x+3*k,y-k+2,1,1,'#202e45')
   }
  }
 }
 function draw(m){
  const pose=motion(m),z=camera(m,pose.row);
  r(0,0,480,270,ink);
  g.save();g.translate(vx,vy);g.scale(z,z);g.translate(-vx,-vy);
  crop9(tests[m.n][4],0,-72,480,270);
  g.restore();
  r(0,0,480,270,'#050b20a0');
  for(let j=last;j>=0;j--)for(const c of m.lights[j]){
   const a=point(j,c,z);
   if(a[1]>222)continue;
   for(const d of adj(m,j,c)){
    const active=!m.done&&j===m.stage&&c===m.lane;
    band(a,point(j+1,d,z),active,active&&c+m.i===d)
   }
   patch(j,c,z,!m.done&&j===m.stage+1&&Math.abs(c-m.lane)===1,m.footsteps[j]===c&&j<m.stage)
  }
  const [endX,endY]=point(last,0,z);
  glow(endX,endY,27,.26+.045*Math.cos(m.clock*3),'198,228,255');
  diamond(endX,endY-6,4,ink);diamond(endX,endY-6,3,light9);diamond(endX,endY-6,1,ink);
  if(!m.done){
   for(const c of options(m)){
    const [x,y,s]=point(m.stage+1,c,z);
    glow(x,y,21*s,.32+.09*Math.sin(m.clock*4),'216,244,255');
    const d=Math.sign(c-m.lane);
    for(let i=-3;i<=3;i++)r(x+d*(2-Math.abs(i)),y+i,2,1,'#172e48')
   }
   if(m.i&&options(m).length){
    const [x,y,s]=point(m.stage+1,m.lane+m.i,z);
    bracket(x,y,19*s+2,5,ink);bracket(x,y-1,19*s+2,5,brass9)
   }
   if(m.stage){
    const [x,y]=point(m.stage-1,m.footsteps[m.stage-1],z);
    if(!options(m).length){bracket(x,y,13,5,brass9);glow(x,y,18,.22)}
   }
  }
  const [x,y,s]=point(pose.row,pose.col,z);
  g.save();g.translate(x,y);g.scale(s,s);
  actor(pose.frame,0,0,70,pose.face);g.restore()
 }
 function ui(m){
  const dead=!options(m).length;
  let note=dead?'Свет обрывается. Нажми на следы или ↓, чтобы отступить к развилке.':
   m.feedback||(m.stage?'Веди по свету к ромбу. ← → выбрать сторону, E шагнуть, ↓ вернуться по следам.':
   'Найди непрерывную полосу до ромба. Веди по свету мышью или выбери сторону ← → и нажми E.');
  return {note,overlay:'',keys:dead?['Down']:['Left','Right',...(m.stage?['Down']:[])],
   action:dead?'Отступить':'Шаг',counter:m.stage+' из '+last,extra:''}
 }
 mods11.silverpath={init,key,click,draw,ui,drag,release};
})();
