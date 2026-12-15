;(()=>{
 // The article here is the earlier story about Helena, not the paper in Aurelia's hand.
 const titles=['Равноденствие','Статья о Хелене','Солнцестояние','Знакомство с Эриком'];
 const evidence=[
  ['Статья и знакомство','v16_108b',1],
  ['Кто предложил приёмы','v16_106bbb',2],
  ['Во время праздников','v16_108bb',0]
 ];
 const answers=['Просил показать дом','Куда-то исчезал','Составлял список гостей'];
 const hints=[
  'Что было раньше — выход статьи или знакомство с Эриком? Перечитай слова Аурелии на V.',
  'Приёмы предложил устроить Эрик. Когда он познакомился с Аурелией?',
  'Один приём был зимой, другой — весной. Какой из них состоялся раньше?'
 ];
 const center=i=>72+112*i, top=21, bottom=118;
 const col=u=>Math.floor((u-16)/112);
 const inRow=(v,y)=>v>=y-3&&v<=y+74;
 function init(m){
  m.seq=order11.map((id,i)=>i<m.stage?id:-1);
  m.row=0;m.pick=-1;m.question=false;m.i=0;m.clue=false;
 }
 function locate(m,u,v){
  const i=col(u);
  if(i<0||i>3||Math.abs(u-center(i))>55)return null;
  if(inRow(v,top))return {i,id:i,row:0};
  if(inRow(v,bottom))return {i,id:m.seq[i],row:1};
  return null
 }
 // Only a complete arrangement is checked. A move never erases the rest of the timeline.
 function arrange(m,id,dest){
  const from=m.seq.indexOf(id),other=dest<0?-1:m.seq[dest];
  if(from===dest)return;
  if(from>=0)m.seq[from]=other;
  if(dest>=0)m.seq[dest]=id;
  m.pick=-1;m.feedback='';
  m.stage=m.seq.filter(a=>a>=0).length;
  m.hit=cards11.map((_,i)=>m.seq.includes(i));
  if(m.stage===4){
   const bad=order11.findIndex((a,i)=>m.seq[i]!==a);
   if(bad!==-1){
    m.row=1;m.i=bad;
    const j=order11.findIndex((a,i)=>i>0&&m.seq.indexOf(a)<m.seq.indexOf(order11[i-1]));
    return miss(hints[j-1])
   }
   m.question=true;m.i=0;m.row=0;tone(494,.36,.034);return
  }
  tone(247+45*m.stage,.18,.024);
  m.row=0;
  m.i=dest<0?id:other>=0&&from<0?other:cards11.findIndex((_,i)=>!m.hit[i])
 }
 function choose(m,row,i){
  m.row=row;m.i=i;
  if(!row){
   const slot=m.seq.indexOf(i);
   if(slot<0)return arrange(m,i,m.pick>=0?m.pick:m.seq.indexOf(-1));
   m.row=1;m.i=slot
  }
  if(m.pick>=0){
   const pick=m.pick;
   return arrange(m,m.seq[pick],m.i===pick?-1:m.i)
  }
  if(m.seq[m.i]<0){
   m.feedback='Выбери карточку сверху и перетащи её сюда. Стрелка ↑ вернёт к карточкам.';
   return
  }
  m.pick=m.i;m.feedback='';tone(294,.14,.018)
 }
 function answer(m,i){
  m.i=i;
  if(i!==1)return miss(i===0?'Аурелия говорит о доме ещё до приёмов. Что случалось уже во время вечеров?':
   'Список гостей нужен до праздника. Вспомни, что происходило на самом приёме.');
  m.stage=5;finishMini()
 }
 function key(m,k,use){
  if(m.done)return;
  if(k==='KeyV'){m.clue=!m.clue;return}
  if(m.clue){if(use)m.clue=false;return}
  const dx=+(k==='ArrowRight')-+(k==='ArrowLeft'),dy=+(k==='ArrowDown')-+(k==='ArrowUp');
  if(m.question){
   if(use)return answer(m,m.i);
   if(dx||dy){m.i=cycle(m.i+dx+dy,3);m.feedback=''}
   return
  }
  if(use)return choose(m,m.row,m.i);
  if(dx)m.i=cycle(m.i+dx,4);
  if(dy){m.row=dy>0?1:0;if(!m.row)m.pick=-1}
  if((dx||dy)&&m.stage<4)m.feedback=''
 }
 function click(m,u,v){
  if(m.done)return;
  if(m.clue){m.clue=false;return}
  if(m.question){
   const i=Math.floor((u-15)/150);
   if(i>=0&&i<3&&Math.abs(u-(90+150*i))<=72&&v>=136&&v<=181)answer(m,i);
   return
  }
  const a=locate(m,u,v);
  if(a)choose(m,a.row,a.i)
 }
 function moveCard(m,d,u,v){
  if(m.done||m.clue||m.question||m.stage!==d.stage)return;
  const a=locate(m,d.u,d.v);
  if(!a||a.id<0)return;
  // Keep the transient picture on the pointer, out of saves and cancelled gestures.
  d.visit={id:a.id,x:u,y:v,to:locate(m,u,v)}
 }
 function release(m,d,u,v){
  if(m.done||m.clue||m.question||m.stage!==d.stage)return;
  const a=locate(m,d.u,d.v),b=locate(m,u,v);
  if(!a||a.id<0||!b)return;
  if(b.row)arrange(m,a.id,b.i);
  else if(a.row)arrange(m,a.id,-1)
 }
 function picture(id,x,y,w,h){
  g.save();
  g.filter='brightness(1.32) saturate(1.18)';
  if(id===1)crop9('rainfall-0',x,y,w,h,.045,.305,.715,.685);
  if(id===0)crop9('equinox-1',x,y,w,h,.10,.11,.82,.87);
  if(id===2)crop9('festival-0',x,y,w,h,.1,.015,.8,.84);
  if(id===3){
   const l=Math.floor(w/2);
   crop9('pearls-3',x,y,l,h,.16,.01,.485,.965);
   crop9('intruder-1',x+l,y,w-l,h,.317,.015,.475,.95);
   r(x+l,y,1,h,'#edc481')
  }
  g.restore()
 }
 function frame(x,y,id,active,chosen,dim){
  const edge=chosen?sea9:active?light9:'#b28e63';
  r(x-50,y+3,106,71,'#020516a8');
  rim9(x-52,y,105,71,edge,chosen?'#103d42':'#0d1829');
  if(id>=0){
   picture(id,x-49,y+3,99,52);
   r(x-49,y+55,99,1,edge);
   if(dim)r(x-49,y+3,99,52,'#020a1cb8')
  }else{
   for(const a of [-1,1])for(const b of [-1,1]){
    const X=x+44*a,Y=y+35+27*b;
    line(X,Y-9*b,X-9*a,Y,'#877656')
   }
  }
  if(active)bracket(x,y+35,55,38,brass9)
 }
 function draw(m){
  if(!m.seq)init(m);
  backdrop('pearls-3');
  if(m.done){
   if(m.skipped)return;
   r(0,121,480,78,'#050c1ace');
   for(let i=0;i<4;i++){
    const x=center(i);
    rim9(x-49,127,99,60,sea9);picture(m.seq[i],x-46,130,93,54);
    if(i<3){r(x+50,157,14,1,sea9);diamond(x+56,157,3,light9)}
    glow(x,187,21,.21+.07*Math.sin(2*m.clock+i),'118,246,235')
   }
   return
  }
  r(0,0,480,270,'#050c1ab0');
  if(m.clue){
   rim9(13,6,454,185,'#caa169','#081425');
   for(let j=0;j<3;j++){
    const y=31+j*53;
    if(j)r(24,y-5,432,1,'#4f4850');
    rim9(24,y,77,44,'#aa8b62');picture(evidence[j][2],26,y+2,73,40)
   }
   return
  }
  const final=m.question;
  const ghost=!final&&typeof drag!=='undefined'&&drag?.game===m&&drag.visit;
  for(let i=0;i<4;i++){
   const x=center(i),id=m.seq[i],active=!final&&m.i===i;
   if(!final)frame(x,top,i,active&&!m.row,false,m.seq.includes(i)||ghost?.id===i);
   const y=final?top:bottom;
   frame(x,y,id,active&&m.row,m.pick===i||ghost?.to?.row===1&&ghost.to.i===i,ghost?.id===id);
   if(i<3){
    r(x+11,104,90,1,final?sea9:'#d6b77d');
    line(x+54,101,x+57,104,brass9);line(x+54,107,x+57,104,brass9)
   }
   const color=final?sea9:m.stage===4&&id!==order11[i]?'#ff9679':id>=0?sea9:brass9;
   diamond(x,104,10,color);diamond(x,104,9,'#0b1829');
   if(!final&&i===m.seq.indexOf(-1))glow(x,104,21,.22+.12*Math.sin(m.clock*3));
  }
  if(final){
   for(let j=0;j<3;j++){
    const x=90+j*150;
    rim9(x-71,137,142,43,m.i===j?light9:'#ac8d65',m.i===j?'#492434':'#0a1829');
    if(m.i===j)bracket(x,158,73,24,brass9)
   }
  }
  if(ghost){
   const x=clamp(Math.round(ghost.x),40,440),y=clamp(Math.round(ghost.y)-24,3,144);
   rim9(x-39,y,78,46,sea9);picture(ghost.id,x-37,y+2,74,42)
  }
 }
 const label=(x,y,w,content,size=1.69,col='#fff2d1')=>
  '<div style="position:absolute;pointer-events:none;text-align:center;left:'+((x-w/2)/4.8)+'%;top:'+(y/2.7)+'%;transform:translateY(-50%);width:'+(w/4.8)+'%;color:'+col+';font:'+size+'cqw/1.15 Georgia,serif">'+content+'</div>';
 function ui(m){
  if(!m.seq)init(m);
  let overlay='',note='',action='',keys=[],extra='';
  const final=m.question;
  let counter=m.question?'Последний вопрос':'На ленте '+m.stage+' из 4';
  if(m.clue){
   overlay=label(240,18,435,'АУРЕЛИЯ　 ◆　 ГЛАВА 16',1.55,brass9);
   evidence.forEach(([h,k],i)=>{
    overlay+='<div style="pointer-events:none;position:absolute;left:23%;width:71.5%;top:'+((53+i*53)/2.7)+'%;transform:translateY(-50%);font:1.82cqw/1.18 Georgia,serif"><div style="margin-bottom:.52cqw;color:#f6ca86;font:1.37cqw Arial;letter-spacing:.08em">'+h.toUpperCase()+'</div>'+lines[k][lang]+'</div>'
   });
   note='Сравни слова Аурелии с карточками. Клавиша L переключает язык цитат.';
   extra=btn('KeyL',lang===2?'English　L':'Русский　L');
   return {note,overlay,keys,action:'Закрыть',counter,extra}
  }
  extra=btn('KeyV','Слова Аурелии　V');
  overlay+=label(240,10,450,final?'От статьи до равноденствия':m.stage===4?'Исправь порядок событий':'Разложи события от самого раннего к самому позднему',1.86);
  for(let i=0;i<4;i++){
   const x=center(i),j=m.seq.indexOf(i),id=m.seq[i];
   overlay+=label(x,104,18,i+1,1.9);
   if(!final){
    overlay+=label(x,top+63,104,titles[i],1.63,j>=0?'#bdb7b1':'#fff4d8');
    if(j>=0)overlay+=label(x,top+29,99,'Место № '+(j+1),1.66,sea9)
   }
   if(id>=0)overlay+=label(x,(final?top:bottom)+63,103,titles[id],1.63);
   else overlay+=label(x,bottom+35,96,['Начало','Затем','После этого','В конце'][i],1.75,'#efd4a6')
  }
  if(final){
    overlay+=label(240,124,455,'Что Эрик делал и на солнцестоянии, и на ужинах, и в равноденствие?',1.92);
    answers.forEach((s,i)=>overlay+=label(90+i*150,158,134,s,1.87,m.i===i?light9:'#edd4ae'));
    keys=['Left','Right'];action='Ответить';note=m.feedback||'Выбери деталь, которую Аурелия вспомнила о каждом из этих вечеров.'
  }else{
   keys=['Left','Up','Down','Right'];
   action=m.pick>=0?(m.pick===m.i?'Снять':'Поменять'):m.row?(m.seq[m.i]>=0?'Перенести':''):(m.seq.includes(m.i)?'Перенести':'Положить');
   note=m.pick>=0?'Выбери другое место и нажми E для обмена. На том же месте E снимет карточку.':
    m.feedback||(m.row?'Выбери карточку для обмена. Стрелка ↑ вернёт к верхнему ряду.':
    'Перетащи карточку вниз. Щелчок или E займёт первое свободное место. Стрелки перемещают рамку.')
  }
  return {note,overlay,keys,action,counter,extra}
 }
 mods11.visits={init,key,click,draw,ui,drag:moveCard,release}
})();
