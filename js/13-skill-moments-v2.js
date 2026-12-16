function skillV2Rule(p){const n=skillV2Info(p)?.number;return game?.characterSkills===3?tsv3SkillRule(n):(TYPHOON_SKILL_RULES_V2[n]||null);}
function skillV2CanPrompt(state,p){
  return skillV2Authority(state)&&!state.pending&&!state.auction&&!state.trade&&!state.skillWindow&&skillV2Ready(p);
}
function skillV2Context(g,p,on,input={}){
  const dest=input.dest??p.pos;
  return {
    ...input,on,playerId:p.id,house:input.asset??dest,destination:dest,total:input.total??g.lastRoll,
    doubles:g.dice[0]===g.dice[1],bonus:g.extraRoll,regularRoll:input.regularRoll??false,
    settled:['bonus','afterLand'].includes(on)&&g.phase==='done',mainRoll:input.mainRoll??!g.doubles,
    beforeMovement:on==='reroute',voluntary:on==='reroute',board:activeBoard(g),
    rentFactor:RENT_PHASE_FACTORS[marketRentProgress(g).phase],builtThisTurn:g.skillBuiltRound===g.round,
  };
}
async function skillV2Event(on,p,input={}){
  const state=game;
  if(!p||!skillV2Authority(state))return input;
  const ctx=skillV2Context(state,p,on,input);
  if(state.pending||state.auction||state.trade||state.skillWindow)return ctx;
  let candidates=[p];
  if(on==='bonus'||on==='reroute')candidates=state.players.filter(x=>x!==p).concat(p);
  for(const actor of candidates){
    if(game!==state)break;
    if(!skillV2CanPrompt(state,actor))continue;
    const rule=skillV2Rule(actor);
    if(!rule||!(Array.isArray(rule.on)?rule.on.includes(on):rule.on===on))continue;
    if(on==='bonus'&&!state.extraRoll)break;
    if(on==='reroute'&&!ctx.offset)break;
    await skillV2Offer(state,actor,rule,ctx);
  }
  if(game===state){render();persist();}
  return ctx;
}
function skillV2MaybeBegin(state,p){
  if(p?.skillV2?.beginRound===state.round)return false;
  if(!p)return false;
  skillV2BeginTurn(state,p);skillV2Player(p).beginRound=state.round;return true;
}
async function skillV2BeforeRoll(p,bonus=false){
  const state=game;
  if(!skillV2Authority(state))return;
  if(skillV2MaybeBegin(state,p)){
    await skillV2Event('turnStart',p,{dest:p.pos});
    if(game!==state)return;
  }
  if(!bonus)await skillV2Event('beforeRoll',p,{dest:p.pos,mainRoll:true});
}
async function skillV2Landing(p,total,{fromJail=false}={}){
  const state=game,board=activeBoard(),len=board.length,base=(p.pos+total)%len;
  const ctx={dest:base,offset:0,total,crossed:p.pos+total>=len,regularRoll:!fromJail,fromJail};
  const chosen=await skillV2Event('beforeLand',p,ctx);
  if(game!==state)return ctx;
  const odd=tsv2TakeOddRoute(state,p,base,total);
  if(!chosen.offset&&odd){chosen.offset=odd;chosen.rerouted=true;}
  if(chosen.offset){
    const result=await skillV2Event('reroute',p,{...chosen,dest:base});
    if(game!==state)return ctx;
    return result;
  }
  return chosen;
}
async function skillV2FlushJail(){
  const state=game,id=state.skillJustJailed;
  delete state.skillJustJailed;
  if(id==null)return;
  const p=state.players.find(it=>it.id===id);
  if(p?.jail)await skillV2Event('jail',p,{dest:p.pos});
}
function skillV2RequestAction(pId){
  const state=game,p=state?.players[state.turn];
  if(p?.id!==pId||!skillV2CanPrompt(state,p)||startingCashWaiting()||turnClockExpired()||!['roll','buy','done'].includes(state.phase))return;
  skillV2Event('turnAction',p,{dest:p.pos}).catch(console.error);
}

