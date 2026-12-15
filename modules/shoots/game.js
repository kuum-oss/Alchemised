;(()=>{
 // Coordinates on the enlarged plates are in the same units as the pointer.
 const titles=['Пожухлая трава','Почерневшие лозы','Над головой'];
 const goals=['Рассмотри два вида цветов. Один тянется вверх, другой клонится к земле.',
  'Найди три зелёных кончика на тёмных лозах.',
  'Проведи лупой вдоль стаи. Можно отмечать птиц по одной в любом порядке.'];
 const found=['Крокусы и подснежники пробиваются сквозь пожухлую траву.',
  'На концах почерневших лоз зеленеют крошечные точки.','Над головой со щебетом проносятся стаи птиц.'];
 const prompts=['Слева внизу, среди травы.','Справа, на стене дома.','В верхней части неба.'];
 const plates=[[0,194,320,168],[528,68,248,130],[361,5,194,102]];
 // Every visible flower of a given kind works. Remember the one actually seen.
 const flowers=[
  [[143,125],[101,153],[216,155],[280,173],[162,172]],
  [[214,50],[124,70],[193,84],[251,110],[310,88],[288,91],[109,50],[286,144],[321,155],[383,167],[197,113]]
 ];
 const buds=[[104,78],[212,71],[331,160]];
 const birds=[[142,156],[193,125],[233,140],[269,101],[333,78]];
 const counts=[2,3,5],radius=[20,17,17],colors=['221,183,241','158,245,120','193,233,255'];
 function init(m){
  Object.assign(m,{plate:-1,marks:[[],[],[]],hint:false,flash:null,cx:228,cy:98})
 }
 const count=(m,j)=>m.marks[j].filter(Boolean).length;
 const view=(m,x,y)=>spots11.findIndex(([a,b,w,h],i)=>
   i===0?x<=156&&y>=99&&y<=198:i===1?x>=320&&x<=454&&y<=187:
   Math.abs(x-a)<=w&&Math.abs(y-b)<=h+5);
 function flock(i,time){
  const [x,y]=birds[i];
  return [x+Math.sin(time*.61)*10,y+Math.sin(time*1.4+i)*3+Math.sin(time*.61)*4]
 }
 function options(m,i){
  return m.plate===0?flowers[i]:[m.plate===1?buds[i]:flock(i,m.clock)]
 }
 function nearby(m,x,y){
  let best=null,distance=radius[m.plate];
  for(let i=0;i<counts[m.plate];i++)for(const [a,b] of options(m,i)){
   const d=Math.hypot(x-a,y-b);
   if(d<=distance){best={i,a,b};distance=d}
  }
  return best
 }
 function focus(m,x,y){
  const z=m.plate>=0;
  m.cx=clamp(x,z?83:11,z?397:469);m.cy=clamp(y,z?19:9,z?177:188);m.feedback=''
 }
 function out(m){
  const j=m.plate;m.plate=-1;focus(m,...spots11[j])
 }
 function enter(m){
  const j=view(m,m.cx,m.cy);
  if(j<0)return miss(prompts[spots11.findIndex((_,i)=>!m.hit[i])]);
  if(m.hit[j]){m.feedback=found[j]+' '+prompts[spots11.findIndex((_,i)=>!m.hit[i])];return}
  m.plate=j;focus(m,...[[240,98],[247,126],[166,63]][j]);tone(293,.25,.016)
 }
 function chirp(i){
  if(!sound||!audio)return;
  const now=audio.currentTime;
  for(let j=0;j<2;j++){
   const v=audio.createOscillator(),gain=audio.createGain(),a=now+.112*j,f=1430+i*85+j*160;
   v.frequency.setValueAtTime(f,a);v.frequency.exponentialRampToValueAtTime(f*1.41,a+.049);
   v.frequency.exponentialRampToValueAtTime(f*1.1,a+.089);
   gain.gain.setValueAtTime(.0001,a);gain.gain.exponentialRampToValueAtTime(.016,a+.016);
   gain.gain.exponentialRampToValueAtTime(.0001,a+.09);
   v.connect(gain).connect(audio.destination);v.start(a);v.stop(a+.094)
  }
 }
 function inspect(m,sweeping=false){
  const j=m.plate;
  if(j<0)return enter(m);
  const spot=nearby(m,m.cx,m.cy);
  if(!spot){
   if(!sweeping)miss(m.hint?'Совмести центр лупы с золотой меткой.':goals[j]);
   return
  }
  const {i,a,b}=spot;
  if(m.marks[j][i]){
   if(!sweeping)m.feedback=j===0?(i?'Подснежники уже найдены. Ищи крокус.':'Крокусы уже найдены. Ищи подснежник.'):'Уже отмечено. '+goals[j];
   return
  }
  m.marks[j][i]=[a,b];m.flash={plate:j,a,b,at:m.clock};
  if(j===2)chirp(i);else tone([392,494,587][count(m,j)-1],.32,.025);
  m.feedback=j===0?(i?'Подснежники. Теперь найди крокус.':'Крокусы. Теперь найди подснежник.'):goals[j];
  if(count(m,j)<counts[j])return;
  m.hit[j]=true;out(m);
  m.flash={plate:-1,a:m.cx,b:m.cy,at:m.clock,end:t,kind:j};
  complete11(m,3);
  if(!m.done)m.feedback=found[j]+' '+prompts[spots11.findIndex((_,i)=>!m.hit[i])]
 }
 function key(m,k,use){
  if(k==='KeyV'){m.hint=!m.hint;m.feedback='';return}
  if(k==='KeyF'&&m.plate>=0)return out(m);
  if(use)return inspect(m);
  const dx=+(k==='ArrowRight')-+(k==='ArrowLeft'),dy=+(k==='ArrowDown')-+(k==='ArrowUp');
  if(dx||dy)focus(m,m.cx+dx*(m.plate<0?21:15),m.cy+dy*(m.plate<0?18:15))
 }
 function click(m,x,y){
  if(m.plate>=0&&(x<76||x>404||y<12||y>184))return out(m);
  focus(m,x,y);inspect(m)
 }
 function drag(m,d,x,y){
  if(d.stage!==m.stage)return;
  if(m.plate<0)return focus(m,x,y);
  // A quick stroke can cross several birds between successive pointer samples.
  const steps=Math.max(1,Math.ceil(Math.hypot(x-d.x,y-d.y)/5));
  for(let i=0;i<=steps&&d.stage===m.stage;i++){
   const a=d.x+(x-d.x)*i/steps,b=d.y+(y-d.y)*i/steps;
   if(a<76||a>404||b<12||b>184)continue;
   focus(m,a,b);inspect(m,true)
  }
 }
 function release(m,d,x,y){
  if(d.stage!==m.stage||x<0||x>480||y<0||y>198)return;
  if(m.plate<0){focus(m,x,y);inspect(m)}
  else if(!nearby(m,m.cx,m.cy))m.feedback=goals[m.plate]
 }
 function ui(m){
  const j=m.plate,detail=j>=0;
  let note=m.feedback||(detail?goals[j]:'Найди приметы весны в траве, на стене и в небе. Нажми на деталь или наведи лупу и нажми E.');
  if(m.hint&&!m.feedback)note=detail?'Ищи золотую метку. '+(j===0?(m.marks[0][0]?'Ищи подснежник.':'Ищи крокус.'):goals[j]):prompts[spots11.findIndex((_,i)=>!m.hit[i])]+' Нажми на золотую метку.';
  return {note,overlay:'',keys:['Left','Up','Down','Right'],action:detail?'Отметить':'Приблизить',
   extra:btn('KeyV',m.hint?'Скрыть　V':'Подсказка　V')+(detail?btn('KeyF','Общий вид　F'):''),
   counter:m.stage+' из 3'+(detail?'　 ·　'+titles[j]+'　'+count(m,j)+' / '+counts[j]:'')}
 }
 function circle(x,y,s,c){
  g.beginPath();g.ellipse(x,y,s,s,0,0,Math.PI*2);g.clip();r(x-s-1,y-s-1,s*2+2,s*2+2,c)
 }
 function tip(x,y,scale,time){
  g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(Math.sin(time*2+x)*.09);
  glow(0,0,12,.34,'151,242,69');
  line(0,8,0,0,'#284336',2);line(0,7,0,-2,'#acbd62');
  for(let side of [-1,1]){
   const dy=side===-1?0:3;
   for(let k=1;k<=6;k++){
    const h=k<4?k:7-k;
    r(side*k,dy-k-h,1,h*2+1,'#39552b');r(side*k,dy-k-h,1,h,'#86c954');
    r(side*k,dy-k,1,1,'#def58b')
   }
  }
  r(0,-6,2,6,'#97c452');r(0,-6,1,4,'#efffaa');g.restore()
 }
 function flight(m){
  // Preserve the arch and branches. Replace only the printed silhouettes with clear sky.
  const [sx,sy,sw,sh]=plates[2];
  crop9('crocus-0',76,12,328,172,sx/836,sy/470,sw/836,sh/470);
  crop9('crocus-0',114,51,260,128,409/836,40/470,18/836,26/470);
  for(let i=0;i<birds.length;i++){
   const [a,b]=flock(i,m.clock),wing=Math.sin(m.clock*5.6-i*1.3);
   g.save();g.translate(a,b);g.scale(.75+i*.09,.75+i*.09);
   const col='#222a41';
   line(-9,5,5,-2,col,3);line(-10,4,-6,4,col);line(-8,7,-5,4,col);
   for(let side of [-1,1]){
    const h=side===1?1:-1;
    for(let k=0;k<13;k++){
     const y=Math.round(-Math.sin(k*.23)*3-k*wing*.72+h*k*.19);
     r(k*side,y,side,Math.max(1,5-Math.floor(k/3)),k<7?col:'#343952');
     if(side<0&&k<9)r(k*side,y,1,1,'#515574')
    }
   }
   oval(5,-1,3,2,col);line(5,-2,10,-2,col);line(-3,3,4,0,'#a58165');g.restore()
  }
 }
 function plate(m){
  const j=m.plate;
  if(j===2)return flight(m);
  const [x,y,w,h]=plates[j];
  crop9('crocus-0',76,12,328,172,x/836,y/470,w/836,h/470);
  if(j===1)for(const [a,b] of buds)tip(a,b,1.32,m.clock)
 }
 function garden(m){
  crop9('crocus-0',0,0,480,236);
  for(const [a,b] of buds)tip((528+(a-76)*248/328)*480/830,(68+(b-12)*130/172)*236/464,.57,m.clock);
  for(let i=0;i<17;i++){
   const s=(i*.618+m.clock*(.032+.003*(i%5)))%1,a=s*540-30,b=64+(i*31)%122+Math.sin(s*14+i)*5;
   line(a,b,a+i%4,b-1,'#ffe6ba62')
  }
 }
 function lens(m){
  const zoom=m.plate>=0,x=m.cx,y=m.cy,s=zoom?24:26;
  const target=zoom?nearby(m,x,y):null;
  const active=zoom?target&&!m.marks[m.plate][target.i]:view(m,x,y)>=0&&!m.hit[view(m,x,y)];
  const metal=active?light9:'#d7ab6e';
  g.save();circle(x,y,s+3,'#151724');circle(x,y,s+2,metal);circle(x,y,s+.4,'#332834');circle(x,y,s-1,ink);
  g.translate(x,y);g.scale(zoom?1.45:1.9,zoom?1.45:1.9);g.translate(-x,-y);
  if(zoom)plate(m);else garden(m);g.restore();
  for(let a of [-1,1]){
   line(x+a*(s+3),y,x+a*(s-5),y,ink,2);line(x+a*(s+3),y,x+a*(s-5),y,metal);
   line(x,y+a*(s+3),x,y+a*(s-4),ink,2);line(x,y+a*(s+3),x,y+a*(s-4),metal)
  }
  if(active)for(let a of [-1,1])diamond(x+a*12,y,1,light9)
 }
 function seen(a,b){
  glow(a,b,15,.26,'130,252,216');diamond(a,b,5,ink);diamond(a,b,4,sea9);diamond(a,b,2,ink);
  line(a-2,b,a,b+2,light9);line(a,b+2,a+3,b-2,light9)
 }
 function draw(m){
  const j=m.plate,zoom=!m.done&&j>=0;
  r(0,0,480,270,ink);garden(m);
  if(m.done&&m.skipped)return;
  if(zoom){
   r(0,0,480,270,'#040b19bb');rim9(71,7,338,182,'#b28b59',ink);plate(m);
   for(let a of [70,409])for(let b of [7,188]){diamond(a,b,4,ink);diamond(a,b,2,brass9)}
  }
  if(!m.done)lens(m);
  const n=zoom?counts[j]:3;
  let hint=m.hint&&!m.done;
  for(let i=0;i<n;i++){
   const mark=zoom?m.marks[j][i]:m.hit[i];
   const [a,b]=!zoom?spots11[i]:mark&&j!==2?mark:options(m,i)[0];
   if(mark)seen(a+(zoom?11:19),b-(zoom?10:13));
   else if(hint){
    const d=16+Math.round(2*Math.sin(m.clock*3));bracket(a,b,d+1,d+1,ink);bracket(a,b,d,d,light9);
    diamond(a,b-d,3,ink);diamond(a,b-d,2,brass9);hint=false
   }
  }
  const flash=m.flash;
  if(flash&&flash.plate===j){
   const u=clamp((m.done?t-flash.end:m.clock-flash.at)/.9,0,1),h=zoom?j:flash.kind;
   glow(flash.a,flash.b,43,.32*(1-u),colors[h]);
   if(u<1)for(let i=0;i<10;i++){
    const angle=i*.628+u*.28,d=14+u*26;
    diamond(flash.a+Math.cos(angle)*d,flash.b+Math.sin(angle)*d,1,u<.5?'#ffefb6dd':'#ffefb669')
   }
  }
 }
 mods11.shoots={init,key,click,draw,ui,drag,release}
})();
