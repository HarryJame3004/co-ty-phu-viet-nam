function tradeTurnOpen(){return !!game?.started&&!game.skillWindow&&!game.trade&&!game.pending&&!game.auction&&['roll','buy','done'].includes(game.phase);}
function tradableAssets(pi){
  return (game.players[pi]?.properties||[]).filter(id=>assetEntry(id)&&game.owners[id]===pi&&(!(usesLots()||usesColorSets())||game.houses[id]===0));
}
function validateTradeOffer(from,to,give,want,cash){
  if(!Number.isInteger(from)||!Number.isInteger(to)||from===to)return false;
  const a=game.players[from],b=game.players[to];
  if(!a||!b||a.out||b.out||from!==game.turn||!Number.isSafeInteger(cash)||cash<0||a.cash<cash)return false;
  if(!Array.isArray(give)||!Array.isArray(want)||(!give.length&&!cash)||!want.length)return false;
  const valid=(ids,pi)=>{
    if(ids.length>game.players[pi].properties.length||new Set(ids).size!==ids.length)return false;
    const owned=new Set(tradableAssets(pi));
    return ids.every(id=>Number.isInteger(id)&&owned.has(id));
  };
  return valid(give,from)&&valid(want,to);
}
function tradeItemList(ids){
  return ids.length?ids.map(id=>esc(assetName(id))+(game.mortgaged[id]?' (đang cầm cố)':'')).join(', '):'Không có đất';
}
let shownTradeFair=null,shownTradeOffer=null,tradeDecisionTimer=null,tradeSeq=0;
function renderTrade(){
  const x=$('#tradeArea');if(!x)return;
  if(!game.started){x.textContent='Trao đổi mở sau khi ván bắt đầu.';return}
  if(game.trade){
    const {from,to,give,want,cash}=game.trade,a=game.players[from],b=game.players[to];
    const canAns=online?b?.id===myId:!b?.isBot;
    const offerKey=game.trade.id||JSON.stringify([game.roomCode,game.round,from,to,give,want,cash]);
    if(canAns&&shownTradeOffer!==offerKey)document.querySelector('.side-tabs button[data-tab="trade"]')?.click();
    shownTradeOffer=offerKey;
    x.innerHTML=`<div><b>${esc(a.name)} → ${esc(b.name)}</b><br>
      <b>${esc(a.name)} đưa:</b> ${tradeItemList(give)}${cash?' + '+formatMoney(cash):''}<br>
      <b>${esc(b.name)} đưa:</b> ${tradeItemList(want)}<br>
      ${canAns?'<button type="button" onclick="window.answerTrade(true)">Chấp nhận</button> <button type="button" onclick="window.answerTrade(false)">Từ chối</button>':'<span class="small">Đang chờ người nhận đồng ý</span>'}</div>`;
    return;
  }
  shownTradeOffer=null;
  if(!tradeTurnOpen()){x.textContent='Xử lý bước hiện tại trước khi trao đổi.';return}
  if(online&&!activeHuman()){x.textContent='Trao đổi khả dụng khi đến lượt bạn.';return}
  if(!game.players.some((p,i)=>i!==game.turn&&!p.out)){x.textContent='Cần thêm người chơi để trao đổi đất.';return}
  const fair=game.tradeFair?.playerId===myId&&game.tradeFair.round===game.round?game.tradeFair:null;
  if(fair){
    const key=game.historyId+':'+fair.round;
    if(shownTradeFair!==key){shownTradeFair=key;document.querySelector('.side-tabs button[data-tab="trade"]')?.click();}
  }
  x.innerHTML=(fair?'<p class="small">🎪 Hội chợ đổi đất: gửi lời đề nghị nếu bạn muốn. Không có giao dịch tự động.</p>':'')+
    '<button type="button" onclick="window.openTradeForm()">🤝 Đề nghị trao đổi / mua đất</button>';
}
function tradeChoices(pi,field,chosen){
  const ids=tradableAssets(pi);
  if(!ids.length)return '<p class="small">Không có đất có thể trao đổi.</p>';
  return ids.map(id=>`<label style="display:flex;align-items:center;gap:8px;padding:4px"><input type="checkbox" style="width:auto" name="${field}" value="${id}"${id===chosen?' checked':''}> <span>${tradeItemList([id])}</span></label>`).join('');
}
function openTradeForm(target=null,wanted=null){
  if(!tradeTurnOpen()||(online&&!activeHuman()))return toast('Chỉ gửi đề nghị khi đến lượt bạn.');
  const others=game.players.flatMap((p,i)=>i!==game.turn&&!p.out?[i]:[]);
  if(!others.length)return toast('Chưa có người khác để trao đổi.');
  if(target!==null&&!others.includes(target))return toast('Người nhận không còn trong ván.');
  const to=target??others.find(i=>tradableAssets(i).length)??others[0];
  const opts=others.map(i=>`<option value="${i}"${i===to?' selected':''}>${esc(game.players[i].name)}</option>`).join('');
  showModal(`<h2>🤝 Đề nghị trao đổi</h2>
    <p class="small">Chọn nhiều thửa ở mỗi bên, hoặc chỉ nhập tiền để mua. Chỉ chuyển đất và tiền nếu người nhận đồng ý.</p>
    <label for="tradeTo">Gửi cho</label><select id="tradeTo">${opts}</select>
    <fieldset><legend>Đất bạn đưa</legend><div style="max-height:140px;overflow:auto">${tradeChoices(game.turn,'tradeGive')}</div></fieldset>
    <fieldset><legend>Đất bạn muốn nhận</legend><div id="tradeWantList" style="max-height:140px;overflow:auto">${tradeChoices(to,'tradeWant',wanted)}</div></fieldset>
    <label for="tradeCash">Tiền bạn trả thêm (${usesLegacyMoney()?'₫':'triệu ₫'})</label>
    <input id="tradeCash" type="number" inputmode="numeric" min="0" step="1" value="0">
    <button type="button" class="primary" onclick="window.offerTrade()">Gửi đề nghị</button>`);
  $('#tradeTo').onchange=()=>{ $('#tradeWantList').innerHTML=tradeChoices(Number($('#tradeTo').value),'tradeWant'); };
}
function openOwnerTrade(id){
  const to=game?.owners[id];
  if(!Number.isInteger(to)||to===game.turn||!tradableAssets(to).includes(id))return toast('Thửa đất này không thể thương lượng.');
  return openTradeForm(to,id);
}
function startTradeOffer(from,to,give,want,cash){
  if(!tradeTurnOpen()||!validateTradeOffer(from,to,give,want,cash))return false;
  if(usesModernCharacterSkills(game)&&!tsv2TradeAllowed(game,game.players[from],game.players[to]?.id))return false;
  if(usesModernCharacterSkills(game))tsv2TradeAllowed(game,game.players[from],game.players[to]?.id,true);
  const state=game,t={id:`${Date.now().toString(36)}-${++tradeSeq}`,from,to,give:[...give],want:[...want],cash,resumePhase:game.phase};
  game.trade=t;game.phase='trade';
  log(`${game.players[from].name} gửi đề nghị trao đổi cho ${game.players[to].name}.`);
  render();persist();
  clearTimeout(tradeDecisionTimer);
  tradeDecisionTimer=setTimeout(()=>{
    if(game!==state||game.trade!==t)return;
    game.trade=null;game.phase=t.resumePhase;
    log('Hết thời gian trả lời. Không chuyển đất hay tiền.');
    render();persist();
  },30000);
  if(!online&&game.players[to].isBot)setTimeout(()=>{
    if(game===state&&state.trade===t)answerTrade(Math.random()<.35);
  },900);
  return true;
}
function offerTrade(){
  if(!tradeTurnOpen()||(online&&!activeHuman()))return toast('Chỉ gửi đề nghị khi đến lượt bạn.');
  const from=game.turn,to=Number($('#tradeTo')?.value),cash=Number($('#tradeCash')?.value);
  const checked=field=>Array.from(document.querySelectorAll(`#dialog input[name="${field}"]:checked`),node=>Number(node.value));
  const give=checked('tradeGive'),want=checked('tradeWant');
  if(!validateTradeOffer(from,to,give,want,cash))return toast('Chọn đất muốn nhận và ít nhất một thửa đất hoặc số tiền hợp lệ để trả.');
  closeModal();
  if(online&&!isHost){
    sendNet({type:'trade_offer',id:myId,to,give,want,cash});
    toast('Đã gửi đề nghị tới chủ phòng.');return;
  }
  startTradeOffer(from,to,give,want,cash);
}
async function answerTrade(ok,fromNetId=null){
  if(!game?.trade)return;
  const t=game.trade;
  if(online&&!isHost){
    if(game.players[t.to]?.id===myId)sendNet({type:'trade_answer',id:myId,accept:ok,tradeId:t.id});
    return;
  }
  if(online&&game.players[t.to]?.id!==(fromNetId??myId))return;
  const traded=ok===true&&validateTradeOffer(t.from,t.to,t.give,t.want,t.cash);
  if(traded){
    const a=game.players[t.from],b=game.players[t.to];
    chargeCash(a,t.cash,'Bù tiền đổi đất cho '+b.name);b.cash+=t.cash;
    const give=new Set(t.give),want=new Set(t.want);
    a.properties=[...a.properties.filter(id=>!give.has(id)),...want];
    b.properties=[...b.properties.filter(id=>!want.has(id)),...give];
    for(const id of give){game.owners[id]=t.to;recordPropertyEvent(id,'trade',a,null,b.name);}
    for(const id of want){
      game.owners[id]=t.from;
      const cashOnly=!give.size&&want.size===1;
      recordPropertyEvent(id,cashOnly?'sale':'trade',b,cashOnly?t.cash:null,a.name);
    }
    log('Trao đổi được chấp nhận. Đất và tiền đã chuyển.');
  }else log(ok?'Đề nghị không còn hợp lệ.':'Đề nghị trao đổi bị từ chối.');
  clearTimeout(tradeDecisionTimer);tradeDecisionTimer=null;
  game.trade=null;game.phase=['roll','buy','done'].includes(t.resumePhase)?t.resumePhase:'done';
  if(traded&&usesModernCharacterSkills(game))await skillV2Event('trade',game.players[t.from],{other:t.to});
  render();persist();
}

