const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const ctx={rect(){},rotate(){},beginPath(){},ellipse(){},clip(){},createRadialGradient:()=>({addColorStop(){}}),fillRect(){},translate(){},scale(){},save(){},restore(){},drawImage(){}};
let node={style:{},getBoundingClientRect:()=>({left:0,top:0,width:480,height:270}),naturalWidth:1672,naturalHeight:941,getContext:()=>ctx},storage={};
const pngDir=__dirname+'/assets/png';
assert.ok(!fs.readdirSync(__dirname).some(n=>n.toLowerCase().endsWith('.png')));
const dimensions=Object.fromEntries(fs.readdirSync(pngDir).filter(v=>v.endsWith('.png')).map(file=>{
 const img=fs.readFileSync(pngDir+'/'+file);return [file,[img.readUInt32BE(16),img.readUInt32BE(20)]]
}));
let env={dimensions,performance,setInterval(){},window:{addEventListener(){}},assert,localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},document:{querySelector:()=>node,createElement:()=>({...node,dataset:{}})},requestAnimationFrame(){}};
const web=process.argv.includes('--web');
const imagePath=file=>web?'assets/web/'+file.slice(0,-4)+'.webp':'assets/png/'+file;
env.imagePath=imagePath;
const page=fs.readFileSync(__dirname+(web?'/dist/index.html':'/game.html'),'utf8');
if(web){
 const root=__dirname+'/dist/';
 const expected=['index.html',...Object.keys(dimensions).map(imagePath)].sort();
 const actual=fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(x=>!x.isDirectory()).map(x=>{
  assert.ok(x.isFile(),'Unexpected symlink');
  return require('path').relative(root,require('path').join(x.parentPath,x.name)).split(require('path').sep).join('/');
 });
 assert.deepEqual(actual.sort(),expected);
 for(const file of Object.keys(dimensions)){
  const img=fs.readFileSync(root+imagePath(file));
  assert.equal(img.toString('ascii',0,4),'RIFF');
  assert.equal(img.toString('ascii',8,12),'WEBP');
  assert.equal(img.readUInt32LE(4)+8,img.length);
 }
 for(const [,href] of page.matchAll(/<link [^>]*href="([^"]+)"/g))assert.ok(expected.includes(href),href);
 console.log('Verified web build:',expected.length,'files');
}
const code=page.split('<script>').pop().split('</script>')[0];
if(process.argv.includes('--book')){
 process.stdout.write(JSON.stringify(vm.runInNewContext(code+';lines;',env)))
 process.exitCode=0;return;
}
// Load synthetic 0.9 saves. No writes to the source key. Old story beats keep their indices.
const v9key='alchemised.chapter.v9', v10key='alchemised.chapter.v10';
for(const [overrides,check] of [
 [{mini:{id:'guests',n:9,i:2,stage:1,clock:2,wrong:0,hit:[false,false,true]}},
  "assert.equal(mini.readCount,3);click9(57,108);assert.equal(mini.stage,2);click9(428,70);assert.equal(guestLines[mini.readCount],'n10_75');press('Enter');press('Enter');press('Enter');assert.equal(dialog[0],'n10_79')"],
 [{flags:{beat:6},dialog:['n10_70','n10_73'],after:'next9'},
  "press('Enter');press('Enter');assert.equal(mini.readCount,3);press('KeyH');press('Enter');assert.equal(dialog[0],'n10_75')"],
 [{room:4,flags:{read:true},dialog:['recognise','secret','question'],mini:{id:'ink',n:4,i:4,stage:0,clock:0,wrong:0,hit:[false,true]}},
  "assert.equal(mini.stage,1);clickEarly(94,116);assert.ok(mini.done);press('Enter');assert.equal(dialog[0],'recognise')"],
 [{room:11,flags:{placed:true},mini:{id:'watcher',n:7,done:true,cx:441,cy:39}},
  "render();press('Enter');assert.equal(dialog[0],'s8eye')"]
]){
 const old=JSON.stringify({v:1,lang:2,room:18,dialog:[],after:null,flags:{beat:7},memories:[],x:240,dir:1,...overrides});
 storage[v9key]=old;
 vm.runInNewContext(code+"press('Enter');render();"+check+";render();",{...env});
 assert.equal(storage[v9key],old);assert.ok(storage['alchemised.chapter.v12.2']);
 delete storage[v9key];delete storage['alchemised.chapter.v12.2'];
 delete storage[v10key]
}
vm.runInNewContext(code+`
function stroke(...points){
 const mouse=([clientX,clientY])=>({clientX,clientY,target:{closest:()=>null},button:0});
 ui.onpointerdown(mouse(points[0]));
 for(const pt of points.slice(1))ui.onpointermove(mouse(pt));
 const end=mouse(points.at(-1));ui.onpointerup(end);ui.onclick(end);render()
}
assert.equal(Object.keys(lines).length,1583);
assert.ok(threadSources.every(id=>lines[id]&&lines[id][3]<=13));
for(const [file,width,height] of [['balcony.png',1942,809],['newsprint.png',1672,941]]) {
 const [w,h]=dimensions[file];assert.ok(w>=1400&&Math.abs(w/h-width/height)<.01)
}
room=18;beat9(7);click9(300,80);press('KeyL');press('Enter');press('Escape');press('KeyQ');press('Enter');
assert.equal(mini.reading,true);assert.equal(guestLines[mini.readCount],'n10_70');
press('KeyH');press('Enter');assert.equal(dialog[0],'n10_70');assert.equal(dialog[4],'n10_79');
for(let i=0;i<4;i++)press('Enter');assert.equal(dialog[0],'n10_79');assert.ok(memories.includes('n10_73'));
room=21;memories=['n12_40','n13_227','n13_188','n13_195'];beat9(7);
press('KeyV');render();assert.ok(ui.innerHTML.includes(lines.n12_40[lang]));press('KeyV');
press('Enter');press('KeyJ');press('KeyE');press('ArrowLeft');press('KeyE');assert.ok(links.resistance);press('KeyJ');
press('Escape');press('KeyQ');press('Enter');assert.equal(mode,'mini');assert.equal(mini.pin,0);assert.ok(links.resistance);
stroke([98,60],[310,154]);assert.equal(mini.stage,1);stroke([98,107],[310,60]);stroke([98,154],[310,107]);assert.ok(mini.done);
memories=['highClock'];beat9(3);x=349;press('Enter');assert.equal(mode,'journal');press('KeyJ');assert.equal(mode,'play');assert.equal(flags.beat,3);
const saved=localStorage.getItem(key);
beginMini('etching',true);for(const path of tracePaths)stroke(...path.map((i,j)=>runePoint(i,j)));assert.ok(mini.done);
beginMini('reflection',true);for(let i=0;i<3;i++)stroke(faces9[0][i],faces9[1][i]);assert.ok(mini.done);
beginMini('hedges',true);stroke(coords9(0,7),coords9(5,7),coords9(5,5),coords9(7,5),coords9(7,7));
assert.equal(mini.cx,7);click9(...coords9(5,5));assert.equal(mini.trail.length,8);assert.equal(mini.cy,5);
beginMini('sight',true);stroke([248,88],[248-7*mini.cx,88-6*mini.cy]);assert.ok(mini.done);
beginMini('ink',true);clickEarly(251,82);clickEarly(94,116);assert.ok(mini.done);
assert.equal(localStorage.getItem(key),saved);
`,{...env});
delete storage['alchemised.chapter.v12.2'];
 delete storage[v10key];
