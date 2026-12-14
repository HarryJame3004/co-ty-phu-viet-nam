/* Two optional neighborhood activities. No entry cost or loss; money stays in the game. */
const FUN_WRAP_ITEMS=['🍃 Lá dong','🍚 Gạo nếp','🫘 Nhân đậu'];
const FUN_WAIT_MS=18000;
let funSerial=0,funSecret=null,lastNeighborhoodNotice='';
function funGiftTarget(pi){
  return game.players.map((p,i)=>({p,i})).filter(({p,i})=>i!==pi&&!p.out)
    .sort((a,b)=>a.p.cash-b.p.cash||a.i-b.i)[0]?.i??null;
}
function funAllowed(q){
  return game?.players[q?.player]?.id===myId&&!game.players[q.player].isBot;
}
function startNeighborhoodFun(fun,pi){
  const p=game?.players[pi];
  if(!p||p.out||game.turn!==pi||game.pending||(online&&!isHost))return;
  const q={kind:'neighborhood',fun,player:pi,token:`${Date.now()}-${++funSerial}`,stage:fun==='wrap'?'look':'give',step:0};
  if(fun==='wrap'){
    q.pattern=Array.from({length:3},()=>Math.floor(Math.random()*FUN_WRAP_ITEMS.length));
    funSecret={token:q.token,pattern:q.pattern.slice()};
  }else q.friend=funGiftTarget(pi);
  game.pending=q;game.phase='pending';
  if(p.isBot){
    finishNeighborhood(q,fun==='wrap'?(Math.random()<.75?'win':'miss'):(q.friend===null?'keep':'share'));
    return;
  }
  armNeighborhood(q);
}
function armNeighborhood(q){
  q.endsAt=Date.now()+FUN_WAIT_MS;q.durationMs=FUN_WAIT_MS;
  scheduleHostMiniTimeout(FUN_WAIT_MS,()=>finishNeighborhood(q,'timeout'));
  render();persist();
}
function finishNeighborhood(q,result){
  if((online&&!isHost)||game?.pending!==q||game.turn!==q.player||q.kind!=='neighborhood')return;
  const p=game.players[q.player],friend=game.players[q.friend];
  clearTimeout(hostMiniTimeout);hostMiniTimeout=null;funSecret=null;
  game.pending=null;game.phase='done';
  let note;
  if(result==='win'){p.cash+=28;note=`Gói bánh đúng thứ tự, nhận ${formatMoney(28)}.`;}
  else if(result==='keep'){p.cash+=24;note=`Nhận ${formatMoney(24)} tiền bán hàng.`;}
  else if(result==='share'&&friend&&!friend.out){
    p.cash+=18;friend.cash+=12;note=`Chia quà chợ nổi: nhận ${formatMoney(18)}, ${friend.name} nhận ${formatMoney(12)}.`;
  }else if(result==='miss')note='Gói nhầm thứ tự: không nhận thưởng, không mất tiền.';
  else note=result==='timeout'?'Hết giờ, bỏ qua trò, không mất tiền.':'Bỏ qua trò, không mất tiền.';
  log(`🪷 ${p.name}: ${note}`);
  game.lastNeighborhood={token:q.token,playerId:p.id,note};
  render();persist();
}
function hostNeighborhoodPending(msg){
  const q=game?.pending,d=msg.data;
  if((online&&!isHost)||q?.kind!=='neighborhood'||game.phase!=='pending'||game.turn!==q.player||
     game.players[q.player]?.out||game.players[q.player]?.id!==msg.id||d?.token!==q.token||
     d.stage!==q.stage||d.step!==q.step)return;
  if(Date.now()>=q.endsAt){finishNeighborhood(q,'timeout');return;}
  if(msg.action==='neighborhood_skip'){finishNeighborhood(q,'skip');return;}
  if(msg.action!=='neighborhood_pick')return;
  if(q.stage==='give'){
    if(d.pick==='keep'||(d.pick==='share'&&q.friend!==null&&!game.players[q.friend]?.out))finishNeighborhood(q,d.pick);
  }else if(q.stage==='look'&&d.pick==='ready'){
    delete q.pattern;q.stage='wrap';armNeighborhood(q);
  }else if(q.stage==='wrap'&&Number.isInteger(d.pick)&&d.pick>=0&&d.pick<FUN_WRAP_ITEMS.length&&funSecret?.token===q.token){
    if(d.pick!==funSecret.pattern[q.step]){finishNeighborhood(q,'miss');return;}
    q.step++;
    if(q.step===funSecret.pattern.length)finishNeighborhood(q,'win');
    else{render();persist();}
  }
}
window.neighborhoodChoice=(pick=null)=>{
  const q=game?.pending;
  if(q?.kind==='neighborhood'&&funAllowed(q)){
    submitPending(pick===null?'neighborhood_skip':'neighborhood_pick',{token:q.token,stage:q.stage,step:q.step,pick});
  }
};
function renderNeighborhoodNotice(){
  const receipt=game?.lastNeighborhood;
  if(!receipt||receipt.playerId!==myId||receipt.token===lastNeighborhoodNotice)return;
  lastNeighborhoodNotice=receipt.token;toast(receipt.note);
}
function neighborhoodTitle(q){return q.fun==='wrap'?'🍃 Gói bánh chưng':'🛶 Chợ nổi chia quà';}
function renderNeighborhood(q){
  if(!funAllowed(q))return '';
  const button=(pick,label)=>`<button type="button" class="primary" style="min-height:44px" onclick="window.neighborhoodChoice(${typeof pick==='number'?pick:"'"+pick+"'"})">${label}</button>`;
  let detail;
  if(q.stage==='look'){
    detail=`<p>Nhìn thứ tự 3 món. Bấm Sẵn sàng để che mẫu rồi chọn lại đúng thứ tự. Làm đúng nhận ${formatMoney(28)}; làm sai không mất tiền.</p>
      <p><b>${q.pattern.map(i=>FUN_WRAP_ITEMS[i]).join(' → ')}</b></p>${button('ready','Sẵn sàng')}`;
  }else if(q.stage==='wrap'){
    detail=`<p>Bước <b>${q.step+1}/3</b> · Chọn món tiếp theo.</p>${FUN_WRAP_ITEMS.map((x,i)=>button(i,x)).join('')}`;
  }else{
    const friend=game.players[q.friend];
    detail=`<p>Bán hết giỏ hàng hay chia quà cho người còn ít tiền nhất? Chơi miễn phí, không bị trừ tiền.</p>
      ${button('keep','Bán hết · bạn nhận '+formatMoney(24))}
      ${friend&&!friend.out?button('share','Chia quà · bạn nhận '+formatMoney(18)+', '+esc(friend.name)+' nhận '+formatMoney(12)):''}`;
  }
  return `<div class="minigame-box formrow" style="display:grid;gap:8px;overflow-wrap:anywhere">${detail}${renderTimerHtml(q)}
    <button type="button" style="min-height:44px" onclick="window.neighborhoodChoice()">Bỏ qua</button></div>`;
}