function saveScore(name,round){
  let a=JSON.parse(localStorage.getItem('cotiphu_scores')||'[]');
  a.push({name,round,date:new Date().toLocaleDateString('vi-VN')});
  a.sort((x,y)=>x.round-y.round);
  localStorage.setItem('cotiphu_scores',JSON.stringify(a.slice(0,20)));
}
let finalResultsKey='';
function maybeShowFinalResults(){
  if(!game.started||game.winner===null){finalResultsKey='';return;}
  if(game.pending||document.querySelector('dialog:modal'))return;
  const key=`${game.roomCode||'local'}:${game.players[game.winner]?.id}:${game.round}`;
  if(key!==finalResultsKey){finalResultsKey=key;rankGame();}
}
function rankGame(){
  const winner=game.players[game.winner];
  const score=game.players.slice().sort((a,b)=>Number(b===winner)-Number(a===winner)||Number(a.out)-Number(b.out)||b.cash-a.cash);
  const best=key=>game.players.reduce((pick,p)=>!pick||p[key]>pick[key]?p:pick,null);
  const most=game.players.slice().sort((a,b)=>b.properties.length-a.properties.length)[0];
  const debtor=best('mortgages'),scholar=best('quizWins'),duelist=best('duelWins');
  showModal(`<div class="match-result">
    <header><p>Kết quả ván đấu · ${game.round} lượt</p><h2>${winner?'🏆 '+esc(winner.name)+' thắng ván!':'Xếp hạng ván đấu'}</h2></header>
    <ol>${score.map(p=>`<li${p===winner?' class="match-result-winner"':''}>${renderCharAvatar(p,'sm')}<div><b>${esc(p.name)}</b><small>${p.out?'Phá sản':formatMoney(p.cash)+' · '+p.properties.length+' tài sản'}</small></div></li>`).join('')}</ol>
    <p class="small">👑 Đại gia: ${esc(score.find(p=>!p.out)?.name||'—')} · 🏘️ Trùm địa ốc: ${esc(most?.name||'—')}${debtor?.mortgages?' · 🏦 Chúa tể cầm cố: '+esc(debtor.name):''}${scholar?.quizWins?' · 🧠 Học bá: '+esc(scholar.name):''}${duelist?.duelWins?' · ⚔️ Vua thách đấu: '+esc(duelist.name):''}</p>
    <button type="button" class="primary" onclick="window.toLobby()">Về sảnh</button>
  </div>`,'match-results');
}