storage['alchemised.chapter.v2']=JSON.stringify({v:1,room:3,x:58,dir:1,flags:{end:true,tree:true},dialog:[],after:'end',lang:2});
vm.runInNewContext(code+`start(true);assert.equal(dialog[0],'monster');assert.equal(after,4);assert.ok(!flags.end);render();`,{...env});
delete storage['alchemised.chapter.v2'];
for(const done of [true,false]){
 const last=JSON.stringify({v:1,room:4,x:185,dir:1,flags:{final:true,end:done},dialog:done?[]:['yourself'],after:'end',lang:1});
 storage['alchemised.chapter.v5']=last;
 vm.runInNewContext(code+`press('Enter');if(room===4)press('Enter');assert.equal(dialog[0],'s7escort');assert.equal(lang,1);render()`,{...env});
 assert.equal(storage['alchemised.chapter.v5'],last);
 delete storage['alchemised.chapter.v10'];delete storage['alchemised.chapter.v12.2'];
 delete storage['alchemised.chapter.v9'];delete storage['alchemised.chapter.v8'];delete storage['alchemised.chapter.v7'];delete storage['alchemised.chapter.v5']
}
storage['alchemised.chapter.v7']=JSON.stringify({v:1,room:11,x:407,dir:1,flags:{},dialog:[],after:null,lang:2});
vm.runInNewContext(code+"press('Enter');render();assert.equal(room,11);assert.equal(chairX(),129);assert(!flags.placed)",{...env});
delete storage['alchemised.chapter.v7'];
for(const end of [true,false]){
 const v8=JSON.stringify({v:1,room:17,flags:{end},x:372,dir:1,dialog:end?[]:['s9kind'],after:'end',lang:1});
 storage['alchemised.chapter.v8']=v8;
 vm.runInNewContext(code+"press('Enter');if(room===17)press('Enter');render();assert.equal(dialog[0],'n10_1');assert.equal(lang,1);",{...env});
 assert.equal(storage['alchemised.chapter.v8'],v8);
 delete storage['alchemised.chapter.v8'];delete storage['alchemised.chapter.v10'];delete storage['alchemised.chapter.v12.2'];
 delete storage['alchemised.chapter.v9']
}
const carried=JSON.stringify({v:1,room:13,x:220,dir:1,flags:{},dialog:['s9tray'],after:null,lang:2});
storage['alchemised.chapter.v6']=carried;
vm.runInNewContext(code+`press('Enter');render();assert.equal(dialog[0],'s9tray');assert.equal(room,13);press('Space');assert.equal(mode,'play');`,{...env});
assert.equal(storage['alchemised.chapter.v6'],carried);
delete storage['alchemised.chapter.v6'];delete storage['alchemised.chapter.v10'];delete storage['alchemised.chapter.v12.2'];
 delete storage['alchemised.chapter.v9'];delete storage['alchemised.chapter.v8'];delete storage['alchemised.chapter.v7'];
