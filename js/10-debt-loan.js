// Vay tự nguyện giữa người chơi, chỉ bằng tiền trong game.
const DEBT_LOAN_TERM=3,DEBT_LOAN_STAGE_MS=20000,DEBT_LOAN_MAX_MS=60000;
let debtLoanSeq=0;
const debtLoanDigits=new Intl.NumberFormat('vi-VN');
function debtLoanHuman(p){return !!p&&p.human&&!p.isBot&&!p.out;}
function debtLoanRecords(){return game?.loans||[];}
function debtLoanMoney(n){
  if(!Number.isSafeInteger(n))return formatMoney(n);
  return debtLoanDigits.format(BigInt(n)*(usesLegacyMoney()?1n:1_000_000n))+'₫';
}
function debtLoanOutstanding(pi){
  const id=game?.players[pi]?.id;
  return debtLoanRecords().reduce((sum,l)=>sum+(l.borrowerId===id&&l.due?l.remaining:0),0);
}
function repayLoanFromCash(pi){
  if(online&&!isHost)return debtLoanOutstanding(pi);
  const p=game?.players[pi];
  if(!p||p.out)return 0;
  for(const l of debtLoanRecords()){
    if(l.borrowerId!==p.id||!l.due||l.remaining<=0)continue;
    const lender=game.players.find(x=>x.id===l.lenderId&&!x.out);
    if(!lender)continue;
    const paid=Math.min(Math.max(0,Math.floor(p.cash)),l.remaining,Math.floor(Number.MAX_SAFE_INTEGER-lender.cash));
    if(paid<=0)continue;
    chargeCash(p,paid,'Trả nợ cho '+lender.name);lender.cash+=paid;l.remaining-=paid;
    log(`🤝 ${p.name} trả ${debtLoanMoney(paid)} cho ${lender.name}${l.remaining?` · Còn nợ quá hạn ${debtLoanMoney(l.remaining)}`:''}.`);
  }
  if(game.loans)game.loans=game.loans.filter(l=>l.remaining>0);
  return debtLoanOutstanding(pi);
}
function collectDueLoans(pi){
  if((online&&!isHost)||!game?.started)return 0;
  const p=game.players[pi];
  if(!p||p.out)return 0;
  p.loanTurns=(p.loanTurns||0)+1;
  for(const l of debtLoanRecords()){
    if(l.borrowerId!==p.id||l.due||p.loanTurns<l.dueAt)continue;
    l.due=true;
    log(`🤝 Khoản vay của ${p.name} đến hạn: ${debtLoanMoney(l.remaining)}.`);
  }
  return repayLoanFromCash(pi);
}
function closeDebtLoansFor(pi){
  if((online&&!isHost)||!game?.loans)return;
  const id=game.players[pi]?.id;
  game.loans=game.loans.filter(l=>l.borrowerId!==id&&l.lenderId!==id);
}
function debtLoanEligible(q){
  const min=minimumDebtRescue(q.player);
  if(!Number.isSafeInteger(min)||min<1)return [];
  return game.players.flatMap((p,i)=>i!==q.player&&debtLoanHuman(p)&&!q.tried.includes(i)&&p.cash>=min?[i]:[]);
}
function debtLoanQuote(principal,rawRate,borrowerId){
  if(!Number.isSafeInteger(principal)||principal<1||typeof rawRate!=='string')return null;
  let rate=rawRate.trim().replace(',','.');
  if(rate.length>64||!/^\d+(?:\.\d+)?$/.test(rate))return null;
  let [whole,frac='']=rate.split('.');
  const denominator=100n*10n**BigInt(frac.length);
  const interest=(BigInt(principal)*BigInt(whole+frac)+denominator-1n)/denominator;
  const total=BigInt(principal)+interest;
  const committed=debtLoanRecords().reduce((sum,l)=>sum+(l.borrowerId===borrowerId?BigInt(l.remaining):0n),0n);
  if(total+committed>BigInt(Number.MAX_SAFE_INTEGER))return null;
  return {principal,rate,interest:Number(interest),total:Number(total)};
}
function setDebtLoanStage(q,stage){
  q.stage=stage;q.version++;
  q.endsAt=Math.min(q.deadline,Date.now()+DEBT_LOAN_STAGE_MS);
  q.durationMs=Math.max(1,q.endsAt-Date.now());
  scheduleHostMiniTimeout(q.durationMs,()=>debtLoanTimeout(q));
}

