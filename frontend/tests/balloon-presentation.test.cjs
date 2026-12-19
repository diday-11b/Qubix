const test=require('node:test'),assert=require('node:assert/strict');
const model=import('../games/balloon-pop-math-sprint/round.js');
for(const difficulty of ['easy','medium','hard'])test(difficulty+' retains mathematical correctness, ten rounds and the original speed-bonus scoring',async()=>{
 const {BalloonRound,categoryFor}=await model;const r=new BalloonRound({difficulty,count:10,randomize:false});assert.equal(categoryFor(difficulty),difficulty==='hard'?'Multiplication':'Addition');assert.equal(r.begin(),true);
 for(let i=0;i<10;i++){const q=r.question;const [a,op,b]=q.prompt.split(' ');assert.equal(Number(q.answer),op==='×'?Number(a)*Number(b):Number(a)+Number(b));assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o.value)).size,4);assert.equal(r.pop(q.answer).accepted,false);assert.equal(r.answer(q.answer).correct,true);assert.equal(r.answer(q.answer).accepted,false);assert.equal(r.score,i*20);assert.equal(r.unlockPop(),true);assert.equal(r.pop(q.options.find(o=>o.value!==q.answer).value).correct,false);assert.equal(r.score,i*20);assert.equal(r.pop(q.answer).points,20);assert.equal(r.pop(q.answer).accepted,false);assert.equal(r.next(),true);}
 assert.equal(r.phase,'results');assert.equal(r.score,200);assert.equal(r.result().firstTry,10);assert.equal(r.result().completed,10);assert.equal(r.next(),false);
});
test('wrong-answer correction, timer expiry and minimum points preserve the shared formula',async()=>{
 const {BalloonRound}=await model;const r=new BalloonRound({difficulty:'hard',count:10,randomize:false});r.begin();for(let i=0;i<35;i++)r.tick();assert.equal(r.seconds,0);assert.equal(r.phase,'question');assert.equal(r.tick(),false);const q=r.question;const wrong=q.options.find(o=>o.value!==q.answer).value;for(let i=0;i<7;i++)assert.equal(r.answer(wrong).correct,false);assert.equal(r.answer(q.answer).points,4);r.unlockPop();assert.equal(r.pop(q.answer).points,4);assert.equal(r.session.wrongAttempts,7);
});
test('correct-answer bonus freezes before presentation, while pause blocks ticks and all awarding actions',async()=>{
 const {BalloonRound}=await model;const r=new BalloonRound({difficulty:'easy',count:10,randomize:false});r.paused=true;assert.equal(r.begin(),false);r.paused=false;r.begin();for(let i=0;i<59;i++)r.tick();r.answer(r.question.options.find(o=>o.value!==r.question.answer).value);assert.equal(r.answer(r.question.answer).points,18);for(let i=0;i<5;i++)r.tick();assert.equal(r.seconds,1);r.paused=true;assert.equal(r.unlockPop(),false);r.paused=false;r.unlockPop();r.paused=true;assert.equal(r.pop(r.question.answer).accepted,false);r.paused=false;assert.equal(r.pop(r.question.answer).points,18);assert.equal(r.score,18);
});
test('malformed settings and invalid choices cannot start or award a round',async()=>{
 const {BalloonRound,categoryFor}=await model;assert.throws(()=>new BalloonRound({difficulty:'unsupported',count:10}));assert.throws(()=>new BalloonRound({difficulty:'easy',count:15}));assert.throws(()=>categoryFor('division'));const r=new BalloonRound({difficulty:'easy',count:10,randomize:false});r.begin();assert.equal(r.answer('99999').accepted,false);assert.equal(r.session.attempts.size,0);assert.equal(r.score,0);
});

test('answer positions remain randomized even when question-order randomization is off',async()=>{
 const {BalloonRound}=await model,original=Math.random;let r;try{Math.random=()=>0;r=new BalloonRound({difficulty:'easy',count:10,randomize:false});}finally{Math.random=original;}assert.notEqual(r.question.options[0].value,r.question.answer);assert.equal(r.question.id,'math-easy-0');assert.equal(r.question.options.filter(o=>o.value===r.question.answer).length,1);
});