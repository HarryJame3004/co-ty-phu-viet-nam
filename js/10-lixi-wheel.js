// Thẻ Cơ hội: cả bàn xem cùng kết quả, chỉ chủ phòng chốt tiền một lần.
const LIXI_AMOUNTS=[5,10,15];
const LIXI_WAIT_MS=15000,LIXI_SPIN_MS=2600,LIXI_RESULT_MS=2800;
let lixiSeq=0,lixiRequest='';
function lixiFace(slot){
  if(!Number.isInteger(slot)||slot<0||slot>=6)return null;
  return {receive:slot%2===0,amount:LIXI_AMOUNTS[Math.floor(slot/2)]};
}
function startLixi(pi){
  if((online&&!isHost)||!game?.started||game.winner!==null||game.pending||game.turn!==pi||game.players[pi]?.out)return;
  const p=game.players[pi];
  if(!p)return;
  const durationMs=p.isBot||!p.human?900:LIXI_WAIT_MS;
  const q={kind:'lixi',stage:'waiting',token:`${Date.now().toString(36)}-${++lixiSeq}`,player:pi,durationMs,endsAt:Date.now()+durationMs};
  game.pending=q;game.phase='pending';
  scheduleHostMiniTimeout(durationMs,()=>spinLixi(q));
  render();persist();
}
function canSpinLixi(q){
  return q?.stage==='waiting'&&game?.players[q.player]?.id===myId&&!game.players[q.player].out&&game.players[q.player].human&&!game.players[q.player].isBot;
}
window.requestLixiSpin=()=>{
  const q=game?.pending;
  if(q?.kind!=='lixi'||!canSpinLixi(q)||lixiRequest===q.token)return;
  lixiRequest=q.token;
  submitPending('lixi_spin',{token:q.token});
  // Guest waits for the authoritative snapshot. Repeated taps must not send extra requests.
  renderPendingPopup();
};
function hostLixiPending(msg){
  const q=game?.pending,p=game?.players[q?.player];
  if((online&&!isHost)||q?.kind!=='lixi'||q.stage!=='waiting'||p?.out||!p?.human||p.isBot||
     msg?.action!=='lixi_spin'||msg.id!==p.id||msg.data?.token!==q.token)return;
  spinLixi(q);
}
function spinLixi(q){
  if((online&&!isHost)||game?.pending!==q||q.stage!=='waiting')return;
  q.stage='spinning';
  q.slot=Math.floor(Math.random()*6);
  q.durationMs=LIXI_SPIN_MS;
  q.endsAt=Date.now()+LIXI_SPIN_MS;
  scheduleHostMiniTimeout(LIXI_SPIN_MS,()=>finishLixi(q));
  render();persist();
}
function finishLixi(q){
  if((online&&!isHost)||game?.pending!==q||q.stage!=='spinning')return;
  const face=lixiFace(q.slot),drawer=game.players[q.player];
  if(!face||!drawer)return;
  const others=game.players.flatMap((p,i)=>i!==q.player&&!p.out?[{p,i}]:[]);
  const available=p=>Math.max(0,Math.floor(p.cash));
  const budget=others.length?Math.min(face.amount,Math.floor(available(drawer)/others.length)):0;
  const transfers=others.map(({p,i})=>({i,amount:face.receive?Math.min(face.amount,available(p)):budget}));
  const total=transfers.reduce((s,x)=>s+x.amount,0);
  for(const {i,amount} of transfers){
    if(face.receive)chargeCash(game.players[i],amount,'Lì xì cho '+drawer.name);
    else game.players[i].cash+=amount;
  }
  if(face.receive)drawer.cash+=total;else chargeCash(drawer,total,'Lì xì cả phòng');
  q.stage='result';q.total=total;q.transfers=transfers;
  q.durationMs=LIXI_RESULT_MS;q.endsAt=Date.now()+LIXI_RESULT_MS;
  log(`🧧 ${drawer.name} ${face.receive?'nhận':'gửi'} tổng ${formatMoney(total)} tiền lì xì (mức quay ${formatMoney(face.amount)}/người).`);
  if(total>0)sfx('bonus');
  scheduleHostMiniTimeout(LIXI_RESULT_MS,()=>{
    if(game?.pending!==q||q.stage!=='result')return;
    game.pending=null;game.phase='done';render();persist();
  });
  render();persist();
}
function renderLixi(q){
  const p=game.players[q.player];
  const face=lixiFace(q.slot);
  const angle=face?1080-q.slot*60:0;
  const settled=q.stage==='result'&&face;
  const live=settled?face.receive?'Nhận lì xì':'Phải lì xì':q.stage==='spinning'?'Đang quay…':'Nhận hay lì xì?';
  const people=settled?(q.transfers||[]).filter(x=>x.amount>0):[];
  const cap=settled&&(q.transfers||[]).some(x=>x.amount<face.amount);
  return `<div class="lixi-game">
    <div class="lixi-graphic" aria-hidden="true"><div class="lixi-pointer"></div>
      <div class="lixi-wheel" style="--lixi-angle:${angle}deg">
      ${Array.from({length:6},(_,i)=>{const opt=lixiFace(i);return `<span style="--lixi-slice:${i*60}deg"><b>${opt.receive?'Nhận':'Gửi'}<small>${formatMoney(opt.amount,{compact:true})}</small></b></span>`;}).join('')}
      </div><span class="lixi-center">🧧</span>
    </div>
    <div class="lixi-content"><p class="lixi-status" aria-live="polite"><strong>${live}</strong>${settled?` · ${formatMoney(face.amount)}/người`:''}</p>
    ${settled
      ?`<p><b>${esc(p?.name||'Người quay')}</b> ${face.receive?'đã nhận':'đã gửi'} tổng <b>${formatMoney(q.total)}</b>.</p>
        ${people.length?`<p class="small lixi-details">${people.map(x=>`${esc(game.players[x.i]?.name||'Người chơi')}: ${formatMoney(x.amount)}`).join(' · ')}</p>`:''}
        ${cap?'<p class="small">Lì xì giới hạn theo số dư, không ai bị âm tiền.</p>':!(q.transfers||[]).length?'<p class="small">Không có người chơi khác để lì xì.</p>':''}`
      :q.stage==='spinning'?'<p>Cả bàn đang xem cùng một kết quả.</p>'
      :`<p><b>${esc(p?.name||'Người chơi')}</b> quay. Mỗi người lì xì hoặc được lì xì 5, 10 hay 15 triệu tiền game.</p>${renderTimerHtml(q)}
        ${canSpinLixi(q)?`<button type="button" class="green lixi-spin" ${lixiRequest===q.token?'disabled':''} onclick="window.requestLixiSpin()">Quay lì xì</button>`:'<p class="small">Đang chờ người rút thẻ quay.</p>'}`}
    </div>
  </div>`;
}
function syncLixiAnimation(q,content){
  const wheel=content.querySelector('.lixi-wheel');
  if(!wheel)return;
  if(q.stage==='result'){wheel.style.transform='rotate(var(--lixi-angle))';return}
  if(q.stage!=='spinning'||wheel.dataset.played)return;
  wheel.dataset.played='1';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!wheel.animate)return;
  const animation=wheel.animate([{transform:'rotate(0deg)'},{transform:'rotate(var(--lixi-angle))'}],{
    duration:LIXI_SPIN_MS,easing:'cubic-bezier(.13,.66,.18,1)',fill:'forwards'
  });
  animation.currentTime=Math.min(LIXI_SPIN_MS,Math.max(0,LIXI_SPIN_MS-(q.endsAt-Date.now())));
}
