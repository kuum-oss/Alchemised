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
