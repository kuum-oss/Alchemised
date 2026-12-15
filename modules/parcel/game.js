;(()=>{
 // Chapter 22, §57. The folds and cable paths are interface geometry.
 const keys=['Left','Up','Down','Right'],vectors=[[-1,0],[0,-1],[0,1],[1,0]];
 const arrows=['←','↑','↓','→'],folds=[1,2,3,0],edge=[[96,98],[240,14],[240,182],[384,98]];
 const stitches=[[64,98],[110,98],[124,44],[192,44],[206,98],[192,152],[124,152],
                 [274,98],[288,44],[356,44],[370,98],[356,152],[288,152],[416,98]];
 const links=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1],[1,4],
              [4,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,7],[7,10],[10,13]];
 const near=(x,y,[a,b],radius=18)=>Math.hypot(x-a,y-b)<=radius;
 const direction=(x,y)=>Math.abs(x)>Math.abs(y)?(x<0?0:3):(y<0?1:2);
 const from=m=>m.path[m.path.length-1];
 const options=m=>links.map(([a,b],i)=>a===from(m)?[b,i]:b===from(m)?[a,i]:null).filter(Boolean);
 const free=m=>options(m).filter(([,i])=>!m.hit.includes(i));
 function init(m){m.path=[0];m.since=-1}
 function open(m,i){
  if(m.stage===0){
   if(i!==3)return miss('Слева петля. Потяни вправо за свободный конец бечёвки.');
   complete11(m,3)
  }else{
   if(i!==folds[m.step])return miss('Этот край ещё под бумагой. Найди уголок, который лежит поверх остальных.');
   if(++m.step===4){m.step=0;complete11(m,3)}
   else tone(261+49*m.step,.28,.03)
  }
  m.feedback='';m.since=m.clock
 }
 function undo(m){
  if(!m.hit.length)return;
  m.hit.pop();m.path.pop();m.feedback='';m.since=m.clock;tone(220,.23,.024)
 }
 function follow(m,j){
  if(j===from(m))return;
  if(j===m.path[m.path.length-2])return undo(m);
  const link=free(m).find(([b])=>b===j);
  if(!link)return miss('Иди к соседней петле по светло-зелёной нити. Нажми E, чтобы вернуться на один шаг.');
  // A single bridge connects the two motifs. Never strand the player across it.
  if(link[1]===8&&m.hit.length<8)return miss('В левом кольце ещё осталась светлая нить. Обведи её до перехода вправо.');
  if(j===13&&m.hit.length<16)return miss('Сначала обведи правое кольцо целиком. Оставь выход напоследок.');
  m.path.push(j);m.hit.push(link[1]);m.since=m.clock;m.feedback='';
  tone([293.66,329.63,392,440,493.88,587.33][j%6],.29,.021);
  if(j===13)complete11(m,3)
 }
 function key(m,k,use){
  if(m.done)return;
  if(use){if(m.stage===2)return undo(m);return}
  const i=keys.indexOf(k.replace(/^Arrow/,''));
  if(i<0)return;
  if(m.stage<2)return open(m,i);
  const [x,y]=stitches[from(m)];
  const choice=options(m).find(([a])=>direction(stitches[a][0]-x,stitches[a][1]-y)===i);
  if(choice)follow(m,choice[0]);
  else miss('Здесь рельеф поворачивает. Выбери соседнюю светлую петлю.')
 }
 function click(m,x,y){
  if(m.done)return;
  const i=edge.findIndex(p=>near(x,y,p,23));
  if(m.stage===0){
   if(near(x,y,[309,127],26)||i===3)open(m,3);
   else if(i!==-1||near(x,y,[186,106],44))open(m,0);
   return
  }
  if(m.stage===1){
   if(i>=0)return open(m,i);
   const d=folds[m.step],[a,b]=vectors[d];
   if(near(x,y,[240-26*a,98-26*b],21))open(m,d);
   else m.feedback='Выбери стрелку у того края, куда разворачивается верхний уголок.';
   return
  }
  const j=stitches.findIndex(p=>near(x,y,p,21));
  if(j>=0)follow(m,j)
 }
 function pull(m,d,x,y){
  if(m.done||m.stage!==d.stage)return;
  if(m.stage<2){
   d.caught=m.stage===0?near(d.u,d.v,[309,127],37):Math.abs(d.u-240)<=126&&Math.abs(d.v-98)<=70;
   if(!d.caught)return;
   const [a,b]=vectors[m.stage?folds[m.step]:3];
   d.turn=clamp(((x-d.u)*a+(y-d.v)*b)/85,0,1);return
  }
  if(d.caught==null)d.caught=near(d.u,d.v,stitches[from(m)],25);
  const n=Math.max(1,Math.ceil(Math.hypot(x-d.x,y-d.y)/6));
  for(let i=1;i<=n&&!m.done;i++){
   const u=d.x+(x-d.x)*i/n,v=d.y+(y-d.y)*i/n;
   if(!d.caught){d.caught=near(u,v,stitches[from(m)],22);continue}
   const a=options(m).find(([j])=>near(u,v,stitches[j],20));
   if(a){
    const p=from(m);follow(m,a[0]);
    if(from(m)===p)d.caught=false
   }
  }
 }
 function release(m,d,x,y){
  if(m.done||m.stage!==d.stage)return;
  if(m.stage===2){
   if(!d.caught&&!m.feedback)m.feedback='Продолжай с золотой петли. Можно нажимать на соседние точки.';
   return
  }
  if(!d.caught){click(m,d.u,d.v);return}
  const dx=x-d.u,dy=y-d.v;
  if(Math.hypot(dx,dy)<12)return click(m,d.u,d.v);
  open(m,direction(dx,dy))
 }
 function ui(m){
  const counter=['Бечёвка','Сгибы　'+m.step+' / 4','Рельеф　'+m.hit.length+' / 17'][m.stage];
  const hint=m.stage===1&&m.feedback?' Разверни '+arrows[folds[m.step]]+'.':'';
  const note=m.feedback?m.feedback+hint:[
   'Найди свободный конец бечёвки. Потяни за него мышью или нажми стрелку в ту же сторону.',
   'Отогни верхний уголок к его краю. Потяни бумагу или нажми стрелку у края свёртка.',
   'Веди от золотой петли по каждой нити один раз. Тяни мышью или нажимай стрелки. E — шаг назад.'
  ][m.stage];
  return {keys:m.stage===0?['Left','Right']:keys,counter,note,action:m.stage===2&&m.hit.length?'Шаг назад':''}
 }
 // Shadow, fibres and a curled, worn lip on each fold. Scan lines let the paper recede under the pointer.
 function fold(i,q){
  const [a,b]=vectors[i],length=a?124:68,width=a?68:124;
  const depth=Math.round((length+32)*(1-q));
  for(let j=0;j<depth;j++){
   const X=240+a*(length-j),Y=98+b*(length-j),W=Math.round(width-(width-11)*Math.max(0,j/depth-.23)/.77);
   const strip=(s,k,c)=>a?r(X,Y+s,1,k,c):r(X+s,Y,k,1,c);
   strip(-W,2*W+5,'#2a121366');
   strip(-W,2*W,j===0?'#fcdead':j>=depth-2?'#764328':j>depth-8?'#f4cc8e':['#aa6f41','#daa064','#bc8050','#c88e55'][i]);
   strip(-W,2,'#ffe2ac');strip(W-2,2,'#71442d');
   if(W>21){
    strip(-W+7,1,'#77452e');strip(W-8,1,'#ffe8ad');
    if(j%5===1){strip(-W+10,3,'#f4c184');strip(W-13,3,'#905630')}
   }
   if(j%4===0)strip(j*59%(2*W-6)-W+2,3,'#ffe6b82d');
   if(j%3===0)strip(j*133%(2*W-8)-W+3,2,'#80402b3b');
   if(j<6)strip(-W+2,2*W-4,j===5?'#7846299e':'#ffe5ab45');
  }
  if(depth>30){
   const x=240+a*(length-depth+10),y=98+b*(length-depth+10);
   diamond(x,y,8,'#84462c');diamond(x,y,7,'#f9d599');diamond(x,y,4,'#874828');diamond(x,y,2,'#ffedba')
  }
 }
 function marker(i,hot){
  const [x,y]=edge[i],[a,b]=vectors[i],c=hot?light9:brass9;
  if(hot)glow(x,y,23,.69);
  diamond(x,y,13,c);diamond(x,y,12,'#291725');
  line(x-5*a,y-5*b,x+5*a,y+5*b,c,2);
  for(const s of [-1,1])line(x+b*s*5,y+a*s*5,x+5*a,y+5*b,c,2)
 }
 function wrap(m,turn){
  r(114,31,256,146,'#160b15c7');r(116,30,248,136,'#996039');
  if(m.step>0){
   r(121,34,238,129,'#124138');
   for(let x=125;x<357;x+=6)for(let y=38;y<160;y+=6){
    line(x-2,y,x,y+3,'#36705a');line(x,y+3,x+2,y,'#235a4c')
   }
  }
  for(let j=3;j>=m.step;j--)fold(folds[j],j===m.step&&m.stage?turn:0);
  glow(170,39,128,.18,'255,216,122');
  if(!m.stage){
   const off=turn*82,curves=[[[240,29],[240,167]],[[115,98],[365,98]],
    [[240,98],[198+off*.39,73+turn*21],[175+off*.66,81+turn*15],[179+off*.64,98],[207+off*.3,104],[240,98],[309+off,127-19*turn]],
    [[240,98],[224,107],[220,118],[235,110],[240,98],[274-off*.3,77+18*turn],[294-off*.5,72+24*turn],[303-off*.56,85+11*turn],[277-off*.31,97],[240,98]]];
   for(const curve of curves){
    for(const [shift,size,c] of [[-3,7,'#3b1e1c99'],[-2,5,'#95522f'],[-2,3,'#ffecba'],[-1,1,'#eeb178']]){
     for(let j=1;j<curve.length;j++){
      const [x,y]=curve[j-1],[X,Y]=curve[j];line(x+shift,y+shift,X+shift,Y+shift,c,size)
     }
    }
   }
   diamond(240,98,8,'#935733');diamond(240,98,6,'#fff2c6');diamond(240,98,4,'#c58c55');
   const x=309+off,y=127-19*turn;
   glow(x,y,28,.58+.22*Math.sin(4*m.clock));bracket(x,y,11,11,light9);diamond(x,y,4,light9);
   marker(0,false);marker(3,!!m.feedback);return
  }
  for(const j of folds.slice(m.step))marker(j,j===folds[m.step]&&!!m.feedback)
 }
 // Each raised cable consists of alternating stitches. The coloured trail is a reading aid.
 function cable(p,q,passed){
  const n=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/4);
  const dx=(q[0]-p[0])/n,dy=(q[1]-p[1])/n;
  const t=Math.hypot(dx,dy),a=dx/t,b=dy/t;
  for(let i=0;i<n;i++){
   const x=p[0]+dx*i,y=p[1]+dy*i;
   r(x-5,y-4,11,12,'#041616');
   r(x-4,y-4,9,9,passed?'#783c26':'#2c5c47');
  }
  for(let i=0;i<n;i++){
   const x=p[0]+dx*i,y=p[1]+dy*i;
   for(const sign of [-1,1]){
    const x1=x-sign*b*3,y1=y+sign*a*3;
    line(x1,y1,x+3*a,y+3*b,passed?'#c88747':'#62996d',2);
    line(x1-1,y1-1,x+3*a-1,y+3*b-1,passed?'#ffd785':'#b3d59a');
   }
  }
 }
 function baseKnit(){
  rim9(29,15,422,166,'#a67d51','#062724');
  for(let x=36;x<=444;x+=6)for(let y=21;y<176;y+=6){
   line(x-2,y,x,y+3,'#16433a');line(x,y+3,x+2,y,'#23604d')
  }
  for(const y of [24,172])for(let x=40;x<442;x+=10)diamond(x,y,2,'#528667');
  for(const x of [158,322]){
   for(const s of [-1,1])for(const t of [-1,1]){
    line(x,98+48*s,x+39*t,98,'#418769',2);
    line(x,98+39*s,x+31*t,98,'#54946b')
   }
   for(const s of [-1,1]){
    diamond(x,98+24*s,10,'#2c6754');diamond(x,98+24*s,7,'#0a342c');
    diamond(x,98+24*s,3,'#63997a')
   }
  }
  for(const [a,b] of links)cable(stitches[a],stitches[b],false)
 }
 // The ribbed wool stays fixed. Keep its many pixel stitches out of the animation loop.
 let cloth;
 function knit(m){
  if(!cloth){
   cloth=document.createElement('canvas');cloth.width=480;cloth.height=198;
   const scene=g;
   try{g=cloth.getContext('2d');baseKnit()}finally{g=scene}
  }
  g.drawImage(cloth,0,0);
  for(const i of m.hit){
   const [a,b]=links[i];cable(stitches[a],stitches[b],true)
  }
  const next=free(m);
  stitches.forEach(([x,y],j)=>{
   const active=j===from(m),lit=next.some(([b])=>b===j),used=m.path.includes(j);
   if(active||lit)glow(x,y,active?30:20,.48+.13*Math.cos(5*m.clock),active?'255,171,72':'116,243,195');
   diamond(x,y,10,'#08232a');diamond(x,y,8,active?light9:used?brass9:lit?sea9:'#9ac998');
   diamond(x,y,6,active?'#d87729':'#0d433a');diamond(x,y,active?4:2,active?light9:lit?sea9:'#8fb976');
   if(active){
    const dt=clamp((m.clock-m.since)/.58,0,1);
    bracket(x,y,12,12,brass9);
    if(dt<1)for(let i=0;i<8;i++){
     const a=Math.PI*i/4+.25*dt;
     const d=8+(10+i%3*3)*dt;
     r(x+Math.cos(a)*d,y+Math.sin(a)*d,1,2,'rgba(255,232,157,'+(1-dt)+')')
    }
   }
  })
 }
 function draw(m){
  backdrop(m.stage<2?'wool-0':'wool-1');
  if(m.done)return;
  r(0,0,480,270,'#0b0c1ca8');
  glow(196,85,160,.16+.03*Math.sin(m.clock*3));
  if(m.stage<2)wrap(m,drag?.game===m?drag.turn||0:0);
  else knit(m)
 }
 mods11.parcel={init,key,click,draw,ui,drag:pull,release}
})();
