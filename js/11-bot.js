/* Ván chơi với bot chạy cục bộ; phòng online chỉ dành cho người thật. */
(function(){
'use strict';
let botTimer=null,botSig='';
function humanIdx(){return game?.players.findIndex(p=>p.human&&!p.out)??-1;}
function botIdx(){return game?.players.findIndex(p=>p.isBot)??-1;}
function botPendingAction(){
  let q=game.pending, bi=botIdx(), hi=humanIdx(); if(!q||bi<0)return false;
  let bot=game.players[bi], rnd=n=>Math.floor(Math.random()*n);
  const submit=(action,data)=>hostPending({id:bot.id,action,data:{...data,questionId:q.questionId}});
  if(q.kind==='quiz'&&q.player===bi){ submit('quiz_answer',{choice:rnd(4)}); return true; }
  if(q.kind==='quiz_duel'){
    if(q.stage==='pick'&&q.player===bi){ submit('duel_pick',{target:hi,penalty:'cash'}); return true; }
    if(q.stage==='answer'&&q.target===bi){ submit('duel_answer',{choice:rnd(4)}); return true; }
  }
  if(q.kind==='speed_quiz'){ if(canAnswerQuiz(q,bi)){ submit('speed_answer',{choice:rnd(q.opts.length)}); return true; } return false; }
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
    else { game.pending=null; game.phase='done'; log('🤖 Bot: chưa đủ đất hai bên để đổi Nhân phẩm, bỏ qua.'); render(); persist(); }
    return true;
  }
  return false;
}
async function botAct(){
  if(!game||!game.started||game.skillWindow||game.winner!==null||online)return;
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
      return usesLots()?completeProvince(at,bi)&&lotsAt(at).every(n=>!game.mortgaged[n])&&bot.cash>provinceBuildCost(at,level+1)+160:ownsSet(bi,d[3])&&bot.cash>(usesColorSets()?provinceBuildCost(at,level+1)+160:housePrice(d[3])+300);
    });
    if(buildable!=null && Math.random()<.8){ await build(buildable,true); }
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
  if(!game||!game.started||game.skillWindow||game.winner!==null||online)return false;
  let bi=botIdx(); if(bi<0||game.players[bi].out)return false;
  if(game.pending){
    let q=game.pending;
    if(['lixi','debt_sale','debt_loan'].includes(q.kind))return false; // Vòng quay tự chạy bằng hẹn giờ của host.
    if(q.kind==='speed_quiz') return canAnswerQuiz(q,bi);
    if(q.kind==='rps'&&q.stage==='play') return (q.player===bi||q.target===bi)&&!(q.submitted||[]).includes(bi);
    if(q.kind==='quiz_duel')return (q.stage==='answer'?q.target:q.player)===bi;
    if(q.kind==='abcd')return (q.stage==='secret'?q.target:q.player)===bi;
    return q.player===bi;
  }
  if(game.phase==='trade') return game.trade&&game.trade.to===bi;
  return game.turn===bi && !['rolling','card','starting_cash'].includes(game.phase);
}
function scheduleBot(){
  if(!botNeedsAct()){ clearTimeout(botTimer);botTimer=null;botSig='';return; }
  let q=game.pending;
  let sig=[game.turn,game.phase,game.round,game.diceSeq,q?q.kind+':'+(q.stage||'')+':'+(q.endsAt||''):'',game.auction?game.auction.bid+':'+game.auction.bidder:''].join('|');
  if(sig===botSig&&botTimer)return;
  botSig=sig; clearTimeout(botTimer);
  let wait=q&&q.kind==='speed_quiz'?2600:750;
  botTimer=setTimeout(()=>{ botTimer=null; botSig=''; botAct().catch(console.error).finally(scheduleBot); },wait);
  /* Khóa nút của người chơi trong lúc bot đang xử lý (ván local). */
  if(!online && game.turn===botIdx() && !game.pending){
    let a=$('#actions'); if(a)a.innerHTML='<span class="small full">🤖 Bot đang đi lượt…</span>';
  }
}

$('#practiceBot').onclick=()=>openPracticeCharacterRoom(()=>{
  cleanupNet(true);
  online=false;isHost=false;room='';
  newGame(1,'normal',getCharacter(selectedCharId).name,colors[0]);
});
const renderGame=render;
render=function(){renderGame();scheduleBot();};
})();
