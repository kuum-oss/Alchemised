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
