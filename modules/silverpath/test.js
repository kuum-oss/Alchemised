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