let modalReturnFocus=null;
function showModal(html,variant=''){
  const modal=$('#modal'),d=$('#dialog');
  if(modal.classList.contains('hidden'))modalReturnFocus=document.activeElement;
  d.classList.toggle('purchase-sheet',variant==='purchase-sheet');
  d.classList.toggle('match-results',variant==='match-results');
  if(variant!=='purchase-sheet')delete d.dataset.purchaseTile;
  d.setAttribute('role','dialog');
  d.setAttribute('aria-modal','true');
  d.innerHTML=`<button type="button" class="modal-close" aria-label="Đóng">✕</button>${html}`;
  const title=d.querySelector('h2');
  if(title){
    title.id||='gameDialogTitle';
    d.setAttribute('aria-labelledby',title.id);
    d.removeAttribute('aria-label');
  }else{
    d.removeAttribute('aria-labelledby');
    d.setAttribute('aria-label','Hộp thoại trò chơi');
  }
  const close=d.querySelector('.modal-close');
  close.onclick=closeModal;
  modal.classList.remove('hidden');
  close.focus({preventScroll:true});
}
function closeModal(){
  const modal=$('#modal');
  if(modal.classList.contains('hidden'))return;
  modal.classList.add('hidden');
  const previous=modalReturnFocus;
  modalReturnFocus=null;
  if(previous?.isConnected)previous.focus({preventScroll:true});
}
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))closeModal()});
document.addEventListener('keydown',e=>{
  if($('#modal').classList.contains('hidden')||document.querySelector('dialog:modal'))return;
  if(e.key==='Escape'){e.preventDefault();closeModal();return}
  if(e.key!=='Tab')return;
  const d=$('#dialog');
  const focusable=Array.from(d.querySelectorAll('button,input,select,textarea,a[href],summary,[tabindex]')).filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length>0);
  const first=focusable[0],last=focusable.at(-1),active=document.activeElement;
  if(!first||(!d.contains(active))||(e.shiftKey?active===first:active===last)){
    e.preventDefault();
    (e.shiftKey?last:first)?.focus();
  }
});

