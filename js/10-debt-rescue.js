// Chỉ host quản lý hàng đợi. Không bán đất đã xây; đất đó vẫn cầm cố được.
const rescueQueues=new WeakMap(), zeroRescueOffered=new WeakMap(), loanResumes=new WeakMap();
const RESCUE_MS=24000;
let rescueCounter=0;
function rescueQueue(){
  if(!rescueQueues.has(game))rescueQueues.set(game,new Set());
  return rescueQueues.get(game);
}
function zeroRescueSet(){
  if(!zeroRescueOffered.has(game))zeroRescueOffered.set(game,new WeakSet());
  return zeroRescueOffered.get(game);
}
function debtNeedsHelp(pi){
  const p=game?.players[pi];
  return !!p&&!p.out&&(p.cash<=0||debtLoanOutstanding(pi)>0);
}
function minimumDebtRescue(pi){
  return Math.max(1,Math.ceil(1-game.players[pi].cash+debtLoanOutstanding(pi)));
}
function enqueueDebt(player){
  if(player&&!player.out&&game)rescueQueue().add(player);
}
function hasQueuedDebt(){
  return !!game&&(rescueQueues.get(game)?.size>0||game.auction?.kind==='debt'||['debt_sale','debt_loan'].includes(game.pending?.kind));
}
function saleOptions(pi){
  return (game.players[pi]?.properties||[]).filter(i=>game.owners[i]===pi&&assetEntry(i)?.[1]==='property'&&game.houses[i]===0);
}
function mortgageOptions(pi){
  return (game.players[pi]?.properties||[]).filter(i=>game.owners[i]===pi&&assetEntry(i)?.[1]==='property'&&!game.mortgaged[i]);
}
function bankSaleValue(i){return game.mortgaged[i]?0:Math.floor(landValue(i)/2);}
function removeBankLot(pi,i){
  const p=game.players[pi];
  p.properties=p.properties.filter(n=>n!==i);
  if(game.rocketHit?.i===i)delete game.rocketHit;
  game.owners[i]=null;game.mortgaged[i]=false;game.houses[i]=0;
  if(game.subAreas)delete game.subAreas[i];
}
function bankBuyDebtLot(pi,i){
  if(!saleOptions(pi).includes(i))return false;
  const p=game.players[pi],amount=bankSaleValue(i);
  recordPropertyEvent(i,'sale',p,amount,'Ngân hàng');
  removeBankLot(pi,i);p.cash+=amount;
  repayLoanFromCash(pi);
  log(`🏦 Ngân hàng mua lại đất trống ${assetName(i)} của ${p.name} với giá ${formatMoney(amount)}.`);
  return true;
}
function pledgeForDebt(pi,i){
  if(!mortgageOptions(pi).includes(i))return false;
  const p=game.players[pi],amount=Math.floor(landValue(i)/2);
  recordPropertyEvent(i,'pledge',p,amount);
  game.mortgaged[i]=true;p.cash+=amount;p.mortgages=(p.mortgages||0)+1;
  repayLoanFromCash(pi);
  log(`🏦 ${p.name} cầm cố ${assetName(i)}, nhận ${formatMoney(amount)}. Nhà và khách sạn vẫn giữ nguyên.`);
  return true;
}
function mayContinueWithZero(pi){
  const p=game.players[pi];
  return p.cash===0&&debtLoanOutstanding(pi)===0&&(saleOptions(pi).length>0||mortgageOptions(pi).length>0);
}
function restoreRescueTurn(context){
  game.turn=context.turnOwner;game.phase=context.resumePhase;
  if(current()?.out){game.extraRoll=false;if(['roll','buy'].includes(game.phase))game.phase='done';}
}
function insolvencyLoss(pi,voluntary=false){
  const p=game.players[pi];
  if(!p||p.out)return;
  p.out=true;
  closeDebtLoansFor(pi);
  for(const i of [...p.properties])if(game.owners[i]===pi)removeBankLot(pi,i);
  game.lastBankruptcy={id:p.id,name:p.name,voluntary};
  log(voluntary?`💸 ${p.name} tự tuyên bố phá sản và rời ván.`:`💸 ${p.name} phá sản: đã hết cách bán, cầm cố hoặc vay để tiếp tục.`);
  if(game.players.length===1){game.phase='defeat';game.extraRoll=false;}
}
function canDeclareBankruptcy(pi){
  const player=game?.players?.[pi];
  if(!game?.historyId||!game.started||game.winner!==null||!player?.human||player.isBot||player.out||game.auction||game.trade)return false;
  if(game.pending)return game.pending.kind==='debt_sale'&&game.pending.player===pi;
  return ['roll','buy','done','travel','jail'].includes(game.phase);
}
function finishDeclaredBankruptcy(id,request){
  if((online&&!isHost)||!game||request?.match!==game.historyId||request.round!==game.round)return false;
  const pi=game.players.findIndex(p=>p.id===id);
  if(!canDeclareBankruptcy(pi))return false;
  if(game.pending?.kind==='debt_sale'){
    const q=game.pending;
    if(request.rescue!==q.token)return false;
    clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
    game.pending=null;restoreRescueTurn(q);
  }else if(request.rescue!=null)return false;
  const player=game.players[pi];
  rescueQueue().delete(player);zeroRescueSet().delete(player);
  insolvencyLoss(pi,true);
  if(game.turn===pi)game.extraRoll=false;
  checkWinner();
  if(game.turn===pi&&game.winner===null&&game.phase!=='defeat'){
    game.phase='done';nextTurn(true);return true;
  }
  render();persist();return true;
}
window.requestBankruptcy=()=>{
  if(!game)return;
  const pi=game.players.findIndex(p=>p.id===myId);
  if(!canDeclareBankruptcy(pi))return toast('Chờ thao tác đang diễn ra kết thúc rồi thử lại.');
  const value={match:game.historyId,round:game.round,rescue:game.pending?.kind==='debt_sale'?game.pending.token:null};
  if(!window.confirm('Tuyên bố phá sản? Bạn bị loại khỏi ván và trả tài sản về ngân hàng. Không thể hoàn tác. Bạn vẫn có thể xem tiếp.'))return;
  if(online&&!isHost)sendNet({type:'action',id:myId,action:'bankrupt',value});
  else finishDeclaredBankruptcy(myId,value);
};
function renderBankruptcyNotice(){
  const node=$('#bankruptcyNotice'),last=game?.lastBankruptcy,me=myPlayer();
  if(!node)return;
  const msg=me?.out?'💸 Bạn đã phá sản. Bạn vẫn có thể xem ván.':last?
    '💸 '+last.name+(last.voluntary?' đã tuyên bố phá sản.':' đã phá sản vì không còn cách thanh toán.'):'';
  node.hidden=!msg;
  if(node.textContent!==msg)node.textContent=msg;
}
function finishDebtLoan(pi,success){
  const resume=loanResumes.get(game);
  if(!resume||resume.borrower!==pi)return;
  loanResumes.delete(game);
  restoreRescueTurn(resume);
  repayLoanFromCash(pi);
  const p=game.players[pi];
  if(debtNeedsHelp(pi))insolvencyLoss(pi);
  rescueQueue().delete(p);
  if(current()?.out){game.extraRoll=false;if(['roll','buy'].includes(game.phase))game.phase='done';}
  checkWinner();render();persist();
}
function startRescueChoices(pi,resume){
  const p=game.players[pi],durationMs=p.isBot?500:RESCUE_MS;
  const q={kind:'debt_sale',stage:'choose',player:pi,token:`${Date.now().toString(36)}-${++rescueCounter}`,
    ...resume,endsAt:Date.now()+durationMs,durationMs};
  game.pending=q;game.phase='pending';
  closeModal();
  scheduleHostMiniTimeout(durationMs,()=>{
    if(game?.pending!==q)return;
    if(mayContinueWithZero(pi))return resolveRescueChoice(q,'continue');
    const pledge=mortgageOptions(pi)[0];
    if(pledge!==undefined)return resolveRescueChoice(q,'mortgage',pledge);
    const tile=saleOptions(pi)[0];
    if(tile!==undefined)resolveRescueChoice(q,'sell',tile);
  });
}
function maybeStartDebtAuction(){
  if((online&&!isHost)||!game?.started||game.winner!==null||game.auction||game.pending||game.trade||!['roll','buy','done'].includes(game.phase))return;
  const queue=rescueQueue(),zeros=zeroRescueSet();
  // Cover payments that land exactly on zero, not only the negative-cash paths.
  for(const [pi,p] of game.players.entries()){
    if(p.cash>0)zeros.delete(p);
    if(!p.out&&(p.cash<0||(p.cash===0&&(!zeros.has(p)||!mayContinueWithZero(pi)))||debtLoanOutstanding(pi)>0))queue.add(p);
  }
  let alive=game.players.filter(p=>!p.out).length;
  for(const p of queue){
    const pi=game.players.indexOf(p);
    if(pi<0||!debtNeedsHelp(pi)||p.cash===0&&zeros.has(p)&&mayContinueWithZero(pi)){queue.delete(p);continue;}
    if(game.players.length>1&&alive<=1){queue.clear();break;}
    repayLoanFromCash(pi);
    if(!debtNeedsHelp(pi)){queue.delete(p);continue;}
    const resume={turnOwner:game.turn,resumePhase:game.phase};
    if(saleOptions(pi).length||mortgageOptions(pi).length){
      startRescueChoices(pi,resume);return;
    }
    loanResumes.set(game,{borrower:pi,...resume});
    if(startDebtLoan(pi))return;
    loanResumes.delete(game);
    insolvencyLoss(pi);queue.delete(p);
    if(p.out)alive--;
  }
  if(current()?.out){game.extraRoll=false;if(['roll','buy'].includes(game.phase))game.phase='done';}
  checkWinner();
}
function resolveRescueChoice(q,kind,i){
  if((online&&!isHost)||game?.pending!==q||q.kind!=='debt_sale')return;
  const pi=q.player,p=game.players[pi];
  if(!p||p.out)return;
  if(kind==='mortgage'&&!pledgeForDebt(pi,i))return;
  if(kind==='sell'&&!saleOptions(pi).includes(i))return;
  if(kind==='continue'){
    if(!mayContinueWithZero(pi))return;
    zeroRescueSet().add(p);rescueQueue().delete(p);
  }
  if(!['mortgage','sell','continue'].includes(kind))return;
  clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
  game.pending=null;
  restoreRescueTurn(q);
  if(kind==='sell'&&startDebtLotAuction(pi,i,q))return;
  if(kind==='sell')bankBuyDebtLot(pi,i);
  render();persist();
}
function hostRescuePending(msg){
  const q=game?.pending,p=game?.players[q?.player];
  if((online&&!isHost)||q?.kind!=='debt_sale'||p?.id!==msg?.id||msg.action!=='debt_choice'||msg.data?.token!==q.token||Date.now()>=q.endsAt)return;
  resolveRescueChoice(q,msg.data.choice,msg.data.tile);
}
window.chooseDebtRescue=(choice,tile=null)=>{
  const q=game?.pending;
  if(q?.kind!=='debt_sale'||game.players[q.player]?.id!==myId)return;
  submitPending('debt_choice',{token:q.token,choice,tile});
};
function renderDebtRescue(q){
  const p=game.players[q.player],mine=p.id===myId;
  if(!mine)return `<p>${esc(p.name)} đang chọn bán đất trống hoặc cầm cố để trả nợ.</p>${renderTimerHtml(q)}`;
  const sales=saleOptions(q.player),mortgages=mortgageOptions(q.player);
  const row=(title,assets,type,price)=>assets.length?`<section class="rescue-list"><b>${title}</b>
    ${assets.map(i=>`<div><span>${esc(assetName(i))} ${game.houses[i]?'· '+(game.houses[i]===5?'Khách sạn':game.houses[i]+' nhà'):''}<small>${type==='sell'?'Ngân hàng mua nếu không ai đấu giá: ':'Nhận: '}${formatMoney(price(i))}</small></span>
    <button type="button" onclick="window.chooseDebtRescue('${type}',${i})">${type==='sell'?'Đấu giá':'Cầm cố'}</button></div>`).join('')}</section>`:'';
  return `<div class="rescue-pane"><p>Số dư: <b>${formatMoney(p.cash)}</b> · Cần thêm <b>${formatMoney(minimumDebtRescue(q.player))}</b> để tiếp tục.</p>
    <p class="small">Chỉ bán đất chưa xây. Đất đã xây vẫn cầm cố được, giữ nguyên nhà nhưng tạm ngừng thu thuê.</p>
    ${renderTimerHtml(q)}
    ${row('Đất trống có thể bán',sales,'sell',bankSaleValue)}
    ${row('Tài sản có thể cầm cố',mortgages,'mortgage',i=>Math.floor(landValue(i)/2))}
    ${canDeclareBankruptcy(q.player)?'<button type="button" class="bankruptcy-btn" onclick="window.requestBankruptcy()">Tuyên bố phá sản</button>':''}
    ${mayContinueWithZero(q.player)?'<button type="button" onclick="window.chooseDebtRescue(\'continue\')">Giữ đất, đi tiếp</button>':''}</div>`;
}
