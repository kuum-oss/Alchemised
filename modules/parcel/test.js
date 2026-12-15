if(pointer){
 click(96,98);assert.equal(m.stage,0);
 trace([[309,127],[336,124],[397,114]]);
}else{move(-1,0);assert.equal(m.stage,0);move(1,0)}
assert.equal(m.stage,1);assert.equal(m.wrong,1);
if(pointer){
 click(240,182);assert.equal(m.step,0);
 trace([[240,124],[240,75],[240,15]]);
 click(240,182);
 trace([[214,98],[359,98]]);
 click(96,98)
}else{move(0,1);assert.equal(m.step,0);move(0,-1);move(0,1);move(1,0);move(-1,0)}
assert.equal(m.stage,2);assert.equal(m.wrong,2);
if(pointer){
 trace([[64,98],[110,98],[206,98],[274,98]]);
}else move(3,0);
assert.deepEqual(m.path,[0,1,4]);assert.equal(m.wrong,3);
e();assert.deepEqual(m.path,[0,1]);
if(pointer){
 trace([[110,98],[124,44],[192,44],[206,98]]);
 click(110,98);
 trace([[110,98],[124,152],[192,152],[206,98],[274,98]]);
}else{move(0,-1);move(1,1);move(-1,0);move(0,1);move(1,-1);move(1,0)}
assert.equal(m.hit.length,9);assert.equal(m.path.at(-1),7);
if(pointer){
 trace([[274,98],[370,98],[416,98]]);
}else move(2,0);
assert.ok(!m.done);assert.equal(m.wrong,4);
if(pointer)trace([[370,98],[356,152],[288,152],[274,98],[288,44],[356,44],[370,98],[416,98]]);
else{move(0,1);move(-1,-1);move(0,-1);move(1,1);move(1,0)}
assert.equal(new Set(m.hit).size,17);assert.ok(m.done&&!m.skipped);
