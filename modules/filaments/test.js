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
