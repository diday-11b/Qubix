const positions={coral:'0 0',gold:'50% 0',mint:'100% 0',lilac:'0 100%',robot:'50% 100%',happy:'100% 100%'};
export function sprite(kind) {
  if(!positions[kind])throw Error('Unknown festival art.');
  const node=document.createElement('span');node.className='bp-sprite bp-'+kind;node.style.backgroundPosition=positions[kind];node.setAttribute('aria-hidden','true');return node;
}
export function balloon(color='coral',value=null) {
  const node=document.createElement('span');node.className='bp-balloon-art';node.setAttribute('aria-hidden','true');node.append(sprite(color));
  const ribbon=document.createElementNS('http://www.w3.org/2000/svg','svg');ribbon.setAttribute('viewBox','0 0 40 110');ribbon.setAttribute('class','bp-ribbon');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M20 0C-3 28 42 37 20 58S2 94 25 108');path.setAttribute('fill','none');path.setAttribute('stroke','#6e746b');path.setAttribute('stroke-width','2');ribbon.append(path);node.append(ribbon);
  if(value!==null){const number=document.createElement('span');number.className='bp-balloon-number';number.textContent=value;node.append(number);}return node;
}
export function bundle(count=3) {
  const node=document.createElement('div');node.className='bp-bundle';['coral','gold','mint'].slice(0,count).forEach(color=>node.append(balloon(color)));return node;
}
export function prop(kind) {
  const map={cloud:'0 0',tree:'50% 0',flags:'100% 0',flowers:'0 100%',hills:'50% 100%',trophy:'100% 100%'};
  if(!map[kind])throw Error('Unknown environment prop.');const node=document.createElement('span');node.className='bp-prop bp-prop-'+kind;node.style.backgroundPosition=map[kind];node.setAttribute('aria-hidden','true');return node;
}
export function scenery() {
  const node=document.createElement('div');node.className='bp-scenery';node.setAttribute('aria-hidden','true');node.append(prop('cloud'),prop('hills'),prop('tree'),prop('flags'),prop('flowers'));return node;
}
export function fragments(container) {
  const effect=document.createElement('span');effect.className='bp-burst';effect.setAttribute('aria-hidden','true');
  for(let i=0;i<12;i++){const piece=document.createElement('i');piece.style.setProperty('--angle',i*30+'deg');piece.style.setProperty('--piece',i%4);effect.append(piece);}container.append(effect);
}
