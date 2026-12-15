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
