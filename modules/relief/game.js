;(()=>{
 // The map never moves. Only the duplicate image in Helena's field of view
 // follows the player. Coordinates below describe the illustration, not lore.
 const west=[[142,101],[154,72],[178,69],[187,53],[217,59],[220,68],[242,79],[232,95],[251,115],[227,131],[211,127],[183,145],[156,129],[163,116]];
 const east=[[273,85],[291,65],[310,63],[326,42],[348,48],[351,57],[379,66],[381,82],[368,90],[385,111],[363,131],[350,127],[337,145],[312,140],[295,122],[300,110],[276,100]];
 const plateaus=[west,east];
 const canals=[
  [[[142,101],[170,101],[185,95],[196,95],[209,87],[224,89],[242,79]],[[187,53],[187,74],[196,85],[196,95],[206,108],[193,119],[183,145]]],
  [[[273,85],[301,85],[313,92],[329,92],[344,102],[355,102],[368,90]],[[326,42],[318,64],[329,77],[329,92],[318,104],[325,118],[315,140]]]
 ];
 const blue=[[302,79],[317,61],[338,56],[359,67],[364,79],[346,91],[317,91]];
 const targets=[[196,95],[329,92],[329,74],[300,83]];
 const step=[[7,0],[7,7],[14,12],[10,8]],gilt='#f7c770',aqua='#92fbf7';
 const zoomX=269,zoomY=54;
 const labels=['Первый остров','Восточный остров','Синий район','Золотой отблеск'];
 function init(m){
  const [a,b,c]=m.listen;
  m.stage=1; // The West Island is the fixed reference.
  m.relief={start:[null,[(b%2?1:-1)*(3+a%2),(c%2?1:-1)*(2+a%2)],[-7,3],[-11,6]],tries:0,arrived:-5};
  reset(m)
 }
 function reset(m){
  const s=m.stage,[x,y]=targets[s],[dx,dy]=m.relief.start[s];
  m.cx=x+step[s][0]*dx;m.cy=y+step[s][1]*dy;m.feedback='';m.relief.tries=0
 }
 function matched(m){
  if(m.stage>=4)return true;
  const [x,y]=targets[m.stage],a=m.cx-x,b=m.cy-y;
  if(m.stage<2)return !a&&!b;
  return m.stage===2?(a/27)**2+(b/16)**2<=1:Math.hypot(a,b)<=11
 }
 function place(m,u,v){
  const s=m.stage;if(s>=4||m.done)return;
  const [x,y]=targets[s],before=matched(m);
  if(s<2){
   u=x+7*clamp(Math.round((u-x)/7),-6,6);
   v=y+(s?7*clamp(Math.round((v-y)/7),-4,4):0)
  }else{
   u=clamp(Math.round(u),64,416);v=clamp(Math.round(v),40,156)
  }
  if(m.cx===u&&m.cy===v)return;
  m.cx=u;m.cy=v;m.feedback='';
  if(matched(m)&&!before)tone(523,.26,.023);
  else if(s<2)tone(147+Math.floor(70/(1+Math.hypot(u-x,v-y)/6)),.11,.009)
 }
 function inspect(m){
  if(m.done)return;
  if(!matched(m)){
   m.relief.tries++;
   const [x,y]=targets[m.stage];
   const dir=(x===m.cx?'':m.cx<x?'→':'←')+(y===m.cy?'':m.cy<y?'↓':'↑');
   if(m.stage<2)return miss('Вода расходится. Сдвинь золотой контур '+dir+' до совпадения двух ромбов.');
   if(m.relief.tries>=2)return miss('Веди центр линзы '+dir+' к мерцающей отметке.');
   return miss(m.stage===2?'Ищи синюю штриховку в верхней половине правого острова.':'Ищи мерцающую золотую искру среди синих крыш.')
  }
  m.relief.arrived=m.clock;m.stage++;m.feedback='';
  if(m.stage===4)return finishMini();
  reset(m);tone([0,294,392,440][m.stage],.42,.036)
 }
 function key(m,k,use){
  if(m.done)return;
  if(use)return inspect(m);
  const [dx,dy]=step[m.stage];
  place(m,m.cx+dx*((k==='ArrowRight')-(k==='ArrowLeft')),m.cy+dy*((k==='ArrowDown')-(k==='ArrowUp')))
 }
 const inside=(u,v)=>u>=37&&u<=443&&v>=18&&v<=183;
 function click(m,u,v){
  if(!inside(u,v)||m.done)return;
  if(matched(m)&&Math.hypot(u-m.cx,v-m.cy)<20)return inspect(m);
  place(m,u,v);inspect(m)
 }
 function drag(m,d,u,v){
  if(d.stage!==m.stage||!inside(d.u,d.v)||m.done)return;
  // A drag can start anywhere on the island. A tap sets the centre directly.
  if(m.stage<2)place(m,d.snapshot.cx+u-d.u,d.snapshot.cy+v-d.v);
  else place(m,u,v)
 }
 function release(m,d,u,v){
  if(d.stage===m.stage&&inside(d.u,d.v)&&inside(u,v)&&!m.done)inspect(m)
 }
 function path(p,c,w=1,dx=0,dy=0,loop=false){
  for(let i=loop?0:1;i<p.length;i++){
   const [x,y]=p[(i+p.length-1)%p.length],[u,v]=p[i];line(x+dx,y+dy,u+dx,v+dy,c,w)
  }
 }
 // Pixel scanlines give the stepped shorelines a chiseled edge.
 function fill(p,color,offset=0){
  const low=Math.min(...p.map(a=>a[1])),high=Math.max(...p.map(a=>a[1]));
  for(let y=low;y<high;y++){
   const intersections=[];
   for(let i=0;i<p.length;i++){
    const [x1,y1]=p[i],[x2,y2]=p[(i+1)%p.length];
    if((y1>y)!==(y2>y))intersections.push(Math.round(x1+(y-y1)*(x2-x1)/(y2-y1)))
   }
   intersections.sort((a,b)=>a-b);
   for(let i=0;i<intersections.length;i+=2){
    const a=intersections[i],b=intersections[i+1];r(a,y+offset,b-a,1,color);
    if(offset)continue;
    for(let x=a+1;x<b-1;x++){
     if((x+y*5)%17===0)r(x,y,1,1,'#fdd7a82b');
     if((x+2*y)%31===0)r(x,y,1,1,'#06122180')
    }
   }
  }
 }
 function terrace(p,col,edge,depth){
  for(let y=depth;y>0;y--)fill(p,y===depth?'#050713':y%3===1?'#4d3d40':'#241b25',y);
  fill(p,col);path(p,edge,1,0,0,true)
 }
 function tower(x,y,h,lit){
  const wall=lit?'#527caa':'#775960',edge=lit?'#94d1f4':'#bd9b80';
  r(x-3,y-h,7,h+2,'#101320');r(x-2,y-h,3,h,wall);r(x-2,y-h,1,h,edge);
  for(let j=3;j<h;j+=4){r(x-1,y-j,1,2,'#0c1627');r(x+2,y-j,1,1,edge)}
  for(let i=0;i<=4;i++)r(x-i,y-h-7+i*2,2*i+1,2,'#101729');
  line(x,y-h-7,x-4,y-h+1,edge);r(x,y-h-10,1,4,edge)
 }
 function engravedMap(){
  r(0,0,480,200,'#0e1c2c');
  for(let j=0;j<1850;j++){
   const x=(j*319+j*j*3)%487,y=(j*37+Math.floor(j/24)*5)%197;
   r(x,y,2+j%5,1,j%4?'#15283a':'#23384a')
  }
  for(let j=0;j<22;j++)r(39+j*20,18,1,164,'#67819722');
  for(let j=0;j<9;j++)r(38,20+j*20,404,1,'#67819722');
  const land=[[32,21],[155,21],[150,43],[129,52],[134,72],[109,90],[125,107],[119,123],[142,136],[136,153],[168,163],[181,180],[32,180]];
  terrace(land,'#312a36','#887266',5);
  for(const [x,y,h] of [[60,65,22],[85,73,30],[111,61,26],[66,91,30],[93,96,20],[63,125,28],[87,134,36],[108,140,17],[61,160,23],[98,164,23]]){
   fill([[x-h,y],[x,y-h],[x+Math.round(.7*h),y-2]],'#121623');
   fill([[x-h,y],[x,y-h],[x-6,y-8]],'#585261');
   line(x-h,y,x,y-h,'#978579');line(x,y-h,x+5,y-h+7,'#978579');
   for(let j=4;j<h-7;j+=4)line(x-j,y-h+j,x-j-1,y-h+j+5,'#332f3b')
  }
  for(const [i,p] of plateaus.entries()){
   const [a,b]=targets[i];
   terrace(p,'#282433','#b88f69',10);
   const mid=p.map(([x,y])=>[Math.round(a+.84*(x-a)),Math.round(b+.84*(y-b))-3]);
   terrace(mid,'#7f2d3e','#d97a58',5)
  }
  terrace([[161,89],[182,72],[217,74],[224,88],[211,102],[177,109]],'#241e2a','#ac6d56',4);
  terrace([[193,119],[208,103],[233,111],[224,124],[202,124]],'#302532','#a36d50',3);
  terrace([[286,88],[307,75],[348,97],[373,111],[359,122],[311,112]],'#262130','#bb815d',3);
  terrace(blue,'#225b9f','#7fb9eb',4);
  for(let i=0;i<8;i++)line(316+4*i,82,318+4*i,70,'#3c81c4');
  for(const [x,y,h] of [[170,98,9],[179,88,13],[191,84,16],[202,89,8],[213,82,12],[222,113,7],[182,128,8],[314,84,11],[325,72,8],[339,71,5],[348,73,8],[339,85,7],[353,82,6],[316,112,7],[347,115,9]]){
   tower(x,y,h,x>300&&y<90)
  }
  for(const pair of canals)for(const p of pair){
   path(p,'#090f1e',4,-1,-1);path(p,'#3b7b9d',2);path(p,'#86bcce')
  }
  // A single glint. The Institute is deliberately too small to identify
  // until the blue area has been examined.
  r(343,74,3,1,'#edb449');r(344,73,1,3,'#ffe4a5');
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,len=i%2?9:16;
   line(405,147,405+len*Math.cos(a),147+len*Math.sin(a),'#957a59',1)
  }
  diamond(405,147,7,'#c29d68');diamond(405,147,5,'#192231');diamond(405,147,2,'#dfc797')
 }
 let chart;
 function sheet(){
  if(chart)return chart;
  const image=document.createElement('canvas');image.width=480;image.height=200;
  const old=g;
  try{g=image.getContext('2d');engravedMap()}finally{g=old}
  chart=image;return image
 }
 // Redraw the engraved rooftops at the closer scale, so the lens
 // resolves the details of the Institute instead of enlarging the dots.
 let closeup;
 function district(){
  if(closeup)return closeup;
  const a=document.createElement('canvas');a.width=480;a.height=200;
  const old=g;
  try{
   g=a.getContext('2d');g.imageSmoothingEnabled=false;
   g.drawImage(sheet(),zoomX,zoomY,120,50,0,0,480,200);
   for(const [x,y,h] of [[182,122,42],[225,73,32],[281,70,23],[317,78,35],[281,125,28],[337,114,24]]){
    const top=y-h;
    r(x-11,top,23,h,'#0c1932');r(x-9,top,12,h-2,'#37588a');
    fill([[x-14,top],[x,top-33],[x+13,top]],'#08142c');
    fill([[x-13,top],[x,top-33],[x+1,top]],'#2d4c7c');
    for(const u of [-14,1,13])line(x+u,top,x,top-33,u>0?'#5b86bb':'#a6c9e9');
    r(x,top-40,1,10,'#b4cee2');diamond(x,top-34,1,'#b4cee2');
    for(let j=0;j<h-10;j+=11){
     r(x-12,top+j,25,1,'#719cca');
     for(const u of [-7,-2,6]){
      r(x+u,top+j+3,3,6,'#0b1731');r(x+u+1,top+j+2,1,6,'#081129');
      r(x+u+1,top+j+5,1,3,u<0?'#9fc6dd':'#3d6891')
     }
    }
    r(x-12,y,25,2,'#183456');r(x-13,y+2,26,1,'#6f97bc')
   }
   r(285,91,31,23,'#101b2f');
   fill([[282,91],[300,79],[318,91]],'#9a5e31');
   for(const u of [282,289,300,311,318])line(u,91,300,79,'#f1bf67');
   r(282,91,37,2,'#deb46f');
   for(let u=286;u<=314;u+=7){r(u,94,2,17,'#b27d42');r(u,94,1,16,'#f7dca0')}
   r(284,111,33,2,'#d5a459');r(282,114,37,1,'#ffe0a4');
   diamond(300,83,4,'#ffdb8a');diamond(300,83,2,'#fffddf')
  }finally{g=old}
  closeup=a;return a
 }
 function ring(x,y,radius,c){
  for(let i=0;i<=radius;i++){
   const j=Math.round(Math.sqrt(radius*radius-i*i));
   for(const sx of [-1,1])for(const sy of [-1,1]){
    r(x+sx*i,y+sy*j,1,1,c);r(x+sx*j,y+sy*i,1,1,c)
   }
  }
 }
 function sight(m,hit,wave){
  const x=m.cx,y=m.cy,s=m.stage,detail=s>=3;
  const px=x,py=y;
  const radius=22,source=radius;
  g.save();g.beginPath();g.ellipse(x,y,radius,radius,0,0,2*Math.PI);g.clip();
  g.drawImage(detail?district():sheet(),px-source/2,py-source/2,source,source,x-radius,y-radius,radius*2,radius*2);
  g.restore();
  for(let n=0;n<4;n++)ring(x,y,radius+n,['#040a14','#59422d',hit?aqua:gilt,'#261c24'][n]);
  for(const a of [-1,1])for(const b of [-1,1]){
   if(b===1)r(x+16*a-2,y,5,1,pale);
   else r(x,y+16*a-2,1,5,pale)
  }
  for(const i of [-1,1])for(const j of [-1,1])r(x+4*i,y+4*j,1,1,pale);
  if(hit)glow(x,y,25,.12+wave*.13,'255,233,153');
  if(m.relief.tries>1&&!hit){
   const [u,v]=targets[s];ring(u,v,11+Math.round(wave*3),pale)
  }
 }
 function layers(m,hit,wave){
  const s=m.stage,[x,y]=targets[s],dx=m.cx-x,dy=m.cy-y;
  const contour=plateaus[s],active=hit?aqua:gilt;
  for(const p of canals[s]){
   path(p,'#133045',3,-1,-1);path(p,aqua,2)
  }
  if(!hit){
   g.save();g.globalAlpha=.13+wave*.05;g.translate(dx,dy);fill(contour,gilt);g.restore();
   path(contour,'#080e19',2,dx,dy,true);path(contour,active,1,dx,dy,true);
   for(const p of canals[s]){path(p,'#2d1b20',4,dx-1,dy-1);path(p,active,2,dx,dy)}
   glow(x,y,19,.4,'84,235,255');diamond(x,y,6,ink);diamond(x,y,4,aqua);diamond(x,y,2,ink)
  }
  const u=m.cx,v=m.cy;
  glow(u,v,20,.17+wave*.25);diamond(u,v,7,ink);diamond(u,v,5,active);diamond(u,v,2,hit?pale:ink);
  if(!hit){
   for(const a of [-1,1])for(const b of [-1,1]){
    line(u+13*a,v,u+10*a,v+3*b,pale);
    if(s)line(u,v+13*a,u+3*b,v+10*a,pale)
   }
  }
 }
 function draw(m){
  backdrop('council-0');if(m.done&&m.skipped)return;
  const s=m.stage,hit=matched(m),wave=.5+.5*Math.cos(m.clock*3);
  r(0,0,480,218,'#08061361');rim9(29,12,422,177,'#986b47','#090c17');
  rim9(33,16,414,169,'#caa165','#2c1e25');
  if(s<3)g.drawImage(sheet(),37,20,406,161,37,20,406,161);
  else g.drawImage(district(),37,20,406,161,37,20,406,161);
  if(s<2)layers(m,hit,wave);
  else{
   if(s>=3){
    glow(300,83,17,.25+wave*.39,'255,196,78');
    const a=4+Math.round(6*wave);
    line(300-a,83,300+a,83,'#fff3a6');line(300,83-a,300,83+a,'#fff3a6')
   }
   if(!m.done)sight(m,hit,wave);
   else{ring(300,83,15,gilt);glow(300,83,49,.32)}
  }
  const q=m.clock-m.relief.arrived;
  if(q<.36)r(37,20,406,161,'rgba(240,217,153,'+(.15*(1-q/.36))+')');
  for(const x of [35,445])for(const y of [18,182]){
   diamond(x,y,6,'#1b1119');diamond(x,y,4,gilt);diamond(x,y,3,'#593c2d');diamond(x,y,1,pale)
  }
  if(!m.done){
   rim9(174,4,132,18,'#9c7851','#090f1cf7');
   for(let i=1;i<4;i++){
    diamond(216+12*i,185,4,ink);diamond(216+12*i,185,2,i<s?aqua:i===s?gilt:'#795b4b')
   }
  }
 }
 function ui(m){
  const s=m.stage;
  const notes=[null,
   'Сведи русла на Восточном острове. Перетащи золотой ромб к голубому или используй стрелки.',
   'Перемещай линзу по карте. Найди синий район на Восточном острове.',
   'Осмотри синие кварталы. Помести золотой отблеск в центр линзы.'];
  const overlay='<div style="pointer-events:none;position:absolute;top:4.85%;left:50%;transform:translate(-50%,-50%);color:#f2d9a9;white-space:nowrap;font:1.86cqw Georgia,serif">'+labels[s]+'</div>';
  const note=m.feedback||(matched(m)?(s<2?'Русла совпали. Нажми «Свести».':'В фокусе. Нажми «Осмотреть».'):notes[s]);
  return {overlay,note,keys:['Left','Up','Down','Right'],action:s<2?'Свести':'Осмотреть',counter:s+' / 3'}
 }
 mods11.relief={init,key,click,drag,release,draw,ui}
})();
