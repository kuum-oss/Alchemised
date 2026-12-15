;(()=>{
// The crack and the overlapping splinters all use one drawing plane.
// The coordinates of the fragments are shared by mouse, touch and keyboard.
const ice='#d6eaff',gold='#ffcc75',mint='#8ef5e4',night='#060c1a';
const col=i=>78+108*i, knot=[99,81,114,83,104], depth=[-20,17,-19,22];
const shift=(i,n)=>[col(i),(knot[i]+knot[i+1])/2+depth[i]+n*13];
function init(m){
 const flip=rand(2)?1:-1, run=[0,1,2],cross=[3,4,5];
 const take=a=>a.splice(rand(a.length),1)[0];
 const a=rand(2)?run:cross,b=a===run?cross:run;
 // Two of the exposed pieces are independent. A lower one may cross both.
 Object.assign(m,{
  slide:[1,-1,1,-1].map(v=>v*flip*(2+rand(2))),
  pile:[take(b),take(a),take(b),take(b),take(a),take(a)],pulling:null,
  pulse:null,rescue:null
 })
}
function chime(m,pos,n){
 m.feedback='';m.rescue=null;m.pulse=[...pos,m.clock];
 tone([293.66,349.23,392,440,523.25,587.33][n%6],.46,.025);tone(879.99,.27,.006)
}
function advance(m){
 m.i=0;m.step=0;m.pulling=null;
 complete11(m,2)
}
function choose(m,delta){
 const count=m.stage===0?4:6;
 do m.i=(m.i+count+delta)%count;
 while(m.stage===0?!m.slide[m.i]:!m.pile.includes(m.i));
 m.feedback=''
}
function settle(m,i,value){
 const old=m.slide[i];
 if(!old)return;
 m.i=i;m.feedback='';
 // A pull that crosses the seam catches there, even with a fast swipe.
 const next=old*value<=0?0:Math.round(clamp(value,-3,3))||0;
 m.slide[i]=next;
 if(next){
  if(Math.abs(next)>Math.abs(old)||next===old)m.feedback='Трещина уходит от меток. Сдвинь грань '+(next>0?'выше ↑.':'ниже ↓.');
  if(next!==old)tone(146+13*(3-Math.abs(next)),.12,.015);
  return
 }
 chime(m,shift(i,0),m.step++);
 if(m.step===4)advance(m);else choose(m,1)
}
// The three upright shards cross all three oblique ones. Their tips stay exposed.
const tip=i=>i<3?[141+102*i,18]:[41,52+48*(i-3)];
function shape(i){
 const [x,y]=tip(i),skew=i%2?1:-1;
 if(i<3)return [[x,y],[x+21,46],[x+13+8*skew,92],[x+25*skew+12,151],
  [x+15*skew,188],[x-16,146],[x-19+9*skew,87],[x-14,35]];
 return [[x,y],[115,y-13],[236,y+skew*8-14],[361,y-12],[447,y+skew*6],
  [371,y+16],[224,y+skew*8+13],[118,y+11]]
}
function inside(poly,x,y){
 let hit=false;
 for(let k=0,j=poly.length-1;k<poly.length;j=k++){
  const [a,b]=poly[k],[c,d]=poly[j];
  if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))hit=!hit
 }
 return hit
}
function piece(m,u,v){
 for(let j=m.pile.length-1;j>=0;j--){
  const i=m.pile[j],[x,y]=tip(i);
  if(Math.hypot(x-u,y-v)<17||inside(shape(i),u,v))return i
 }
 return -1
}
function covered(m,i){return m.pile.slice(m.pile.indexOf(i)+1).some(j=>(j<3)!==(i<3))}
function lift(m,i){
 if(i<0){m.feedback='Выбери осколок за светлый ромб у края.';return}
 m.i=i;
 if(covered(m,i)){
  if(m.wrong)m.rescue=[m.pile[m.pile.length-1],m.clock];
  return miss('Сверху лежит другой осколок. Найди непрерывную полосу света.')
 }
 chime(m,tip(i),m.step++);
 m.pile.splice(m.pile.indexOf(i),1);
 if(!m.pile.length)advance(m);else choose(m,1)
}
function key(m,k,use){
 if(m.done)return;
 const x=+(k==='ArrowRight')-+(k==='ArrowLeft'),y=+(k==='ArrowDown')-+(k==='ArrowUp');
 if(x)return choose(m,x);
 if(m.stage===1){
  if(use)lift(m,m.i);else if(y)choose(m,y)
 }else if(y)settle(m,m.i,m.slide[m.i]+y);
 else if(use)choose(m,1)
}
const tile=u=>clamp(Math.floor((u-24)/108),0,3);
function click(m,u,v){
 if(m.done)return;
 if(m.stage===0){
  const i=tile(u),n=m.slide[i];
  if(!n)return;
  m.i=i;
  const delta=v-shift(i,n)[1];
  if(Math.abs(delta)>7)settle(m,i,n+Math.sign(delta));else m.feedback='Тяни грань по вертикали или нажимай над ромбом и под ним.'
 }else if(m.stage===1)lift(m,piece(m,u,v));
}
function drag(m,d,u,v){
 if(m.done||d.stage!==m.stage)return;
 if(m.stage===0){
  const i=tile(d.u),n=m.slide[i];
  if(!n)return;
  m.i=i;m.feedback='';
  const shift=clamp(n+(v-d.v)/13,-3,3);
  m.pulling=[i,n*shift<=0?0:shift]
 }else if(m.stage===1){
  const i=piece(m,d.u,d.v);
  if(i<0)return;
  m.i=i;m.feedback='';
  const dx=clamp(u-d.u,-55,55),dy=clamp(v-d.v,-55,55);
  m.pulling=[i,dx,dy]
 }
}
function release(m,d,u,v){
 if(m.done||d.stage!==m.stage)return;
 const p=m.pulling;m.pulling=null;
 if(m.stage===0&&p)settle(m,p[0],p[1]);
 else if(m.stage===1)lift(m,p?p[0]:piece(m,d.u,d.v));
}
function ui(m){
 const note=[
  'Тяни грани вверх или вниз до серебряных меток. ← → выбор, ↑ ↓ сдвиг.',
  'Снимай верхние осколки. Их светлая полоса видна целиком. ← → выбор, E снять.',
 ][m.stage];
 return {note:m.feedback||note,counter:['Грани','Слои'][m.stage]+' '+m.step+' из '+[4,6][m.stage],
  keys:m.stage===0?['Left','Up','Down','Right']:['Left','Right'],
  action:['','Снять'][m.stage]}
}
// Hard pixel strokes on a clipped image, with thin blue and gold bevels.
function path(points,color,w=1){
 for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],color,w)
}
function cut(poly,name,dx,dy,veil){
 g.save();
 if(g.moveTo){
  g.beginPath();g.moveTo(...poly[0]);
  for(const p of poly.slice(1))g.lineTo(...p);
  g.closePath();g.clip()
 }
 g.translate(Math.round(dx),Math.round(dy));backdrop(name);
 r(-60,-60,600,390,veil);g.restore()
}
function bevel(poly,c){
 const edge=[...poly,poly[0]];
 path(edge,'#03081b',2);path(edge,c)
}
function gem(x,y,c,size=5){
 diamond(x,y,size+2,night);diamond(x,y,size,c);
 diamond(x,y,size-1,'#263453');diamond(x,y,2,c);r(x,y-1,1,1,'#ffffff')
}
function beam(points,c){
 path(points,'#070d1dbb',3);path(points,c)
}
function facets(m){
 for(let i=0;i<4;i++){
  const x=col(i),a=knot[i],b=knot[i+1],z=i%2?1:-1;
  const value=m.pulling?.[0]===i?m.pulling[1]:m.slide[i],off=Math.round(13*value);
  const active=i===m.i,color=!m.slide[i]?mint:active?gold:'#c3d3e6';
  const poly=[[x-42,26+z*9],[x+18,5],[x+48,33-z*11],[x+44,65],[x+47,138],[x+30,174+z*12],
   [x-8,184],[x-46,160],[x-46,73],[x-37,49]];
  cut(poly,'fracture-2',0,off-37,active?'#020b1d54':'#09132a93');
  bevel(poly,active?gold:'#7588a7');
  path([poly[0],poly[1],[x+15,9],[x-39,29+z*9]],color);
  const [cx,cy]=shift(i,value);
  const bolt=[[x-45,a+off],[x-30,a+off+7*z],[x-10,cy-6*z],[cx,cy],[x+21,b+off-10*z],[x+45,b+off]];
  beam(bolt,!value?mint:gold);path([bolt[2],[cx-21,cy-z*16],[cx-18,cy-z*22]],'#e3cb9a');
  if(active){
   glow(cx,cy,28,.4);
   for(const q of [-1,1]){
    const h=cy+q*(15+Math.round(1.5*Math.sin(m.clock*3)));
    beam([[cx-4,h-4*q],[cx,h],[cx+4,h-4*q]],gold)
   }
  }
  gem(cx,cy,!value?mint:gold,active?7:4);
  for(const [a,b,c] of [[x-54,knot[i],1],[x+54,knot[i+1],-1]]){
   line(a,b,a+11*c,b,ice,2);gem(a,b,ice,4)
  }
 }
}
function layers(m){
 for(const i of m.pile){
  const p=m.pulling?.[0]===i?m.pulling:null,blocked=covered(m,i),[x,y]=tip(i),selected=m.i===i;
  const poly=shape(i),q=poly[4];
  g.save();
  if(p){const k=blocked ? .07 : .76;g.translate(Math.round(p[1]*k),Math.round(p[2]*k))}
  cut(poly,'fracture-2',(i%3-1)*13,-33+i*5,selected?'#26376155':'#09132888');
  bevel(poly,selected?gold:'#9cb6e3');
  const middles=poly.slice(1,4).map(([a,b],k)=>[(a+poly[7-k][0])/2,(b+poly[7-k][1])/2]);
  const spine=[tip(i),...middles,q];
  beam(spine,selected?gold:ice);
  const run=(m.clock*.67+i*.17)%1,j=Math.floor(run*4),t=run*4-j;
  const [a,b]=spine[j],[c,d]=spine[j+1];
  glow(a+(c-a)*t,b+(d-b)*t,13,.47,'191,224,255');
  diamond(a+(c-a)*t,b+(d-b)*t,2,'#fff9e5');
  if(selected)glow(x,y,21,.5);
  gem(x,y,selected?gold:ice,selected?8:5);
  if(m.rescue?.[0]===i&&m.clock-m.rescue[1]<3){
   const halo=10+Math.round(2*Math.cos(m.clock*4));
   bracket(x,y,halo,halo,mint)
  }
  g.restore()
 }
}
function draw(m){
 r(0,0,480,270,night);
 if(m.done&&m.skipped)return;
 if(m.stage<2){
  backdrop('fracture-2');r(0,0,480,270,'#040916e8');
  if(m.stage===0)facets(m);else layers(m)
 }else{
  g.save();g.translate(0,-26);backdrop('fracture-3');g.restore()
 }
 for(let i=0;i<46;i++){
  const t=(m.clock*(.04+i%3*.035)+i*.273)%1;
  const x=(127*i+6*Math.cos(i+m.clock))%480,y=t*225;
  r(x,y,i%3===0?2:1,1,i%3===0?'#c1e3ff99':'#ffe6ad77')
 }
 if(m.pulse&&!m.done){
  const [x,y,then]=m.pulse,d=m.clock-then;
  if(d<.48){
   glow(x,y,28+32*d,.48-d,'146,240,246');
   for(let j=0;j<9;j++)r(x+Math.cos(j*.7)*d*56,y+Math.sin(j*.7)*d*56,1,1,ice)
  }
 }
}
mods11.shards={init,key,click,drag,release,draw,ui}
})();
