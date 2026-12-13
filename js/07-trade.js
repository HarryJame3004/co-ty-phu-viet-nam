function tradeTurnOpen(){return !!game?.started && !game.trade && ['roll','buy','done'].includes(game.phase);}
function renderTrade(){
  let x=$('#tradeArea');if(!x)return;
  if(!game.started){x.innerHTML='<span class="small">Trao đổi mở sau khi ván bắt đầu.</span>';return}
  let board=activeBoard();
  if(game.trade){
    let targetId=game.players[game.trade.to]?.id;
    let canAns=!online||targetId===myId;
    x.innerHTML=`<div>${esc(game.players[game.trade.from].name)} đề nghị ${formatMoney(game.trade.cash)} + ${game.trade.give.map(i=>esc(board[i]?.[0]||'')).join(', ')||'0 đất'} lấy ${game.trade.want.map(i=>esc(board[i]?.[0]||'')).join(', ')||'0 đất'} ${canAns?'<button onclick="window.answerTrade(true)">Chấp nhận</button> <button onclick="window.answerTrade(false)">Từ chối</button>':'<span class="small">(đang chờ trả lời)</span>'}</div>`;
    return;
  }
  if(!tradeTurnOpen()){x.innerHTML='<span class="small">Xử lý bước hiện tại trước khi trao đổi.</span>';return}
  if(online&&!activeHuman()){x.innerHTML='<span class="small">Trao đổi khả dụng khi đến lượt bạn.</span>';return}
  let others=game.players.map((p,i)=>i!==game.turn&&!p.out?`<option value="${i}">${esc(p.name)}</option>`:'').join('');
  if(!others){x.innerHTML='<span class="small">🧪 Chơi solo: chưa có người thứ hai để trao đổi đất. Mời bạn vào phòng là đổi được.</span>';return}
  let opts=game.players[game.turn].properties.map(i=>`<option value="${i}">${esc(board[i]?.[0]||'')}</option>`).join('');
  x.innerHTML=`<select id="tradeTo">${others}</select><div class="formrow"><select id="tradeGive"><option value="-1">Không đưa đất</option>${opts}</select><select id="tradeWant"><option value="-1">Không nhận đất</option>${game.players.filter((p,i)=>i!==game.turn&&!p.out).flatMap(p=>p.properties).map(i=>`<option value="${i}">${esc(board[i]?.[0]||'')}</option>`).join('')}</select></div><label for="tradeCash">Tiền bù (${usesLegacyMoney()?'₫':'triệu ₫'})</label><input id="tradeCash" type="number" inputmode="numeric" min="0" step="1" value="0" style="width:100%"><button onclick="window.offerTrade()">Đề nghị</button>`;
}
function offerTrade(){
  if(!tradeTurnOpen())return;
  if(online&&!activeHuman())return toast('Chỉ gửi đề nghị khi đến lượt bạn.');
  let to=+$('#tradeTo').value,g=+$('#tradeGive').value,w=+$('#tradeWant').value,c=+$('#tradeCash').value;
  if(online&&!isHost){
    sendNet({type:'trade_offer',id:myId,to,give:g<0?[]:[g],want:w<0?[]:[w],cash:Math.max(0,c)});
    toast('Đã gửi đề nghị trao đổi tới host.');return;
  }
  game.trade={from:game.turn,resumePhase:game.phase,to,give:g<0?[]:[g],want:w<0?[]:[w],cash:Math.max(0,c)};
  game.phase='trade';log(`${current().name} gửi đề nghị trao đổi.`);
  render();persist();
  if(!online&&to!==0)setTimeout(()=>answerTrade(Math.random()<.35),900);
}
function answerTrade(ok,fromNetId=null){
  if(!game?.trade)return;
  if(online&&!isHost){sendNet({type:'trade_answer',id:myId,accept:ok});return}
  let t=game.trade;
  if(online&&fromNetId!==null&&game.players[t.to]?.id!==fromNetId)return;
  let a=game.players[t.from],b=game.players[t.to];
  if(ok&&a.cash>=t.cash&&t.give.every(i=>game.owners[i]===t.from)&&t.want.every(i=>game.owners[i]===t.to||b.properties.includes(i))){
    a.cash-=t.cash;b.cash+=t.cash;
    for(let i of t.give){a.properties=a.properties.filter(x=>x!==i);b.properties.push(i);game.owners[i]=t.to}
    for(let i of t.want){b.properties=b.properties.filter(x=>x!==i);a.properties.push(i);game.owners[i]=t.from}
    log('Trao đổi được chấp nhận.');
  }else log(ok?'Đề nghị không hợp lệ.':'Đề nghị trao đổi bị từ chối.');
  game.trade=null;game.phase=['roll','buy','done'].includes(t.resumePhase)?t.resumePhase:'done';render();persist();
}