vm.runInNewContext(code+`
const colors=new Uint8ClampedArray([7,8,18,220,120,180,240,255,178,60,22,0]);indexPixels(colors);
assert.equal(colors[3],220);assert.equal(colors[11],0);assert.equal(pigments.length,256);
assert.ok(pigments.some(([r,g,b])=>r===colors[0]&&g===colors[1]&&b===colors[2]));
for(const [tiles,file] of [[cels,'actors.png'],[winterCels,'winter.png']]){
 const [width,height]=dimensions[file];
 for(const [x,y,w,h] of tiles)assert.ok(x>=0&&y>=0&&x+w<=width&&y+h<=height,file);
}
for(const file of Object.keys(dimensions))assert.equal(asset(file),imagePath(file));
for(const plateImage of [...Object.values(art),actors,winterSheet,winterTitle12,portrait,props,lab,chamber,legacy,court,passage]){
 assert.ok(dimensions[plateImage.dataset.file],plateImage.src);
 assert.equal(plateImage.src,imagePath(plateImage.dataset.file))
}
assert.ok(dimensions['AppIcon.png']);
const unique=new Set(),visited=new Set(),mapped=new Set();
for(const {file,index,name,ids,chapter} of frames){
 const filename=file+'.png';
 assert.ok(dimensions[filename],filename);
 const [width,height]=dimensions[filename];
 assert.ok(width>=1536&&height>=864&&Math.abs(width/height-16/9)<.01,filename);
 assert.ok(index>=0&&index<=3&&!unique.has(name),name);unique.add(name);
 for(const id of ids){
  assert.ok(lines[id]&&!mapped.has(id)&&!paperIds.includes(id),id);
  assert.equal(lines[id][3],chapter,id);mapped.add(id);
  assert.equal(storyboard.get(id).name,name);
 }
}
const seen9=new Set();const originalRender=render;
render=()=>{
 originalRender();if(mode==='text')seen9.add(dialog[0]);
 if(mode==='text'&&dialog[0]==='d22_1'){assert.ok(ui.innerHTML.includes(lines.d22_2[lang]));seen9.add('d22_2')}
 if(mode==='mini'&&mini.id==='guests'&&mini.reading){
  const id=guestLines[mini.readCount];
  assert.ok(ui.innerHTML.includes(lines[id][lang]));seen9.add(id);visited.add(storyboard.get(id).name)
 }
 if(mode==='text'&&storyboard.has(dialog[0]))visited.add(storyboard.get(dialog[0]).name)
};
const e=()=>{
 if(mode==='text'&&compare9[dialog[0]]){
  const id=dialog[0];press('ArrowRight');render();assert.ok(flags[id]);
  press('KeyV');render();assert.ok(!flags[id]);assert.equal(dialog[0],id)
 }
 press('KeyE');render()
},read=()=>{for(let i=0;mode==='text'&&i<80;i++)e()};
function go(px){
 assert.equal(mode,'play');if(Math.abs(x-px)<1){e();read();return}let key=x<px?'ArrowRight':'ArrowLeft';held.add(key);for(let i=0;i<410&&Math.abs(x-px)>1&&mode==='play';i++)tick(.02);held.clear();if(mode==='play'){assert.ok(Math.abs(x-px)<2,'room '+room+' x '+x+' target '+px);e()}read()
}
function k(code,n=1){for(let i=0;i<n;i++){press(code);render()}}
function solve(id){
 assert.equal(mode,'mini');assert.equal(mini.id,id);
 switch(id){
 case 'glass':
  if(!mini.blocked)k('ArrowDown');
  e();assert.ok(!mini.done);k('ArrowDown',cycle(mini.blocked-mini.i,4));e();break;
 case 'pulse':
  k('ArrowUp');assert.equal(mini.f,3);
  if(!practice){
   k('Escape');assert.equal(mode,'pause');k('KeyQ');k('Enter');assert.equal(mini.f,3)
  }
  k('ArrowUp',mini.target-mini.f);k('ArrowRight',mini.shift);break;
 case 'mirror':
  e();assert.equal(mini.stage,0);
  for(let j of mini.seams){k('ArrowRight',j-mini.i);e()}
  assert.equal(mini.stage,3);e();break;
 case 'gate':
  e();assert.equal(mini.stage,0);
  for(let i=0;i<3;i++){
   for(let j=0;j<240&&Math.abs(gatePos(mini)-rail(mini))>margin(mini);j++)tick(.03);
   e()
  }break;
 case 'ink':
  e();assert.equal(mini.wrong,1);k('ArrowDown');e();assert.ok(mini.hit[1]);
  e();assert.equal(mini.stage,1);k('ArrowDown');e();assert.equal(mini.stage,1);k('ArrowDown');e();break;
 case 'faces':
  e();assert.equal(mini.reading,true);assert.equal(mini.hit.length,1);
  if(!practice){k('Escape');k('KeyQ');k('Enter');assert.equal(mini.reading,true)}
  e();e();e();e();e();assert.equal(mini.stage,3);e();assert.ok(!mini.done);
  k('ArrowRight');e();break;
 case 'watcher':
  e();assert.ok(!mini.done);k('ArrowRight',8);
  if(!practice){k('Escape');k('KeyQ');k('Enter');assert.equal(mini.cx,433)}
  k('ArrowUp',6);e();break;
 case 'sight':
  e();assert.ok(!mini.done);k(mini.cx>0?'ArrowLeft':'ArrowRight',Math.abs(mini.cx));
  if(!practice){k('Escape');k('KeyQ');k('Enter');assert.equal(mini.cx,0)}
  k(mini.cy>0?'ArrowUp':'ArrowDown',Math.abs(mini.cy));break;
 case 'path':
  k('ArrowLeft');assert.equal(mini.cx,1);e();
  for(let [dir,n] of [['Up',2],['Right',2],['Up',2],['Left',2],['Up',2],['Right',4],['Down',2],['Right',2],['Up',2],['Right',5]])k('Arrow'+dir,n);break;
 }
 assert.ok(mini.done,id);e();read()
}
const pass=()=>{assert.equal(mode,'inspect');e();for(let i=0;i<80&&mode==='inspect';i++){tick(.025);render()}read()};
function connect(a,b){
 k('KeyJ');assert.equal(mode,'journal');for(const v of [a,b]){assert.ok(memories.includes(v));k('mem'+memories.indexOf(v));e()}assert.ok(book.result);k('KeyJ')
}
const mouse=(u,v)=>({clientX:u,clientY:v,target:{closest:()=>null},button:0});
function dragProp(a,b,c,d){ui.onpointerdown(mouse(a,b));ui.onpointermove(mouse(c,d));render();ui.onpointerup(mouse(c,d));ui.onclick(mouse(c,d));for(let i=0;i<63;i++)tick(.025);render()}
render();k('Enter');assert.equal(room,0);e();k('KeyL');assert.equal(lang,1);
k('Escape');k('KeyQ');k('Enter');assert.equal(dialog[0],'now');k('KeyL');e();assert.equal(detail.kind,'listen');
e();assert.equal(detail.read,'snapChain');k('Escape');k('KeyQ');k('Enter');assert.equal(detail.read,'snapChain');
k('ArrowRight');e();read();solve('glass');
assert.equal(room,1);connect('snapChain','bands');assert.ok(links.binds);held.add('ArrowRight');tick(2);held.clear();assert.equal(x,92);e();read();assert.equal(room,2);
go(46);assert.ok(inBath());go(201);assert.ok(flags.hasMug);go(249);assert.equal(detail.kind,'mirror');
dragProp(147,173,60,187);assert.equal(mode,'inspect');dragProp(147,173,260,86);assert.equal(dialog[0],'cup');read();go(407);assert.ok(!inBath());
go(122);pass();go(403);assert.ok(flags.door);go(407);go(348);assert.equal(room,3);
go(382);solve('gate');go(91);go(205);go(91);assert.equal(room,4);
go(348);assert.ok(!flags.read);x=266;e();assert.equal(dialog[0],'window');k('ArrowRight',2);k('ArrowLeft');assert.equal(dialog[0],'arrest');
k('KeyL');k('Escape');k('KeyQ');k('Enter');assert.equal(lang,1);assert.equal(dialog[0],'arrest');read();solve('ink');go(348);
assert.equal(room,5);go(130);assert.ok(flags.wall);go(226);assert.ok(flags.table);connect('switch','collision');assert.ok(links.path);go(306);assert.equal(room,6);
const reached=new Set();
for(let i=6;i<=17;i++){
 const q=roads[i];assert.equal(room,i);assert.equal(mode,'play');
 for(let id of (q[3]+' '+q[6]).trim().split(' ')){
  assert.ok(lines[id],id);assert.ok(!reached.has(id),id);reached.add(id)
 }
 if(i===11){
  connect('s7watch','s8up');assert.ok(links.watch);
  e();assert.ok(flags.grip);held.add('KeyD');for(let j=0;j<71;j++)tick(.03);held.clear();e();let at=chairX();assert.ok(at>210&&at<390);
  k('Escape');k('KeyQ');k('Enter');assert.equal(chairX(),at);assert.ok(!flags.grip);
  e();held.add('KeyD');for(let j=0;j<140;j++){tick(.03);render()}held.clear();assert.ok(flags.placed);e();read()
 }else if(i===12){
  k('KeyF');for(let j=0;j<38;j++)tick(.03);assert.ok(x<311);k('KeyF');assert.ok(!flags.guided);k('KeyF');for(let j=0;j<157&&mode==='play';j++)tick(.03);assert.equal(dialog[0],'s8know');read()
 }else go(q[5][0]);
 if(i===6||i===8||i===16)pass();
 if(typeof q[7]==='string'&&q[7]!=='end')solve(q[7]);
}
assert.deepEqual(storyIds.filter(id=>!reached.has(id)),faceInfo.map(a=>a[3]));

function solveChapter(id,pointer=false){
 let m=mini;assert.equal(m.id,id);render();
 const pick=(u,v)=>ui.onclick(mouse(u,v));
 function select(i){
  if(id==='reflection'||id==='threads'){
   if(Math.floor(m.i/3)!==Math.floor(i/3))k(i<3?'ArrowLeft':'ArrowRight');
   k(id==='reflection'?'ArrowUp':'ArrowDown',(i%3-m.i%3+3)%3);
  }else{
   const n=id==='guests'?4:id==='etching'?9:15;
   k('ArrowRight',(i-m.i+n)%n)
  }e()
 }
 if(!practice){
  k('Escape');k('KeyQ');k('Enter');assert.deepEqual(mini,m);m=mini;return solveById()
 }else solveById();
 function solveById(){
  const m=mini;
  if(id==='look'){
   if(room===19){k('ArrowRight',15);k('ArrowDown',2);e()}else pick(174,92)
  }else if(id==='guests'){
   e();assert.equal(m.wrong,1);
   for(const i of [2,0,3]){
    pointer?pick(...guestSpots[i]):select(i);assert.ok(m.reading);render();
    if(i===2){k('KeyL');k('KeyL')}
    while(m.reading)pointer?pick(244,124):e()
   }
   assert.equal(m.readCount,5)
  }else if(id==='etching'){
   for(const path of tracePaths)for(const i of path)pointer?pick(...runePoint(i,m.layer)):select(i)
  }else if(id==='plaque'){
   e();assert.equal(m.wrong,1);pointer?pick(308,115):select(8)
  }else if(id==='hedges'){
   k('ArrowDown');assert.ok(!mini.done);
   for(const [dir,d,x,y] of [['Right',5,5,7],['Up',2,5,5],['Right',2,7,5],['Down',2,7,7],['Up',2,7,5],['Right',0,7,5],['Down',0,7,5]]){
    if(pointer)pick(...coords9(x,y));else k('Arrow'+dir,d)
   }
   const queue=[[mini.cx,mini.cy,[]]],seen=new Set();
   while(queue.length){
    const [x,y,path]=queue.shift();
    if(seen.has(y*21+x))continue;seen.add(y*21+x);
    if(hedges[y][x]==='C'){
     for(const [dir,x,y] of path.slice(0,-1))pointer?pick(...coords9(x,y)):k('Arrow'+dir);
     break
    }
    for(let [d,a,b] of [['Up',0,-1],['Down',0,1],['Left',-1,0],['Right',1,0]]){
     if(['.','C'].includes(hedges[y+b]?.[x+a]))queue.push([x+a,y+b,[...path,[d,x+a,y+b]]])
    }
   }
   assert.equal(Math.abs(mini.cx-10)+Math.abs(mini.cy-4),1);
  }else if(id==='threads'){
   for(const i of [0,5,2,4,1,3])pointer?pick(i<3?92:330,60+i%3*47):select(i)
  }else if(id==='reflection'){
   for(const i of [0,3,1,4,2,5])pointer?pick(...faces9.flat()[i]):select(i)
  }
  assert.ok(m.done&&!m.skipped,JSON.stringify(m));e()
 }
}
function solve11(pointer=false){
 const m=mini;if(!practice){k('KeyJ');assert.equal(mode,'journal');k('KeyJ');assert.equal(mini,m)}
 function click(u,v){ui.onclick(mouse(u,v));render()}
 function trace(path){ui.onpointerdown(mouse(...path[0]));for(const p of path.slice(1))ui.onpointermove(mouse(...p));ui.onpointerup(mouse(...path.at(-1)));click(...path.at(-1))}
 function move(dx,dy){if(dx)k(dx<0?'ArrowLeft':'ArrowRight',Math.abs(dx));if(dy)k(dy<0?'ArrowUp':'ArrowDown',Math.abs(dy))}
 const play={voices:function(m,pointer,k,e,click,trace,move,assert){
const h=m.hearing;
const confirmVoice=()=>pointer?click(406,177):e();
const place=to=>pointer?trace([[76+18*h.x,174],[76+18*to,174]]):move(to-h.x,0);
const focus=to=>pointer?trace([[433,161-9*h.y],[433,161-9*to]]):move(0,h.y-to);
confirmVoice();assert.equal(m.wrong,1);assert.equal(m.stage,0);
focus(0);assert.equal(h.y,2);
for(let i=0;i<4;i++){
 const [x,y]=h.points[i];
 if(i===1){place(6);assert.equal(h.x,x)}
 if(i===2){
  confirmVoice();assert.equal(m.wrong,2);assert.equal(m.stage,2);
  if(pointer)click(76+18*x,140);else place(x);
 }
 if(h.x!==x)place(x);
 if(h.y!==y)focus(y);
 assert.equal(m.stage,i);assert.equal(h.x,x);assert.equal(h.y,y);
 confirmVoice();assert.equal(m.stage,i+1)
}
assert.ok(m.done&&!m.skipped);

},
visits:function(m,pointer,k,e,click,trace,move,assert){
k('KeyV');
assert.ok(m.clue);
const savedLanguage=lang;
k('KeyL');
assert.notEqual(lang,savedLanguage);
for(const id of ['v16_108b','v16_106bbb','v16_108bb'])assert.ok(ui.innerHTML.includes(lines[id][lang]));
assert.ok(!ui.innerHTML.includes(lines.v16_110b[lang]));
k('KeyL');k('KeyV');
assert.equal(lang,savedLanguage);
if(pointer){
 trace([[184,54],[245,100],[408,153]]);
 assert.equal(m.seq[3],1);
 trace([[408,153],[184,54]]);
 assert.equal(m.stage,0);
 trace([[408,54],[280,109],[72,153]]);
 click(184,54);
 trace([[296,54],[296,153]]);
 click(72,54);
}else{
 k('ArrowLeft');e();
 k('ArrowRight');e();
 move(2,0);e();
 e()
}
assert.deepEqual(m.seq,[3,1,2,0]);
assert.equal(m.wrong,1);
assert.ok(!m.done&&!m.question);
if(pointer)trace([[72,153],[184,153]]);
else{e();k('ArrowRight');e()}
assert.deepEqual(m.seq,[1,3,2,0]);
assert.ok(m.question&&!m.done);
if(pointer)click(90,158);else e();
assert.equal(m.wrong,2);
k('KeyV');assert.ok(m.clue);e();assert.ok(!m.clue&&m.question);
if(pointer)click(240,158);else{k('ArrowRight');e()}
assert.ok(m.done&&!m.skipped);

},
filaments:function(m,pointer,k,e,click,trace,move,assert){
{
 for(let s=0;s<3;s++){
  const dx=s===1?-36:36,base=s===1?420:60,amp=s===2?25:46;
  const path=Array.from({length:11},(_,i)=>[base+dx*i,98+(i%2?amp*m.weave[s][Math.floor(i/2)]:0)]);
  const keyFor=i=>i%2?(path[i][1]<98?'ArrowUp':'ArrowDown'):(s===1?'ArrowLeft':'ArrowRight');
  const mistakes=m.wrong;
  if(pointer)trace([path[0],[path[1][0],196-path[1][1]]]);
  else k(path[1][1]<98?'ArrowDown':'ArrowUp');
  assert.equal(m.step,0);assert.equal(m.wrong,mistakes+1);
  if(pointer){
   click(...path[1]);assert.equal(m.step,1);
   trace(path.slice(1,5));assert.equal(m.step,4);
   if(s===1){
    trace([path[4],[path[5][0],196-path[5][1]],...path.slice(4)]);
    assert.equal(m.wrong,mistakes+2)
   }else trace(path.slice(4))
  }else{
   k(keyFor(1));
   if(s===2){e();assert.ok(m.showWeave);e();assert.ok(!m.showWeave)}
   for(let i=2;i<path.length;i++)k(keyFor(i))
  }
  assert.equal(m.stage,s+1);
 }
 assert.ok(m.done&&!m.skipped)
}

},
curtains:function(m,pointer,k,e,click,trace,move,assert){
if(pointer){
 trace([[220,112],[202,113],[190,118]]);
 assert.ok(m.pull[0]>0&&m.pull[0]<160);
 trace([[189,112],[122,115],[74,110]]);
 assert.equal(m.stage,1);
 click(266,111)
}else{
 k('ArrowRight');assert.equal(m.stage,1);
 k('ArrowLeft')
}
assert.ok(m.ready&&!m.done);
for(let i=0;i<72&&!m.done;i++){tick(.03);render()}
assert.ok(m.done&&!m.skipped)

},
shoots:function(m,pointer,k,e,click,trace,move,assert){
function lookAt(x,y){
 if(pointer)return click(x,y);
 const detail=m.plate>=0;
 move(Math.round((x-m.cx)/(detail?15:21)),Math.round((y-m.cy)/(detail?15:18)));e()
}
k('KeyV');assert.ok(m.hint);k('KeyV');
lookAt(228,98);assert.equal(m.stage,0);
lookAt(62,161);assert.equal(m.plate,0);
lookAt(143,125);lookAt(216,155);assert.equal(m.marks[0].filter(Boolean).length,1);
k('KeyF');assert.equal(m.plate,-1);
lookAt(387,94);assert.equal(m.plate,1);
for(const p of [[331,160],[212,71],[104,78]])lookAt(...p);
assert.equal(m.stage,1);
if(pointer)trace([[385,86],[232,97],[52,145]]);
else lookAt(62,161);
assert.equal(m.plate,0);lookAt(214,50);assert.equal(m.stage,2);
lookAt(261,31);assert.equal(m.plate,2);
const path=[[142,156],[193,125],[233,140],[269,101],[333,78]].map(([x,y],i)=>[x+Math.sin(m.clock*.61)*10,y+Math.sin(m.clock*1.4+i)*3+Math.sin(m.clock*.61)*4]);
if(pointer)trace(path);
else for(const p of path)lookAt(...p);
assert.ok(m.done&&!m.skipped);assert.equal(m.stage,3)

},
silverpath:function(m,pointer,k,e,click,trace,move,assert){
 // Find a continuous route by inspecting the same bright patches the player sees.
 function route(j,c){
  if(j===m.lights.length-1)return [c];
  for(const d of m.lights[j+1])if(Math.abs(c-d)===1){
   const rest=route(j+1,d);if(rest)return [c,...rest]
  }
 }
 const solution=route(0,0);
 assert.equal(solution.length,m.lights.length);
 function center(j,c){
  const s=Math.pow(1.078,m.stage)*Math.pow(.89,j);
  return [325+(42*c-124)*s,84+96*s]
 }
 function waitStep(){for(let f=0;f<12;f++)tick(.03);render()}
 function stepTo(c){
  if(pointer)click(...center(m.stage+1,c));
  else{k(c>m.lane?'ArrowRight':'ArrowLeft');e()}
  waitStep()
 }
 if(pointer)click(240,50);else e();
 assert.equal(m.stage,0);
 stepTo(-solution[1]);
 assert.equal(m.stage,1);
 if(pointer)click(...center(0,0));else k('ArrowDown');
 waitStep();assert.equal(m.stage,0);
 for(let j=1;j<solution.length;j++){
  if(pointer&&j===2){
   trace([center(j-1,m.lane),center(j,solution[j]),center(j+1,solution[j+1])]);
   j++;waitStep();waitStep()
  }else stepTo(solution[j]);
  assert.equal(m.stage,j);assert.equal(m.lane,solution[j])
 }
 assert.ok(m.done&&!m.skipped)

},
breath:function(m,pointer,k,e,click,trace,move,assert){
const h=m.rose,wrap=n=>(n+24)%12;
const point=(i,a)=>{
 const angle=a*Math.PI/6,r=73-21*i;
 return [118+Math.sin(angle)*r,101-Math.cos(angle)*r]
};
const check=()=>pointer?click(118,101):e();
const target=h.target;
assert.equal(m.stage,0);assert.equal(target.length,3);
check();
assert.equal(m.wrong,1);assert.ok(m.feedback);
const before=h.turns.slice();
if(pointer)click(...point(0,before[0]+1));
else k('ArrowRight');
assert.deepEqual(h.turns,before.map(n=>wrap(n+1)));
for(let i=0;i<target.length;i++){
 const from=h.turns[i],to=target[i];
 if(pointer){
  if(i===1)click(...point(i,to));
  else trace([point(i,from),point(i,from+1),point(i,to)])
 }else{
  move(0,i-h.ring);
  move(wrap(to-from+6)-6,0)
 }
 assert.deepEqual(h.turns.slice(0,i+1),target.slice(0,i+1));
}
assert.equal(m.stage,0);
check();
assert.equal(m.stage,1);assert.ok(m.done&&!m.skipped);

},
shards:function(m,pointer,k,e,click,trace,move,assert){
{
 const n=m.wrong;
 for(let i=0;i<4;i++){
  const a=m.slide[i],x=78+108*i,y=[70,114.5,79.5,115.5][i]+13*a;
  assert.ok(a);
  if(pointer){
   if(i===1){
    // A tap nudges the fragment. A fast stroke can cross the seam.
    click(x,y-23*Math.sign(a));assert.equal(Math.abs(m.slide[i]),Math.abs(a)-1);
   }
   trace([[x,y],[x,y-a*8],[x,y-a*22]]);
  }else{
   assert.equal(m.i,i);
   if(i===0){k('ArrowLeft');assert.equal(m.i,3);k('ArrowRight')}
   move(0,-a)
  }
  assert.equal(m.slide[i],0)
 }
 assert.equal(m.stage,1);
 const tip=i=>i<3?[141+102*i,18]:[41,52+48*(i-3)];
 function take(i,sweep){
  const [x,y]=tip(i);
  if(pointer){if(sweep)trace([[x,y],[x+23,y+20]]);else click(x,y)}
  else{for(let j=0;j<6&&m.i!==i;j++)k('ArrowRight');assert.equal(m.i,i);e()}
 }
 const first=m.pile[0];
 take(first,true);
 assert.equal(m.wrong,n+1);assert.equal(m.pile.length,6);
 take(first,false);
 assert.equal(m.wrong,n+2);assert.ok(m.rescue);
 // The two upper shards can be removed in either order.
 take(m.pile[4],true);assert.equal(m.pile.length,5);
 while(m.stage===1){
  const len=m.pile.length;
  take(m.pile[len-1],len%2);
  assert.equal(m.pile.length,len-1)
 }
 assert.equal(m.stage,2);
 assert.ok(m.done&&!m.skipped)
}

},
parcel:function(m,pointer,k,e,click,trace,move,assert){
if(pointer){
 click(96,98);assert.equal(m.stage,0);
 trace([[309,127],[336,124],[397,114]]);
}else{move(-1,0);assert.equal(m.stage,0);move(1,0)}
assert.equal(m.stage,1);assert.equal(m.wrong,1);
if(pointer){
 click(240,182);assert.equal(m.step,0);
 trace([[240,124],[240,75],[240,15]]);
 click(240,182);
 trace([[214,98],[359,98]]);
 click(96,98)
}else{move(0,1);assert.equal(m.step,0);move(0,-1);move(0,1);move(1,0);move(-1,0)}
assert.equal(m.stage,2);assert.equal(m.wrong,2);
if(pointer){
 trace([[64,98],[110,98],[206,98],[274,98]]);
}else move(3,0);
assert.deepEqual(m.path,[0,1,4]);assert.equal(m.wrong,3);
e();assert.deepEqual(m.path,[0,1]);
if(pointer){
 trace([[110,98],[124,44],[192,44],[206,98]]);
 click(110,98);
 trace([[110,98],[124,152],[192,152],[206,98],[274,98]]);
}else{move(0,-1);move(1,1);move(-1,0);move(0,1);move(1,-1);move(1,0)}
assert.equal(m.hit.length,9);assert.equal(m.path.at(-1),7);
if(pointer){
 trace([[274,98],[370,98],[416,98]]);
}else move(2,0);
assert.ok(!m.done);assert.equal(m.wrong,4);
if(pointer)trace([[370,98],[356,152],[288,152],[274,98],[288,44],[356,44],[370,98],[416,98]]);
else{move(0,1);move(-1,-1);move(0,-1);move(1,1);move(1,0)}
assert.equal(new Set(m.hit).size,17);assert.ok(m.done&&!m.skipped);

},
relief:function(m,pointer,k,e,click,trace,move,assert){
{
 const focus=[[196,95,7,1],[329,92,7,7],[329,74,14,12],[300,83,10,8]];
 assert.equal(m.stage,1);
 for(let i=1;i<4;i++){
  const [x,y,stepX,stepY]=focus[i],errors=m.wrong;
  if(pointer){
   click(m.cx,m.cy);
   assert.equal(m.stage,i);assert.equal(m.wrong,errors+1);
   if(i===1){
    const at=[m.cx,m.cy];
    ui.onpointerdown(mouse(...at));ui.onpointermove(mouse(x,y));
    assert.deepEqual([m.cx,m.cy],[x,y]);
    ui.onpointercancel();assert.deepEqual([m.cx,m.cy],at);assert.equal(m.stage,i)
   }
   if(i===1||i===3)click(x,y);
   else trace([[m.cx,m.cy],[(m.cx+x)/2,(m.cy+y)/2],[x,y]])
  }else{
   e();assert.equal(m.stage,i);assert.equal(m.wrong,errors+1);
   move((x-m.cx)/stepX,(y-m.cy)/stepY);
   assert.equal(m.stage,i);assert.equal(m.feedback,'');e()
  }
  assert.equal(m.stage,i+1)
 }
 assert.ok(m.done&&!m.skipped)
}

},
ouroboros:function(m,pointer,k,e,click,trace,move,assert){
function see(x,y){
 if(pointer)return click(x,y);
 move(Math.round((x-m.cx)/10),Math.round((y-m.cy)/10));e()
}
k('KeyV');assert.ok(m.hint);k('KeyV');
see(223,104);assert.equal(m.stage,0);
if(pointer)trace([[218,104],[190,72],[184,67]]);
else see(184,67);
assert.equal(m.stage,1);
see(184,67);assert.equal(m.stage,1);
see(pointer?305:274,pointer?55:25);assert.equal(m.stage,2);
const checkSign=()=>pointer?click(230,100):e();
checkSign();assert.ok(!m.done);
if(pointer)trace([[151,183],[208,183],[151+m.aimX*12,183]]);
else k('ArrowRight',m.aimX);
checkSign();assert.ok(!m.done);
if(pointer)click(354,156-m.aimY*10);
else k('ArrowUp',m.aimY);
checkSign();assert.ok(m.done&&!m.skipped);assert.equal(m.stage,3)

}
 };
 play[m.id](m,pointer,k,e,click,trace,move,assert);
 assert.ok(m.done&&!m.skipped,JSON.stringify(m));if(!practice){k('Escape');k('KeyQ');k('Enter');assert.deepEqual(mini,m)}e()
}
let walked9=0,solved9=[];
for(let n=0;n<580&&mode!=='end';n++){
 if(mode==='play'){
  let b=part9();assert.equal(b.type,'walk');walked9++;
  if(walked9%2)go(b.dest);
  else{goTo(b.px,b.py);for(let j=0;j<360&&mode==='play'&&part9()===b;j++)tick(.03);render();assert.notEqual(part9(),b)}
 }else if(mode==='text')read();
 else if(mode==='mini'){solved9.push(mini.id);if(mini.n>=first11)solve11();else solveChapter(mini.id)}
 else assert.fail(mode);
}
assert.equal(mode,'end');assert.ok(flags.end);assert.equal(room,32);assert.ok(past12());
assert.equal(walked9,32);assert.equal(seen9.size>=460,true);
assert.deepEqual(solved9,['guests','etching','look','plaque','hedges','look','threads','reflection',...tasks11.map(t=>t[0])]);
for(let [p,v] of Object.entries(insights))if(['front','lila','missing','change','forged','enid','resistance'].includes(p)){connect(v[0],v[1]);assert.ok(links[p])}
assert.deepEqual(Object.keys(lines).filter(k=>(k.startsWith('n1')||k.startsWith('v1')||/^d2[0-4]_/.test(k))&&!seen9.has(k)),[]);
for(const v of Object.values(sequences))for(const b of v){
 if(b.type==='text')for(const k of b.ids.split(' '))assert.ok(art[lines[k][4]]||panels[lines[k][4]],k);
}


for(const [id,u,v] of ties11){connect(u,v);assert.ok(links[id+'11'])}
 assert.deepEqual([...unique].filter(n=>!visited.has(n)),[],'Frames unreachable from story');
const newGames=[];
for(const [i,ep] of episodes12.entries()){
 const seq=sequences[i+28];
 assert.deepEqual(seq.map(s=>s.type),i===0||i===4?['text','walk','text','game','text']:
 i===1?['text','walk','text','walk','text','game','text']:['text','walk','text','game','text','walk','text']);
 assert.deepEqual(seq.flatMap(s=>s.type==='text'?s.ids.split(' '):[]),Object.keys(ep.lines));
 newGames.push(seq.find(s=>s.type==='game').id);
}
assert.deepEqual(newGames,['breath','shards','parcel','relief','ouroboros']);
const actionsInFive=r=>Array.from({length:5},(_,i)=>sequences[r+i]).flat().filter(s=>s.type!=='text').length;
assert.equal(actionsInFive(23),15);assert.equal(actionsInFive(28),13);
k('KeyC');assert.equal(mode,'chapters');k('Escape');k('KeyC');k('Digit8');assert.equal(dialog[0],'s8roof');k('Escape');k('KeyQ');
k('KeyC');k('Digit9');assert.equal(dialog[0],'s9tray');read();go(178);go(102);k('KeyH');e();assert.equal(dialog[0],'s9focus');k('Escape');k('KeyQ');
k('KeyC');k('Digit7');assert.equal(dialog[0],'s7escort');read();go(276);pass();
for(let i of [2,0,1]){studyClick(...faceInfo[i]);assert.equal(mini.i,i);e()}
k('answer1');assert.ok(mini.done);e();assert.equal(room,7);k('Escape');k('KeyQ');

k('KeyN');read();k('KeyH');read();k('KeyH');e();read();assert.equal(room,1);k('Escape');k('KeyQ');
const before=JSON.stringify(localStorage.getItem(key));
k('KeyI');assert.equal(mode,'gallery');assert.equal(galleryIndex,0);
k('ArrowLeft');assert.equal(galleryIndex,gallery.length-1);
k('ArrowRight');assert.equal(galleryIndex,0);
for(const f of gallery){
 assert.ok(ui.innerHTML.includes(f.title));k('ArrowRight');
}
k('Digit8');assert.equal(gallery[galleryIndex].chapter,8);assert.equal(gallery.length,frames.length+2);
k('Space');assert.equal(ui.innerHTML,'');k('Space');assert.ok(ui.innerHTML.includes('ИЗ '+gallery.length));
k('Escape');assert.equal(mode,'title');assert.equal(before,JSON.stringify(localStorage.getItem(key)));
k('KeyG');
for(let i=0;i<9;i++){k('Digit'+(i+1));solve(tests[i][0]);assert.equal(mode,'deck')}
k('KeyT');
for(let i=0;i<6;i++){k('Digit'+(i+1));solveChapter(tests[9+i][0],true);assert.equal(mode,'deck')}
k('KeyT');for(let i=0;i<6;i++){k('Digit'+(i+1));solve11(true);assert.equal(mode,'deck')}
 k('KeyT');for(let i=0;i<5;i++){k('Digit'+(i+1));solve11(true);assert.equal(mode,'deck')}
 k('KeyT');k('Digit8');studyClick(441,39);assert.ok(mini.done);e();k('Escape');k('KeyR');assert.equal(room,11);assert.equal(mode,'play');
dragProp(130,170,410,170);for(let i=0;i<200;i++)tick(.03);assert.ok(flags.placed);assert.equal(nearby(),true);
function nearby(){return nearest()?.[2]==='corner'}
k('Digit1');goTo(29,134);for(let i=0;i<96;i++)tick(.02);render();assert.ok(inBath());read();
goTo(220,150);for(let i=0;i<132;i++)tick(.02);assert.ok(flags.hasMug);
k('Digit2');assert.equal(room,3);go(382);solve('gate');k('Digit3');assert.equal(room,5);go(130);k('Digit4');assert.equal(room,6);k('Digit5');assert.equal(room,17);
k('Digit7');go(408);dragProp(207,105,398,110);assert.equal(dialog[0],'s9boots');read();
k('Digit8');assert.equal(detail.kind,'listen');k('Escape');assert.equal(mode,'title');assert.equal(viewOnly,false);assert.equal(before,JSON.stringify(localStorage.getItem(key)));k('Enter');assert.equal(room,1);
k('Escape');k('KeyQ');k('KeyB');assert.equal(dialog[0],'n10_1');read();go(265);k('Escape');k('KeyQ');
k('KeyC');k('Digit1');read();assert.equal(mini.id,'etching');
k('ArrowRight');e();assert.equal(mini.layer,1);k('Escape');k('KeyQ');k('Enter');assert.equal(mini.layer,1);assert.equal(mini.pin,0);
k('KeyH');assert.ok(mini.done&&mini.skipped);e();assert.equal(dialog[0],'n11_3');k('Escape');k('KeyQ');
for(let i=3;i<8;i++){k('KeyC');k('Digit'+chapterKeys[i]);assert.equal(room,15+i);k('Escape');k('KeyQ')}
k('KeyF');assert.equal(room,3);assert.equal(dialog[0],'cloak');read();
`,env);
const last10=JSON.stringify({v:1,room:22,x:240,dir:1,flags:{end:true},memories:['n10_3'],links:{},lang:1,dialog:[]});
storage[v10key]=last10;
delete storage['alchemised.chapter.v12.2'];
vm.runInNewContext(code+`
press('Enter');render();
assert.equal(dialog[0],'v15_1');assert.ok(memories.includes('n10_3'));assert.equal(lang,1);
const back=()=>{press('Escape');press('KeyQ');assert.equal(mode,'title')};
back();press('KeyV');render();assert.equal(dialog[0],'d20_1');back();
for(let i=0;i<chapters.length;i++){
 press('KeyC');render();assert.ok(ui.innerHTML.includes('data-k="start'+i+'"'));
 press('start'+i);render();assert.equal(room,chapters[i]);back()
}
for(const [ch,startAt,until] of soft11){
 enter(ch+8);const id=(ch>=20?'d':'v')+ch+'_'+startAt;
 const stage=sequences[room].findIndex(b=>b.ids?.split(' ').includes(id));
 assert.ok(stage>=0,id);beat9(stage);dialog=dialog.slice(dialog.indexOf(id));render();
 assert.ok(warning11(),id);press('KeyX');render();assert.equal(dialog[0],id);assert.ok(!ui.innerHTML.includes('Пропустить'))
}
for(const [id,,,result,,chapter] of tasks11){
 enter(chapter+8);beat9(sequences[room].findIndex(b=>b.id===id));render();
 const before=JSON.stringify(mini);
 const event=(clientX,clientY)=>({clientX,clientY,button:0,target:{closest:()=>null}});
 ui.onpointerdown(event(216,98));ui.onpointermove(event(96,133));ui.onpointercancel();render();
 assert.equal(JSON.stringify(mini),before,id);
 press('KeyH');assert.ok(mini.done&&mini.skipped,id);render();
 press('Enter');render();assert.equal(mode,'text')
}
`,{...env});
assert.equal(storage[v10key],last10);
const previous='alchemised.chapter.v11',latest='alchemised.chapter.v12.2';
const end11=JSON.stringify({v:1,room:27,flags:{end:true},dialog:[],memories:['v19_128'],lang:1});
storage[previous]=end11;delete storage[latest];
vm.runInNewContext(code+`
press('Enter');render();assert.equal(room,28);assert.equal(lang,1);
assert.equal(dialog[0],'d20_1');assert.ok(memories.includes('v19_128'));assert.ok(!past12());
openChapter(15);render();assert.ok(past12());assert.ok(ui.innerHTML.includes('Four Years Prior'));
press('Escape');press('KeyQ');render();assert.ok(ui.innerHTML.includes('past12'));
press('Enter');render();assert.equal(dialog[0],'d22_1');
press('Enter');render();assert.equal(dialog[0],'d22_7');
`,{...env});
assert.equal(storage[previous],end11);
vm.runInNewContext(code+`
assert.ok(past12());render();assert.ok(ui.innerHTML.includes('past12'));
press('Enter');render();assert.equal(dialog[0],'d22_7');
press('Enter');render();assert.equal(part9().type,'walk');
press('Escape');press('KeyQ');press('KeyN');assert.ok(!past12());
`,{...env});
// Verify migration through the real menu. Resume the next unread line exactly once.
const v12key='alchemised.chapter.v12';
for(const [patch,check] of [
 [{flags:{beat:1,f:{i:1,j:0}}},"assert.equal(dialog[0],'d20_10');press('Enter');assert.equal(dialog[0],'d20_12')"],
 [{flags:{beat:6},dialog:['d20_33','d20_35'],after:'next9'},"assert.equal(dialog[0],'d20_33');assert.equal(dialog[2],'d20_42')"],
 [{flags:{beat:3},x:182},"assert.equal(part9().type,'walk');assert.equal(x,182)"],
 [{room:32,flags:{beat:39,end:true}},"assert.equal(mode,'end');assert.ok(flags.end)"]
]){
 const old=JSON.stringify({v:1,room:28,lang:2,dialog:[],memories:['v19_128'],x:240,dir:1,...patch});
 storage[v12key]=old;delete storage[latest];
 const resume=patch.flags.end?"assert.ok(data.flags.end);assert.equal(data.flags.beat,sequences[32].length);start(true);":"press('Enter');";
 vm.runInNewContext(code+resume+"render();assert.equal(lang,2);assert.ok(memories.includes('v19_128'));assert.ok(!flags.f);"+check+";render();",{...env});
 assert.equal(storage[v12key],old);
 delete storage[v12key];delete storage[latest]
}
// The logical walk coordinate from 0.12.1 still maps to the same step.
const walkKey='alchemised.chapter.v12.1';
const oldWard=JSON.stringify({v:1,room:31,flags:{beat:1},x:122,depth:-4,dir:1,lang:2,dialog:[],memories:[]});
storage[walkKey]=oldWard;
delete storage[latest];
vm.runInNewContext(code+`
press('Enter');render();
assert.equal(part9().scene,'wardshift-0');
assert.equal(x,122);assert.equal(depth,-4);
assert.ok(walkPose(walkPlanes[part9().scene],x,depth).u>220);
let checked=0;
for(let r=28;r<=32;r++){
 for(const [i,b] of sequences[r].entries()){
  if(b.type!=='walk')continue;
  const path=walkPlanes[b.scene];
  assert.ok(path,b.scene);
  assert.equal(path[0][0],42);assert.equal(path.at(-1)[0],435);
  for(let j=1;j<path.length;j++){
   assert.ok(path[j][0]>path[j-1][0]&&path[j][1]>path[j-1][1])
  }
  for(const z of [-11,0,15]){
   for(let logical=42;logical<=435;logical++){
    const {u,v,h}=walkPose(path,logical,z);
    const [p,d]=walkPick(path,u,v);
    assert.ok(Math.abs(p-logical)<1e-6&&Math.abs(d-z)<1e-6,b.scene);
    assert.ok(v-h>46&&v<266&&h>=65&&u>40&&u<445,b.scene);
    if(b.scene==='wardshift-0')assert.ok(u>=220&&u<=320&&v>195&&v<261,b.scene);
   }
  }
  // Approach from each direction with the keyboard, then click the marker.
  for(const pointer of [false,true]){
   room=r;flags={};beat9(i);render();
   if(pointer){
    goTo(b.px,b.py);
   }else{
    held.add(b.dest>b.start?'ArrowRight':'ArrowLeft');
   }
   for(let j=0;j<360&&mode==='play'&&(pointer||Math.abs(x-b.dest)>=.1);j++)tick(.03);
   if(!pointer){held.clear();assert.equal(x,b.dest);press('KeyE')}
   render();assert.equal(mode,'text');assert.equal(dialog[0],sequences[r][i+1].ids.split(' ')[0])
  }
  checked++
 }
}
assert.equal(checked,8);
const wardPath=walkPlanes['wardshift-0'];
assert.ok(walkPose(wardPath,58,0).h>170&&walkPose(wardPath,349,0).h<130);
const sun=walkPose(walkPlanes['wardshift-2'],243,0);
assert.deepEqual([sun.u,sun.v],[240,220]);
room=31;flags={};beat9(1);
const floorSpot=walkPose(wardPath,165,7);
goTo(floorSpot.u,floorSpot.v);
for(let j=0;j<120;j++)tick(.03);
assert.ok(Math.abs(x-165)<.2&&Math.abs(depth-7)<.2);
assert.equal(mode,'play');save();render();
`,{...env});
assert.equal(storage[walkKey],oldWard);
vm.runInNewContext(code+"press('Enter');render();assert.equal(part9().scene,'wardshift-0');assert.ok(Math.abs(x-165)<.2);",{...env});
delete storage[walkKey];delete storage[latest];
console.log('OK 8 routes, 9456 projection samples, directed walking, marker clicks, 0.12.1 resume');

