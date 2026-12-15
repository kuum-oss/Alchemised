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