function startDebtLoan(pi){
  if((online&&!isHost)||!game?.started||game.pending||!debtLoanHuman(game.players[pi]))return false;
  const q={kind:'debt_loan',player:pi,target:null,tried:[],offer:null,version:0,
    token:`${Date.now().toString(36)}-${++debtLoanSeq}`,deadline:Date.now()+DEBT_LOAN_MAX_MS};
  if(!debtLoanEligible(q).length)return false;
  game.pending=q;game.phase='pending';
  setDebtLoanStage(q,'select');
  log(`🤝 ${game.players[pi].name} có thể mời người khác cho vay trước khi phá sản.`);
  // Caller owns the insolvency queue and renders the new state.
  return true;
}

function canUseDebtLoanPopup(q){
  const i=q.stage==='offer'?q.target:q.player;
  return game.players[i]?.id===myId;
}
function debtLoanStatus(q){
  const p=game.players[q.player],l=game.players[q.target];
  if(q.stage==='offer')return `🤝 Đang chờ ${l.name} ra đề nghị cho vay`;
  if(q.stage==='accept')return `🤝 Đang chờ ${p.name} xác nhận khoản vay`;
  return `🤝 ${p.name} đang tìm người cho vay`;
}
function completeDebtLoan(q,success){
  if(game.pending!==q)return;
  clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
  game.pending=null;
  game.phase='done';
  if(!success)log(`🤝 ${game.players[q.player].name} không có khoản vay được hai bên chấp nhận.`);
  finishDebtLoan(q.player,success);
}
function retryDebtLoan(q){
  if(game.pending!==q)return;
  q.target=null;q.offer=null;
  if(Date.now()>=q.deadline||!debtLoanEligible(q).length){completeDebtLoan(q,false);return}
  setDebtLoanStage(q,'select');render();persist();
}
function debtLoanTimeout(q){
  if(game?.pending!==q)return;
  if(q.stage==='select')completeDebtLoan(q,false);
  else retryDebtLoan(q);
}
function hostDebtLoanPending(message){
  const q=game?.pending;
  if((online&&!isHost)||q?.kind!=='debt_loan'||game.phase!=='pending'||q.token!==message?.data?.token||q.version!==message.data.version)return;
  const borrower=game.players[q.player],lender=game.players[q.target],data=message.data;
  const expected=q.stage==='offer'?lender:borrower;
  if(!debtLoanHuman(expected)||message.id!==expected.id)return;
  if(Date.now()>=q.endsAt){debtLoanTimeout(q);return}
  if(q.stage==='select'){
    if(message.action==='loan_stop'){completeDebtLoan(q,false);return}
    if(message.action!=='loan_pick'||!debtLoanEligible(q).includes(data.target))return;
    q.target=data.target;q.tried.push(data.target);
    log(`🤝 ${borrower.name} mời ${game.players[q.target].name} đề nghị cho vay.`);
    setDebtLoanStage(q,'offer');
  }else if(q.stage==='offer'){
    if(message.action==='loan_decline'){retryDebtLoan(q);return}
    if(message.action!=='loan_offer')return;
    const quote=debtLoanQuote(data.principal,data.rate,borrower.id);
    if(!quote||quote.principal<minimumDebtRescue(q.player)||quote.principal>lender.cash)return;
    q.offer=quote;
    setDebtLoanStage(q,'accept');
  }else if(q.stage==='accept'){
    if(message.action==='loan_decline'){retryDebtLoan(q);return}
    if(message.action!=='loan_accept')return;
    const offer=q.offer;
    if(!offer||!debtLoanHuman(lender)||offer.principal>lender.cash||offer.principal<minimumDebtRescue(q.player)
      ||!Number.isFinite(borrower.cash+offer.principal)||Math.abs(borrower.cash+offer.principal)>Number.MAX_SAFE_INTEGER){retryDebtLoan(q);return}
    chargeCash(lender,offer.principal,'Cho '+borrower.name+' vay');borrower.cash+=offer.principal;
    game.loans ||= [];
    game.loans.push({id:q.token,lenderId:lender.id,borrowerId:borrower.id,principal:offer.principal,
      rate:offer.rate,total:offer.total,remaining:offer.total,dueAt:(borrower.loanTurns||0)+DEBT_LOAN_TERM,due:false});
    log(`🤝 ${borrower.name} vay ${debtLoanMoney(offer.principal)} từ ${lender.name}, lãi ${offer.rate}%, phải trả ${debtLoanMoney(offer.total)} vào đầu lượt thứ 3 của mình.`);
    repayLoanFromCash(q.player);
    completeDebtLoan(q,true);return;
  }else return;
  render();persist();
}

