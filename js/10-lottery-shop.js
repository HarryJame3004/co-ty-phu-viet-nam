// Vé số chỉ dùng tiền trong ván. Người chủ phòng rút và xử lý một lần cho mỗi lần ghé.
const LOTTERY_TICKETS=[
  {price:1,name:'Vé rẻ',theme:'envelope',themeName:'Bao lì xì',art:'🧧'},
  {price:2,name:'Vé vừa',theme:'stamp',themeName:'Tem chợ Tết',art:'🏮'},
  {price:4,name:'Vé đắt',theme:'box',themeName:'Hộp rồng vàng',art:'🐉'}
];
const LEGACY_LOTTERY_TICKETS=LOTTERY_TICKETS.map((t,i)=>i===2?{...t,price:3}:t);
const lotteryTickets=q=>q?.ticketSchedule===2?LOTTERY_TICKETS:LEGACY_LOTTERY_TICKETS;
const LOTTERY_BUCKETS=1_000_000;
const LOTTERY_PRIZES=[
  {buckets:1,fixed:2000,label:'Giải đặc biệt'},
  {buckets:70000,multiplier:4,label:'Giải nhì'},
  {buckets:200000,multiplier:2,label:'Giải ba'},
  {buckets:729999,multiplier:0,label:'Không trúng'}
];
const LOTTERY_WAIT_MS=20000;
let visitLotterySeq=0,lastLotteryNotice=null;