async function skillV2Offer(state,p,rule,ctx){
  const info=skillV2Info(p);
  const context={...ctx,ruleNumber:info.number};
  const choices=tsv2Choices(state,p,rule,context);
  if(!choices.length)return false;
  const selected=await skillV2Choose(state,p,{title:p.name+' · '+info.name,detail:'Được: '+info.benefit+' Mất: '+info.drawback,choices,ms:9000});
  if(!selected||!skillV2Authority(state))return false;
  if(selected.needsConsent){
    const guest=tsv2Player(state,selected.guestId);
    const accepts=guest&&await skillV2Choose(state,guest,{title:p.name+' mời bạn chơi cùng',detail:info.name,choices:[{id:'yes',label:'Đồng ý'}],skip:'Từ chối'});
    if(!accepts||!skillV2Authority(state))return false;
  }
  let ops=tsv2Plan(state,p,rule,context,selected.id,{consented:true});
  if(!ops||!skillV2Spend(state,p))return false;
  const wasOffset=ctx.offset||0;
  for(const op of ops){
    if(!skillV2Authority(state))return false;
    await skillV2Operation(state,p,op,ctx);
  }
  if(rule.on==='beforeLand'&&ctx.offset!==wasOffset){
    ctx.rerouted=true;ctx.offsetOwner=p.id;
  }
  skillV2Report(state,p,ctx.skillMessage||'đã dùng kỹ năng.');
  delete ctx.skillMessage;
  return true;
}
function tsv2BuildBlocked(g,p,i){return tsv2HasLock(g,p,'buildLock',i);}
async function skillV2Operation(g,p,op,ctx){
  const mine=skillV2Player(p),guest=tsv2Player(g,op.guestId),h=op.houses||[];
  switch(op.kind){
    case 'attack':{
      const result=await tsv2Attack(g,p,op,ctx);
      if(result?.message)ctx.skillMessage=result.message;
      if(op.attack==='reroute'&&result?.landed){ctx.offset=0;ctx.noBuy=false;ctx.ignorePush=false;}
      break;
    }
    case 'lock':case 'shield':case 'dropBonus':case 'clearLock':case 'armOddRoute':case 'tradeException':case 'decoyShield':case 'clearOwnBuff':case 'transferLock':case 'clearAndGuard':case 'swapLock':tsv2ApplyStateOp(g,p,op,ctx);break;
    case 'endTurn':g.extraRoll=false;g.skillForceEndId=p.id;break;
    case 'forbidBuyDestination':ctx.noBuy=true;break;
    case 'redirect':ctx.offset=op.offset;if(op.ignorePush)mine.ignorePushRound=g.round;break;
    case 'escapeJail':tsv2ApplyStateOp(g,p,op,ctx);ctx.skillMessage='thoát tù, kết thúc lượt tại chỗ.';break;
    case 'travelChoice':{
      const choice=await skillV2Choose(g,p,{title:'Chọn bãi đáp',detail:'Chọn một trong hai ô đã rút.',choices:h.map(i=>({id:String(i),label:tsv2Name(g,i)})),skip:'Chọn ô đầu tiên'});
      if(!skillV2Authority(g))return;
      ctx.travelTo=choice?Number(choice.id):h[0];mine.ignorePushRound=g.round;break;
    }
    case 'secretMatch':{
      if(!guest)break;
      const labels=op.mode==='direction'?['Lùi một ô','Tiến một ô']:['Giữ đích gốc','Đổi sang ô đã chọn'];
      const options=op.choices.map((v,i)=>({id:String(v),label:labels[i],v}));
      const first=await skillV2Choose(g,p,{title:'Bạn chọn kín',detail:'Người kia sẽ không thấy lựa chọn trước.',choices:options});
      if(!first||!skillV2Authority(g))break;
      const second=await skillV2Choose(g,guest,{title:'Bạn chọn kín',detail:'Hãy đoán lựa chọn người mời.',choices:options});
      if(!second||!skillV2Authority(g))break;
      if(first.id===second.id&&(op.required==null||first.v===op.required)){
        const step=op.mode==='direction'?first.v:op.offset;
        if(tsv2SafeStep(g,ctx.destination,step)&&!tsv2HasLock(g,p,'moveLock')&&!(step>0&&tsv2HasLock(g,p,'forwardLock')))ctx.offset=step;
      }
      ctx.skillMessage=ctx.offset?'Hai lựa chọn trùng! Đổi điểm đáp.':'Không đổi điểm đáp.';
      break;
    }
    case 'secretBoxes':{
      if(!guest)break;
      const pick=await skillV2Choose(g,guest,{title:'Mở hộp bí mật',detail:'Một hộp là khiên, một hộp là khóa nâng nhà.',choices:h.map(i=>({id:String(i),label:tsv2Name(g,i)}))});
      if(!skillV2Authority(g))break;
      const at=pick?Number(pick.id):h[0];
      if(Math.random()<.5){tsv2AddShield(g,p,{...op,blocks:['buildLock','downgrade'],houses:[at]});ctx.skillMessage='mở đúng hộp khiên!';}
      else{tsv2AddLock(g,p,{...op,lock:'buildLock',when:'untilNextOwnStart',houses:[at],scope:'targetHouse'},ctx);ctx.skillMessage='mở trúng hộp tự khóa nhà.';}
      break;
    }
  }
}


async function skillV2FinishAction(state,p){
  if(!skillV2Authority(state)||state.skillForceEndId!==p.id||current()!==p||state.pending||state.auction||state.trade||state.phase!=='done')return false;
  delete state.skillForceEndId;
  await nextTurn(true);
  return true;
}


async function skillV2AfterLand(state,p){
  const settled=state.skillLanding;
  if(!skillV2Authority(state)||settled?.owner!==p.id||settled.round!==state.round||state.phase!=='done'||state.pending||state.auction||state.trade)return false;
  delete state.skillLanding;
  if(p.jail||p.out||current()!==p)return false;
  const ctx={...settled.ctx,dest:p.pos,asset:p.pos};
  if(ctx.crossed)await skillV2Event('startCross',p,ctx);
  if(game!==state||current()!==p)return false;
  await skillV2Event('afterLand',p,ctx);
  return game===state&&await skillV2FinishAction(state,p);
}
