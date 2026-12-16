// Mutations for host-proven plans only. The network layer must never accept these objects from a guest.
function tsv2Id(g){const s=tsv2Ensure(g);s.serial=(s.serial||0)+1;return s.serial;}
function tsv2PutLock(g,source,target,kind,when='nextOwnTurn',house=null,data={}) {
  if(!tsv2Live(target)||(house!=null&&tsv2Owner(g,house)!==target))return false;
  const s=tsv2Ensure(g), selfSeq=tsv2TurnNo(g,target);
  let timing;
  switch(when){
    case 'thisOwnTurn':timing={expiresEnd:{id:target.id,at:selfSeq}};break;
    case 'untilNextOwnStart':timing={expiresStart:{id:target.id,at:selfSeq+1}};break;
    case 'untilSourceNextStart':timing={expiresStart:{id:source.id,at:tsv2TurnNo(g,source)+1}};break;
    case 'nextOwnTurn':
      timing={starts:{id:target.id,at:selfSeq+1},expiresEnd:{id:target.id,at:selfSeq+1}};break;
    default:return false;
  }
  if(s.locks.some(l=>l.kind===kind&&l.ownerId===target.id&&l.house===house&&!tsv2Expired(g,l)))return false;
  s.locks.push({id:tsv2Id(g),kind,ownerId:target.id,sourceId:source.id,house,...timing,
    ...(Number.isInteger(data.limit)?{limit:data.limit,spent:0}:{})});
  return true;
}
const tsv2DecoyTruth = new WeakMap();
function tsv2AddShield(g,p,op,houses=op.houses||[],extra={}) {
  const pawnIds=(op.guestPawnOnly?[op.guestId]:op.includeBothPawns?[p.id,op.guestId]:op.includeOwnerPawn?[p.id]:[]).filter(Boolean);
  if(!houses.length&&!pawnIds.length)return false;
  if(houses.some(i=>!tsv2House(g,i)||tsv2HasLock(g,tsv2Owner(g,i),'shieldLock',i)))return false;
  const blocks=op.blocks||op.shield, s=tsv2Ensure(g), id=tsv2Id(g);
  const duplicate=s.shields.some(sh=>!tsv2Expired(g,sh)&&sh.blocks.some(k=>blocks.includes(k))&&
    (sh.houses.some(i=>houses.includes(i))||sh.pawns.some(i=>pawnIds.includes(i))));
  if(duplicate)return false;
  const expire=op.expires==='afterGuestNextOwnTurn'&&op.guestId?
    {expiresEnd:{id:op.guestId,at:tsv2TurnNo(g,tsv2Player(g,op.guestId))+1}}:
    {expiresStart:{id:p.id,at:tsv2TurnNo(g,p)+1}};
  if(op.decoy){
    if(!tsv2DecoyTruth.has(g))tsv2DecoyTruth.set(g,new Map());
    tsv2DecoyTruth.get(g).set(id,houses[0]);
  }
  s.shields.push({id,ownerId:p.id,decoy:!!op.decoy,houses:houses.slice().sort((a,b)=>a-b),pawns:pawnIds,blocks:[...blocks],
    houseOwners:Object.fromEntries(houses.map(i=>[i,tsv2Owner(g,i).id])),...expire,
    blockBuild:op.blockBuild===true,voluntaryMoveLock:op.voluntaryMoveLock===true,
    blockRedirectForSelf:op.blockRedirectForSelf===true,noMoreShields:op.noMoreShields===true,...extra});
  if(op.buildLockWhen)for(const i of houses)tsv2PutLock(g,p,tsv2Owner(g,i),'buildLock',op.buildLockWhen,i);
  return id;
}
function tsv2MakeAttack(g,p,op,c){
  const target=tsv2Player(g,op.targetId);
  if(!tsv2Attackable(g,target)||target===p)return null;
  const houses=(op.houses||[]).filter(i=>tsv2House(g,i)&&tsv2Owner(g,i)===target);
  if(['downgrade','buildLock','shieldLock'].includes(op.attack)&&!houses.length)return null;
  if(op.attack==='push'&&(!tsv2SafeStep(g,target.pos,op.offset)||target.jail))return null;
  return {kind:op.attack,sourceId:p.id,targetId:target.id,
    houses,when:op.when,offset:op.offset,random:!!op.random,skill:op.ruleNumber??c.ruleNumber,
    afterSettlement:!!c.settled,level:op.level};
}
function tsv2TryShield(g,attack) {
  if(!attack)return {attack:null,blocked:false};
  const s=tsv2Ensure(g); let shield, house;
  for(const x of s.shields){
    if(tsv2Expired(g,x)||!x.blocks.includes(attack.kind))continue;
    const i=(attack.houses||[]).find(i=>x.houses.includes(i)&&tsv2OwnHouseOwner(g,x,i));
    if(i!=null||x.pawns.includes(attack.targetId)){shield=x;house=i;break;}
  }
  if(!shield)return {attack,blocked:false};
  s.shields=s.shields.filter(x=>x.id!==shield.id);
  if(shield.decoy){
    const truth=tsv2DecoyTruth.get(g)?.get(shield.id);
    tsv2DecoyTruth.get(g)?.delete(shield.id);
    if(truth!==house)return {attack,blocked:false,decoy:true};
  }
  const rest=house==null?[]:attack.houses.filter(i=>i!==house);
  return {attack:rest.length?{...attack,houses:rest}:null,blocked:true,house};
}
function tsv2ResolveDefense(g,p,attack,op) {
  if(!attack||attack.targetId!==p.id||!op)return attack;
  if(op.kind==='block')return null;
  if(op.kind==='reversePush'){
    if(attack.kind!=='push'||!tsv2SafeStep(g,p.pos,-attack.offset))return attack;
    p.pos-=attack.offset;return null;
  }
  if(op.kind==='removeAttackTarget'){
    const houses=attack.houses.filter(i=>i!==op.houses?.[0]);
    return houses.length?{...attack,houses}:null;
  }
  if(op.kind==='redirectAttack'){
    const i=op.houses?.[0], original=attack.houses[0];
    if(attack.random||!tsv2House(g,i)||tsv2Owner(g,i)!==p||g.houses[original]!==g.houses[i]||
       tsv2Side(g,original)!==tsv2Side(g,i)||attack.houses.includes(i))return attack;
    return {...attack,houses:[i,...attack.houses.slice(1)]};
  }
  return attack;
}
function tsv2Impact(g,a,opts={}) {
  if(!a)return false;
  const s=tsv2Ensure(g), q=tsv2Player(g,a.targetId), actor=tsv2Player(g,a.sourceId);
  if(!tsv2Attackable(g,q)||!tsv2Live(actor))return false;
  let hit=false;
  switch(a.kind){
    case 'downgrade':
      for(const i of a.houses.slice(0,1))if(tsv2House(g,i,2,5)&&tsv2Owner(g,i)===q){
        g.houses[i]=1;hit=true;
      }break;
    case 'push':
      if(!q.jail&&q.skillV2?.ignorePushRound!==g.round&&!tsv2HasLock(g,q,'pushImmunity')&&tsv2SafeStep(g,q.pos,a.offset)){q.pos+=a.offset;hit=true;}
      break;
    case 'bonusLock':
      if(tsv2IsOwn(g,q)&&g.extraRoll){g.extraRoll=false;hit=true;}
      break;
    case 'reroute':
      if(typeof opts.restoreBaseDestination==='function'){opts.restoreBaseDestination();hit=true;}
      break;
    case 'buildLock':case 'shieldLock':
      for(const i of a.houses) if(tsv2House(g,i)&&tsv2Owner(g,i)===q)
        hit=tsv2PutLock(g,actor,q,a.kind,a.when,i)||hit;
      break;
    case 'moveLock':case 'tradeLock':case 'forwardLock':
      hit=tsv2PutLock(g,actor,q,a.kind,a.when);break;
  }
  if(hit)s.hits[q.id]=tsv2TurnNo(g,q);
  return hit;
}
function tsv2ApplyStateOp(g,p,op,c={}) {
  const s=tsv2Ensure(g),
    target=tsv2Player(g,op.targetId) || p,
    findLock=id=>s.locks.find(x=>x.id===id&&x.ownerId===p.id&&!tsv2Expired(g,x)),
    removeLock=id=>{s.locks=s.locks.filter(x=>x.id!==id);};
  switch(op.kind){
    case 'lock':{
      let i=null;
      if(op.scope==='eventHouse')i=op.eventHouse;
      if(op.scope==='targetHouse')i=op.houses?.[0];
      if(op.scope==='ownPairHouse')i=op.houses?.[1];
      if(op.scope==='attackHouse')i=op.attackContext?.houses?.[0];
      return tsv2PutLock(g,p,p,op.lock,op.when,i,op);
    }
    case 'shield':
      return !!tsv2AddShield(g,p,op);
    case 'decoyShield':{
      return !!tsv2AddShield(g,p,{...op,decoy:true});
    }
    case 'clearLock':{
      let l=op.lockId?findLock(op.lockId):tsv2Locks(g,p,op.locks,null,true).find(x=>!Number.isInteger(x.house));
      if(!l||!op.locks.includes(l.kind))return false;
      removeLock(l.id);return true;
    }
    case 'transferLock':{
      const l=findLock(op.lockId), i=op.houses?.[1];
      if(!l||!op.locks.includes(l.kind)||!tsv2House(g,i)||tsv2Owner(g,i)!==p||
         s.locks.some(x=>x.id!==l.id&&x.ownerId===p.id&&x.house===i&&x.kind===l.kind&&!tsv2Expired(g,x)))return false;
      l.house=i;return true;
    }
    case 'clearAndGuard':{
      const l=findLock(op.lockId);
      if(!l||!op.locks.includes(l.kind)||!Number.isInteger(l.house))return false;
      if(!tsv2AddShield(g,p,op,[l.house]))return false;
      removeLock(l.id);return true;
    }
    case 'swapLock':{
      const active=tsv2Locks(g,p,op.oneOf);
      const ks=[...new Set(active.map(x=>x.kind))];
      if(ks.length!==1)return false;
      const alternative=op.oneOf.find(k=>k!==ks[0]);
      if(!tsv2PutLock(g,p,p,alternative,'thisOwnTurn'))return false;
      for(const l of active) removeLock(l.id);
      return true;
    }
    case 'clearOwnBuff':{
      const sh=s.shields.find(x=>x.ownerId===p.id&&!tsv2Expired(g,x));
      if(sh)s.shields=s.shields.filter(x=>x.id!==sh.id);
      else if(s.oddRoute?.ownerId===p.id)delete s.oddRoute;
      return true;
    }
    case 'dropBonus':if(tsv2IsOwn(g,p))g.extraRoll=false;return true;
    case 'escapeJail':if(p.jail>0){p.jail=0;g.doubles=0;g.extraRoll=false;return true;}return false;
    case 'armOddRoute':s.oddRoute={ownerId:p.id,offset:op.offset};return true;
    case 'tradeException':
      s.tradeException={ownerId:p.id,guestId:op.guestId||target.id,turn:tsv2TurnNo(g,p)};return true;
    default:return false;
  }
}
function tsv2TradeAllowed(g,p,otherId,commit=false) {
  if(!tsv2IsOwn(g,p))return false;
  const s=tsv2State(g), cap=tsv2Locks(g,p,['tradeLimit'])[0];
  if(cap&&cap.spent>=cap.limit)return false;
  const block=tsv2HasLock(g,p,'tradeLock'), x=s.tradeException;
  const ok=!block||x?.ownerId===p.id&&x.guestId===otherId&&x.turn===tsv2TurnNo(g,p);
  if(ok&&commit){if(cap)cap.spent++;if(block)delete s.tradeException;}
  return ok;
}
function tsv2TakeOddRoute(g,p,destination,total){
  const s=tsv2State(g), odd=s.oddRoute;if(!odd||odd.ownerId!==p.id)return 0;
  delete s.oddRoute;
  return total%2===1&&!tsv2HasLock(g,p,'moveLock')&&!tsv2HasLock(g,p,'forwardLock')&&tsv2SafeStep(g,destination,odd.offset)?odd.offset:0;
}

