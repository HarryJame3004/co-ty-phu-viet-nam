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
  const board=activeBoard();
  return game.players[pi].properties.filter(i=>game.owners[i]===pi&&board[i]?.[1]==='property'&&game.houses[i]===0);
}
function mortgageOptions(pi){
  const board=activeBoard();
  return game.players[pi].properties.filter(i=>game.owners[i]===pi&&board[i]?.[1]==='property'&&!game.mortgaged[i]);
}
function bankSaleValue(i){return game.mortgaged[i]?0:Math.floor(landValue(i)/2);}
function removeBankLot(pi,i){
  const p=game.players[pi];
  p.properties=p.properties.filter(n=>n!==i);
  game.owners[i]=null;game.mortgaged[i]=false;game.houses[i]=0;
  if(game.subAreas)delete game.subAreas[i];
}
function bankBuyDebtLot(pi,i){
  if(!saleOptions(pi).includes(i))return false;
  const d=activeBoard()[i],p=game.players[pi],amount=bankSaleValue(i);
  removeBankLot(pi,i);p.cash+=amount;
  repayLoanFromCash(pi);
  log(`🏦 Ngân hàng mua lại đất trống ${d[0]} của ${p.name} với giá ${formatMoney(amount)}.`);
  return true;
}
function pledgeForDebt(pi,i){
  if(!mortgageOptions(pi).includes(i))return false;
  const p=game.players[pi],amount=Math.floor(landValue(i)/2);
  game.mortgaged[i]=true;p.cash+=amount;p.mortgages=(p.mortgages||0)+1;
  repayLoanFromCash(pi);
  log(`🏦 ${p.name} cầm cố ${activeBoard()[i][0]}, nhận ${formatMoney(amount)}. Nhà và khách sạn vẫn giữ nguyên.`);
  return true;
}
function mayContinueWithZero(pi){
  const p=game.players[pi];
  return p.cash===0&&debtLoanOutstanding(pi)===0&&(saleOptions(pi).length>0||mortgageOptions(pi).length>0);
}
function restoreRescueTurn(context){
  game.turn=context.turnOwner;game.phase=context.resumePhase;
  if(current()?.out){game.extraRoll=false;if(game.phase==='roll')game.phase='done';}
}
function insolvencyLoss(pi){
  const p=game.players[pi];
  if(!p||p.out)return;
  // Kept only for the existing single-player QA fixture, never normal rooms.
  if(game.testMode&&game.players.length===1&&p.cash<0){
    p.cash=500;log(`🏦 Ván test: ngân hàng cấp lại ${formatMoney(500)} để tiếp tục kiểm thử.`);return;
  }
  p.out=true;
  closeDebtLoansFor(pi);
  for(const i of [...p.properties])if(game.owners[i]===pi)removeBankLot(pi,i);
  log(`💸 ${p.name} phá sản: đã hết cách bán, cầm cố hoặc vay để tiếp tục.`);
  if(game.players.length===1){game.phase='defeat';game.extraRoll=false;}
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
  if(current()?.out){game.extraRoll=false;if(game.phase==='roll')game.phase='done';}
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
  if((online&&!isHost)||!game?.started||game.winner!==null||game.auction||game.pending||game.trade||!['roll','done'].includes(game.phase))return;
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
  if(current()?.out){game.extraRoll=false;if(game.phase==='roll')game.phase='done';}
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
  const p=game.players[q.player],board=activeBoard(),mine=p.id===myId;
  if(!mine)return `<p>${esc(p.name)} đang chọn bán đất trống hoặc cầm cố để trả nợ.</p>${renderTimerHtml(q)}`;
  const sales=saleOptions(q.player),mortgages=mortgageOptions(q.player);
  const row=(title,assets,type,price)=>assets.length?`<section class="rescue-list"><b>${title}</b>
    ${assets.map(i=>`<div><span>${esc(board[i][0])} ${game.houses[i]?'· '+(game.houses[i]===5?'Khách sạn':game.houses[i]+' nhà'):''}<small>${type==='sell'?'Ngân hàng mua nếu không ai đấu giá: ':'Nhận: '}${formatMoney(price(i))}</small></span>
    <button type="button" onclick="window.chooseDebtRescue('${type}',${i})">${type==='sell'?'Đấu giá':'Cầm cố'}</button></div>`).join('')}</section>`:'';
  return `<div class="rescue-pane"><p>Số dư: <b>${formatMoney(p.cash)}</b> · Cần thêm <b>${formatMoney(minimumDebtRescue(q.player))}</b> để tiếp tục.</p>
    <p class="small">Chỉ bán đất chưa xây. Đất đã xây vẫn cầm cố được, giữ nguyên nhà nhưng tạm ngừng thu thuê.</p>
    ${renderTimerHtml(q)}
    ${row('Đất trống có thể bán',sales,'sell',bankSaleValue)}
    ${row('Tài sản có thể cầm cố',mortgages,'mortgage',i=>Math.floor(landValue(i)/2))}
    ${mayContinueWithZero(q.player)?'<button type="button" onclick="window.chooseDebtRescue(\'continue\')">Giữ đất, đi tiếp</button>':''}</div>`;
}
