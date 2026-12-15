;(()=>{
 // Keep the view fixed. Cut the leading folds, cords and tassels from the
 // illustrated window, adding more pleats behind them while the drapes close.
 const span=160, smooth=z=>(z=clamp(z,0,1),z*z*(3-2*z));
 const hem=[[0,201],[25,182],[50,170],[90,155],[125,140],[165,120],[192,105],[209,93],[216,80],[223,91],[233,86],[243,82],[272,90],[320,103],[355,110],[392,116],[431,123]];
 const width=Array.from({length:432},(_,y)=>{
  const k=hem.findIndex(p=>p[0]>=y);if(!k)return hem[0][1];
  const [a,b]=hem[k-1],[c,d]=hem[k];return Math.round(b+(d-b)*(y-a)/(c-a))
 });
 function sheet(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
 let fabric;
 function prepare(){
  if(fabric)return fabric;
  const [file,index]=panels['springlight-1'],img=art[file];
  if(!img?.naturalWidth)return;
  const scene=sheet(768,432),z=scene.getContext('2d'),w=img.naturalWidth/2,h=img.naturalHeight/2;
  z.drawImage(img,Math.floor(index%2*w)+3,Math.floor(index/2)*Math.floor(h)+3,Math.floor(w)-6,Math.floor(h)-6,0,0,768,432);
  if(z.getImageData)try{
   const pixels=z.getImageData(0,0,768,432);indexPixels(pixels.data);z.putImageData(pixels,0,0)
  }catch(err){if(err.name!=='SecurityError')throw err}
  const soft=sheet(98,55);soft.getContext('2d').drawImage(scene,0,0,98,55);
  const braid=sheet(42,20),thread=braid.getContext('2d');
  for(let x=0;x<42;x++)for(let j=0;j<20;j++){
   const a=Math.sin(.6*x-.72*j);
   thread.fillStyle=j<2||j>17?'#110b16':j===11||a<-.6?'#462318':a<.1?'#824322':j<9?'#edac58':'#b5662c';
   thread.fillRect(x,j,1,1)
  }
  const wings=[0,1].map(side=>{
   const a=sheet(720,432),c=a.getContext('2d');
   c.fillStyle='#200f20';c.fillRect(0,0,720,432);
   // Sample only velvet above the braid. Each fold narrows at the knot.
   const swatch=sheet(92,142),weave=swatch.getContext('2d');
   weave.drawImage(scene,side?670:6,0,92,142,0,0,92,142);
   for(let p=0;p<6;p++){
    weave.fillStyle='rgba(11,5,19,'+(.6-.09*p)+')';weave.fillRect(2*p,0,2,142)
   }
   for(let y=0;y<432;y++){
    const sy=Math.round(141-Math.abs((y%282)-141)),f=(y-225)/225;
    let end=500;
    for(let j=0;end>0;j++){
     const len=Math.round((71+12*Math.sin(j*11))*(1+.32*f*f)+5*Math.sin(y/76+j));
     c.drawImage(swatch,0,sy,92,1,end-len,y,len,1);
     end-=len
    }
   }
   for(let x=0;x<500;x++){
    const y=Math.round(175-(500-x)*.42+9*Math.sin((500-x)*.011));
    c.drawImage(braid,x%42,0,1,20,x,y,1,20)
   }
   c.save();if(side){c.translate(500,0);c.scale(-1,1);c.drawImage(scene,-768,0)}
   else c.drawImage(scene,500,0);
   c.restore();
   const scaled=sheet(630,378),sc=scaled.getContext('2d');
   sc.drawImage(a,0,0,630,378);
   if(sc.getImageData)try{
    const src=new Uint32Array(sc.getImageData(0,0,630,378).data.buffer);
    const panel=sheet(384,350),dc=panel.getContext('2d'),frame=dc.getImageData(0,0,384,350);
    return {src,panel,dc,frame,dst:new Uint32Array(frame.data.buffer)}
   }catch(err){if(err.name!=='SecurityError')throw err}
   return {scaled}
  });
  return fabric={scene,soft,wings}
 }
 function init(m){
  m.pull=[0,0];m.ready=false;m.wings=[0,1].map(()=>({from:0,since:-5,move:0,held:false,grip:102}));
 }
 function position(m,j){
  const a=m.wings[j];return a.from+(m.pull[j]-a.from)*smooth((m.clock-a.since)/.61)
 }
 function set(m,j,value,held,y){
  const a=m.wings[j],old=position(m,j);
  a.from=held?value:old;a.move=held?value-m.pull[j]:value-old;
  a.held=held;a.grip=clamp(y,10,190);a.since=m.clock;
  m.pull[j]=value;m.stage=m.pull.filter((v,k)=>v===span&&!m.wings[k].held).length;
  if(!held&&value===span)tone(j?196:147,.54,.017);
  if(m.stage===2){m.ready=true;m.opened=m.clock}
 }
 function open(m,j){
  if(!m.ready&&m.pull[j]<span)set(m,j,span,false,102)
 }
 function key(m,k,use){
  if(m.ready)return;
  if(k==='ArrowLeft'||k==='ArrowRight')open(m,+(k==='ArrowRight'));
  else if(use)open(m,+(m.pull[0]===span))
 }
 function click(m,u,v){if(v<=196)open(m,+(u>=240))}
 function drag(m,d,u,v){
  const j=d.j;
  if(m.ready||d.val===span)return;
  const distance=(u-d.u)*(j?1:-1);
  if(distance<=0&&!d.cloth)return;
  d.cloth=true;set(m,j,clamp(d.val+distance,0,span),true,d.v)
 }
 function release(m,d,u,v){
  if(!d.cloth||m.ready)return;
  const j=d.j,a=m.pull[j];
  // Short pulls stay where the hand left them. The weight of a larger
  // sweep carries the curtain the rest of the way to the side.
  set(m,j,a>=span*.52||a-d.val>=52?span:a,false,d.v)
 }
 function drawWing(m,j,cloth,amount){
  const a=m.wings[j],time=m.clock-a.since,part=amount/span;
  const swing=a.held?0:Math.sin(12*time)*Math.exp(-4*time)*Math.min(10,Math.abs(a.move)*.18);
  g.save();if(j){g.translate(480,0);g.scale(-1,1)}
  g.scale(.625,.625);
  // Sample at physical pixel resolution so the gold braid remains sharp.
  let knot;
  const {src,panel,frame,dc,dst}=cloth;
  if(dst)dst.fill(0);
  for(let y=0;y<350;y++){
   const sy=Math.floor((y+28)*432/378),w=width[sy],at=Math.abs(y/1.6-a.grip)/150;
   const drag=a.held?Math.min(1,part*4)*at*14:0;
   const edge=Math.min(384,Math.round(384-(384-48-(w+8)*.875)*part+drag+swing*(sy-214)/100));
   const cut=Math.min(w,81+.0029*(sy-220)**2);
   const sx=Math.round((500+cut+(w-cut)*part)*.875);
   if(src){
    const p=(y+28)*630+sx;
    dst.set(src.subarray(p-edge,p),384*y)
   }else g.drawImage(cloth.scaled,sx-edge,y+28,edge,1,0,y,edge,1);
   if(y===176)knot=edge-sx+496;
   if(part<.99&&src){
    dst.fill(0xff1d0f25,384*y+edge-5,384*y+edge);
    dst.fill(y%6<2?0xff95deff:0xff3971bd,384*y+edge-4,384*y+edge-2)
   }else if(part<.99){
    g.fillStyle='#250f1d';g.fillRect(edge-5,y,5,1);
    g.fillStyle=y%6<2?'#ffde95':'#bd7139';g.fillRect(edge-4,y,2,1);
    g.fillStyle='#fff4cb99';g.fillRect(edge-1,y,1,1)
   }
  }
  if(src){dc.putImageData(frame,0,0);g.drawImage(panel,0,0)}
  g.restore();
  if(m.pull[j]!==span&&!m.done){
   const x=(j?768-knot:knot)*.625,sg=j?1:-1,pulse=Math.sin(m.clock*3);
   glow(x,110,26,.23+.06*pulse,'255,190,86');
   if(!a.held){
    const px=x+sg*(24+2*pulse);
    for(const [off,col] of [[1,'#1c0e1d'],[0,'#ffdfa2']]){
     line(px,110+off,px-sg*14,110+off,col,2);
     for(const d of [-1,1])line(px,110+off,px-sg*6,110+off+6*d,col,2)
    }
   }
  }
 }
 function draw(m){
  const art=prepare();r(0,0,480,270,'#0d0b17');if(!art)return;
  const elapsed=m.ready?m.clock-m.opened:0;
  const amounts=[position(m,0),position(m,1)],light=(amounts[0]+amounts[1])/320;
  const focus=smooth((elapsed-.22)/1.34);
  g.drawImage(art.scene,30,-17.5,420,236.25);
  g.save();g.globalAlpha=(1-focus)*.7;g.imageSmoothingEnabled=true;
  g.drawImage(art.soft,30,-17.5,420,236.25);g.restore();
  r(0,0,480,219,'rgba(252,241,219,'+(.42*(1-focus))+')');
  const center=240+(amounts[1]-amounts[0])*.5;
  glow(center,69,161,.36*(1-focus),'251,248,226');
  if(focus){
   glow(199,30,73,.085*focus,'255,195,169');
   glow(172,191,43,.12*focus,'245,211,120')
  }
  for(let i=0;i<23;i++){
   const y=(i*83+m.clock*(2+i%5))%209,x=85+(i*71)%300+4*Math.cos(m.clock*.6+i);
   r(x,y,1,1,'rgba(255,244,201,'+(.26+.2*Math.cos(i+m.clock))+')')
  }
  drawWing(m,0,art.wings[0],amounts[0]);drawWing(m,1,art.wings[1],amounts[1]);
  r(0,0,480,219,'rgba(9,8,25,'+(.28*(1-light))+')');
  if(!light)glow(240,105,107,.09+.03*Math.sin(m.clock*2),'255,207,166');
  if(m.ready&&elapsed>=1.85&&!m.done)finishMini()
 }
 function ui(m){
  const keys=['Left','Right'].filter((_,j)=>m.pull[j]<span);
  const note=m.ready?(m.clock-m.opened<.87?'Глаза привыкают к свету…':'Вместо гор за окном виден двор. В траве и на ветках проступают краски весны.')
   :m.stage?'Потяни вторую штору к краю окна.':'Потяни шторы в стороны или нажми на каждую из них.';
  return {note,overlay:'',keys,action:'',counter:m.ready?'':m.stage+' из 2',extra:''}
 }
 mods11.curtains={init,key,click,drag,release,draw,ui}
})();
