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
