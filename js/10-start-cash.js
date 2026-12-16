// Vòng quay vốn: chủ ván chọn người quay và chốt kết quả đúng một lần.
const STARTING_CASH_VALUES=Array.from({length:11},(_,i)=>500+i*50);
const PRIOR_LOW_CASH=[50,75,100,125,150,175,200];
const LEGACY_STARTING_CASH=Array.from({length:11},(_,i)=>1000+i*100);
function startingCashValues(state=game){
  const spin=state?.startingCash;
  if(!spin)return STARTING_CASH_VALUES;
  if(spin.choices?.length===PRIOR_LOW_CASH.length&&PRIOR_LOW_CASH.every((v,i)=>spin.choices[i]===v))return PRIOR_LOW_CASH;
  return usesMarketPrices(state)?STARTING_CASH_VALUES:LEGACY_STARTING_CASH;
}
function startingCashGradient(values){
  const step=360/values.length;
  const colors=['#f5ebd5','#dce9de'];
  const stops=values.map((_,i)=>`${i===values.length-1?'#e7d6aa':colors[i%2]} ${i*step}deg ${(i+1)*step}deg`);
  return `conic-gradient(from ${-step/2}deg,${stops.join(',')})`;
}
const STARTING_CASH_WAIT_MS=20000;
const STARTING_CASH_SPIN_MS=1650;
let startingCashTimer=null,startingCashSeq=0,startingCashRequested=null,startingCashReceipt=null;

function startingCashWaiting(){return game?.phase==='starting_cash';}
function startingCashLabel(p){return !game.started||startingCashWaiting()?'…':`${formatMoney(p.cash)}`;}
function startingCashStatus(){
  const setup=game.startingCash;
  if(setup.status==='spinning')return '🎡 Đang quay vốn khởi đầu cho cả bàn…';
  const player=game.players.find(p=>p.id===setup.playerId);
  return player?.id===myId?'🎡 Bạn được chọn quay vốn cho cả bàn!':`🎡 Đang chờ ${player?.name||'vòng quay tự động'} quay vốn…`;
}
function beginStartingCash(){
  if(!game?.started||game.startingCash||(online&&!isHost))return;
  clearTimeout(startingCashTimer);
  const state=game;
  const humans=state.players.filter(p=>p.human&&!p.isBot&&!p.out);
  const selected=humans.length?humans[Math.floor(Math.random()*humans.length)]:null;
  const token=Date.now().toString(36)+'-'+(++startingCashSeq).toString(36);
  state.phase='starting_cash';
  state.startingCash={token,playerId:selected?.id??null,status:'waiting',amount:null,choices:[...STARTING_CASH_VALUES]};
  startingCashTimer=setTimeout(()=>{
    if(game!==state)return;
    settleStartingCashSpin(null,token,true);
  },selected?STARTING_CASH_WAIT_MS:0);
}

function requestStartingCashSpin(){
  const setup=game?.startingCash;
  if(!startingCashWaiting()||setup?.status!=='waiting'||setup.playerId!==myId||startingCashRequested===setup.token)return;
  startingCashRequested=setup.token;
  if(online&&!isHost){
    sendNet({type:'action',action:'spinstart',id:myId,value:setup.token});
    renderStartingCash();
  }else settleStartingCashSpin(myId,setup.token);
}

function settleStartingCashSpin(playerId,token,automatic=false){
  const state=game,setup=state?.startingCash;
  if((online&&!isHost)||!startingCashWaiting()||setup?.token!==token||setup.status!=='waiting')return;
  if(!automatic&&(setup.playerId!==playerId||!state.players.some(p=>p.id===playerId&&p.human&&!p.isBot&&!p.out)))return;
  clearTimeout(startingCashTimer);
  setup.status='spinning';
  const values=startingCashValues();
  setup.amount=values[Math.floor(Math.random()*values.length)];
  setup.automatic=automatic;
  startingCashTimer=setTimeout(async()=>{
    if(game!==state||state.startingCash!==setup||!startingCashWaiting()||setup.status!=='spinning')return;
    startingCashTimer=null;
    for(const p of state.players)p.cash=setup.amount;
    setup.status='done';
    state.phase='roll';
    log(`🎡 ${automatic?'Vòng quay tự động':(state.players.find(p=>p.id===setup.playerId)?.name||'Vòng quay')} chốt vốn: mỗi người bắt đầu với ${formatMoney(setup.amount)}.`);
    if(usesModernCharacterSkills(state)&&skillV2MaybeBegin(state,current()))await skillV2Event('turnStart',current(),{dest:current().pos});
    if(game===state){render();persist();}
  },STARTING_CASH_SPIN_MS);
  render();persist();
}

