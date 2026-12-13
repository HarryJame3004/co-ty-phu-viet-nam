/* ===== Menu test (gõ "test") + Bot Test — CHỈ phòng solo/test =====
   Gõ t-e-s-t trên bàn phím (không gõ trong ô nhập) để mở menu.
   Menu + bot bị khóa cứng khi phòng online có người chơi thật khác:
   không dùng để gian lận với người thật. Bot chỉ đi lượt tự động đơn giản. */
(function(){
'use strict';
let forceDice=null, botTimer=null, botSig='', keyBuf='';

/* Ép kết quả xúc xắc cho mục test (chỉ trong ván test solo). */
const _diceRoll=diceRoll;
diceRoll=function(...args){ if(forceDice){let d=forceDice;forceDice=null;return d;} return _diceRoll(...args); };

function humanIdx(){ return game?game.players.findIndex(p=>!p.isBot):-1; }
function botIdx(){ return game?game.players.findIndex(p=>p.isBot):-1; }
function otherHumans(){ return game?game.players.filter(p=>p.human&&!p.isBot&&p.id!==myId).length:0; }
function testAllowed(){
  if(startingCashWaiting())return false;
  if(!game) return true;                       /* ở sảnh: được tạo ván test local */
  if(!online) return true;                     /* ván local/solo */
  return isHost && otherHumans()===0;          /* phòng online chỉ mình (+bot) */
}
function refuse(){ toast('🧪 Menu test chỉ dùng khi chơi solo/test, không dùng trong phòng có người chơi thật.'); }

function ensureBot(){
  if(!game) return -1;
  let bi=botIdx(); if(bi>=0) return bi;
  let taken=new Set(game.players.map(p=>p.piece));
  let pc=colors.find(c=>!taken.has(c))||colors[game.players.length%colors.length];
  let takenChars=new Set(game.players.map(p=>p.charId).filter(Boolean));
  let ch=pickAvailableChar(takenChars);
  game.players.push({
    id:'bot-test',name:'Bot Test 🤖',piece:pc,charId:ch.id,cash:startingCashWaiting()?0:(game.startingCash?.amount??1500),pos:0,out:false,
    jail:0,jailCards:0,properties:[],human:false,isBot:true,
    skipTurns:0,rentShield:0,buildDiscount:0,noBuyTurn:false,quizWins:0,duelWins:0,mortgages:0
  });
  log('🤖 Bot Test đã vào ván để test cùng bạn.');
  return game.players.length-1;
}
function startLocalTest({spin=false}={}){
  if(online && otherHumans()>0) return refuse();
  let name=($('#onlineName')?.value||'').trim()||'Sếp';
  cleanupNet(true); online=false; isHost=false; room='';
  newGame(0,'normal',name,colors[0],false,{skipStartingCash:!spin});
  game.testMode=true; ensureBot();
  log('🧪 Ván TEST solo + Bot Test bắt đầu. Gõ "test" để mở menu test.');
  render();
}
function ensureTestGame(){
  if(!testAllowed()){ refuse(); return false; }
  if(!game || !game.started){
    if(online && isHost && game){ ensureBot(); game.testMode=true; startOnlineGame(); }
    else startLocalTest();
  }
  if(!game || !game.started) return false;
  ensureBot(); game.testMode=true;
  return true;
}
/* Đưa ván về trạng thái sạch, tới lượt người chơi, để kích hoạt 1 tính năng. */
function resetForTest(){
  clearMiniTimers(); hostQuizSecret=null; hostRpsSecrets=null;
  game.pending=null; game.trade=null; game.auction=null; game.winner=null;
  game.extraRoll=false; game.doubles=0; game.phase='roll';
  let hi=humanIdx(), bi=botIdx();
  game.turn=hi>=0?hi:0;
  [hi,bi].forEach(i=>{ if(i>=0){let p=game.players[i]; p.out=false; p.jail=0; p.skipTurns=0; p.noBuyTurn=false; if(p.cash<300)p.cash=1000;} });
  closeModal();
}
function giveTile(pi,idx,houses=0){
  let prev=game.owners[idx];
  if(prev!==null && prev!==pi) game.players[prev].properties=game.players[prev].properties.filter(x=>x!==idx);
  if(!game.players[pi].properties.includes(idx)) game.players[pi].properties.push(idx);
  game.owners[idx]=pi; game.houses[idx]=houses; game.mortgaged[idx]=false;
  if(game.subAreas) game.subAreas[idx]=1;
}
function findTiles(kind){ let b=activeBoard(); return b.map((d,i)=>d[1]===kind?i:-1).filter(i=>i>=0); }
function firstUnownedProperty(){ let b=activeBoard(); return b.findIndex((d,i)=>d[1]==='property'&&openLotsOn(i).length); }
async function teleportLand(idx){
  resetForTest(); let hi=humanIdx();
  game.players[hi].pos=idx; game.phase='rolling'; render(); persist();
  await land(hi); render(); persist();
}
async function drawSpecific(type,match){
  resetForTest();
  let deck=decks[type], ix=deck.findIndex(c=>match.test(c[0])||match.test(c[2]||''));
  if(ix<0){ toast('Không tìm thấy thẻ này trong bộ.'); return; }
  game.deck[type]=ix;
  await drawCard(type,humanIdx());
  render(); persist();
}

/* ---------- Các mục test ---------- */
const TEST_ITEMS=[
 ['🚀 Ván test',[
   ['Ván test 63 tỉnh + bot',()=>startLocalTest()],
   ['Thêm Bot Test vào ván',()=>{ if(ensureTestGame()){render();persist();toast('🤖 Bot Test sẵn sàng.');} }],
   ['Cho bot đi 1 lượt ngay',()=>{ if(!ensureTestGame())return; resetForTest(); game.turn=botIdx(); game.phase='roll'; render(); persist(); }],
   ['+1000₫ cho mình',()=>{ if(!ensureTestGame())return; game.players[humanIdx()].cash+=1000; render();persist(); }],
   ['Reset tiền 1500₫ cả hai',()=>{ if(!ensureTestGame())return; resetForTest(); game.players.forEach(p=>p.cash=1500); render();persist(); }],
 ]],
 ['🎲 Xúc xắc & lượt',[
   ['Đổ xúc xắc đôi (3+3)',async()=>{ if(!ensureTestGame())return; resetForTest(); forceDice=[3,3]; await roll(true); }],
   ['Đổ đôi 3 lần → vào tù',async()=>{ if(!ensureTestGame())return; resetForTest(); game.doubles=2; forceDice=[2,2]; await roll(true); }],
   ['Qua Trạm +200₫',async()=>{ if(!ensureTestGame())return; resetForTest(); let hi=humanIdx(); game.players[hi].pos=boardLen()-2; forceDice=[2,3]; await roll(true); }],
   ['Kết thúc lượt → bot đi',()=>{ if(!ensureTestGame())return; resetForTest(); game.phase='done'; render(); nextTurn(true); }],
   ['Sự kiện Tết 🧧',()=>{ if(!ensureTestGame())return; resetForTest(); game.event='tet'; game.eventRounds=1; triggerConfettiEvent('tet'); log('🧪 Sự kiện Tết: qua Trạm +50₫ lì xì.'); render();persist(); }],
   ['Sự kiện Lễ hội / Bão',()=>{ if(!ensureTestGame())return; resetForTest(); game.event=game.event==='festival'?'storm':'festival'; game.eventRounds=1; log('🧪 Sự kiện: '+game.event); render();persist(); }],
 ]],
 ['🏠 Đất đai',[
   ['Mua đất (chọn khu vực)',async()=>{ if(!ensureTestGame())return; let i=firstUnownedProperty(); if(i<0)return toast('Hết đất trống.'); await teleportLand(i); }],
   ['Đấu giá với bot',async()=>{ if(!ensureTestGame())return; let i=firstUnownedProperty(); if(i<0)return toast('Hết đất trống.'); resetForTest(); game.settings=game.settings||{}; game.settings.auction=true; game.players[humanIdx()].pos=i; game.phase='buy'; render(); buy(false,true); }],
   ['Xây nhà / khách sạn',()=>{ if(!ensureTestGame())return; resetForTest(); let b=activeBoard(),hi=humanIdx();
      let groups={}; b.forEach((d,i)=>{ if(d[1]==='property'){(groups[d[3]]=groups[d[3]]||[]).push(i);} });
      let group=Object.values(groups).find(v=>v.length>=2)||Object.values(groups)[0];
      let g=usesLots()?lotsAt(group[0]):group;
      g.forEach(i=>giveTile(hi,i,0)); game.players[hi].cash=Math.max(game.players[hi].cash,2000);
      game.players[hi].pos=lotProvince(g[0]); log('🧪 Đã cấp đủ bộ đất — bấm Xây trong tab Đất.'); render();persist(); build(g[0],true); }],
   ['Thế chấp / chuộc đất',()=>{ if(!ensureTestGame())return; resetForTest(); let hi=humanIdx(),i=firstUnownedProperty();
      if(i<0)i=game.players[hi].properties[0]; if(i==null)return toast('Chưa có đất.');
      giveTile(hi,i,0); render();persist(); mortgage(i,true); toast('Đã thế chấp — bấm Chuộc trong tab Đất để test chuộc.'); }],
   ['Trả tiền thuê cho bot',async()=>{ if(!ensureTestGame())return; let i=firstUnownedProperty(); if(i<0)return toast('Hết đất trống.');
      lotsAt(i).forEach(id=>giveTile(botIdx(),id,2)); game.lastRoll=7; await teleportLand(i); }],
   ['Thuế → Quỹ xóm',async()=>{ if(!ensureTestGame())return; let i=findTiles('tax')[0]; await teleportLand(i); }],
   ['Cò đất bán 1.5×',async()=>{ if(!ensureTestGame())return; let hi=humanIdx(),i=firstUnownedProperty(); if(i>=0)giveTile(hi,i,0);
      await drawSpecific('chance',/Cò đất/); }],
 ]],
 ['🔒 Tù · Kỳ nghỉ · Du lịch',[
   ['Vào tù ngay',()=>{ if(!ensureTestGame())return; resetForTest(); sendJail(humanIdx()); game.phase='done'; render();persist(); }],
   ['Trong tù: đổ đôi ra tù',async()=>{ if(!ensureTestGame())return; resetForTest(); sendJail(humanIdx()); game.phase='roll'; forceDice=[4,4]; render(); await roll(true); }],
   ['Trong tù: trả 50₫ ra tù',()=>{ if(!ensureTestGame())return; resetForTest(); sendJail(humanIdx()); game.phase='roll'; render(); payJail(true); }],
   ['Thẻ ra tù miễn phí',()=>{ if(!ensureTestGame())return; resetForTest(); sendJail(humanIdx()); game.players[humanIdx()].jailCards=1; game.phase='roll'; render(); useJailCard(true); }],
   ['Ô Kỳ nghỉ (mất 1 lượt)',async()=>{ if(!ensureTestGame())return; game.jackpot=150; await teleportLand(boardSpecial('vacation')); }],
   ['Ô Du lịch (bay tự chọn)',async()=>{ if(!ensureTestGame())return; await teleportLand(boardSpecial('travel')); openTravelPicker(); }],
 ]],
 ['🃏 Thẻ Cơ hội / Khí vận',[
   ['🧧 Vòng quay Lì xì',async()=>{ if(!ensureTestGame())return; await drawSpecific('chance',/Vòng quay Lì xì/); }],
   ['Rút Cơ hội ngẫu nhiên',async()=>{ if(!ensureTestGame())return; resetForTest(); await drawCard('chance',humanIdx()); render();persist(); }],
   ['Rút Khí vận ngẫu nhiên',async()=>{ if(!ensureTestGame())return; resetForTest(); await drawCard('luck',humanIdx()); render();persist(); }],
   ['🪷 Nhân phẩm (đổi đất)',async()=>{ if(!ensureTestGame())return; let hi=humanIdx(),bi=botIdx();
      let free=activeBoard().map((d,i)=>d[1]==='property'&&openLotsOn(i).length?i:-1).filter(i=>i>=0);
      if(free[0]!=null)giveTile(hi,free[0],0); if(free[1]!=null)giveTile(bi,free[1],0);
      await drawSpecific('chance',/Nhân phẩm/); }],
   ['🔒 Swap ABCD',async()=>{ if(!ensureTestGame())return; await drawSpecific('chance',/Swap ABCD/); }],
   ['💱 Swap tiền',async()=>{ if(!ensureTestGame())return; game.players[botIdx()].cash=2000; await drawSpecific('luck',/Swap tiền/); }],
   ['📜 Sổ đỏ thần tốc',async()=>{ if(!ensureTestGame())return; await drawSpecific('chance',/Sổ đỏ/); }],
   ['🛡️ Hàng xóm tốt bụng',async()=>{ if(!ensureTestGame())return; await drawSpecific('chance',/Hàng xóm/); }],
   ['✨ Gặp quý nhân',async()=>{ if(!ensureTestGame())return; await drawSpecific('chance',/quý nhân/); }],
   ['🎟️ Vé số đầu phố',async()=>{ if(!ensureTestGame())return; await drawSpecific('chance',/Vé số/); }],
   ['🏥 Hít bụi nhập viện',async()=>{ if(!ensureTestGame())return; await drawSpecific('luck',/viêm phổi/); }],
 ]],
 ['🧠 Mini-game',[
   ['Quiz kiến thức',()=>{ if(!ensureTestGame())return; resetForTest(); startQuiz(humanIdx(),{reason:'🧪 Test quiz kiến thức!'}); }],
   ['⚔️ Thách đấu bot',()=>{ if(!ensureTestGame())return; resetForTest(); startQuizDuel(humanIdx()); }],
   ['✌️ Oẳn tù tì với bot',()=>{ if(!ensureTestGame())return; resetForTest(); startRps(humanIdx()); }],
   ['🔔 Rung chuông vàng',()=>{ if(!ensureTestGame())return; resetForTest(); game.phase='roll'; startSpeedQuiz(); }],
   ['🤝 Trao đổi đất với bot',()=>{ if(!ensureTestGame())return; resetForTest(); let hi=humanIdx(),bi=botIdx();
      let free=activeBoard().map((d,i)=>d[1]==='property'&&openLotsOn(i).length?i:-1).filter(i=>i>=0);
      if(free[0]!=null)giveTile(hi,free[0],0); if(free[1]!=null)giveTile(bi,free[1],0);
      render();persist(); toast('Mở tab Đổi để đề nghị trao đổi với Bot Test.'); }],
 ]],
 ['🏁 Kết ván',[
   ['Bot phá sản → mình thắng',()=>{ if(!ensureTestGame())return; resetForTest(); let bi=botIdx(),b=game.players[bi];
      b.properties.slice().forEach(i=>{game.owners[i]=null;game.houses[i]=0;game.mortgaged[i]=false;}); b.properties=[];
      b.cash=-50; resolveDebt(b); checkWinner(); render();persist(); }],
   ['Mình hết tiền → cứu trợ',()=>{ if(!ensureTestGame())return; resetForTest(); let hi=humanIdx(),p=game.players[hi];
      /* cứu trợ 500₫ chỉ áp dụng ván 1 người; ở ván test+bot thì mô phỏng đúng cảnh đó */
      p.cash=-50; if(game.players.length===1){resolveDebt(p);} else {p.cash=500;log('🏦 Ngân hàng cứu trợ 500₫ để test tiếp, không phá sản.');}
      render();persist(); }],
   ['🏆 Xếp hạng & danh hiệu',()=>{ if(!ensureTestGame())return; rankGame(); }],
   ['🎉 Pháo giấy Tết',()=>{ if(!ensureTestGame())return; triggerConfettiEvent('tet'); }],
 ]],
];

/* ---------- Menu UI ---------- */
function injectStyle(){
  if(document.getElementById('testMenuStyle'))return;
  let s=document.createElement('style'); s.id='testMenuStyle';
  s.textContent=`
  #testMenu{position:fixed;top:0;right:0;bottom:0;width:min(340px,92vw);z-index:9999;background:#111827;color:#f9fafb;
    box-shadow:-8px 0 30px rgba(0,0,0,.45);overflow-y:auto;padding:14px;font-family:inherit}
  #testMenu h2{margin:0 0 4px;font-size:19px} #testMenu .tm-sub{font-size:12.5px;opacity:.75;margin-bottom:10px}
  #testMenu h3{margin:14px 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#fbbf24}
  #testMenu .tm-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
  #testMenu button{background:#1f2937;color:#f9fafb;border:1px solid #374151;border-radius:10px;padding:9px 8px;
    font-size:13px;cursor:pointer;text-align:left;min-height:42px}
  #testMenu button:hover{background:#374151} #testMenu .tm-close{position:absolute;top:10px;right:10px;width:36px;text-align:center}
  #testMenu .tm-wide{grid-column:1/-1;background:#065f46;border-color:#059669}`;
  document.head.append(s);
}
function openTestMenu(){
  injectStyle(); closeTestMenu();
  let panel=document.createElement('div'); panel.id='testMenu';
  let html=`<button class="tm-close" id="tmClose" aria-label="Đóng">✕</button>
    <h2>🧪 Menu Test</h2><div class="tm-sub">Chỉ ván solo/test + Bot Test. Bấm mục nào là kích hoạt ngay tính năng đó. Gõ lại "test" hoặc ✕ để đóng.</div>`;
  TEST_ITEMS.forEach(([group,items],gi)=>{
    html+=`<h3>${group}</h3><div class="tm-grid">`;
    items.forEach(([label],ii)=>{ html+=`<button type="button" data-g="${gi}" data-i="${ii}">${label}</button>`; });
    html+='</div>';
  });
  panel.innerHTML=html; document.body.append(panel);
  panel.querySelector('#tmClose').onclick=closeTestMenu;
  panel.querySelectorAll('button[data-g]').forEach(b=>{
    b.onclick=async()=>{
      let fn=TEST_ITEMS[+b.dataset.g][1][+b.dataset.i][1];
      closeTestMenu();
      try{ await fn(); }catch(err){ console.error(err); toast('🧪 Lỗi test: '+err.message); }
      render(); persist();
    };
  });
}
function closeTestMenu(){ document.getElementById('testMenu')?.remove(); }
document.addEventListener('keydown',e=>{
  let t=e.target, tag=(t&&t.tagName)||'';
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||t?.isContentEditable) return;
  if(e.key==='Escape'){ closeTestMenu(); return; }
  if(e.key&&e.key.length===1){ keyBuf=(keyBuf+e.key.toLowerCase()).slice(-4);
    if(keyBuf==='test'){ keyBuf=''; document.getElementById('testMenu')?closeTestMenu():openTestMenu(); } }
});
window.__testMenu={open:openTestMenu,close:closeTestMenu,items:TEST_ITEMS,ensureBot,startLocalTest};

/* ---------- Bot Test tự đi lượt ---------- */
function botPendingAction(){
  let q=game.pending, bi=botIdx(), hi=humanIdx(); if(!q||bi<0)return false;
  let bot=game.players[bi], rnd=n=>Math.floor(Math.random()*n);
  const submit=(action,data)=>hostPending({id:bot.id,action,data:{...data,questionId:q.questionId}});
  if(q.kind==='quiz'&&q.player===bi){ submit('quiz_answer',{choice:rnd(4)}); return true; }
  if(q.kind==='quiz_duel'){
    if(q.stage==='pick'&&q.player===bi){ submit('duel_pick',{target:hi,penalty:'cash'}); return true; }
    if(q.stage==='answer'&&q.target===bi){ submit('duel_answer',{choice:rnd(4)}); return true; }
  }
  if(q.kind==='speed_quiz'){ if(!(q.locked||[]).includes(bi)&&!bot.out){ submit('speed_answer',{choice:rnd(4)}); return true; } return false; }
  if(q.kind==='rps'){
    if(q.stage==='pick'&&q.player===bi){ submit('rps_pick',{target:hi,bet:50}); return true; }
    if(q.stage==='play'&&(q.player===bi||q.target===bi)&&!(q.submitted||[]).includes(bi)){
      submit('rps_move',{move:['rock','paper','scissors'][rnd(3)]}); return true; }
    return false;
  }
  if(q.kind==='broker'&&q.player===bi){
    let t=brokerLots(bi)[0];
    submit(t!=null&&Math.random()<.7?'broker_sell':'broker_skip',{tile:t??-1}); return true;
  }
  if(q.kind==='abcd'){
    if(q.stage==='challenge'&&q.player===bi){ submit('challenge',{target:hi,bet:50}); return true; }
    if(q.stage==='secret'&&q.target===bi){ submit('secret',{secret:'ABCD'[rnd(4)]}); return true; }
    if(q.stage==='guess'&&q.player===bi){ submit('guess',{guess:'ABCD'[rnd(4)]}); return true; }
  }
  if(q.kind==='cash'&&q.player===bi){ submit('cash',{target:hi}); return true; }
  if(q.kind==='land'&&q.player===bi){
    let own=swappableLand(bi)[0], other=swappableLand(hi)[0];
    if(own!=null&&other!=null) submit('land',{target:hi,own,other});
    else { game.pending=null; game.phase='done'; log('🤖 Bot Test: chưa đủ đất hai bên để đổi Nhân phẩm, bỏ qua.'); render(); persist(); }
    return true;
  }
  return false;
}
function botAct(){
  if(!game||!game.started||game.winner!==null||!testAllowed())return;
  let bi=botIdx(); if(bi<0)return;
  let bot=game.players[bi]; if(bot.out)return;
  if(game.pending){ botPendingAction(); return; }
  if(game.phase==='trade'){ if(game.trade&&game.trade.to===bi) answerTrade(Math.random()<.6,bot.id); return; }
  if(game.turn!==bi)return;
  let board=activeBoard();
  if(game.phase==='roll'){
    if(bot.jail){
      if(bot.jailCards>0) return useJailCard(true);
      if(bot.cash>350) return payJail(true);
      return roll(true);
    }
    /* xây nhà nếu đủ bộ và dư tiền */
    let buildable=bot.properties.find(i=>{const d=assetEntry(i),at=lotProvince(i),level=game.houses[i];
      if(d?.[1]!=='property'||level>=5||game.mortgaged[i])return false;
      return usesLots()?completeProvince(at,bi)&&lotsAt(at).every(n=>!game.mortgaged[n])&&bot.cash>provinceBuildCost(at,level+1)+160:ownsSet(bi,d[3])&&bot.cash>housePrice(d[3])+300;
    });
    if(buildable!=null && Math.random()<.8){ build(buildable,true); }
    return roll(true);
  }
  if(game.phase==='buy'){
    if(usesLots()&&board[bot.pos]?.[1]==='property'){
      const available=openLotsOn(bot.pos).sort((a,b)=>landValue(a)-landValue(b));
      const target=available.find(n=>bot.cash>=landValue(n)+100);
      closeModal();return buy(target!==undefined,true,assetArea(target??available[0]??bot.pos));
    }
    let d=board[bot.pos], sub=usesMarketPrices()&&bot.cash<tilePurchasePrice(bot.pos,1)+150?0:1;
    let price=d[1]==='property'?tilePurchasePrice(bot.pos,sub):d[2];
    closeModal();
    return buy(bot.cash>price+150,true,sub);
  }
  if(game.phase==='auction'){
    let q=game.auction; if(!q||q.bidder!==bi)return;
    let price=usesLots()||q.kind==='debt'?landValue(q.tile):(tilePurchasePrice(q.tile,q.area??1)||100);
    return (nextAuctionBid(q)<=price*(usesMarketPrices()?0.9:0.7)&&bot.cash>=nextAuctionBid(q)+50)?auctionBid(true):auctionPass(true);
  }
  if(game.phase==='jail') return jailRoll(true);
  if(game.phase==='travel'){
    let opts=board.map((d,i)=>i!==bot.pos&&d[1]==='property'&&openLotsOn(i).length?i:-1).filter(i=>i>=0);
    return travelTo(opts.length?opts[Math.floor(Math.random()*opts.length)]:0,true);
  }
  if(game.phase==='done'){
    if(game.extraRoll&&!bot.jail) return extraRoll(true);
    return nextTurn(true);
  }
}
function botNeedsAct(){
  if(!game||!game.started||game.winner!==null||!testAllowed())return false;
  let bi=botIdx(); if(bi<0||game.players[bi].out)return false;
  if(game.pending){
    let q=game.pending;
    if(['lixi','debt_sale','debt_loan'].includes(q.kind))return false; // Vòng quay tự chạy bằng hẹn giờ của host.
    if(q.kind==='speed_quiz') return !(q.locked||[]).includes(bi);
    if(q.kind==='rps'&&q.stage==='play') return (q.player===bi||q.target===bi)&&!(q.submitted||[]).includes(bi);
    if(q.kind==='quiz_duel')return (q.stage==='answer'?q.target:q.player)===bi;
    if(q.kind==='abcd')return (q.stage==='secret'?q.target:q.player)===bi;
    return q.player===bi;
  }
  if(game.phase==='trade') return game.trade&&game.trade.to===bi;
  return game.turn===bi && !['rolling','card','starting_cash'].includes(game.phase);
}
function scheduleBot(){
  if(!botNeedsAct()){ botSig=''; return; }
  let q=game.pending;
  let sig=[game.turn,game.phase,game.round,game.diceSeq,q?q.kind+':'+(q.stage||'')+':'+(q.endsAt||''):'',game.auction?game.auction.bid+':'+game.auction.bidder:''].join('|');
  if(sig===botSig&&botTimer)return;
  botSig=sig; clearTimeout(botTimer);
  let wait=q&&q.kind==='speed_quiz'?2600:750;
  botTimer=setTimeout(()=>{ botTimer=null; botSig=''; try{botAct();}catch(err){console.error(err);} scheduleBot(); },wait);
  /* Khóa nút của người chơi trong lúc bot đang xử lý (ván local). */
  if(!online && game.turn===botIdx() && !game.pending){
    let a=$('#actions'); if(a)a.innerHTML='<span class="small full">🤖 Bot Test đang đi lượt…</span>';
  }
}
/* Mở bài thử trên cảm ứng mà không gửi mã vào chat hoặc tới máy chủ. */
const practiceButton=document.createElement('button');
practiceButton.type='button';
practiceButton.textContent='Chơi thử với Bot';
practiceButton.id='practiceBot';
$('#rulesBtn').after(practiceButton);
practiceButton.onclick=()=>openPracticeCharacterRoom(()=>startLocalTest({spin:true}));
const _render=render;
render=function(){ _render(); scheduleBot(); };
})();
