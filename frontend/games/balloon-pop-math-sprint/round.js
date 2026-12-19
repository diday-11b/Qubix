import {Session,shuffle} from '../../src/games/shared/session.js';
import {buildQuestions} from '../../src/games/shared/content/arithmetic.js';
import {efficientPoints} from '../../src/games/shared/mechanics.js';
export const LEVELS = Object.freeze([
  {id:'easy',name:'Easy',description:'Small additions',seconds:60},
  {id:'medium',name:'Medium',description:'Larger additions',seconds:45},
  {id:'hard',name:'Hard',description:'Multiplication',seconds:35}
]);
export function categoryFor(level) {
  if (!LEVELS.some(item=>item.id===level)) throw Error('Choose an available level.');
  return level==='hard' ? 'Multiplication' : 'Addition';
}
// A presentation adapter over the existing authoritative Session and points formula.
export class BalloonRound {
  constructor(config) {
    const level=LEVELS.find(item=>item.id===config.difficulty);
    if (!level || config.count!==10) throw Error('Review the ten-challenge game settings.');
    const questions=buildQuestions(config);
    const ordered=config.randomize ? shuffle(questions) : questions;
    this.session=new Session(ordered.map(q=>({...q,options:shuffle(q.options)})));
    this.phase='countdown';this.score=0;this.limit=level.seconds;this.seconds=level.seconds;this.pendingPoints=0;
  }
  get question(){return this.session.question;}
  get solved(){return this.session.solved;}
  get paused(){return this.session.paused;}
  set paused(value){this.session.paused=Boolean(value);}
  begin(){if(this.paused||this.phase!=='countdown')return false;this.phase='question';return true;}
  tick(){if(this.paused||this.phase!=='question')return false;this.seconds=Math.max(0,this.seconds-1);return this.seconds>0;}
  answer(value){
    if(this.paused||this.phase!=='question')return {accepted:false};
    const result=this.session.submit(value);
    if(!result.accepted)return result;
    if(!result.correct){this.session.retry();return result;}
    this.pendingPoints=efficientPoints(this.seconds>0?20:10,this.session.attempts.get(this.question.id));
    this.phase='feedback';return {...result,points:this.pendingPoints};
  }
  unlockPop(){if(this.paused||this.phase!=='feedback')return false;this.phase='pop';return true;}
  pop(value){
    if(this.paused||this.phase!=='pop')return {accepted:false};
    if(!this.question.options.some(option=>option.value===value))return {accepted:false};
    if(value!==this.question.answer)return {accepted:true,correct:false};
    if(!this.session.reward(this.pendingPoints))return {accepted:false};
    this.score+=this.pendingPoints;this.phase='burst';return {accepted:true,correct:true,points:this.pendingPoints};
  }
  next(){
    if(this.paused||this.phase!=='burst'||!this.session.advance())return false;
    this.phase=this.session.phase==='complete'?'results':'question';this.seconds=this.limit;return true;
  }
  result(){return this.session.result();}
}