// Adapter expected by the host's normal skill-operation dispatcher.
function tsv2AddLock(g,p,op,c={}) {
  return tsv2ApplyStateOp(g,p,{...op,kind:'lock',attackContext:op.attackContext||c.attack,eventHouse:op.eventHouse??c.house},c);
}
async function tsv2Attack(g,p,op,c={}) {
  if(g.characterSkills===3)return tsv3Attack(g,p,op,c);
  let attack=tsv2MakeAttack(g,p,op,c);
  if(!attack)return {landed:false,message:'đòn không còn mục tiêu hợp lệ.'};
  const victim=tsv2Player(g,attack.targetId);
  const affected=attack.houses.map(i=>tsv2Name(g,i)).join(' + ');
  const target=affected || victim.name;
  const point=attack.kind==='downgrade'?'Tên lửa giấy nhắm '+target:'Kỹ năng nhắm '+target;
  const first=tsv2TryShield(g,attack);
  attack=first.attack;
  if(!attack)return {landed:false,message:point+'; khiên đã chặn.'};
  const rule=skillV2Rule(victim);
  const choices=skillV2Ready(victim)?tsv2DefenseChoices(g,victim,rule,attack):[];
  if(choices.length){
    const info=skillV2Info(victim);
    const pick=await skillV2Choose(g,victim,{title:'Đỡ đòn · '+info.name,detail:p.name+': '+point+'. '+info.benefit,choices});
    if(!skillV2Authority(g))return {landed:false};
    if(pick){
      const dc={on:'attack',playerId:attack.sourceId,attack,ruleNumber:info.number};
      const plan=tsv2Plan(g,victim,rule,dc,pick.id);
      if(plan&&skillV2Spend(g,victim)){
        for(const step of plan){
          if(step.cost){tsv2ApplyStateOp(g,victim,step,dc);continue;}
          attack=tsv2ResolveDefense(g,victim,attack,step);
        }
        skillV2Report(g,victim,attack?'đã đổi cách nhận đòn.':'đã đỡ đòn.');
        if(attack&&rule.effect.kind==='redirectAttack'){
          attack=tsv2TryShield(g,attack).attack;
        }
      }
    }
  } else if(attack.kind==='downgrade'&&!victim.isBot) {
    // No legal reaction. Show the attack to the victim without inviting a useless choice.
    skillV2Report(g,p,point+'.');
  }
  if(!attack)return {landed:false,message:point+'; đòn đã bị đỡ.'};
  const actual=attack.houses.map(i=>tsv2Name(g,i)).join(' + ')||victim.name;
  const landed=tsv2Impact(g,attack,{restoreBaseDestination:()=>{c.offset=0;c.noBuy=false;c.ignorePush=false;}});
  return {landed,message:landed?(attack.kind==='downgrade'?actual+' tụt thẳng về Nhà cấp 1.':'trúng '+actual+'.'):point+'; hiệu ứng không trúng.'};
}