function startingCashStateIsOlder(next,previous=game){
  const incoming=next?.startingCash,current=previous?.startingCash;
  const order={waiting:0,spinning:1,done:2};
  return !!incoming&&incoming.token===current?.token&&order[incoming.status]<order[current.status];
}

function renderStartingCash(){
  const setup=game?.startingCash;
  const status=$('#status');
  if(startingCashWaiting())status?.setAttribute('aria-live','polite');
  else status?.removeAttribute('aria-live');
  let box=$('#startingCashDialog');
  const values=startingCashValues();
  if(!startingCashWaiting()||setup?.playerId!==myId){
    if(box)box.remove();
    if(setup?.status==='done'&&startingCashReceipt!==setup.token){
      startingCashReceipt=setup.token;
      toast(`Vốn đầu ván: ${formatMoney(setup.amount)} mỗi người.`);
    }
    return;
  }
  if(box?.dataset.token!==setup.token){
    box?.remove();
    box=document.createElement('dialog');
    box.id='startingCashDialog';box.dataset.token=setup.token;
    box.setAttribute('aria-labelledby','startingCashTitle');
    box.setAttribute('aria-describedby','startingCashHelp');
    box.addEventListener('cancel',e=>e.preventDefault());
    box.innerHTML=`<span class="start-cash-kicker">KHỞI ĐẦU VÁN</span>
      <h2 id="startingCashTitle">Quay vốn đầu ván</h2>
      <p id="startingCashHelp">Bạn được chọn quay. Cả bàn nhận cùng một mức vốn từ ${formatMoney(values[0])} đến ${formatMoney(values.at(-1))}.</p>
      <div class="start-cash-graphic" aria-hidden="true"><div class="start-cash-pointer"></div><div class="start-cash-wheel" style="background:${startingCashGradient(values)}">
        ${values.map((amount,i)=>`<span class="start-cash-segment" style="--slice:${(i*360/values.length).toFixed(4)}deg"><b>${moneyDigits.format(amount)}</b></span>`).join('')}
        </div><span class="start-cash-center">tr</span>
      </div>
      <p class="start-cash-result" aria-live="polite">Nếu bạn bận, game tự quay sau 20 giây.</p>
      <button class="primary start-cash-spin" type="button">Quay vốn cho cả bàn</button>`;
    box.querySelector('button').onclick=requestStartingCashSpin;
    document.body.append(box);
    if(typeof box.showModal==='function')box.showModal();else box.setAttribute('open','');
  }
  let button=box.querySelector('.start-cash-spin'),result=box.querySelector('.start-cash-result');
  button.disabled=startingCashRequested===setup.token||setup.status!=='waiting';
  if(setup.status==='spinning'){
    button.textContent='Đang quay…';
    result.textContent='Đang chọn mức vốn chung cho cả bàn…';
    const wheel=box.querySelector('.start-cash-wheel');
    if(!wheel.classList.contains('is-spinning')){
      const slot=values.indexOf(setup.amount);
      wheel.style.setProperty('--end-angle',`${1080-slot*360/values.length}deg`);
      requestAnimationFrame(()=>requestAnimationFrame(()=>wheel.classList.add('is-spinning')));
    }
  }else if(button.disabled){
    button.textContent='Đã gửi yêu cầu';
    result.textContent='Đang chờ chủ phòng chốt kết quả.';
  }
}
