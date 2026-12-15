;(()=>{
// Each loop has two checkpoints. Its crown chooses a side, its far end secures it.
// The same coordinates are used for taps, swept pointer motion and the keyboard.
const Y=98, W=72, N=5, gold='#ffd183', silver='#daeaff', sea='#88e2d0';
function init(m){
 const sign=rand(2)?1:-1;
 const a=[-1,1,-1,1,-1].map(v=>sign*v);
 const c=[[-1,1,1,-1,1],[1,1,-1,1,-1],[-1,-1,1,1,-1],[1,-1,1,-1,-1]][rand(4)].map(v=>sign*v);
 Object.assign(m,{weave:[a,a.slice().reverse().map(v=>-v),c],showWeave:false,
  sparkAt:-5,slipAt:-5,reveal:false,tip:null});
}
const dir=s=>s===1?-1:1;
function point(m,s,i,sign){
 const j=Math.floor(i/2);
 return [(s===1?420:60)+dir(s)*W*i/2,Y+(i%2?(sign||m.weave[s][j])*(s===2?25:46):0)];
}
const near=(x,y,p,r)=>Math.hypot(x-p[0],y-p[1])<=r;
const active=m=>point(m,m.stage,m.step);
const next=m=>point(m,m.stage,m.step+1);
const arrow=m=>m.step%2?(m.stage===1?'Left':'Right'):next(m)[1]<Y?'Up':'Down';
const glyph={Left:'←',Right:'→',Up:'↑',Down:'↓'};
function slip(m,occupied=false){
 const msg=m.step%2?'Соедини дугу с соседним узлом.':occupied&&m.stage===1?'Здесь уже проходит первая нить. Выбери свободную дугу.':'Вернись к золотой точке и повтори изгиб.';
 miss(msg+'  '+glyph[arrow(m)]);
 m.tip=null;m.reveal=true;m.slipAt=m.clock;
}
function step(m){
 const s=m.stage;
 m.feedback='';m.tip=null;m.reveal=false;m.sparkAt=m.clock;
 m.sparkFrom=active(m);m.sparkTo=next(m);
 const f=[293.66,369.99,440,493.88,587.33][Math.floor(m.step/2)];
 tone(f*(m.step%2?1:0.75),.33,.022);
 if(m.step%2)tone(f*1.5,.42,.008);
 if(++m.step===N*2){m.step=0;complete11(m,3)}
}
function key(m,k,use){
 if(m.done)return;
 if(use&&m.stage===2&&m.step>0){
  m.showWeave=!m.showWeave;m.feedback='';tone(392,.22,.02);return
 }
 if(!k.startsWith('Arrow'))return;
 if(k==='Arrow'+arrow(m))step(m);else slip(m,k==='ArrowUp'||k==='ArrowDown')
}
function click(m,u,v){
 if(m.done||v>196)return;
 if(near(u,v,next(m),19))return step(m);
 if(near(u,v,active(m),20)){m.feedback='';return}
 slip(m,!(m.step%2)&&near(u,v,point(m,m.stage,m.step+1,-m.weave[m.stage][m.step/2]),20))
}
function drag(m,d,u,v){
 if(m.done||d.stage!==m.stage)return;
 if(d.hooked==null){
  d.hooked=near(d.u,d.v,active(m),23);
  if(!d.hooked&&near(d.u,d.v,next(m),18)){step(m);d.hooked=true}
  if(!d.hooked)m.feedback='Начни с золотой точки. Можно подвести к ней палец, не отпуская нить.'
 }
 const n=Math.max(1,Math.ceil(Math.hypot(u-d.x,v-d.y)/4));
 for(let i=1;i<=n&&!m.done&&m.stage===d.stage;i++){
  const x=d.x+(u-d.x)*i/n,y=d.y+(v-d.y)*i/n,p=active(m);
  if(!d.hooked){
   if(!near(x,y,p,21))continue;
   d.hooked=true;m.feedback=''
  }
  if(near(x,y,next(m),17)){step(m);continue}
  if(!(m.step%2)&&near(x,y,point(m,m.stage,m.step+1,-m.weave[m.stage][m.step/2]),17)){
   slip(m,true);d.hooked=false;continue
  }
  // An excursion past a missed knot can be repaired in the same stroke.
  if((x-p[0])*dir(m.stage)>62||Math.hypot(x-p[0],y-p[1])>76){
   slip(m);d.hooked=false;continue
  }
  m.tip=[x,y,m.clock]
 }
}
function release(m,d,u,v){
 m.tip=null;
 if(!m.done&&m.stage===d.stage&&!m.feedback&&!near(u,v,active(m),23))
  m.feedback='Уже пройденные узлы сохранены. Продолжай от золотой точки.'
}
function ui(m){
 const s=m.stage,j=Math.floor(m.step/2);
 let note='',overlay='',action='';
 if(!m.done){
  note=[
   'Веди от золотой точки по светлой дуге. Выбирай изгиб ↑ или ↓, затем узел справа →.',
   'Вернись справа налево. Выбирай свободную дугу ↑ или ↓, затем узел слева ←.',
   'Запомни изгибы. Выбирай ↑ или ↓, соединяй узлы →. Чтобы снова увидеть узор, нажми E.'
  ][s];
  if(s===2){
   const visible=m.showWeave||m.step===0;
   if(m.step){
    action=m.showWeave?'Скрыть узор':'Узор';
    note='Повтори узор по памяти. Веди к верхней или нижней точке. Клавиша E вернёт подсказку.'
   }
   if(m.showWeave&&m.step)note='Повторяй узор слева направо. Между изгибами веди к следующему узлу →.';
   overlay='<div style="position:absolute;left:50%;top:2.8%;transform:translateX(-50%);display:flex;align-items:center;gap:1.2cqw;pointer-events:none;background:#080f20d9;padding:.35cqw 1.7cqw;border:1px solid #877359;border-radius:2.3cqw">'+m.weave[2].map((n,i)=>{
    const lit=visible||i<j||i===j&&(m.step%2||m.reveal);
    return '<span style="font:bold 2.6cqw/1.1 Georgia;text-align:center;width:2.7cqw;color:'+(i<j?sea:i===j?gold:silver)+'">'+(lit?(n>0?'↓':'↑'):'·')+'</span>'
   }).join('')+'</div>'
  }
  if(m.step%2)note='Замкни дугу. Тяни к светлому узлу '+(s===1?'слева или нажми ←.':'справа или нажми →.');
 }
 return {note:m.feedback||note,overlay,keys:['Left','Up','Down','Right'],action,
  counter:m.done?'Нити '+s+' из 3':'Нить '+(s+1)+' из 3　·　Дуги '+j+' из 5',extra:''}
}
// Pixel strokes follow the same arc on the two halves of every loop.
function stroke(a,b,color,width=1,from=0,to=1){
 const start=a[1]===Y;
 for(let i=Math.floor(68*from);i<=68*to;i++){
  const t=i/68,k=start?Math.sin(t*Math.PI/2):1-Math.cos(t*Math.PI/2);
  r(a[0]+(b[0]-a[0])*t-width/2+.5,a[1]+(b[1]-a[1])*k-width/2+.5,width,width,color)
 }
}
function gem(p,size,color){
 const [x,y]=p;
 diamond(x,y,size+1,'#111724');diamond(x,y,size,color);
 if(size>2){diamond(x,y,size-1,'#112131');diamond(x,y,1,color)}
}
function braid(m,s,i,lit){
 const a=point(m,s,i),b=point(m,s,i+1),color=[sea,silver,gold][s];
 const node=Math.floor((i+1)/2);
 const under=s>0&&node>0&&node<N&&node%2;
 const start=under&&i%2===0 ? .065 : 0,end=under&&i%2===1 ? .935 : 1;
 stroke(a,b,'#06132b99',lit?4:3,start,end);
 stroke(a,b,lit?color:'#acb9c9',lit?2:1,start,end);
 if(lit){
  const v=(m.clock*.84+i*.47+s*.3)%1;
  stroke(a,b,'#fff8dc',1,Math.max(start,v-.06),Math.min(end,v+.06))
 }
}
function hands(m,head){
 const T=m.clock,f=m.done?1:clamp((T-m.sparkAt)*3.6,0,1);
 const pull=head&&m.tip&&T-m.tip[2]<2?Math.min(1,Math.hypot(m.tip[0]-head[0],m.tip[1]-head[1])/38):0;
 const pulse=Math.sin(Math.PI*f),i=(m.step+(pull?0:3))%4;
 const x=1.6*pulse*(m.sparkTo?.[0]>m.sparkFrom?.[0]?1:-1);
 const y=-40+2*pulse*(m.sparkTo?.[1]>m.sparkFrom?.[1]?1:-1);
 r(0,0,480,270,ink);
 g.save();g.translate(x-3,y);g.scale(1.013,1);backdrop('unbound-2');g.restore();
 r(0,0,480,270,'#040b1c73');
 // The golden light starts in Helena's fingertips. The silver echo follows.
 const tips=[[[161,216],[164,226],[184,226],[213,216]],[[306,159],[340,156],[361,140],[353,121]]];
 tips.forEach((row,j)=>{
  const echo=Math.sin(Math.PI*clamp((f-j*.23)*1.3,0,1));
  row.forEach(([a,b],n)=>{
   const accent=(m.done&&!m.skipped?1:n===i?Math.max(echo,pull*(j ? .58 : .88)):0);
   const X=a*1.013+x-3,Y0=b+y;
   glow(X,Y0,12+13*accent,.16+.52*accent,j?'168,217,255':'255,185,92');
   if(accent>.04){
    diamond(X,Y0,2,j?silver:gold);
    const q=pull?m.tip:head||[240,98];
    for(let l=0;l<20;l++){
     const z=l/20*accent;
     r(X+(q[0]-X)*z,Y0+(q[1]-Y0)*z-13*Math.sin(z*Math.PI),1,1,j?'#cff6ffbf':'#fff1bcc9')
    }
   }
  })
 })
}
function draw(m){
 const s=m.stage,H=m.done?null:active(m);
 hands(m,H);
 for(let j=0;j<Math.min(3,s+1);j++){
  const count=j<s?N*2:m.step;
  for(let i=0;i<count;i++)braid(m,j,i,true)
 }
 if(m.done){
  if(!m.skipped)for(let i=0;i<=N;i++){const x=60+i*W;glow(x,Y,25,.38,'155,239,232');gem([x,Y],4,gold)}
  return
 }
 const odd=m.step%2,B=next(m),flash=.5+.5*Math.sin(m.clock*4);
 const hint=s===0||m.reveal||odd||s===2&&m.showWeave;
 if(!s)for(let i=m.step+1;i<2*N;i++)braid(m,0,i,false);
 else for(let i=m.step+(odd?1:2);i<N*2;i+=2){
  for(const sign of [-1,1]){
   if(s===1&&m.weave[s][i/2]!==sign)continue;
   const a=point(m,s,i),b=point(m,s,i+1,sign),c=point(m,s,i+2);
   stroke(a,b,'#c9e4ff66');stroke(b,c,'#c9e4ff66')
  }
 }
 for(let i=0;i<=N;i++)gem(point(m,s,i*2),3,i*2<=m.step?sea:'#ccdae7');
 if(!odd&&s>0){
  const other=point(m,s,m.step+1,-m.weave[s][m.step/2]);
  if(!hint){
   gem(other,6,silver);gem(B,6,silver);
   for(const p of [B,other])glow(...p,15,.15+flash*.13,'180,215,255')
  }
 }
 if(hint){
  stroke(H,B,'#050e1ca6',4);stroke(H,B,'#fff9d8',2);
  const z=m.clock*1.5%1;
  stroke(H,B,'#ffffff',3,z*.83,z*.83+.15);
  glow(...B,18,.25+.16*flash,'214,236,255');gem(B,6,'#fffce9')
 }
 if(m.tip&&m.clock-m.tip[2]<2){
  const [x,y]=m.tip;
  line(...H,x,y,'#ffc97ac0');glow(x,y,11,.38);diamond(x,y,2,gold)
 }
 const slipTime=m.clock-m.slipAt;
 glow(...H,25,.4+.11*flash);gem(H,8,gold);diamond(...H,4,gold);diamond(...H,2,'#fffce1');
 if(slipTime<.55)bracket(...H,10+slipTime*7,10+slipTime*7,'#ffaa89');
 if(m.sparkFrom&&m.clock-m.sparkAt<.34){
  const v=clamp((m.clock-m.sparkAt)*3,0,1);
  stroke(m.sparkFrom,m.sparkTo,'#ffffff',3,Math.max(0,v-.19),v)
 }
}
mods11.filaments={init,key,click,draw,ui,drag,release};
})();
