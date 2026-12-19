const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {build,categories} = require('../assets/alien-spelling-mission.js');
function artApi() {
  const context = {window:{},document:{createElement:tag=>({tag,style:{},dataset:{},children:[],attrs:{},append(...nodes){this.children.push(...nodes);},setAttribute(k,v){this.attrs[k]=v;}})}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../games/alien-spelling/art.js'),'utf8'),context);
  return context.window.AlienArt;
}
test('every real spelling bank has a reviewed picture clue, including multiword Space answers',()=> {
  const art = artApi(), pictures = new Set(), names = new Set();
  for (const level of ['easy','medium','hard']) for (const category of categories(level)) {
    for (const q of build(level,category)) {
      assert.ok(art.hasWord(q.word),q.word+' lacks a picture');
      const picture=art.word(q.word); assert.equal(picture.attrs.role,'img');
      assert.match(picture.attrs['aria-label'],/^Picture clue: /);
      assert.equal(picture.dataset.word,q.word);
      const sheet=picture.style.backgroundImage.match(/assets\/(.+\.webp)/)[1];
      assert.ok(fs.existsSync(path.join(__dirname,'../games/alien-spelling/assets',sheet)));
      assert.equal(picture.style.backgroundPosition.includes('NaN'),false);
      names.add(q.word); pictures.add(sheet+' '+picture.style.backgroundPosition);
    }
  }
  assert.equal(names.size,60); assert.equal(pictures.size,60);
  assert.throws(()=>art.word('UNREVIEWED'),/Missing reviewed picture clue/);
});
test('decorative card art and the two independently layered ships remain out of the accessibility answer stream',()=> {
  const art=artApi(); assert.equal(art.word('CAT',true).attrs['aria-hidden'],'true');
  const player=art.ship(),bot=art.ship(true); assert.equal(player.attrs['aria-hidden'],'true');
  assert.equal(player.children.length,2);assert.equal(bot.children.length,2);
  assert.ok(player.children[0].className.includes('thruster'));
  assert.notEqual(player.children[1].className,bot.children[1].className);
});
