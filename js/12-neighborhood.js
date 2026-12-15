/* Optional neighborhood activities. No entry cost or loss; money stays in the game. */
const FUN_WRAP_ITEMS=['🍃 Lá dong','🍚 Gạo nếp','🫘 Nhân đậu'];
const FUN_WAIT_MS=18000;
let funSerial=0,funSecret=null,lastNeighborhoodNotice='';
function funGiftTarget(pi){
  return game.players.map((p,i)=>({p,i})).filter(({p,i})=>i!==pi&&!p.out)
    .sort((a,b)=>a.p.cash-b.p.cash||a.i-b.i)[0]?.i??null;
}
const FRIEND_FUN=Object.freeze({
  hand:{title:'✊ Kéo Búa Bao giao lưu'},
  selfie:{title:'📸 Chụp ảnh đôi',first:20,second:20},
  market:{title:'🧺 Chung tay xách giỏ',first:14,second:26},
  duet:{title:'🎤 Song ca hàng xóm',first:18,second:18,bonus:8}
});
const isFriendFun=fun=>Object.hasOwn(FRIEND_FUN,fun);
const funActor=q=>game?.players[['invite_accept','hand_second'].includes(q?.stage)?q.friend:q?.player];
const availableFriends=pi=>game.players.flatMap((p,i)=>i!==pi&&!p.out?[i]:[]);
function funAllowed(q){
  const actor=funActor(q);
  return !!actor&&!actor.isBot&&!actor.out&&actor.id===myId;
}
const ARCADE_FUN=Object.freeze({
  high:{title:'🎴 Cao hay thấp?',reward:24},
  ferry:{title:'⛴️ Xếp hàng lên phà',reward:25},
  cup:{title:'🥥 Tìm đồng xu',reward:36}
});
const arcadeRand=n=>Math.floor(Math.random()*n);
function seedArcade(q){
  let answer;
  if(q.fun==='high'){
    q.shown=2+arcadeRand(6);
    const pool=[1,2,3,4,5,6,7,8,9].filter(n=>n!==q.shown);
    const next=pool[arcadeRand(pool.length)];
    answer=Number(next>q.shown);
    funSecret={token:q.token,answer,next};
    return;
  }
  if(q.fun==='ferry'){
    q.load=2+arcadeRand(5);q.limit=q.load+3+arcadeRand(5);
    q.crates=[q.limit-q.load-1,q.limit-q.load,q.limit-q.load+1];
    const shift=arcadeRand(3);
    q.crates=q.crates.slice(shift).concat(q.crates.slice(0,shift));
    answer=q.crates.indexOf(q.limit-q.load);
  }else answer=arcadeRand(3);
  funSecret={token:q.token,answer};
}
function startNeighborhoodFun(fun,pi){
  const p=game?.players[pi];
  if(!p||p.out||game.turn!==pi||game.pending||(online&&!isHost))return;
  const paired=isFriendFun(fun);
  if(paired&&!availableFriends(pi).length){log('🪷 Chưa có bạn cùng chơi, bỏ qua lời mời.');return;}
  const arcade=Object.hasOwn(ARCADE_FUN,fun);
  if(!paired&&!arcade&&!['wrap','gift'].includes(fun))return;
  const q={kind:'neighborhood',fun,player:pi,token:`${Date.now()}-${++funSerial}`,stage:paired?'invite_pick':arcade?'arcade':fun==='wrap'?'look':'give',step:0};
  if(arcade)seedArcade(q);
  else if(fun==='wrap'){
    q.pattern=Array.from({length:3},()=>Math.floor(Math.random()*FUN_WRAP_ITEMS.length));
    funSecret={token:q.token,pattern:q.pattern.slice()};
  }else if(!paired)q.friend=funGiftTarget(pi);
  game.pending=q;game.phase='pending';
  if(p.isBot){
    if(paired){chooseNeighborhoodFriend(q,availableFriends(pi)[0]);return;}
    if(arcade){
      const guess=fun==='high'?Number(q.shown<=5):fun==='ferry'?q.crates.indexOf(q.limit-q.load):arcadeRand(3);
      finishNeighborhood(q,guess===funSecret.answer?'win':'miss');
      return;
    }
    finishNeighborhood(q,fun==='wrap'?(Math.random()<.75?'win':'miss'):(q.friend===null?'keep':'share'));
    return;
  }
  armNeighborhood(q);
}
function chooseNeighborhoodFriend(q,friend){
  if(!availableFriends(q.player).includes(friend))return;
  q.friend=friend;q.stage='invite_accept';
  if(game.players[friend].isBot)acceptNeighborhoodFriend(q);
  else armNeighborhood(q);
}
function acceptNeighborhoodFriend(q){
  if(q.fun!=='hand'){finishNeighborhood(q,'paired');return;}
  q.stage='hand_first';
  if(game.players[q.player].isBot)advanceHandGame(q,arcadeRand(3));else armNeighborhood(q);
}
function advanceHandGame(q,pick){
  if(q.stage==='hand_first'){
    funSecret={token:q.token,first:pick};
    q.stage='hand_second';
    if(game.players[q.friend].isBot)advanceHandGame(q,arcadeRand(3));else armNeighborhood(q);
  }else if(funSecret?.token===q.token){
    const first=funSecret.first;
    const win=(first-pick+3)%3;
    finishNeighborhood(q,win===0?'hand_tie':win===1?'hand_first':'hand_second');
  }
}
function armNeighborhood(q){
  q.endsAt=Date.now()+FUN_WAIT_MS;q.durationMs=FUN_WAIT_MS;
  scheduleHostMiniTimeout(FUN_WAIT_MS,()=>finishNeighborhood(q,'timeout'));
  render();persist();
}
function finishNeighborhood(q,result){
  if((online&&!isHost)||game?.pending!==q||game.turn!==q.player||q.kind!=='neighborhood')return;
  const p=game.players[q.player],friend=game.players[q.friend];
  const arcade=ARCADE_FUN[q.fun],secret=funSecret;
  clearTimeout(hostMiniTimeout);hostMiniTimeout=null;funSecret=null;
  game.pending=null;game.phase='done';
  let note;
  if(isFriendFun(q.fun)&&q.fun==='hand'&&['hand_tie','hand_first','hand_second'].includes(result)&&friend&&!friend.out){
    const winner=result==='hand_first'?p:result==='hand_second'?friend:null;
    if(winner)winner.cash+=20;
    note=winner?`Kéo Búa Bao: ${winner.name} thắng và nhận ${formatMoney(20)}. Người thua không mất tiền.`:'Kéo Búa Bao hòa, không ai mất tiền.';
  }else if(result==='paired'&&isFriendFun(q.fun)&&friend&&!friend.out){
    const {first,second,bonus}=FRIEND_FUN[q.fun];
    const extra=bonus&&Math.random()<.5?bonus:0;
    p.cash+=first+extra;friend.cash+=second+extra;
    note=`${FRIEND_FUN[q.fun].title}: ${p.name} nhận ${formatMoney(first+extra)}, ${friend.name} nhận ${formatMoney(second+extra)} từ ban tổ chức.`;
  }else if(result==='decline')note='Bạn chơi đã từ chối. Không ai mất tiền.';
  else if(arcade&&['win','miss'].includes(result)){
    if(result==='win')p.cash+=arcade.reward;
    const reveal=q.fun==='high'?' Lá tiếp theo: '+secret.next+'.':q.fun==='cup'?' Đồng xu ở gáo '+(secret.answer+1)+'.':' Kiện vừa chỗ: '+q.crates[secret.answer]+' kg.';
    note=(result==='win'?'Đúng! Nhận '+formatMoney(arcade.reward)+'.':'Chưa đúng, không mất tiền.')+reveal;
  }else if(result==='win'){p.cash+=28;note=`Gói bánh đúng thứ tự, nhận ${formatMoney(28)}.`;}
  else if(result==='keep'){p.cash+=24;note=`Nhận ${formatMoney(24)} tiền bán hàng.`;}
  else if(result==='share'&&friend&&!friend.out){
    p.cash+=18;friend.cash+=12;note=`Chia quà chợ nổi: nhận ${formatMoney(18)}, ${friend.name} nhận ${formatMoney(12)}.`;
  }else if(result==='miss')note='Gói nhầm thứ tự: không nhận thưởng, không mất tiền.';
  else note=result==='timeout'?'Hết giờ, bỏ qua trò, không mất tiền.':'Bỏ qua trò, không mất tiền.';
  log(`🪷 ${p.name}: ${note}`);
  game.lastNeighborhood={token:q.token,playerId:p.id,friendId:isFriendFun(q.fun)?friend?.id:null,note};
  render();persist();
}
function hostNeighborhoodPending(msg){
  const q=game?.pending,d=msg.data;
  if((online&&!isHost)||q?.kind!=='neighborhood'||game.phase!=='pending'||game.turn!==q.player||
     game.players[q.player]?.out||funActor(q)?.out||funActor(q)?.id!==msg.id||d?.token!==q.token||
     d.stage!==q.stage||d.step!==q.step)return;
  if(Date.now()>=q.endsAt){finishNeighborhood(q,'timeout');return;}
  if(msg.action==='neighborhood_skip'){finishNeighborhood(q,'skip');return;}
  if(msg.action!=='neighborhood_pick')return;
  if(q.stage==='invite_pick'&&isFriendFun(q.fun)&&Number.isInteger(d.pick))chooseNeighborhoodFriend(q,d.pick);
  else if(q.stage==='invite_accept'&&isFriendFun(q.fun)){
    if(d.pick==='accept')acceptNeighborhoodFriend(q);
    else if(d.pick==='decline')finishNeighborhood(q,'decline');
  }else if(q.fun==='hand'&&['hand_first','hand_second'].includes(q.stage)&&Number.isInteger(d.pick)&&d.pick>=0&&d.pick<3){
    advanceHandGame(q,d.pick);
  }else if(q.stage==='arcade'&&Object.hasOwn(ARCADE_FUN,q.fun)){
    if(!Number.isInteger(d.pick)||d.pick<0||d.pick>=(q.fun==='high'?2:3)||funSecret?.token!==q.token)return;
    finishNeighborhood(q,d.pick===funSecret.answer?'win':'miss');
  }else if(q.stage==='give'){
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
  if(!receipt||(receipt.playerId!==myId&&receipt.friendId!==myId)||receipt.token===lastNeighborhoodNotice)return;
  lastNeighborhoodNotice=receipt.token;toast(receipt.note);
}
function neighborhoodTitle(q){return (isFriendFun(q.fun)?FRIEND_FUN[q.fun].title:null)||ARCADE_FUN[q.fun]?.title||(q.fun==='wrap'?'🍃 Gói bánh chưng':'🛶 Chợ nổi chia quà');}
function renderNeighborhood(q){
  if(!funAllowed(q))return '';
  const button=(pick,label)=>`<button type="button" class="primary" style="min-height:44px" onclick="window.neighborhoodChoice(${typeof pick==='number'?pick:"'"+pick+"'"})">${label}</button>`;
  let detail;
  if(isFriendFun(q.fun)){
    const {first,second,bonus}=FRIEND_FUN[q.fun];
    const rules=q.fun==='hand'?`Thắng nhận ${formatMoney(20)} từ ngân hàng; từ chối, hòa hoặc thua không mất tiền.`:`Chơi vui, không ai phải trả tiền. Bạn mời nhận ${formatMoney(first)}, bạn tham gia nhận ${formatMoney(second)}.${bonus?' Có cơ hội cả hai nhận thêm '+formatMoney(bonus)+'!':''}`;
    if(q.fun==='hand'&&['hand_first','hand_second'].includes(q.stage))detail=`<p>Chọn bí mật. Cả hai chọn xong mới biết ai thắng.</p>${['✊ Búa','✋ Bao','✌️ Kéo'].map((label,i)=>button(i,label)).join('')}`;
    else detail=q.stage==='invite_pick'?`<p>${rules}</p><p>Mời một người:</p>${availableFriends(q.player).map(i=>button(i,esc(game.players[i].name))).join('')}`:`<p><b>${esc(game.players[q.player].name)}</b> mời bạn chơi.</p><p>${rules}</p>${button('accept','Tham gia')}${button('decline','Từ chối')}`;
  }else if(q.stage==='arcade'){
    const reward=formatMoney(ARCADE_FUN[q.fun].reward);
    if(q.fun==='high')detail=`<p>Lá đang mở là <b>${q.shown}</b>. Lá kế tiếp từ 1 đến 9 và không trùng. Đoán đúng được ${reward}.</p>${button(0,'⬇ Thấp hơn')}${button(1,'⬆ Cao hơn')}`;
    else if(q.fun==='ferry')detail=`<p>Phà chở tối đa <b>${q.limit} kg</b>, hiện có <b>${q.load} kg</b>. Chọn đúng kiện lấp vừa tải còn lại, nhận ${reward}.</p>${q.crates.map((kg,i)=>button(i,'📦 '+kg+' kg')).join('')}`;
    else detail=`<p>Một trong ba gáo có đồng xu. Chọn đúng nhận ${reward}.</p>${[0,1,2].map(i=>button(i,'🥥 Gáo '+(i+1))).join('')}`;
  }else if(q.stage==='look'){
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
