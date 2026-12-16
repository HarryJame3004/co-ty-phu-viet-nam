function usesModernCharacterSkills(state=game){return state?.characterSkills===2||state?.characterSkills===3;}
// Rules v2 are authoritative only on the host, or in a local game.
let skillV2Wait=null,skillV2Sequence=0;
let skillV2DrawKey='',skillV2Countdown=null;
function skillV2Authority(state=game){
  return !!state&&state===game&&state.started&&usesModernCharacterSkills(state)&&state.winner===null&&(!online||isHost);
}
function skillV2Info(p){return tsv3SkillInfo(TYPHOON_SKILLS_V2[p?.charId]||null,game?.characterSkills??3);}
function skillV2Player(p){
  return p.skillV2??={uses:0,turns:0,readyAt:0,marks:[],hitAt:-1};
}
function skillV2TurnCount(p){return p?.skillV2?.turns||0;}
function skillV2BeginTurn(state,p){
  if(!skillV2Authority(state)||!p||p.out)return;
  const s=skillV2Player(p);
  s.turns++;
  tsv2Start(state,p);
}
function skillV2Spend(state,p){
  if(!skillV2Authority(state)||!skillV2Ready(p))return false;
  const info=skillV2Info(p),s=skillV2Player(p);
  s.uses++;
  // Count only personal turns that BEGIN after the decision. The readyAt
  // transition is processed on turn completion, not at its beginning.
  s.readyAt=(s.finished||0)+info.cooldown+Number(state.players[state.turn]===p);
  return true;
}
function skillV2FinishTurn(state,p){
  if(!skillV2Authority(state)||!p||p.out)return;
  const s=skillV2Player(p);
  s.finished=(s.finished||0)+1;
  tsv2Finish(state,p);
}
function skillV2Ready(p){
  const a=p?.skillV2,info=skillV2Info(p);
  return !!info&&!p.out&&(a?.uses||0)<(info.cooldown?2:1)&&(a?.readyAt||0)<=(a?.finished||0);
}
function skillV2Report(state,p,result){
  if(!skillV2Authority(state))return;
  const name=skillV2Info(p)?.name||'Kỹ năng';
  state.lastCharacterSkill={seq:(state.lastCharacterSkill?.seq||0)+1,name,text:p.name+' · '+name+': '+result};
  log(state.lastCharacterSkill.text);
}
function skillV2Choose(state,p,{title,detail='',choices,skip='Bỏ qua',bot=undefined,ms=5000}){
  if(!skillV2Authority(state)||p?.out||!Array.isArray(choices)||!choices.length)return Promise.resolve(null);
  if(p.isBot)return Promise.resolve(bot===false?null:choices.find(option=>option.id===bot)||choices[0]);
  if(skillV2Wait?.state===state)return Promise.resolve(null);
  const id=state.historyId+':skill:'+(++skillV2Sequence);
  const expires=Date.now()+ms;
  state.skillWindow={id,player:p.id,title,detail,skip,expires,choices:choices.map((c,i)=>({i,label:String(c.label)}))};
  return new Promise(resolve=>{
    const finish=(i=null)=>{
      if(skillV2Wait?.id===id){clearTimeout(skillV2Wait.timer);skillV2Wait=null;}
      if(state.skillWindow?.id===id)delete state.skillWindow;
      resolve(i===null?null:choices[i]??null);
    };
    skillV2Wait={id,state,finish,timer:setTimeout(finish,ms)};
    // Keep authority locked during the microtask that applies the result.
    render();persist();
  });
}
function skillV2Reply(p,id,i){
  const w=game?.skillWindow;
  if(!skillV2Authority()||!w||w.id!==id||skillV2Wait?.id!==id||p!==w.player||Date.now()>=w.expires)return false;
  if(i!==null&&(!Number.isInteger(i)||i<0||i>=w.choices.length))return false;
  skillV2Wait.finish(i);return true;
}
function renderSkillV2Window(){
  const wrap=$('#skillV2Overlay'),w=game?.skillWindow;
  if(!wrap)return;
  if(!w){
    wrap.hidden=true;skillV2DrawKey='';
    clearInterval(skillV2Countdown);skillV2Countdown=null;
    return;
  }
  if(skillV2DrawKey===w.id)return;
  skillV2DrawKey=w.id;
  const player=game.players.find(p=>p.id===w.player);
  const mine=!!player&&(online?w.player===myId:!player.isBot);
  wrap.hidden=false;
  $('#skillV2Title').textContent=w.title;
  $('#skillV2Detail').textContent=mine?w.detail:'Đang chờ '+(player?.name||'người chơi')+' quyết định.';
  const box=$('#skillV2Choices');box.replaceChildren();
  const button=(label,i)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=label;b.className=i===null?'':'primary';
    b.onclick=()=>{
      for(const n of box.querySelectorAll('button'))n.disabled=true;
      if(online&&!isHost)sendNet({type:'skill_v2_answer',id:myId,windowId:w.id,choice:i});
      else skillV2Reply(w.player,w.id,i);
    };
    box.append(b);
  };
  if(mine){w.choices.forEach(c=>button(c.label,c.i));button(w.skip,null);requestAnimationFrame(()=>box.querySelector('button')?.focus());}
  clearInterval(skillV2Countdown);
  const tick=()=>{const b=$('#skillV2Deadline');if(b)b.textContent='⏱ '+Math.max(0,Math.ceil((w.expires-Date.now())/1000))+' giây';};
  tick();skillV2Countdown=setInterval(tick,250);
}
function renderSkillV2Status(p){
  const b=$('#myCharacterSkill'),s=skillV2Info(p);
  b.hidden=!s;
  if(!s)return;
  const data=p.skillV2,used=data?.uses||0,limit=s.cooldown?2:1;
  const remaining=Math.max(0,(data?.readyAt||0)-(data?.finished||0));
  const status=used>=limit?'Hết lượt dùng':remaining?'Hồi: '+remaining+' lượt':'Sẵn sàng khi đủ điều kiện';
  b.textContent=s.name+' · '+status;
  const show=()=>{
    const usable=skillV2Rule(p)?.on==='turnAction'&&skillV2Ready(p)&&current()===p&&!game.skillWindow&&!game.pending&&!game.trade&&!game.auction&&['roll','buy','done'].includes(game.phase);
    const duel=tsv3AttackQuote(game,p).length>0;
    const clashHint=game.characterSkills===3&&!duel?'<p class="small">Khiêu chiến mở từ lượt 5 của ván, khi đến lượt bạn, có nhà cấp 1–4 hợp lệ và bạn còn ít nhất 70 triệu sau khi trả phí.</p>':'';
    showModal('<h2>'+esc(s.name)+'</h2><p><b>Kích hoạt:</b> '+esc(s.activate)+'</p><p><b>Được:</b> '+esc(s.benefit)+'</p><p><b>Mất:</b> '+esc(s.drawback)+'</p><p><b>Hồi chiêu:</b> '+(s.cooldown?s.cooldown+' lượt của mình':'Không hồi')+' · Đã dùng '+used+'/'+limit+'</p><p>'+esc(status)+'</p>'+clashHint+(usable?'<button type="button" id="skillV2Use" class="primary">Thử kích hoạt</button>':'')+(duel?'<button type="button" id="skillV3Attack" class="primary">Khiêu chiến · '+esc(formatMoney(TSV3_PAID_ATTACK))+'</button>':''));
    const use=$('#skillV2Use');
    if(use)use.onclick=()=>{closeModal();if(online&&!isHost)sendNet({type:'skill_v2_action',id:myId});else skillV2RequestAction(p.id);};
    const duelButton=$('#skillV3Attack');
    if(duelButton)duelButton.onclick=()=>{closeModal();if(online&&!isHost)sendNet({type:'skill_v3_paid_attack',id:myId});else void tsv3RequestPaidAttack(p.id);};
  };
  b.onclick=show;
}
