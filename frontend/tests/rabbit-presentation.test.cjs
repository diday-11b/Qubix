const test=require('node:test'),assert=require('node:assert/strict');
const {adapt,load}=require('../games/rabbit-racing/questions.js');
const {Race}=require('../games/rabbit-racing/core.js');
const set=()=>({id:'a1111111-1111-4111-8111-111111111111',title:'Teacher set',questions:Array.from({length:30},(_,i)=>({id:'q'+i,prompt:'Teacher challenge '+i,instructions:'Think carefully',explanation:'Here is why',choices:['a','b','c','d'].map(id=>({id,text:id+' '+i})),correct_choice_id:'c'}))});
test('saved set keeps authored question order, answers, instructions and feedback',()=>{
 const original=set(),bank=adapt(original),race=new Race(bank);
 assert.equal(bank[0].prompt,original.questions[0].prompt);
 assert.equal(bank[29].answer,'c 29');assert.equal(bank[0].instructions,'Think carefully');
 assert.equal(bank[0].explanation,'Here is why');assert.ok(Object.isFrozen(bank));
 race.start('poppy');race.openQuestion();assert.equal(race.submit('a 0').correct,false);
 assert.equal(race.submit('c 0'),null);assert.equal(race.miss().mover,'opponent');
});
test('reject incompatible or malformed sets instead of padding or fabricating questions',()=>{
 for(const change of [
  s=>s.questions.pop(),s=>s.questions[0].choices.pop(),
  s=>s.questions[0].choices[3].text=s.questions[0].choices[0].text,
  s=>s.questions[0].choices[3].id='a',s=>s.questions[0].correct_choice_id='missing',
  s=>s.questions[0].prompt=' ',s=>s.questions[0].image_path='private/image.png',
  s=>s.questions[0].audio_path='private/speech.mp3'
 ]){const s=set();change(s);assert.throws(()=>adapt(s));}
});
test('saved-set loader respects account denial, ambiguous names and invalid IDs',async()=>{
 let reads=0;const api={listQuestionSets:async()=>({authenticated:false,sets:[]}),getQuestionSet:async()=>{reads++;return null;}};
 await assert.rejects(load(api,{name:'Teacher set'}),/Sign in/);assert.equal(reads,0);
 api.listQuestionSets=async()=>({authenticated:true,sets:[set(),set()]});
 await assert.rejects(load(api,{name:'Teacher set'}),/unique saved/);assert.equal(reads,0);
 await assert.rejects(load(api,{id:'../../secret'}),/invalid/);assert.equal(reads,0);
 await assert.rejects(load(api,{id:set().id}),/unavailable/);assert.equal(reads,1);
});
test('saved-set loader uses authorized existing API for UUID and unique title',async()=>{
 const calls=[],original=set(),api={listQuestionSets:async()=>({authenticated:true,sets:[original]}),getQuestionSet:async id=>{calls.push(id);return original;}};
 assert.equal((await load(api,{id:original.id})).questions.length,30);
 assert.equal((await load(api,{name:original.title})).title,original.title);
 assert.deepEqual(calls,[original.id,original.id]);
});
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
test('sound effects honor mute, persistence, pause and never call speech',()=>{
 const calls=[];let preference=null;
 class AudioContext{
  constructor(){this.state='suspended';this.currentTime=0;this.destination={};}
  resume(){this.state='running';calls.push('resume');return Promise.resolve();}
  suspend(){this.state='suspended';calls.push('suspend');return Promise.resolve();}
  createOscillator(){return{frequency:{setValueAtTime(){}},connect(){},disconnect(){},start(){calls.push('tone');},stop(){}};}
  createGain(){return{gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}
 }
 const window={AudioContext,speechSynthesis:{speak(){throw Error('Speech must stay disabled');}}};
 const localStorage={getItem:()=>preference,setItem:(key,value)=>{preference=value;}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../games/rabbit-racing/sound.js'),'utf8'),{window,localStorage});
 const fx=window.RabbitRaceSound;fx.play('select');assert.equal(calls.length,0);
 fx.resume();fx.play('correct');assert.equal(calls.filter(c=>c==='tone').length,3);
 fx.setEnabled(false);fx.play('correct');assert.equal(preference,'off');assert.equal(calls.filter(c=>c==='tone').length,3);
 fx.setEnabled(true);fx.play('tick');assert.equal(preference,'on');assert.equal(calls.filter(c=>c==='tone').length,4);
 fx.pause();assert.equal(calls.at(-1),'suspend');
});

