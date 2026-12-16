// Visual-only. The game host publishes a short bounded event stream. Nothing in
// this module decides who wins a clash, changes the board, or touches balances.
const COMBAT_FX_KINDS={
  rocket:{tag:'TÊN LỬA GIẤY',color:'#ffd080',flare:'#f66d3e',symbol:'✦'},
  attack:{tag:'TẤN CÔNG',color:'#ffd38d',flare:'#f87f49',symbol:'⚡'},
  guard:{tag:'ĐỠ ĐÒN',color:'#a8f5ff',flare:'#32c9ee',symbol:'◇'},
  reflect:{tag:'PHẢN ĐÒN',color:'#e9b7ff',flare:'#ab67fb',symbol:'⟲'},
  hit:{tag:'TRÚNG ĐÒN',color:'#ffdc9b',flare:'#fa8159',symbol:'✦'},
};
let combatFxView=null,combatFxSeen=0,combatFxQueue=[],combatFxHandle=0;
function emitCombatFx(g,{kind,sourceId=null,targetId=null,house=null,label=''}){
  if(g!==game||g?.characterSkills!==3||(online&&!isHost)||!Object.hasOwn(COMBAT_FX_KINDS,kind))return;
  g.combatFxSeq=(g.combatFxSeq||0)+1;
  g.combatFx=[...(g.combatFx||[]).slice(-4),{
    seq:g.combatFxSeq,at:Date.now(),kind,sourceId,targetId,
    house:Number.isInteger(house)?house:null,label:String(label).slice(0,110)
  }];
  persist();
  requestAnimationFrame(()=>{if(game===g)renderCombatFx();});
}
function combatAnchor(g,who,house){
  const board=document.querySelector('#board');
  const player=g.players.find(p=>p.id===who);
  const index=Number.isInteger(house)?house:player?.pos;
  let node=Number.isInteger(index)?board?.querySelector('[data-board-tile="'+index+'"]'):null;
  const r=node?.getBoundingClientRect();
  if(r&&r.width&&r.height&&r.top>=-25&&r.bottom<=innerHeight+25&&r.right<=innerWidth+25&&r.left>=-25)
    return {x:r.left+r.width*.5,y:r.top+r.height*.5};
  const br=board?.getBoundingClientRect();
  return {x:Math.max(30,Math.min(innerWidth-30,br?br.left+br.width*.5:innerWidth*.5)),y:Math.max(100,Math.min(innerHeight-50,br?br.top+br.height*.5:innerHeight*.46))};
}
function combatFxDom(tag,cls,parent){
  const node=document.createElement(tag);node.className=cls;if(parent)parent.append(node);return node;
}
function renderCombatFx(){
  const state=game;
  const key=state?.characterSkills===3?state.historyId:null;
  if(key!==combatFxView){
    combatFxView=key;combatFxSeen=0;combatFxQueue=[];
    clearTimeout(combatFxHandle);combatFxHandle=0;
    document.querySelector('#combatFxLayer')?.replaceChildren();
  }
  if(!key||!Array.isArray(state.combatFx))return;
  for(const item of state.combatFx.slice(-5)){
    if(!Number.isSafeInteger(item?.seq)||item.seq<=combatFxSeen||!Object.hasOwn(COMBAT_FX_KINDS,item.kind))continue;
    combatFxSeen=item.seq;
    if(Number.isFinite(item.at)&&Math.abs(Date.now()-item.at)<5500)combatFxQueue.push(item);
  }
  if(combatFxQueue.length>5)combatFxQueue.splice(0,combatFxQueue.length-5);
  if(!combatFxHandle&&combatFxQueue.length)runCombatFx();
}
function runCombatFx(){
  if(!combatFxQueue.length||!game){combatFxHandle=0;return;}
  const item=combatFxQueue.shift(),kind=item.kind,group=COMBAT_FX_KINDS[kind];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const source=combatAnchor(game,item.sourceId),target=combatAnchor(game,item.targetId,item.house);
  if(Math.hypot(source.x-target.x,source.y-target.y)<36)source.y=Math.min(innerHeight-35,target.y+105);
  let layer=document.querySelector('#combatFxLayer');
  if(!layer){layer=combatFxDom('div','combat-fx-layer',document.body);layer.id='combatFxLayer';layer.setAttribute('aria-hidden','true');}
  layer.dataset.effect=kind;
  const scene=combatFxDom('div','combat-fx-scene fx-'+kind,layer);
  scene.style.setProperty('--fx-light',group.color);scene.style.setProperty('--fx-hot',group.flare);
  scene.style.setProperty('--fx-x',target.x+'px');scene.style.setProperty('--fx-y',target.y+'px');
  const title=combatFxDom('div','combat-fx-caption',scene);
  combatFxDom('b','',title).textContent=group.tag;
  if(item.label)combatFxDom('span','',title).textContent=String(item.label).slice(0,110);
  const chip=combatFxDom('span','combat-fx-chip',scene);chip.textContent=group.symbol;
  const travel=kind==='rocket'||kind==='attack'||kind==='reflect';
  const delay=reduced?0:travel?(kind==='rocket'?530:335):0;
  chip.style.setProperty('--fx-delay',delay+'ms');
  if(!reduced&&travel&&typeof chip.animate==='function'){
    const dx=target.x-source.x,dy=target.y-source.y;
    const b=Math.max(28,Math.min(95,Math.hypot(dx,dy)*.23));
    const makeTrajectory=()=>Array.from({length:16},(_,i)=>{
      const t=i/15,x=source.x+dx*t,y=source.y+dy*t-4*b*t*(1-t);
      const angle=Math.atan2(dy-4*b*(1-2*t),dx)*180/Math.PI;
      return {transform:`translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${.82+.32*Math.sin(Math.PI*t)})`,opacity:i===15?0:1,offset:t};
    });
    const bolt=combatFxDom('div','combat-fx-bolt',scene);bolt.dataset.bolt=kind;
    if(kind==='rocket'){
      // Cartoon paper plane silhouette and glowing embers, not a real weapon model.
      bolt.innerHTML='<svg viewBox="0 0 32 22" aria-hidden="true"><path d="M2 3 30 10 10 20 12 12Z" fill="#fff4cb"/><path d="M12 12 30 10 10 20 10 14Z" fill="#ea8552"/><path d="M12 12 30 10 8 8" fill="none" stroke="#ffdf99" stroke-width="1"/></svg>';
    }
    bolt.animate(makeTrajectory(),{duration:delay,easing:'linear',fill:'forwards'});
    const count=kind==='rocket'?13:6;
    for(let i=0;i<count;i++){
      const t=(i+1)/(count+4);
      const spark=combatFxDom('i','combat-fx-ember',scene);
      const x=source.x+dx*t,y=source.y+dy*t-4*b*t*(1-t);
      const a=i*2.39,spread=7+(i%4)*4;
      spark.animate([
        {transform:`translate3d(${x}px,${y}px,0) scale(.2)`,opacity:0},
        {transform:`translate3d(${x}px,${y}px,0) scale(1)`,opacity:1,offset:.15},
        {transform:`translate3d(${x+Math.cos(a)*spread}px,${y+Math.sin(a)*spread+5}px,0) scale(.15)`,opacity:0},
      ],{duration:275,delay:delay*t,fill:'both'});
    }
  }
  if(!reduced){
    const ring=combatFxDom('i','combat-fx-ring',scene);ring.style.setProperty('--fx-delay',delay+'ms');
    const count=kind==='rocket'?14:8;
    for(let i=0;i<count;i++){
      const angle=Math.PI*2*i/count,dist=38+(i%3)*9;
      const particle=combatFxDom('i','combat-fx-spark',scene);
      particle.style.setProperty('--fx-dx',Math.round(Math.cos(angle)*dist)+'px');
      particle.style.setProperty('--fx-dy',Math.round(Math.sin(angle)*dist)+'px');
      particle.style.setProperty('--fx-delay',delay+i%3*14+'ms');
    }
  }
  setTimeout(()=>scene.remove(),delay+1020);
  combatFxHandle=setTimeout(()=>{combatFxHandle=0;if(combatFxQueue.length)runCombatFx();},reduced?310:delay+240);
}
