// Vé số chỉ dùng tiền trong ván. Người chủ phòng rút và xử lý một lần cho mỗi lần ghé.
const LOTTERY_TICKETS=[
  {price:1,name:'Vé rẻ'},
  {price:2,name:'Vé vừa'},
  {price:4,name:'Vé đắt'}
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
    game.lastLottery={token:q.token,playerId:player.id,price:ticket.price,payout,label:prize.label};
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
    <div class="lottery-tickets">${lotteryTickets(q).map(({price,name})=>`<section class="lottery-ticket" aria-label="${name}">
      <div><b>${name} <span>${formatMoney(price)}</span></b>
      <small>Nhì ${formatMoney(lotteryPayout(second,{price}))} · Ba ${formatMoney(lotteryPayout(third,{price}))}</small></div>
      <button class="primary" type="button" onclick="window.pickLotteryTicket(${price})" ${p.cash<price?'disabled':''} aria-label="Mua vé ${formatMoney(price)}">${p.cash<price?'Không đủ':'Mua vé'}</button>
    </section>`).join('')}</div>
    <p class="lottery-balance">Bạn có <b>${formatMoney(p.cash)}</b>. Tiền thưởng chưa trừ giá vé.</p>
    ${renderTimerHtml(q)}
    <button class="lottery-skip" type="button" onclick="window.pickLotteryTicket()">Bỏ qua</button>
  </div>`;
}
function renderLotteryNotice(){
  const result=game?.lastLottery;
  if(!result||result.playerId!==myId||result.token===lastLotteryNotice)return;
  lastLotteryNotice=result.token;
  toast(result.payout
    ?`🎟️ Trúng ${result.label.toLowerCase()}: nhận ${formatMoney(result.payout)}, lãi ${formatMoney(result.payout-result.price)} sau giá vé.`
    :`🎟️ Không trúng. Mất ${formatMoney(result.price)} tiền vé.`);
}
