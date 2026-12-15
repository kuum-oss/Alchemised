;(()=>{
 // Two outlines recur in the same order as the voices. The ear follows a contour,
 // never a clock. Both a tap and a drag snap to the same stops as the arrow keys.
 const names=['У стены','Громкий голос','Протяжный голос','Снова первый голос'];
 const axis=i=>76+18*i, level=i=>161-9*i, height=i=>8+3*i;
 const shapes=[
  [[-44,0],[-36,.22],[-30,-.44],[-24,.5],[-18,-.3],[-10,.28],[0,-1],[8,.88],[15,-.66],[22,.5],[30,-.2],[38,.12],[44,0]],
  [[-44,0],[-35,-.16],[-28,.24],[-20,-.58],[-11,.65],[0,-1],[18,.98],[35,-.27],[44,0]]
 ];
 function init(m){
  const [a,b,c]=m.listen;
  const i=c%2?a-1:13-a, j=c%2?10+(b%3):2-b%3;
  m.hearing={x:m.stage===1?i:6,y:2,points:[[i,2],[i,4+b%2],[j,a%2],[i,4+b%2]],tries:0};
 }
 function state(m){
  // Also allow a save from the earlier, single-slider version of this scene.
  if(!m.hearing)init(m);
  const h=m.hearing,s=Math.min(m.stage,3),[x,y]=h.points[s];
  const dx=x-h.x,dy=y-h.y;
  return {h,s,x,y,dx,dy,hit:!dx&&!dy,kind:+(s===2)}
 }
 function listen(m){
  const {h,s,dx,dy,hit}=state(m);
  if(!hit){
   h.tries++;
   const other=h.points[s===2?1:2];
   if(s>1&&h.x===other[0])return miss('У этого голоса другой рисунок. Сравни изгибы по обе стороны от самого высокого пика.');
   if(dx)return miss('Пики разошлись. Передвинь золотой ромб '+(dx>0?'вправо.':'влево.'));
   return miss('Место найдено. '+(dy>0?'Подними':'Опусти')+' ромб на шкале фокуса, чтобы сравнять высоту волн.')
  }
  h.tries=0;m.feedback='';
  m.stage++;
  if(m.stage===4){tone(294,.42,.027);finishMini();return}
  tone(196+m.stage*33,.34,.027);
 }
 function tune(m,x,y){
  const {h,s}=state(m);
  if(s===1)x=h.x;
  if(!s)y=h.y;
  x=clamp(Math.round(x),0,12);y=clamp(Math.round(y),0,5);
  if(h.x===x&&h.y===y)return;
  h.x=x;h.y=y;m.feedback='';
  const {kind,hit,dx,dy}=state(m);
  // As the outlines converge the two pitches lose their beating and resolve.
  const base=kind?220:165, gap=Math.abs(dx)*4+Math.abs(dy)*5;
  tone(base,.17,.012);
  if(hit){tone(base*2,.34,.026);tone(base*3,.24,.013)}
  else tone(base+gap,.17,.009)
 }
 function key(m,k,use){
  if(m.done)return;
  if(use)return listen(m);
  const {h}=state(m);
  tune(m,h.x+(k==='ArrowRight')-(k==='ArrowLeft'),h.y+(k==='ArrowUp')-(k==='ArrowDown'))
 }
 function area(u,v){
  if(v<94||v>195||u<16||u>464)return '';
  if(u<349)return 'place';
  return v>=168?'listen':'focus'
 }
 function adjust(m,a,u,v){
  const {h}=state(m);
  if(a==='place')tune(m,(u-76)/18,h.y);
  if(a==='focus')tune(m,h.x,(161-v)/9)
 }
 function click(m,u,v){
  if(m.done)return;
  const a=area(u,v);
  if(a==='place'&&v>=161&&(u<63||u>306))return key(m,u<63?'ArrowLeft':'ArrowRight',false);
  if(a==='listen')listen(m);else adjust(m,a,u,v)
 }
 function drag(m,d,u,v){
  if(m.done||m.stage!==d.stage)return;
  adjust(m,area(d.u,d.v),u,v)
 }
 function contour(x,y,amp,kind,dash,c,bold,pulse){
  const points=shapes[kind];
  for(let i=1;i<points.length;i++){
   const [l,a]=points[i-1],[z,b]=points[i];
   let prev=y+amp*a;
   for(let j=l+1;j<=z;j++){
    const f=(j-l)/(z-l),next=y+amp*(a+(b-a)*(.5-.5*Math.cos(Math.PI*f)));
    if(!dash||(j+45)%6<4)line(x+j-1,prev,x+j,next,c,bold?2:1);
    if(j===pulse){glow(x+j,next,7,.4);diamond(x+j,next,1,light9)}
    prev=next
   }
  }
 }
 function ear(x,y,beat,c){
  const ring=[[0,15],[-4,13],[-6,8],[-6,4],[-10,-3],[-9,-10],[-6,-14],[1,-16],[7,-13],[10,-8],[9,-2],[6,3],[4,10],[0,15]];
  const spiral=[[-6,-4],[-5,-9],[0,-12],[5,-10],[6,-6],[3,-2],[0,0],[0,5],[-2,7]];
  for(const p of [ring,spiral])for(let j=1;j<p.length;j++)
   line(x+p[j-1][0],y+p[j-1][1],x+p[j][0],y+p[j][1],c);
  for(let j=0;j<3;j++){
   const k=x+14+4*j,col=beat>j?sea9:'#3e4c59';
   line(k,y-7-j,k+2,y-3,col);line(k+2,y-3,k,y+1+j,col)
  }
 }
 function draw(m){
  const {h,s,x,y,dx,dy,hit,kind}=state(m), t=m.clock;
  backdrop(tests[m.n][4]);
  if(m.done){
   if(!m.skipped){
    glow(390,91,60,.21);
    for(let j=0;j<4;j++){diamond(219+14*j,184,4,ink);diamond(219+14*j,184,2,light9)}
   }
   return
  }
  const strength=1/(1+.16*Math.abs(dx)+.25*Math.abs(dy));
  const beat=.5+.5*Math.cos(t*(kind?3.2:4.5));
  glow(394,80,55,.07+strength*(.13+.13*beat));
  r(18,94,444,100,'#040810d0');
  rim9(20,96,440,96,hit?'#82bfae':'#b38a56','#0b1221');
  r(349,100,1,88,'#73583f');r(30,114,309,1,'#273748');
  for(let a=0;a<4;a++){
   const X=316+6*a;diamond(X,105,2,a<s?sea9:a===s?brass9:'#594d49');
   if(a===s)diamond(X,105,1,ink)
  }
  const base=140;
  for(let j=0;j<=12;j++){
   const X=axis(j);
   for(let b=122;b<=163;b+=5)r(X,b,1,1,'#283543');
   r(X,175,1,j%3?4:7,'#96784f')
  }
  // Room murmur recedes as the player finds the contour. It never moves a target.
  for(let j=31;j<339;j+=3){
   const a=Math.round((1-strength)*(2+2*Math.sin(j*.48+t*3)+3*Math.cos(.165*j-t)));
   r(j,base-Math.abs(a),1,2*Math.abs(a)+1,'#304358')
  }
  r(29,base,311,1,'#425063');
  if(s>=2){
   const [otherX,otherY]=h.points[s===2?1:2];
   contour(axis(otherX),base,height(otherY),1-kind,true,h.tries>1?'#526270':sea9,true)
  }
  if(s<2||h.tries>1||!dx)diamond(axis(x),167,2,sea9);
  contour(axis(x),base,height(y),kind,true,sea9,true);
  if(hit)glow(axis(x),base,43,.15+.07*beat,'111,238,214');
  // The glint crosses the longer contour more slowly. There is no timing window.
  const pulse=Math.floor((t*(kind?34:50))%112)-55;
  contour(axis(h.x),base,height(h.y),kind,false,hit?light9:brass9,false,pulse);
  const px=axis(h.x),py=level(h.y);
  r(axis(0),174,217,1,s===1?sea9:'#bd975f');
  for(const side of [-1,1]){
   const a=side<0?48:320,c=s===1?'#394954':brass9;
   line(a,174,a-side*5,170,c);line(a,174,a-side*5,178,c)
  }
  glow(px,174,16,.26);diamond(px,174,7,ink);diamond(px,174,5,s===1?sea9:brass9);
  diamond(px,174,2,dx?ink:light9);
  ear(s?382:400,141,3*strength+.45*beat,hit?light9:brass9);
  if(s){
   r(433,116,1,46,'#98734b');
   for(let i=0;i<6;i++)r(427,level(i),13,1,'#9d815a');
   if(!dx||h.tries>1)diamond(444,level(y),2,sea9);
   diamond(433,py,6,ink);diamond(433,py,5,brass9);diamond(433,py,2,dy?ink:light9)
  }
  rim9(357,169,95,18,hit?sea9:'#a17a4e',hit?'#163b3a':'#211e27')
 }
 function ui(m){
  const {h,s,dx,dy,hit}=state(m);
  const notes=[
   'Передвинь золотой ромб вдоль стены. Совмести сплошную волну с пунктирной.',
   'Место найдено. Двигай ромб справа вверх и вниз, пока высота волн не совпадёт.',
   'Среди двух пунктиров найди такой же рисунок, как у золотой волны. Настрой место и фокус.',
   'Снова слышен первый голос. Узнай его по частым изгибам и совмести волны.'
  ];
  let note=m.feedback||notes[s];
  if(hit)note='Волны совпали. Нажми «Слушать».';
  else if(!dx&&s>=2&&!m.feedback)note='Голос найден. Настрой высоту волны ромбом справа.';
  const status=hit?'Волны совпали':!dx?'Фокус  '+(dy>0?'↑':'↓'):s>1&&h.tries<2?'Найди пару':'Место  '+(dx>0?'→':'←');
  const label=(x,y,str,c=light9,sz=1.82)=>'<div style="pointer-events:none;position:absolute;white-space:nowrap;left:'+x/4.8+'%;top:'+y/2.7+'%;transform:translate(-50%,-50%);font:'+sz+'cqw/1 Georgia,serif;color:'+c+'">'+str+'</div>';
  const overlay=m.done?'':label(100,105.5,names[s],brass9,1.94)+label(248,105.5,status,sea9)+label(405,105.5,s?'Фокус  ↕':'Гул за стеной',brass9)+label(404,178,'Слушать',hit?light9:'#e1c9a8');
  return {note,overlay,keys:s===0?['Left','Right']:s===1?['Up','Down']:['Left','Up','Down','Right'],action:'Слушать',counter:m.stage+' из 4',extra:''}
 }
 mods11.voices={init,key,click,drag,draw,ui};
})();
