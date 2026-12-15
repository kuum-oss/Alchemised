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