window.pickSubArea=(i,idx)=>{selectedSubPick=idx;showTileDetail(i,true)};
window.buySubArea=subIdx=>{
  if(online&&!isHost)sendNet({type:'action',id:myId,action:'buy',value:{doBuy:true,sub:subIdx,arrival:game.arrival?.seq}});
  else buy(true,false,subIdx);
};
window.buyDecline=()=>{
  closeModal();
  if(online&&!isHost)sendNet({type:'action',id:myId,action:'buy',value:{doBuy:false,arrival:game.arrival?.seq}});
  else buy(false);
};
window.brokerSell=(skip=false)=>submitPending(skip?'broker_skip':'broker_sell',{tile:+($('#brokerTile')?.value??-1)});
window.miniQuizAnswer=choice=>submitPending('quiz_answer',{choice});
window.miniDuelPick=()=>submitPending('duel_pick',{target:+$('#duelTarget').value,penalty:$('#duelPenalty').value});
window.miniDuelAnswer=choice=>submitPending('duel_answer',{choice});
window.miniSpeedAnswer=choice=>submitPending('speed_answer',{choice});
window.miniRpsPick=()=>submitPending('rps_pick',{target:+$('#rpsTarget').value,bet:+$('#rpsBet').value});
window.miniRpsMove=move=>submitPending('rps_move',{move});

window.swapChallenge=()=>submitPending('challenge',{target:+$('#swapTo').value,bet:+$('#swapBet').value});
window.swapSecret=x=>submitPending('secret',{secret:x});
window.swapGuess=x=>submitPending('guess',{guess:x});
window.swapExecute=()=>submitPending(game.pending.kind,{target:+$('#swapTo').value,own:+($('#swapOwn')?.value||-1),other:+($('#swapOther')?.value||-1)});
window.refreshPending=()=>render();
window.travelPick=i=>{if(online&&!isHost){closeModal();sendNet({type:'action',id:myId,action:'travel',value:i})}else travelTo(i)};
window.toLobby=()=>location.reload();
window.mortgage=mortgage;
window.build=build;
window.offerTrade=offerTrade;
window.openTradeForm=openTradeForm;
window.openOwnerTrade=openOwnerTrade;
window.answerTrade=answerTrade;
window.inspectPlayer=i=>{let p=game.players[i];toast(`${p.name} (${getCharacter(p.charId).name}): ${formatMoney(p.cash)} · ${p.properties.map(x=>assetName(x)).filter(Boolean).join(', ')||'chưa có đất'}`)};
