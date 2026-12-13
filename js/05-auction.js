// Đợi hoàn tất thanh toán/giải quyết thẻ rồi mới tạm dừng lượt để bán tài sản.
// Hàng đợi chỉ chủ phòng giữ, tránh rút át nhau khi nhiều người cùng âm tiền.
const debtQueues=new WeakMap();
let debtBidTimer=null;
const DEBT_BID_MS=20000;
function enqueueDebt(player){
  let queue=debtQueues.get(game);
  if(!queue){queue=new Set();debtQueues.set(game,queue)}
  queue.add(player);
}
function hasQueuedDebt(){
  return (game&&debtQueues.get(game)?.size>0)||game?.auction?.kind==='debt';
}
function nextAuctionBid(q){return q.leader===null?(q.opening??10):q.bid+10;}
function mayBidInAuction(q,i,amount=nextAuctionBid(q)){
  const p=game.players[i];
  return !!p&&!p.out&&p.cash>=amount&&(q.kind!=='debt'||i!==q.seller);
}
function debtProperty(seller){
  const board=activeBoard();
  return game.players[seller].properties.filter(i=>game.owners[i]===seller&&board[i]?.[1]==='property'&&game.houses[i]>0)
    .sort((a,b)=>(Number(!!game.mortgaged[a])-Number(!!game.mortgaged[b]))
      || (landValue(b)+game.houses[b]*housePrice(board[b][3]))-(landValue(a)+game.houses[a]*housePrice(board[a][3]))
      || a-b)[0];
}
function armDebtBidTimeout(q){
  clearTimeout(debtBidTimer);
  const state=game,bidder=q.bidder;
  debtBidTimer=setTimeout(()=>{
    if(game!==state||state.auction!==q||state.phase!=='auction'||q.bidder!==bidder)return;
    log(`${state.players[bidder].name} hết 20 giây trả giá, tự động bỏ qua.`);
    auctionPass(true);
  },DEBT_BID_MS);
}
function maybeStartDebtAuction(){
  if((online&&!isHost)||!game?.started||game.winner!==null||game.auction||game.pending||game.trade||!['roll','done'].includes(game.phase))return;
  const queue=debtQueues.get(game);
  if(!queue?.size)return;
  const turnOwner=game.turn,resumePhase=game.phase;
  for(const debtor of queue){
    const seller=game.players.indexOf(debtor);
    if(seller<0||debtor.cash>=0||debtor.out){queue.delete(debtor);continue}
    const tile=debtProperty(seller); // Cài đặt đấu giá đất trống không tắt bán trả nợ.
    const eligible=game.players.flatMap((p,i)=>i!==seller&&!p.out&&p.cash>=10?[i]:[]);
    if(tile===undefined||!eligible.length){
      queue.delete(debtor);
      resolveDebtWithoutAuction(debtor);
      continue;
    }
    const bidder=eligible.find(i=>i>seller)??eligible[0];
    const q={kind:'debt',tile,bid:0,leader:null,bidder,turnOwner,resumePhase,seller,passes:0,eligible};
    game.auction=q;game.phase='auction';game.turn=bidder;
    closeModal();
    log(`Đấu giá trả nợ: ${debtor.name} bán cả lô ${activeBoard()[tile][0]} cùng nhà hiện có, đang thiếu ${formatMoney(-debtor.cash)}.`);
    armDebtBidTimeout(q);
    return;
  }
  if(current()?.out){game.extraRoll=false;if(game.phase==='roll')game.phase='done'}
  checkWinner();
}
function finishDebtAuction(q,board){
  clearTimeout(debtBidTimer);debtBidTimer=null;
  const debtor=game.players[q.seller],buyer=game.players[q.leader],tile=q.tile,d=board[tile];
  const queue=debtQueues.get(game);
  if(q.leader!==null&&mayBidInAuction(q,q.leader,q.bid)&&game.owners[tile]===q.seller&&debtor?.properties.includes(tile)){
    buyer.cash-=q.bid;debtor.cash+=q.bid;
    debtor.properties=debtor.properties.filter(i=>i!==tile);
    if(!buyer.properties.includes(tile))buyer.properties.push(tile);
    game.owners[tile]=q.leader; // Không xóa nhà, khu vực hay thế chấp đi cùng lô.
    log(`${buyer.name} thắng ${d[0]} và trả ${formatMoney(q.bid)} cho ${debtor.name}.`);sfx('buy');
    if(debtor.cash>=0)queue?.delete(debtor);
    checkRegionComboBonus(q.leader,d[3]);
  }else{
    log(`Không có giá hợp lệ cho ${d[0]}; trở lại quy tắc thế chấp hoặc phá sản.`);
    queue?.delete(debtor);
    resolveDebtWithoutAuction(debtor);
  }
  game.auction=null;game.turn=q.turnOwner;game.phase=q.resumePhase;
  if(current()?.out){game.extraRoll=false;if(game.phase==='roll')game.phase='done'}
  checkWinner();render();persist();
}