console.log('OK 0.12.2 — prologue to chapter 24, 26 practice games, 5 distinct puzzles and 8 walks in ch. 20–24, winter menu, gallery, notebook, v2/v5–12 migration, resume, keyboard, pointer and drag, practice isolation');

vm.runInNewContext(code+`
assert.equal(scoreScene(),'manor');
assert.ok(ui.innerHTML.includes('Музыка'));
for(const [id,expected] of [['n10_46','far'],['n10_55','near'],['n10_67','waltz'],['n10_91','silence'],['v19_129','moon']]){
 room=lines[id][3]+8;say(id);assert.equal(scoreScene(),expected)
}
const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
let notes=0;
const node12=()=>({connect(n){return n},disconnect(){},gain:param(),frequency:param(),delayTime:param(),start(){notes++},stop(){}});
audio={currentTime:1,state:'running',createGain:node12,createDelay:node12,createOscillator:node12,createBiquadFilter:node12};
scoreTick();assert.equal(ensemble.name,'moon');
for(const name of Object.keys(scores)){
 const b={name,step:0,next:1,bus:node12()};
 for(let i=0;i<160;i++)scoreStep(b);
 assert.ok(Number.isFinite(b.next))
}
assert.ok(notes>1000);
press('KeyK');press('KeyK');assert.equal(ensemble,null);assert.equal(musicLevel,0);
`,{...env,setTimeout(){}});
console.log('OK 8 scores, transitions, volume, no scene skip');
