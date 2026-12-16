// Pure host-side validation and planning for TYPHOON_SKILL_RULES_V2.
// IPC must transport an option ID only. Do not accept a client-provided effect, tile, or timing context.
const tsv2Board = g => activeBoard(g);
const tsv2Player = (g,id) => g.players.find(q=>q.id===id);
const tsv2Owner = (g,i) => g.players[g.owners[i]];
const tsv2Name = (g,i) => tsv2Board(g)[i]?.[4] || tsv2Board(g)[i]?.[0] || 'Ô '+i;
const tsv2Live = p => !!p&&!p.out;
function tsv2Side(g,i) {
  const b=tsv2Board(g), corners=b.flatMap((t,j)=>['start','jail','travel','vacation','gotojail'].includes(t[1])?[j]:[]);
  if(i<0||i>=b.length||corners.includes(i))return -1;
  return corners.filter(j=>j<i).length;
}
function tsv2SafeStep(g,from,offset) {
  if(!Number.isInteger(from)||!Number.isInteger(offset)||!offset||Math.abs(offset)>2||tsv2Side(g,from)<0)return false;
  const b=tsv2Board(g);
  for(let j=1;j<=Math.abs(offset);j++){
    const i=from+j*Math.sign(offset);
    if(b[i]?.[1]!=='property'||tsv2Side(g,i)!==tsv2Side(g,from))return false;
  }
  return true;
}
const tsv2State = g => g.skillV2 || {locks:[],shields:[],seq:{},done:{},hits:{}};
const tsv2Ensure = g => (g.skillV2 || (g.skillV2={locks:[],shields:[],seq:{},done:{},hits:{},serial:0}));
const tsv2TurnNo = (g,p) => tsv2State(g).seq?.[p.id] || 0;
const tsv2DoneNo = (g,p) => tsv2State(g).done?.[p.id] || 0;
const tsv2IsOwn = (g,p) => g.players[g.turn]?.id===p.id;
function tsv2Expired(g,x) {
  const s=tsv2State(g);
  return !tsv2Live(tsv2Player(g,x.ownerId))||
    (x.expiresStart && (s.seq[x.expiresStart.id]||0)>=x.expiresStart.at)||
    (x.expiresEnd && (s.done[x.expiresEnd.id]||0)>=x.expiresEnd.at);
}
function tsv2Prune(g) {
  const s=tsv2Ensure(g);
  s.locks=s.locks.filter(x=>!tsv2Expired(g,x)&&(!Number.isInteger(x.house)||tsv2Owner(g,x.house)?.id===x.ownerId));
  s.shields=s.shields.filter(x=>!tsv2Expired(g,x)&&(x.houses||[]).every(i=>tsv2House(g,i,1,5)&&tsv2OwnHouseOwner(g,x,i)));
}
function tsv2OwnHouseOwner(g,x,i){return !x.houseOwners||x.houseOwners[String(i)]===tsv2Owner(g,i)?.id;}
function tsv2Start(g,p) {
  const s=tsv2Ensure(g);s.seq[p.id]=tsv2TurnNo(g,p)+1;
  tsv2Prune(g);
}
function tsv2Finish(g,p) {
  const s=tsv2Ensure(g);s.done[p.id]=tsv2TurnNo(g,p);
  tsv2Prune(g);
}
function tsv2LockActive(g,l) {
  if(tsv2Expired(g,l)|| (Number.isInteger(l.house)&&tsv2Owner(g,l.house)?.id!==l.ownerId))return false;
  return !l.starts || (tsv2State(g).seq[l.starts.id]||0)>=l.starts.at;
}
function tsv2Locks(g,p,locks,house=null,includeQueued=false) {
  return (tsv2State(g).locks||[]).filter(l=>l.ownerId===p.id && locks.includes(l.kind) &&
    (house===null || l.house===house || l.house==null) &&
    (includeQueued ? !tsv2Expired(g,l) : tsv2LockActive(g,l)));
}
function tsv2HasLock(g,p,kind,house=null){
  if(tsv2Locks(g,p,[kind],house).some(l=>l.house==null||house===l.house))return true;
  if(kind==='buildLock'||kind==='shieldLock'||kind==='moveLock'){
    return (tsv2State(g).shields||[]).some(x=>!tsv2Expired(g,x)&&
      (kind==='buildLock'&&x.blockBuild&&x.houses.includes(house)&&tsv2OwnHouseOwner(g,x,house)||
       kind==='shieldLock'&&x.noMoreShields&&x.houses.includes(house)&&tsv2OwnHouseOwner(g,x,house)||
       kind==='moveLock'&&x.ownerId===p.id&&(x.voluntaryMoveLock||x.blockRedirectForSelf)));
  }
  return false;
}
function tsv2House(g,i,min=1,max=5){
  return Number.isInteger(i)&&tsv2Board(g)[i]?.[1]==='property'&&tsv2Live(tsv2Owner(g,i))&&
    !g.mortgaged[i]&&g.houses[i]>=min&&g.houses[i]<=max;
}
function tsv2Attackable(g,p) {
  return tsv2Live(p)&&tsv2State(g).hits?.[p.id]!==tsv2TurnNo(g,p);
}
function tsv2Ready(g,p,cd) {
  const used=p.skillV2Uses||0;
  return tsv2Live(p)&&used<(cd?2:1)&&tsv2DoneNo(g,p)>=(p.skillV2Rearm||0);
}
function tsv2Spend(g,p,cd) {
  if(!tsv2Ready(g,p,cd))return false;
  p.skillV2Uses=(p.skillV2Uses||0)+1;
  p.skillV2Rearm=tsv2TurnNo(g,p)+(cd||0);
  return true;
}
function tsv2Filters(g,p,f,c) {
  const a=c.attack, b=tsv2Board(g), house=a?.houses?.[0]??c.house, targetP=tsv2Player(g,c.playerId);
  const min=f.minLevel??0,max=f.maxLevel??5;
  if ((f.minLevel!==undefined||f.maxLevel!==undefined)&&(!Number.isInteger(house)||g.houses[house]<min||g.houses[house]>max)) return false;
  if(f.regularRoll&&!c.regularRoll || f.landing==='land'&&b[c.destination]?.[1]!=='property' ||
     f.total&&(!Number.isInteger(c.total)||c.total<f.total[0]||c.total>f.total[1]) ||
     f.doubles!==undefined&&f.doubles!==!!c.doubles || f.bonus&&!c.bonus || f.settled&&!c.settled ||
     f.enemyEvent&&(!tsv2Live(targetP)||targetP===p) || f.mainRoll&&!c.mainRoll ||
     f.beforeMovement&&!c.beforeMovement || f.voluntary&&!c.voluntary ||
     f.notJailed&&p.jail || f.jailed&&!p.jail || f.rentAtLeast&&(c.rentFactor??[1,2,2.5,3][g.rentPhase||0]??1)<f.rentAtLeast ||
     f.notBuiltThisTurn&&c.builtThisTurn || f.opponentLandingHouse&&(!tsv2Live(tsv2Owner(g,house))||tsv2Owner(g,house)===p) ||
     f.pawnOnLand&&b[p.pos]?.[1]!=='property' || f.pawnOnOwnLand&&(b[p.pos]?.[1]!=='property'||tsv2Owner(g,p.pos)!==p) ||
     f.validOffsets?.some(step=>!tsv2SafeStep(g,c.destination,step)) ||
     f.activeLock&&!tsv2HasLock(g,p,f.activeLock) || f.activeAnyLock&&!f.activeAnyLock.some(k=>tsv2HasLock(g,p,k)) ||
     f.oneActiveOwnLockOf&&f.oneActiveOwnLockOf.filter(k=>tsv2Locks(g,p,[k]).length).length!==1 ||
     f.ownHouseCountMax!==undefined&&b.filter((_,i)=>tsv2House(g,i)&&tsv2Owner(g,i)===p).length>f.ownHouseCountMax) return false;
  if(f.attacks){
    if(!a||a.targetId!==p.id||!f.attacks.includes(a.kind)||
       f.attackTarget==='player'&&a.houses?.length||
       f.locksOnly&&!a.kind.endsWith('Lock') || f.afterSettlement&&!a.afterSettlement ||
       f.offset!==undefined&&a.offset!==f.offset || f.stepCount!==undefined&&Math.abs(a.offset)!==f.stepCount ||
       f.oppositeStepValid&&!tsv2SafeStep(g,p.pos,-a.offset) || f.chosenAttack&&a.random ||
       f.notSkill&&f.notSkill===a.skill ||
       f.propertyCountMin&&(!a.houses||a.houses.length<f.propertyCountMin) ||
       f.propertyCountMax!==undefined&&(a.houses?.length||0)>f.propertyCountMax) return false;
  }
  return true;
}
function tsv2Choices(g,p,rule,c) {
  if(!tsv2Live(p)||!rule||!c||rule.on!==c.on||!tsv2Filters(g,p,rule.filter||{},c))return [];
  if(c.on!=='attack'&&p.jail&&!['jail','beforeRoll','turnStart','turnEnd'].includes(c.on))return [];
  const t=rule.target||{kind:'self'}, e=rule.effect, b=tsv2Board(g), a=c.attack;
  const houseOptions=(owner)=>(b.flatMap((_,i)=>tsv2House(g,i,t.min??1,t.max??5)&&
    (owner==='own'?tsv2Owner(g,i)===p:tsv2Owner(g,i)!==p&&(!t.sameSideAs||tsv2Side(g,i)===tsv2Side(g,c.house)))&&
      (!Number.isInteger(t.position==='self'?p.pos:undefined)||i===p.pos)&&
      (!t.matchAttackHouseLevel||g.houses[i]===g.houses[a?.houses?.[0]])&&
      (t.sameSideAs!=='attackHouse'||tsv2Side(g,i)===tsv2Side(g,a?.houses?.[0]))&&
      (!t.excludeAttackHouses||!(a?.houses||[]).includes(i))&&
      (e.kind!=='shield'||!tsv2HasLock(g,tsv2Owner(g,i),'shieldLock',i))&&
      (e.kind!=='attack'||tsv2Attackable(g,tsv2Owner(g,i)))?[i]:[]));
  const people=g.players.filter(q=>tsv2Live(q)&&q!==p);
  const fromHouse=(...houses)=>({id:'h'+houses.join('-'),label:houses.map(i=>tsv2Name(g,i)).join(' + '),houses,targetId:tsv2Owner(g,houses[0])?.id});
  const fromPlayer=(q,extras={})=>({id:'p'+q.id,label:q.name,targetId:q.id,...extras});
  const self={id:'self',label:'Dùng chiêu',targetId:p.id};
  const ownPairs=(hs)=>{
    const result=[];
    if(t.count?.[0]===1||!t.count)result.push(...hs.map(i=>fromHouse(i)));
    if((t.count===2||t.count?.[1]===2)&&hs.length>1)for(const i of hs)for(const j of hs){
      if(i===j||(!t.orderedSecret&&i>j)||t.adjacent&&Math.abs(i-j)!==1||
         t.sameOwner&&tsv2Owner(g,i)!==tsv2Owner(g,j)||t.sameSide&&tsv2Side(g,i)!==tsv2Side(g,j)||
         t.sameColor&&b[i][3]!==b[j][3])continue;
      result.push(fromHouse(i,j));
    }
    return result;
  };
  const routes=(steps)=>{
    if(tsv2HasLock(g,p,'moveLock')||c.rerouted||c.fromJail)return [];
    if(rule.filter?.allOffsets&&steps.some(step=>!tsv2SafeStep(g,c.destination,step)))return [];
    return steps.flatMap(offset=>{
      const i=c.destination+offset;
      if(!tsv2SafeStep(g,c.destination,offset)||
         offset>0&&tsv2HasLock(g,p,'forwardLock')||
         rule.filter?.targetOwned&&tsv2Owner(g,i)!==p)return [];
      return [{id:'o'+offset,label:tsv2Name(g,i),offset,houses:[i],targetId:p.id}];
    });
  };
  const ownLocks=(property)=>tsv2Locks(g,p,t.locks||[],null,true).filter(l=>
    property?Number.isInteger(l.house)&&tsv2House(g,l.house,t.minLevel??1,5):l.house==null
  );
  const lockChoice=l=>({id:'l'+l.id,label:(l.house!=null?tsv2Name(g,l.house)+': ':'')+({moveLock:'chặn đổi ô',tradeLock:'chặn mời đổi',buildLock:'khóa nâng',shieldLock:'khóa dựng khiên'}[l.kind]||'dấu khóa'),lockId:l.id,houses:l.house!=null?[l.house]:[],targetId:p.id});
  switch(t.kind){
    case 'self':return [self];
    case 'route':return routes(t.offsets);
    case 'eventPlayer':return tsv2Attackable(g,tsv2Player(g,c.playerId))?[fromPlayer(tsv2Player(g,c.playerId))]:[];
    case 'eventHouse':return !Number.isInteger(c.house)||!tsv2House(g,c.house,t.min??1,5)||
      (e.kind==='attack'?!tsv2Attackable(g,tsv2Owner(g,c.house)):tsv2HasLock(g,p,'shieldLock',c.house))?[]:[fromHouse(c.house)];
    case 'ownHouse':return ownPairs(houseOptions('own'));
    case 'enemyHouse':{
      let hs=houseOptions('enemy');
      if(!t.random)return ownPairs(hs);
      const preferred=hs.filter(i=>g.houses[i]===t.preferLevel); if(preferred.length)hs=preferred;
      return hs.length?[{id:'random',label:'Quay mục tiêu ngẫu nhiên',pool:hs}]:[];
    }
    case 'opponent':return people.flatMap(q=>{
      if(e.kind==='attack'&&!tsv2Attackable(g,q)||t.notJailed&&q.jail||
         t.within&&Math.abs(q.pos-p.pos)>t.within||Number.isInteger(t.relative)&&q.pos!==p.pos+t.relative||
         t.sameSide&&(tsv2Side(g,p.pos)<0||tsv2Side(g,q.pos)!==tsv2Side(g,p.pos))||
         t.validOffset&&!tsv2SafeStep(g,q.pos,t.validOffset))return [];
      return [fromPlayer(q,t.consent?{guestId:q.id,needsConsent:true}:{})];
    });
    case 'emptyTravelLand':{
      const pool=b.flatMap((tile,i)=>tile[1]==='property'&&i!==p.pos&&g.owners[i]==null?[i]:[]);
      return pool.length>=t.minimum?[{id:'random',label:'Quay hai ô đất trống',pool,targetId:p.id}]:[];
    }
    case 'attackHouse':return (a.houses||[]).map(i=>fromHouse(i));
    case 'ownPropertyLock':return ownLocks(true).map(lockChoice);
    case 'ownPawnLock':return ownLocks(false).map(lockChoice);
    case 'opposedMatchingHouses':
      return houseOptions('enemy').flatMap(i=>houseOptions('own').filter(j=>g.houses[i]===g.houses[j]).map(j=>fromHouse(i,j)));
    case 'guestAndOwnHouses':{
      const houses=houseOptions('own').filter(i=>!tsv2HasLock(g,p,'shieldLock',i)), pairs=[];
      if(houses.length>=2)for (const i of houses) for(const j of houses)if(i<j)pairs.push(fromHouse(i,j));
      return people.filter(q=>!t.guestOwnsHouse||b.some((_,i)=>tsv2House(g,i)&&tsv2Owner(g,i)===q)).flatMap(q=>
        pairs.map(o=>({...o,id:o.id+'p'+q.id,label:o.label+' · '+q.name,guestId:q.id,needsConsent:true})));
    }
    case 'ownAndGuestHouse':
      return houseOptions('own').flatMap(i=>b.flatMap((_,j)=>{
        const q=tsv2Owner(g,j);
        if(!tsv2House(g,j)||q===p||tsv2HasLock(g,q,'shieldLock',j))return [];
        return [{...fromHouse(i,j),id:'h'+i+'p'+j,guestId:q.id,needsConsent:true}];
      }));
    case 'ownPropertyLockAndHouse':
      return ownLocks(true).flatMap(l=>houseOptions('own').filter(i=>i!==l.house&&b[i][1]===b[l.house][1]).map(i=>
        ({...lockChoice(l),id:'l'+l.id+'h'+i,label:tsv2Name(g,l.house)+' → '+tsv2Name(g,i),houses:[l.house,i]})));
    case 'guestAndRoute':
      return people.flatMap(q=>routes(t.offsets).map(o=>({...o,id:o.id+'p'+q.id,label:o.label+' · '+q.name,guestId:q.id,needsConsent:true})));
    default:return [];
  }
}
function tsv2Pick(pool,rng=Math.random){return pool[Math.min(pool.length-1,Math.max(0,Math.floor(rng()*pool.length)))];}
function tsv2Plan(g,p,rule,c,choiceId,{consented=false,rng=Math.random}={}) {
  const choice=tsv2Choices(g,p,rule,c).find(o=>o.id===choiceId);
  if(!choice || choice.needsConsent&&!consented)return null;
  const operations=(rule.cost||[]).map(cost=>({...cost,cost:true,targetId:p.id}));
  operations.push({...rule.effect});
  for(const op of operations){
    if(op.targetId==null)op.targetId=choice.targetId??p.id;
    op.sourceId=p.id;op.houses=choice.houses||[];
    op.guestId=choice.guestId;op.offset=op.offset??choice.offset;
    op.lockId=choice.lockId;op.attackContext=c.attack;op.eventHouse=c.house;
    if(op.kind==='attack'){
      if(op.random){const i=tsv2Pick(choice.pool||[],rng);if(i==null)return null;op.houses=[i];op.targetId=tsv2Owner(g,i).id;}
      if(rule.target?.kind==='opposedMatchingHouses')op.houses=op.houses.slice(0,1);
      const target=tsv2Player(g,op.targetId);
      if(!tsv2Attackable(g,target)||target===p)return null;
      op.ruleNumber=c.ruleNumber;
    }
    if(op.kind==='travelChoice'){
      const i=tsv2Pick(choice.pool,rng), j=tsv2Pick(choice.pool.filter(x=>x!==i),rng);
      op.houses=[i,j];
    }
  }
  // Some prices are conditional upon actual redirection, not when the dialog is opened.
  return operations;
}
function tsv2Apply(g,p,rule,c,choiceId,opts){return tsv2Plan(g,p,rule,c,choiceId,opts);}
function tsv2DefenseChoices(g,p,rule,attack) {
  return tsv2Choices(g,p,rule,{on:'attack',playerId:attack.sourceId,attack});
}
