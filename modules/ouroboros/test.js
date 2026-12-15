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
