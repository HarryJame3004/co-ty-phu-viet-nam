function startAuction(){
  let board=activeBoard();
  game.phase='auction';
  const owner=game.turn;
  const eligible=game.players.flatMap((p,i)=>!p.out&&p.cash>=10?[i]:[]);
  const bidder=eligible.includes(owner)?owner:(eligible.find(i=>i>owner)??eligible[0]??-1);
  game.auction={tile:current().pos,bid:0,leader:null,bidder,turnOwner:owner,passes:0,eligible,remaining:eligible.length};
  log(`Đấu giá ${board[current().pos][0]} bắt đầu từ 0₫ (giá gốc ${board[current().pos][2]}₫).`);
  auctionContinue();
}
function advanceBid(){
  let q=game.auction,ix=q.eligible.indexOf(q.bidder);
  for(let k=1;k<=q.eligible.length;k++){
    let nxt=q.eligible[(ix+k)%q.eligible.length];
    if(nxt>=0&&nxt!==q.leader&&game.players[nxt].cash>=q.bid+10){q.bidder=nxt;return}
  }
  q.bidder=-1;
}
function auctionBid(fromNet=false){
  if(!game||game.phase!=='auction'||(online&&!fromNet&&!activeHuman()))return;
  let q=game.auction;
  if(!q||q.bidder!==game.turn||current().out||current().cash<q.bid+10)return;
  q.bid+=10;q.leader=game.turn;q.passes=0;advanceBid();auctionContinue();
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
    if(q.leader!==null){
      let p=game.players[q.leader],d=board[q.tile];
      p.cash-=q.bid;p.properties.push(q.tile);game.owners[q.tile]=q.leader;
      if(d[1]==='property'){game.subAreas=game.subAreas||{};game.subAreas[q.tile]=1}
      log(`${p.name} thắng đấu giá ${d[0]} với ${q.bid}₫ (khu vực chuẩn 1.0x).`);sfx('buy');
      if(d[1]==='property')checkRegionComboBonus(q.leader,d[3]);
    }else log('Không ai mua đất trong phiên đấu giá.');
    if(q.turnOwner!=null)game.turn=q.turnOwner;
    game.auction=null;game.phase='done';checkWinner();render();persist();return;
  }
  game.turn=q.bidder;render();persist();
}
function sendJail(pi){
  let p=game.players[pi];p.pos=boardSpecial('jail');p.jail=3;game.doubles=0;game.extraRoll=false;
  log(`${p.name} bị đưa vào tù tối đa 3 lượt: đổ đôi thì ra ngay, hết 3 lượt tự ra.`);
  toast('Áo sọc lên đồ. Kiến trong sân đang chờ bạn đếm.');sfx('jail');
}
function payJail(fromNet=false){
  if(!game||(online&&!fromNet&&!activeHuman()))return;
  let p=current();
  if(p.cash>=50){p.cash-=50;p.jail=0;log(`${p.name} trả 50₫ để ra tù.`);game.phase='roll';render();roll(fromNet)}
  else toast('Không đủ 50₫.');
}
function useJailCard(fromNet=false){
  if(!game||(online&&!fromNet&&!activeHuman()))return;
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