function saveScore(name,round){
  let a=JSON.parse(localStorage.getItem('cotiphu_scores')||'[]');
  a.push({name,round,date:new Date().toLocaleDateString('vi-VN')});
  a.sort((x,y)=>x.round-y.round);
  localStorage.setItem('cotiphu_scores',JSON.stringify(a.slice(0,20)));
}
function rankGame(){
  let score=game.players.map(p=>({name:p.name,cash:p.cash,assets:p.properties.length,out:p.out})).sort((a,b)=>b.cash-a.cash);
  let alive=score.filter(p=>!p.out),rich=alive[0]?.name;
  let most=game.players.slice().sort((a,b)=>b.properties.length-a.properties.length)[0]?.name;
  let debtor=game.players.slice().sort((a,b)=>(b.mortgages||0)-(a.mortgages||0))[0]?.name;
  let scholar=game.players.slice().sort((a,b)=>(b.quizWins||0)-(a.quizWins||0))[0];
  let duelist=game.players.slice().sort((a,b)=>(b.duelWins||0)-(a.duelWins||0))[0];
  showModal(`<h2>🏆 Xếp hạng ván đấu</h2>${score.map((p,i)=>`<div class="rank">${i+1}. ${esc(p.name)} — ${p.out?'Phá sản':formatMoney(p.cash)+' · '+p.assets+' tài sản'}</div>`).join('')}<p>🎖 <b>Danh hiệu ván đấu:</b><br>👑 Đại gia: ${esc(rich||'—')} · 🏘️ Trùm địa ốc: ${esc(most||'—')} · 🏦 Chúa tể thế chấp: ${esc(debtor||'—')}${scholar?.quizWins?`<br>🧠 Học bá: ${esc(scholar.name)} (${scholar.quizWins} câu đúng)`:''}${duelist?.duelWins?` · ⚔️ Vua thách đấu: ${esc(duelist.name)} (${duelist.duelWins} thắng)`:''}</p><p class="small">Ván dài ${game.round} lượt.</p><button class="primary" onclick="window.toLobby()">Về sảnh</button>`);
}

function showModal(html,variant=''){
  let d=$('#dialog');
  d.classList.toggle('purchase-sheet',variant==='purchase-sheet');
  if(variant!=='purchase-sheet')delete d.dataset.purchaseTile;
  d.setAttribute('role','dialog');
  d.setAttribute('aria-modal','true');
  if(variant==='purchase-sheet')d.setAttribute('aria-labelledby','purchaseTitle');else d.removeAttribute('aria-labelledby');
  d.innerHTML=`<button type="button" class="modal-close" aria-label="Đóng">✕</button>${html}`;
  d.querySelector('.modal-close').onclick=closeModal;
  $('#modal').classList.remove('hidden');
}
function closeModal(){$('#modal').classList.add('hidden')}
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').classList.contains('hidden'))closeModal()});

window.pickSubArea=(i,idx)=>{selectedSubPick=idx;showTileDetail(i,true)};
window.buySubArea=subIdx=>{
  if(online&&!isHost)sendNet({type:'action',id:myId,action:'buy',value:{doBuy:true,sub:subIdx}});
  else buy(true,false,subIdx);
};
window.buyDecline=()=>{
  closeModal();
  if(online&&!isHost)sendNet({type:'action',id:myId,action:'buy',value:{doBuy:false}});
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
window.answerTrade=answerTrade;
window.inspectPlayer=i=>{let p=game.players[i],b=activeBoard();toast(`${p.name} (${getCharacter(p.charId).name}): ${formatMoney(p.cash)} · ${p.properties.map(x=>b[x]?.[0]).filter(Boolean).join(', ')||'chưa có đất'}`)};