function lotteryResult(random=Math.random()){
  let left=Math.floor(random*LOTTERY_BUCKETS);
  for(const prize of LOTTERY_PRIZES){
    if(left<prize.buckets)return prize;
    left-=prize.buckets;
  }
  return LOTTERY_PRIZES.at(-1);
}
function lotteryPayout(prize,ticket){return prize.fixed??ticket.price*prize.multiplier;}
function startLotteryVisit(pi){
  if(!game?.started||(online&&!isHost)||!['rolling','done'].includes(game.phase)||game.pending
     ||game.turn!==pi||activeBoard()[game.players[pi]?.pos]?.[1]!=='lottery')return;
  const player=game.players[pi];
  if(!player||player.out)return;
  if(player.isBot||!player.human){
    log(`🎟️ ${player.name} ghé cửa hàng vé số và bỏ qua.`);
    return;
  }
  const q={kind:'lottery',stage:'choose',player:pi,ticketSchedule:2,token:`${Date.now().toString(36)}-${++visitLotterySeq}`,
    durationMs:LOTTERY_WAIT_MS,endsAt:Date.now()+LOTTERY_WAIT_MS};
  game.pending=q;
  game.phase='pending';
  log(`🎟️ ${player.name} ghé Cửa hàng vé số.`);
  scheduleHostMiniTimeout(LOTTERY_WAIT_MS,()=>finishLotteryVisit(q,null,true));
}
function hostLotteryPending(msg){
  const q=game?.pending, player=game?.players[q?.player];
  if((online&&!isHost)||q?.kind!=='lottery'||game.phase!=='pending'||game.turn!==q.player
    ||player?.id!==msg?.id||q.token!==msg?.data?.token||!['lottery_buy','lottery_skip'].includes(msg.action))return;
  if(Date.now()>=q.endsAt){finishLotteryVisit(q,null,true);return}
  if(msg.action==='lottery_skip'){finishLotteryVisit(q,null,false);return}
  const ticket=lotteryTickets(q).find(t=>t.price===msg.data.price);
  if(!ticket||player.out||ticket.price>player.cash)return;
  finishLotteryVisit(q,ticket,false);
}
function finishLotteryVisit(q,ticket,timedOut=false){
  if((online&&!isHost)||game?.pending!==q||q?.kind!=='lottery'||game.phase!=='pending'||game.turn!==q.player)return;
  const player=game.players[q.player];
  game.pending=null;
  game.phase='done';
  clearTimeout(hostMiniTimeout);hostMiniTimeout=null;
  if(ticket){
    const prize=lotteryResult();
    const payout=lotteryPayout(prize,ticket);
    chargeCash(player,ticket.price,'Mua vé số '+ticket.name);player.cash+=payout;
    const net=payout-ticket.price;
    game.lastLottery={token:q.token,playerId:player.id,price:ticket.price,payout,label:prize.label,round:game.round,theme:ticket.theme};
    log(payout
      ?`🎟️ ${player.name} trúng ${prize.label.toLowerCase()}: nhận ${formatMoney(payout)}, lãi ${formatMoney(net)} sau giá vé.`
      :`🎟️ ${player.name} không trúng, mất ${formatMoney(ticket.price)} tiền vé.`);
    sfx(payout?'bonus':'cash');
  }else{
    log(timedOut?`🎟️ ${player.name} không mua vé trước khi hết giờ.`:`🎟️ ${player.name} bỏ qua mua vé.`);
  }
  render();persist();
}
function canUseLotteryPopup(q){
  return game?.players[q?.player]?.id===myId&&!game.players[q.player].isBot;
}
window.pickLotteryTicket=(price=null)=>{
  const q=game?.pending;
  if(q?.kind!=='lottery'||!canUseLotteryPopup(q))return;
  submitPending(price===null?'lottery_skip':'lottery_buy',{token:q.token,price});
};
function renderLotteryShop(q){
  if(!canUseLotteryPopup(q))return '';
  const p=game.players[q.player];
  const [jackpot,second,third,noPrize]=LOTTERY_PRIZES;
  const percent=p=>moneyDigits.format(p.buckets/LOTTERY_BUCKETS*100)+'%';
  return `<div class="lottery-shop">
    <p class="lottery-intro">Mỗi lần ghé mua tối đa một vé. Chỉ dùng tiền trong game, không đổi ra tiền thật.</p>
    <p class="lottery-odds">Đặc biệt ${formatMoney(jackpot.fixed)} <span>(${jackpot.buckets} / ${moneyDigits.format(LOTTERY_BUCKETS)})</span><br>Nhì ${percent(second)} · Ba ${percent(third)} · Không trúng ≈ ${percent(noPrize)}</p>
    <div class="lottery-tickets">${lotteryTickets(q).map(({price,name,themeName,art})=>`<section class="lottery-ticket" aria-label="${name}">
      <div><b><span class="lottery-ticket-art" aria-hidden="true">${art}</span> ${name} <span>${formatMoney(price)}</span></b>
      <small>${themeName}</small>
      <small>Nhì ${formatMoney(lotteryPayout(second,{price}))} · Ba ${formatMoney(lotteryPayout(third,{price}))}</small></div>
      <button class="primary" type="button" onclick="window.pickLotteryTicket(${price})" ${p.cash<price?'disabled':''} aria-label="Mua vé ${formatMoney(price)}">${p.cash<price?'Không đủ':'Mua vé'}</button>
    </section>`).join('')}</div>
    <p class="lottery-balance">Bạn có <b>${formatMoney(p.cash)}</b>. Tiền thưởng chưa trừ giá vé.</p>
    ${renderTimerHtml(q)}
    <button class="lottery-skip" type="button" onclick="window.pickLotteryTicket()">Bỏ qua</button>
  </div>`;
}
// Opening the wrapper is local presentation only. The host already drew once
// and settled the ticket. It cannot reroll or charge again.
function showLotteryReceipt(result,ticket){
  const bits=ticket.theme==='stamp'?['🌼','🏮','⭐']:
    ticket.theme==='box'?['🐉','🪙','🎁']:[ticket.art];
  const actions=ticket.theme==='stamp'?['Cào tem Hoa mai','Cào tem Đèn lồng','Cào tem Ngôi sao']:
    ticket.theme==='box'?['Mở khóa Rồng','Mở khóa Đồng xu','Mở khóa Quà Tết']:['Bóc phong bao'];
  const resultHtml=`<strong>${result.payout?'Trúng '+esc(result.label.toLowerCase())+'!':'Vé chưa trúng'}</strong>
    <p>${result.payout?'Nhận '+formatMoney(result.payout)+' · Lãi '+formatMoney(result.payout-result.price)+' sau giá vé.':'Đã trả '+formatMoney(result.price)+' tiền vé. Không bị trừ thêm.'}</p>`;
  showModal(`<section class="lottery-receipt lottery-receipt-${ticket.theme}">
    <div class="lottery-receipt-top"><span aria-hidden="true">${ticket.art}</span><div><small>QUẦY VÉ TẾT</small><h2>${ticket.themeName}</h2></div></div>
    <p>${ticket.name} · Đã trả ${formatMoney(result.price)}.</p>
    <div class="lottery-reveal-choices">${bits.map((symbol,i)=>`<button type="button" class="lottery-seal" aria-label="${actions[i]}"><span aria-hidden="true">${symbol}</span>${actions[i]}</button>`).join('')}</div>
    <p class="lottery-reveal-hint">${bits.length===1?'Bấm bóc để xem kết quả.':'Chọn một ô để mở. Ô nào cũng mở cùng kết quả đã quay cho vé.'}</p>
    <div class="lottery-reveal-result" role="status" aria-live="polite" hidden></div>
    <button type="button" class="lottery-reveal-done primary" hidden>Tiếp tục</button>
  </section>`);
  const receipt=$('#dialog .lottery-receipt'),choices=receipt.querySelector('.lottery-reveal-choices');
  const status=receipt.querySelector('.lottery-reveal-result'),done=receipt.querySelector('.lottery-reveal-done');
  receipt.classList.toggle('lottery-won',result.payout>0);
  done.onclick=closeModal;
  choices.addEventListener('click',e=>{
    const select=e.target.closest('button.lottery-seal');
    if(!select||!choices.contains(select)||!status.hidden)return;
    choices.hidden=true;
    receipt.querySelector('.lottery-reveal-hint').hidden=true;
    status.hidden=false;status.innerHTML=resultHtml;
    done.hidden=false;done.focus({preventScroll:true});
  });
  choices.querySelector('button')?.focus({preventScroll:true});
}
function renderLotteryNotice(){
  const result=game?.lastLottery;
  const canReveal=game?.started&&result&&result.playerId===myId&&result.round===game.round&&
    current()?.id===myId&&game.phase==='done'&&!game.pending&&game.winner===null&&!$('#pendingBox').open;
  if(!canReveal&&$('#dialog .lottery-receipt')&&!$('#modal').classList.contains('hidden'))closeModal();
  if(!result||result.playerId!==myId||result.token===lastLotteryNotice)return;
  lastLotteryNotice=result.token;
  const ticket=LOTTERY_TICKETS.find(t=>t.theme===result.theme);
  if(ticket&&canReveal&&$('#modal').classList.contains('hidden')){
    showLotteryReceipt(result,ticket);return;
  }
  toast(result.payout
    ?`🎟️ Trúng ${result.label.toLowerCase()}: nhận ${formatMoney(result.payout)}, lãi ${formatMoney(result.payout-result.price)} sau giá vé.`
    :`🎟️ Không trúng. Mất ${formatMoney(result.price)} tiền vé.`);
}