window.debtLoanAct=(action)=>{
  const q=game?.pending;
  if(q?.kind!=='debt_loan'||!canUseDebtLoanPopup(q))return;
  const data={token:q.token,version:q.version};
  if(action==='loan_pick')data.target=Number($('#debtLoanTarget')?.value);
  if(action==='loan_offer'){
    data.principal=Number($('#debtLoanPrincipal')?.value);
    data.rate=$('#debtLoanRate')?.value||'';
  }
  submitPending(action,data);
};
window.previewDebtLoanQuote=()=>{
  const q=game?.pending;
  if(q?.kind!=='debt_loan'||q.stage!=='offer')return;
  const quote=debtLoanQuote(Number($('#debtLoanPrincipal').value),$('#debtLoanRate').value,game.players[q.player].id);
  const valid=!!quote&&quote.principal>=minimumDebtRescue(q.player)&&quote.principal<=game.players[q.target].cash;
  $('#debtLoanOffer').disabled=!valid;
  $('#debtLoanPreview').textContent=valid?`Tiền lãi: ${debtLoanMoney(quote.interest)} · Tổng phải trả: ${debtLoanMoney(quote.total)}`:'Nhập số tiền đủ cứu nợ, không vượt tiền bạn có, và lãi suất hợp lệ.';
};
function renderDebtLoan(q){
  if(!canUseDebtLoanPopup(q))return '';
  const borrower=game.players[q.player],lender=game.players[q.target];
  const min=minimumDebtRescue(q.player);
  const note='<small>Chỉ tiền trong game. Không ai phải cho vay hoặc chấp nhận.</small>';
  const timer=renderTimerHtml(q);
  if(q.stage==='select'){
    const opts=debtLoanEligible(q).map(i=>`<option value="${i}">${esc(game.players[i].name)}</option>`).join('');
    return `<div class="debt-loan-shop"><p>Cần ít nhất <b>${debtLoanMoney(min)}</b> để vượt qua khoản nợ hiện tại.</p>
      <label for="debtLoanTarget">Mời người cho vay</label><select id="debtLoanTarget">${opts}</select>${note}
      <div class="debt-loan-buttons"><button type="button" onclick="window.debtLoanAct('loan_stop')">Không vay</button>
      <button type="button" class="primary" onclick="window.debtLoanAct('loan_pick')" ${opts?'':'disabled'}>Mời cho vay</button></div>${timer}</div>`;
  }
  if(q.stage==='offer'){
    const unit=usesLegacyMoney()?'đồng game':'triệu ₫ tiền game';
    return `<div class="debt-loan-shop"><p>${esc(borrower.name)} cần ít nhất ${debtLoanMoney(min)}. Bạn có ${debtLoanMoney(lender.cash)}.</p>
      <div class="debt-loan-fields"><label>Tiền cho vay (${unit})<input id="debtLoanPrincipal" type="number" inputmode="numeric" value="${min}" min="${min}" max="${lender.cash}" step="1" oninput="window.previewDebtLoanQuote()"></label>
      <label>Lãi đơn (%)<input id="debtLoanRate" type="text" inputmode="decimal" value="0" maxlength="64" oninput="window.previewDebtLoanQuote()"></label></div>
      <small>Lãi làm tròn lên tới một đơn vị tiền game. Thu tự động vào đầu lượt thứ 3 của người vay.</small>
      <p id="debtLoanPreview" aria-live="polite">Tiền lãi: ${debtLoanMoney(0)} · Tổng phải trả: ${debtLoanMoney(min)}</p>
      <div class="debt-loan-buttons"><button type="button" onclick="window.debtLoanAct('loan_decline')">Không cho vay</button>
      <button type="button" class="primary" id="debtLoanOffer" onclick="window.debtLoanAct('loan_offer')">Gửi đề nghị</button></div>${timer}</div>`;
  }
  const o=q.offer;
  return `<div class="debt-loan-shop"><p>${esc(lender.name)} đề nghị cho bạn vay.</p>
    <dl class="debt-loan-terms"><div><dt>Tiền nhận</dt><dd>${debtLoanMoney(o.principal)}</dd></div>
    <div><dt>Lãi đơn ${esc(o.rate)}%</dt><dd>${debtLoanMoney(o.interest)}</dd></div>
    <div><dt>Tổng phải trả</dt><dd><b>${debtLoanMoney(o.total)}</b></dd></div></dl>
    <small>Thu tự động vào đầu lượt thứ 3 của bạn.</small>${note}
    <div class="debt-loan-buttons"><button type="button" onclick="window.debtLoanAct('loan_decline')">Từ chối</button>
    <button type="button" class="primary" onclick="window.debtLoanAct('loan_accept')">Đồng ý vay</button></div>${timer}</div>`;
}
function debtLoanTag(p){
  const loans=debtLoanRecords().filter(l=>l.borrowerId===p.id&&l.remaining>0);
  if(!loans.length)return '';
  const due=loans.some(l=>l.due), soonest=Math.min(...loans.map(l=>l.dueAt-(p.loanTurns||0)));
  const total=loans.reduce((sum,l)=>sum+l.remaining,0);
  return `<span class="status-pill">🤝 Nợ ${debtLoanMoney(total)} · ${due?'Có nợ đến hạn':`Còn ${soonest} lượt`}</span>`;
}
function renderLoanLedger(){
  const assets=$('#assets');
  if(!assets||!game?.players.some(p=>p.id===myId))return;
  const mine=debtLoanRecords().filter(l=>l.remaining>0&&(l.borrowerId===myId||l.lenderId===myId));
  if(!mine.length)return;
  const rows=mine.map(l=>{
    const borrowing=l.borrowerId===myId;
    const borrower=game.players.find(p=>p.id===l.borrowerId);
    const peer=game.players.find(p=>p.id===(borrowing?l.lenderId:l.borrowerId));
    const term=l.due?'Đã đến hạn':`Còn ${Math.max(0,l.dueAt-(borrower?.loanTurns||0))} lượt của người vay`;
    return `<li><b>${borrowing?'Vay từ':'Cho vay'} ${esc(peer?.name||'Người chơi')}</b><span>Còn ${debtLoanMoney(l.remaining)} · Lãi ${esc(l.rate)}% · ${term}</span></li>`;
  }).join('');
  assets.insertAdjacentHTML('beforeend',`<section class="debt-loan-ledger"><h4>Khoản vay</h4><ul>${rows}</ul></section>`);
}
