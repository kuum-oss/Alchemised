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