function startAuction(){
  let board=activeBoard();
  game.phase='auction';
  const owner=game.turn,tile=current().pos,market=usesMarketPrices()&&board[tile][1]==='property';
  const opening=market?Math.max(10,Math.ceil(tilePurchasePrice(tile,0)*.8/10)*10):10;
  const eligible=game.players.flatMap((p,i)=>!p.out&&p.cash>=opening?[i]:[]);
  const bidder=eligible.includes(owner)?owner:(eligible.find(i=>i>owner)??eligible[0]??-1);
  game.auction={tile,bid:0,leader:null,bidder,turnOwner:owner,passes:0,eligible,remaining:eligible.length,opening,area:market?0:1};
  log(`Đấu giá ${board[tile][0]}${market?' · Vùng ven':''}, giá mở ${formatMoney(opening)}.`);
  auctionContinue();
}
function advanceBid(){
  let q=game.auction,ix=q.eligible.indexOf(q.bidder);
  for(let k=1;k<=q.eligible.length;k++){
    let nxt=q.eligible[(ix+k)%q.eligible.length];
    if(nxt>=0&&nxt!==q.leader&&mayBidInAuction(q,nxt)){q.bidder=nxt;return}
  }
  q.bidder=-1;
}
function auctionBid(fromNet=false){
  if(!game||game.phase!=='auction'||(online&&!fromNet&&!activeHuman()))return;
  let q=game.auction;
  if(!q||q.bidder!==game.turn||!q.eligible.includes(game.turn)||!mayBidInAuction(q,game.turn))return;
  q.bid=nextAuctionBid(q);q.leader=game.turn;q.passes=0;advanceBid();auctionContinue();
}
function auctionPass(fromNet=false){
  if(!game||game.phase!=='auction'||(online&&!fromNet&&!activeHuman()))return;
  let q=game.auction;
  if(!q||q.bidder!==game.turn||!q.eligible.includes(game.turn))return;
  q.eligible[q.eligible.indexOf(game.turn)]=-1;q.passes++;advanceBid();auctionContinue();
}
function auctionContinue(){
  let q=game.auction,board=activeBoard();
  if(q.bidder<0||q.eligible.filter(i=>i>=0&&i!==q.leader).length===0){
    if(q.kind==='debt')return finishDebtAuction(q,board);
    if(q.leader!==null){
      let p=game.players[q.leader],d=board[q.tile];
      p.cash-=q.bid;p.properties.push(q.tile);game.owners[q.tile]=q.leader;
      if(d[1]==='property'){game.subAreas=game.subAreas||{};game.subAreas[q.tile]=q.area??1}
      log(`${p.name} thắng đấu giá ${d[0]} với ${formatMoney(q.bid)} (${AREA_NAMES[q.area??1]}).`);sfx('buy');
      if(d[1]==='property')checkRegionComboBonus(q.leader,d[3]);
    }else log('Không ai mua đất trong phiên đấu giá.');
    if(q.turnOwner!=null)game.turn=q.turnOwner;
    game.auction=null;game.phase='done';checkWinner();render();persist();return;
  }
  game.turn=q.bidder;
  if(q.kind==='debt')armDebtBidTimeout(q);
  render();persist();
}
function sendJail(pi){
  let p=game.players[pi];p.pos=boardSpecial('jail');p.jail=3;game.doubles=0;game.extraRoll=false;
  log(`${p.name} bị đưa vào tù tối đa 3 lượt: đổ đôi thì ra ngay, hết 3 lượt tự ra.`);
  toast('Áo sọc lên đồ. Kiến trong sân đang chờ bạn đếm.');sfx('jail');
}
function payJail(fromNet=false){
  if(!game||game.auction?.kind==='debt'||(online&&!fromNet&&!activeHuman()))return;
  let p=current();
  if(p.cash>=50){p.cash-=50;p.jail=0;log(`${p.name} trả ${formatMoney(50)} để ra tù.`);game.phase='roll';render();roll(fromNet)}
  else toast(moneyText('Không đủ 50₫.'));
}
function useJailCard(fromNet=false){
  if(!game||game.auction?.kind==='debt'||(online&&!fromNet&&!activeHuman()))return;
  let p=current();
  if(!p.jailCards)return toast('Bạn chưa có thẻ ra tù.');
  p.jailCards--;p.jail=0;game.phase='roll';log(`${p.name} dùng thẻ ra tù.`);render();roll(fromNet);
}
async function jailRoll(fromNet=false){
  if(!game||game.phase!=='jail'||(online&&!fromNet&&!activeHuman()))return;
  let p=current();game.dice=diceRoll(false,p);render();await delay(300);
  if(game.dice[0]===game.dice[1]){p.jail=0;game.doubles=0;game.extraRoll=false;log(`${p.name} đổ đôi, ra tù và đi tiếp.`);await moveSteps(game.turn,game.dice[0]+game.dice[1]);}
  else{p.jail--;if(p.jail<=0){p.jail=0;log(`${p.name} đã ở tù đủ 3 lượt, được ra tù.`)}else log(`${p.name} chưa đổ được đôi, còn tối đa ${p.jail} lượt trong tù.`);game.phase='done'}
  render();persist();
}
