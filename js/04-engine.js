function newGame(n=0,speed='normal',name='Người chơi',piece=colors[0],net=false){
  clearMiniTimers();
  lastAutoDetailKey='';lastShownCardSeq=0;lastConfettiSeq=0;lastDiceSeqShown=null;
  online=net;
  myId=net?myId:'local';
  let mode=selectedBoardMode;
  let len=assetSlots({boardMode:mode});
  let makeP=(id,nm,pc,human,charId)=>({
    id,name:nm,piece:pc,charId,cash:0,pos:0,out:false,jail:0,jailCards:0,properties:[],human,isBot:!human,
    skipTurns:0,rentShield:0,buildDiscount:0,noBuyTurn:false,quizWins:0,duelWins:0,mortgages:0
  });
  let myChar=assignCharId(selectedCharId,[]).char;
  selectedCharId=myChar.id;
  let ps=[makeP(myId,name,piece,true,myChar.id)];
  let taken=new Set([piece]);
  let takenChars=new Set([myChar.id]);
  if(!net){
    for(let i=0;i<n;i++){
      let pc=colors.find(x=>!taken.has(x));taken.add(pc);
      let botChar=pickAvailableChar(takenChars);takenChars.add(botChar.id);
      ps.push(makeP('bot-'+i,botChar.name,pc,false,botChar.id));
    }
  }
  game={
    boardMode:mode,characterSkills:usesRentPhases({boardMode:mode})?3:0,settings:{auction:selectedAuction!==false},
    players:ps,turn:0,owners:Array(len).fill(null),houses:Array(len).fill(0),mortgaged:Array(len).fill(false),
    subAreas:{},regionBonusClaimed:{},rentPhase:0,
    log:[],historyId:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),historySeq:0,round:0,doubles:0,extraRoll:false,phase:'roll',speed,pass:speed==='fast'?300:200,dice:[1,1],lastRoll:0,diceSeq:0,
    auction:null,trade:null,event:null,eventRounds:0,deck:{chance:0,luck:0},winner:null,jackpot:0,seq:0,
    lastCard:null,cardSeq:0,confettiSeq:0,confettiKind:'fest',
    started:!net,characterLobby:net,roomCode:net?room:''
  };
  $('#lobby').classList.add('hidden');
  $('#game').classList.remove('hidden');
  if(!net)beginStartingCash();
  render();
  if(net&&isHost)broadcastState();
}

function updateMarketRent(){
  if(!usesRentPhases())return;
  const {phase,owned,total}=marketRentProgress();
  if(phase<=(game.rentPhase||0))return;
  game.rentPhase=phase;
  log(`📈 Tiền thuê đất lên ${RENT_PHASE_LABELS[phase]} · ${owned}/${total} ô đã có chủ.`);
}

function auctionOn(){return !game||!game.settings||game.settings.auction!==false}
function current(){return game.players[game.turn]}
function activeHuman(){return !online||(!!game&&!!current()&&current().id===myId)}
function myPlayer(){return game?.players.find(p=>p.id===myId)||null}

function diceRoll(){
  return[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)];
}

function copyRoomCode(){
  let c=game?.roomCode||room;
  if(!c)return;
  if(navigator.clipboard?.writeText){
    navigator.clipboard.writeText(c).then(()=>toast(`Đã sao chép mã phòng ${c}`)).catch(()=>toast(`Mã phòng: ${c}`));
  }else toast(`Mã phòng: ${c}`);
}

function startOnlineGame(){
  if(!isHost||!game||game.started)return;
  const blocker=roomStartBlock();
  if(blocker)return toast(blocker);
  game.started=true;
  game.phase='roll';
  game.turn=0;
  let modeLabel=`${boardTitle()} (${boardLen()} ô)`;
  log(`Ván đấu (${modeLabel} · đấu giá ${auctionOn()?'BẬT':'TẮT'}) bắt đầu với ${game.players.length} người chơi. Quay vốn trước khi đổ xúc xắc.`);
  beginStartingCash();
  render();
  broadcastState();
}

function turnCharacterName(p){return p?.charId?getCharacter(p.charId).name:(p?.name||'Người chơi');}

function playerTagsHtml(p){
  let tags=[];
  if(p.jail)tags.push(`<span class="status-pill">🔒 Tù ${p.jail} lượt</span>`);
  if(p.jailCards)tags.push(`<span class="status-pill">🪪 Ra tù ×${p.jailCards}</span>`);
  if(p.skipTurns)tags.push(`<span class="status-pill">⏭️ Nghỉ ${p.skipTurns} lượt</span>`);
  if(p.rentShield)tags.push(`<span class="status-pill">🛡️ Miễn thuê ×${p.rentShield}</span>`);
  if(p.buildDiscount)tags.push(`<span class="status-pill">📜 Sổ đỏ -50% ×${p.buildDiscount}</span>`);
  if(p.noBuyTurn)tags.push(`<span class="status-pill">👛 Quên ví</span>`);
  const loanTag=debtLoanTag(p);if(loanTag)tags.push(loanTag);
  return tags.length?`<div class="status-tags">${tags.join('')}</div>`:'';
}

const TURN_LIMIT_MS=180000;
let turnClockTimer=null;
function turnClockActive(){
  return !!game?.started&&game.winner===null&&game.phase!=='defeat'&&!startingCashWaiting();
}
function turnClockExpired(){
  return turnClockActive()&&game.turnClockRound===game.round&&Number.isFinite(game.turnEndsAt)&&Date.now()>=game.turnEndsAt;
}
function turnClockPulse(){
  clearTimeout(turnClockTimer);turnClockTimer=null;
  const status=$('#status');
  let badge=$('#turnCountdown');
  if(!turnClockActive()){if(badge)badge.hidden=true;return;}
  const authority=!online||isHost;
  if(authority&&(game.turnClockRound!==game.round||!Number.isFinite(game.turnEndsAt))){
    game.turnClockRound=game.round;
    game.turnEndsAt=Date.now()+TURN_LIMIT_MS;
  }
  if(!Number.isFinite(game.turnEndsAt))return;
  const seconds=Math.max(0,Math.ceil((game.turnEndsAt-Date.now())/1000));
  if(!badge&&status){
    badge=document.createElement('div');
    badge.id='turnCountdown';
    badge.style.cssText='text-align:center;font-weight:700;font-variant-numeric:tabular-nums';
    status.after(badge);
  }
  if(badge){
    badge.hidden=false;
    badge.textContent=seconds?'⏱ Còn '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'⏱ Hết giờ lượt';
  }
  if(!seconds&&authority){
    const state=game,round=state.round;
    if(state.skillWindow||state.pending||['rolling','card','starting_cash'].includes(state.phase)||state.auction?.kind==='debt'){
      // Resolve already-started work with its own deadlines; don't skip a payment or a reveal.
    }else if(state.auction){
      state.auction.bidder=-1;
      auctionContinue();return true;
    }else if(state.trade){
      answerTrade(false,state.players[state.trade.to]?.id);return true;
    }else{
      state.extraRoll=false;state.arrival=null;
      closeModal();log('⏱ Hết 3 phút, tự động chuyển lượt.');
      nextTurn(true);
      if(game!==state||state.round!==round)return true;
    }
  }
  if(seconds||authority)turnClockTimer=setTimeout(turnClockPulse,seconds?Math.min(1000, Math.max(1,(game.turnEndsAt-Date.now())%1000||1000)):250);
}

function render(){
  renderSkillV2Window();
  if(!game){turnClockPulse();return;}
  if(renderCharacterRoom()){turnClockPulse();return;}
  maybeStartDebtAuction();
  document.body.dataset.phase=game.pending?'pending':game.phase;
  document.body.dataset.started=game.started?'1':'0';
  let board=activeBoard();
  makeBoard();
  renderCombatFx();
  let modeLabel=`${boardTitle()} (${boardLen()} ô)`;
  let rb=$('#roomBar');
  if(online){
    rb.classList.remove('hidden');
    let rc=game.roomCode||room;
    rb.innerHTML=game.started
      ?`<span class="room-compact">Phòng <b>${esc(rc)}</b> · ${game.players.length}/${MAX_PLAYERS} người · 🔨 Đấu giá ${auctionOn()?'bật':'tắt'}</span><span class="room-compact-btns"><button type="button" id="copyInviteBtn" class="green">🔗 Mời bạn</button><button type="button" id="shareInviteBtn">📤</button></span><input id="inviteLinkInput" class="hidden" readonly value="${esc(inviteLink(rc))}" aria-label="Link mời vào phòng">`
      :`<span>Phòng <b>${esc(rc)}</b> · ${modeLabel} · 🔨 Đấu giá ${auctionOn()?'BẬT':'TẮT'} · ${game.players.length}/${MAX_PLAYERS} · Đang chờ</span><button type="button" id="copyCodeBtn">📋 Chép mã</button>`
      +`<div class="invite-row"><input id="inviteLinkInput" readonly value="${esc(inviteLink(rc))}" aria-label="Link mời vào phòng"><button type="button" id="copyInviteBtn" class="green">🔗 Chép link mời</button><button type="button" id="shareInviteBtn">📤 Chia sẻ</button></div>`
      +'<div class="small" style="width:100%">Gửi link mời thêm bạn. Cần ít nhất 2 người để bắt đầu.</div>';
    let ccb=$('#copyCodeBtn');if(ccb)ccb.onclick=copyRoomCode;
    $('#copyInviteBtn').onclick=()=>copyInviteLink(rc);
    $('#shareInviteBtn').onclick=()=>shareInviteLink(rc);
    $('#inviteLinkInput').onclick=e=>e.target.select();
  }else rb.classList.add('hidden');

  let curTileName=board[current()?.pos||0]?.[0]||'';
  let meNow=myPlayer();
  let myBar=$('#myBar');
  if(myBar&&meNow){
    myBar.innerHTML=`${renderCharAvatar(meNow,'sm')}<span class="my-bar-main"><b>${esc(meNow.name)} (bạn)</b><small>📍 ${esc(board[meNow.pos]?.[0]||'')} · 🏠 ${meNow.properties.length} đất</small></span><span class="my-cash">${startingCashLabel(meNow)}</span>`;
  }
  renderDebitUi(meNow);
  renderCharacterSkillStatus(meNow);
  renderBankruptcyNotice();
  let tabPlayers=document.querySelector('.side-tabs [data-tab="players"]');
  if(tabPlayers)tabPlayers.textContent=`👥 Người ${game.players.length}`;
  let tabAssets=document.querySelector('.side-tabs [data-tab="assets"]');
  if(tabAssets)tabAssets.textContent=`🏠 Đất ${meNow?meNow.properties.length:0}`;
  $('#status').textContent=!game.started
    ?(isHost&&game.players.length<2
      ?`Cần ít nhất 2 người để bắt đầu.`
      :isHost
        ?`👉 Đã có ${game.players.length}/${MAX_PLAYERS} người — bấm Bắt đầu ván!`
        :`⏳ Đã vào phòng (${game.players.length}/${MAX_PLAYERS}) — chờ chủ phòng bắt đầu…`)
    :startingCashWaiting()?startingCashStatus()
    :game.phase==='defeat'?`💸 Bạn đã phá sản`
    :game.winner!==null
      ?`${game.players[game.winner].name} thắng ván!`
      :game.pending?.kind==='debt_loan'?debtLoanStatus(game.pending)
      :game.pending?.kind==='debt_sale'?`🏠 ${game.players[game.pending.player].name} đang xoay tiền`
      :game.pending?.kind==='lottery'
        ?`🎟️ ${game.players[game.pending.player].name} đang ghé Cửa hàng vé số`
      :game.pending
        ?`🎯 Đang có thử thách`
        :game.phase==='card'
          ?`${turnCharacterName(current())} đang lật thẻ…`
        :game.phase==='buy'
          ?auctionOn()?`👉 Mua ${curTileName} hay đưa đấu giá?`:`👉 Mua ${curTileName} hay bỏ qua? (đấu giá tắt)`
          :game.phase==='auction'
            ?`Đấu giá · lượt ${game.auction?.bidder>=0?turnCharacterName(game.players[game.auction.bidder]):'kết thúc'}`
            :game.phase==='jail'
              ?`${turnCharacterName(current())} đang trong tù`
              :game.phase==='travel'
                ?`${turnCharacterName(current())} chọn ô để du lịch tới`
                :game.phase==='done'&&game.extraRoll
                  ?`${turnCharacterName(current())} đổ đôi — được đổ tiếp`
              :game.phase==='trade'
                ?`${game.players[game.trade?.to]?.name||'Người chơi'} xem đề nghị trao đổi`
                :game.phase==='done'
                  ?activeHuman()?'✅ Xong lượt — bấm Kết thúc lượt':`✅ ${turnCharacterName(current())} xong lượt`
                   :`Lượt của ${turnCharacterName(current())}${activeHuman()&&current()?.id===myId?' (bạn)':''}`;

  if(turnClockPulse())return;
  const rentBadge=$('#rentMarketBadge');
  const market=marketRentProgress();
  rentBadge.hidden=!game.started||!market.phase;
  if(!rentBadge.hidden)rentBadge.textContent=`📈 Thuê đất ${RENT_PHASE_LABELS[market.phase]} · ${market.owned}/${market.total} ô có chủ`;
  let eb=$('#eventBanner');
  if(eb){
    const evText={
      festival:'🎪 Lễ hội phố: tiền thuê tăng 50% vòng này!',
      storm:'🌧️ Mưa bão: tiền thuê đất giảm 50% vòng này!',
      flood:'🌊 Mưa ngập: phí bơm nước chỉ thu một lần với người ở ngoài Trạm.',
      traffic:moneyText('🚦 Kẹt xe toàn thành phố: đi qua bến xe được hoàn 30₫!'),
      tet:moneyText('🧧 Mùa Tết sum vầy: qua Trạm nhận thêm +50₫ lì xì!')
    };
    if(game.event&&evText[game.event]){
      const flood=game.event==='flood'&&game.floodCharge?.round===game.round?game.floodCharge:null;
      eb.textContent=flood?(flood.players.includes(myId)
        ? `🌊 Mưa ngập: bạn đã trả ${formatMoney(flood.amount)} phí bơm nước.`
        : flood.players.length?'🌊 Mưa ngập: bạn không bị thu phí.':'🌊 Mưa ngập: không có ai bị thu phí.')
        :evText[game.event];
      eb.classList.remove('hidden');
    }
    else eb.classList.add('hidden');
  }

  maybeShowDice();
  $('#dice').innerHTML=game.diceSeq?game.dice.map(n=>{
    const pips=[[0],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]][n]||[];
    return `<svg class="mini-die" viewBox="0 0 30 30" role="img" aria-label="${n} chấm">
      <rect x="1" y="1" width="28" height="28" rx="6" fill="#fffaf0" stroke="#182326" stroke-width="2"/>
      ${pips.map(k=>`<circle cx="${8+(k-1)%3*7}" cy="${8+Math.floor((k-1)/3)*7}" r="2.1" fill="#182326"/>`).join('')}
    </svg>`;
  }).join('<span class="dice-plus">+</span>')+`<b class="dice-total">=${game.dice[0]+game.dice[1]}</b>`:'';
  $('#players').innerHTML=game.players.map((p,i)=>`<div class="player ${game.started&&!startingCashWaiting()&&i===game.turn?'active':''}" onclick="window.inspectPlayer(${i})">${renderCharAvatar(p,'md')}<div><b>${esc(p.name)}${online&&p.id===myId?' (bạn)':''}${p.out?' · phá sản':''}</b><small>${esc(getCharacter(p.charId).name)} · ${p.properties.length} tài sản · ô ${esc(board[p.pos]?.[4]||board[p.pos]?.[0]||'')}</small>${playerTagsHtml(p)}</div><span class="cash">${startingCashLabel(p)}</span></div>`).join('');

  let me=myPlayer();
  let canManage=!!me&&game.started&&game.winner===null&&activeHuman()&&!['rolling','card','starting_cash','pending','defeat'].includes(game.phase)&&!game.auction&&!game.trade&&me.id===current().id;
  $('#assets').innerHTML=me&&me.properties.length
    ?me.properties.map(i=>{
      let d=assetEntry(i);
      if(!d)return '';
      let subInfo=d[1]==='property'?` (${areaTag(i)})`:'';
      return `<div class="formrow" style="margin:4px 0"><span>${esc(d[0])}${subInfo}${game.mortgaged[i]?' · thế chấp':''}${game.houses[i]?` · ${game.houses[i]===5?'khách sạn':game.houses[i]+' nhà'}`:''}</span><button ${canManage?'':'disabled'} onclick="window.mortgage(${i})">${game.mortgaged[i]?'Chuộc':'Thế chấp'}</button>${d[1]==='property'?`<button ${canManage?'':'disabled'} onclick="window.build(${i})">Xây</button>`:''}</div>`;
    }).join('')
    :'<span class="small">Chưa có đất.</span>';
  renderLoanLedger();
  const bankruptcyBtn=$('#declareBankruptcy');
  if(bankruptcyBtn)bankruptcyBtn.hidden=!canDeclareBankruptcy(game.players.findIndex(p=>p.id===myId));

  renderLog();
  renderTrade();
  actions();
  const auctionInfo=$('#auctionInfo'),sale=game.auction;
  if(auctionInfo)auctionInfo.innerHTML=sale?.kind==='debt'
    ?`<div class="small"><b>Đấu giá trả nợ:</b> ${esc(assetName(sale.tile))} · Đất trống · Người bán: ${esc(game.players[sale.seller].name)}<br>Giá hiện tại: ${formatMoney(sale.bid)}. Toàn bộ giá thắng chuyển cho người bán. Mỗi lượt trả giá có 20 giây.</div>`
    :sale?`<div class="small"><b>Đấu giá đất trống:</b> ${esc(assetName(sale.tile))} · Mỗi lượt trả giá có 20 giây.</div>`:'';
  const purchaseTile=$('#dialog')?.dataset.purchaseTile;
  if(purchaseTile!=null&&!$('#modal').classList.contains('hidden')&&(
    !game.started||game.phase!=='buy'||game.winner!==null||
    current()?.id!==myId||current().pos!==Number(purchaseTile)||(usesLots()?!openLotsOn(Number(purchaseTile)).length:game.owners[Number(purchaseTile)]!==null)
  ))closeModal();

  if(game.lastCard&&game.lastCard.seq>lastShownCardSeq){
    lastShownCardSeq=game.lastCard.seq;
    const reveal=game.lastCard;
    if(!reveal.privateReveal)cardFlip(reveal.title,reveal.txt,reveal.art,reveal.playerName);
    else if(game.phase==='card'){
      if(reveal.drawerId!==myId)showCardNotice(reveal);
      else cardFlip(reveal.title,reveal.txt,reveal.art,reveal.playerName);
    }
  }
  renderPendingPopup();
  renderLotteryNotice();
  if((game.confettiSeq||0)>lastConfettiSeq){
    lastConfettiSeq=game.confettiSeq;
    const winnerId=game.confettiWinnerId??(game.winner!==null?game.players[game.winner]?.id:null);
    if(winnerId==null||winnerId===myId)launchConfetti(game.confettiKind||'fest');
  }
  if(game.started&&game.phase==='buy'&&activeHuman()&&current()?.id===myId&&!current()?.isBot&&!game.pending&&!current()?.noBuyTurn){
    let pos=current().pos;
    if(board[pos]?.[1]==='property'){
      let key=`${game.round}-${game.turn}-${pos}`;
      if(key!==lastAutoDetailKey){
        lastAutoDetailKey=key;
        selectedSubPick=1;
        showTileDetail(pos,true);
      }
    }
  }
  if(usesLots()&&game.phase==='done'&&!game.arrival?.shown&&game.arrival?.player===game.turn&&current()?.id===myId&&!current()?.out){
    const {tile,seq}=game.arrival,key=`arrive-${seq}`;
    if(current().pos===tile&&key!==lastAutoDetailKey){lastAutoDetailKey=key;showTileDetail(tile);}
  }
  renderStartingCash();
  maybeShowFinalResults();
}

function actions(){
  let a=$('#actions');a.innerHTML='';
  const center=$('#centerControls');
  center?.replaceChildren();
  const p=current();
  if(center&&game.started&&!game.pending&&game.winner===null&&p&&!p.out&&!p.isBot&&p.id===myId){
    const fn=game.phase==='roll'?['Đổ xúc xắc','roll',()=>roll()]
      :game.phase==='jail'?['Đổ đôi để ra tù','jail',()=>jailRoll()]
      :game.phase==='done'?(game.extraRoll&&!p.jail?['Đổ tiếp','extraroll',()=>extraRoll()]:['Kết thúc lượt','pass',()=>nextTurn()]):null;
    if(fn){
      const button=el('button',fn[1]==='pass'?'center-roll center-pass':'center-roll');
      button.type='button';
      if(fn[1]==='pass')button.textContent=fn[0];
      else button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="16" cy="16" r="1"/></svg><span>'+fn[0]+'</span>';
      button.onclick=()=>{
        if(button.disabled)return;
        if(online&&!isHost){
          sendNet({type:'action',id:myId,action:fn[1],value:null});
          button.disabled=true;
          setTimeout(()=>{button.disabled=false},1500);
        }else fn[2]();
      };
      center.append(button);
    }
  }
  const addLocal=(label,fn,cls='')=>{
    let b=el('button',cls,label);
    b.onclick=fn;
    a.append(b);
    return b;
  };
  const actBtn=(label,actionName,value,localFn,cls='')=>{
    addLocal(label,()=>{
      if(online&&!isHost){
        sendNet({type:'action',id:myId,action:actionName,value});
      }else localFn();
    },cls);
  };

  if(!game.started){
    if(isHost){
      const start=addLocal('Bắt đầu',startOnlineGame,'primary full');
      start.disabled=!!roomStartBlock();
    }else{
      a.innerHTML='<span class="small full">Bạn đã vào bàn cờ. Chờ chủ phòng bấm Bắt đầu ván…</span>';
    }
    addLocal('🎭 Đổi nhân vật',()=>openCharPickerModal(true),'full');
    return;
  }
  if(game.pending||startingCashWaiting())return;
  if(game.phase==='defeat'){addLocal('Về sảnh',()=>location.reload(),'green');return;}
  if(game.winner!==null){
    addLocal('Xếp hạng',rankGame,'green');
    addLocal('Về sảnh',()=>location.reload());
    return;
  }
  if(game.phase==='trade'){
    let targetId=game.players[game.trade?.to]?.id;
    if(!online||targetId===myId){
      addLocal('Chấp nhận trao đổi',()=>answerTrade(true),'green');
      addLocal('Từ chối',()=>answerTrade(false));
    }else{
      a.innerHTML=`<span class="small full">Đang chờ ${esc(game.players[game.trade?.to]?.name||'người chơi')} trả lời trao đổi…</span>`;
    }
    return;
  }
  if(online&&!activeHuman()){
    a.innerHTML=`<span class="small full">Đang chờ ${esc(turnCharacterName(current()))} thao tác…</span>`;
    return;
  }
  if(game.phase==='roll'){
    if(current().jail){
      actBtn(moneyText('Trả 50₫'),'payjail',null,()=>payJail(),'primary');
      actBtn('Dùng thẻ ra tù','usecard',null,()=>useJailCard());
    }
  }else if(game.phase==='buy'){
    let pos=current().pos,d=activeBoard()[pos];
    if(d[1]==='property'){
      addLocal('Mở bảng mua đất',()=>showTileDetail(pos,true),'primary full');
    }else{
      actBtn(`Mua ${formatMoney(d[2])} · còn ${formatMoney(current().cash-d[2])}`,'buy',{doBuy:true,sub:1},()=>buy(true),'primary');
      actBtn(auctionOn()?'Đưa đấu giá':'Bỏ qua (không mua)','buy',{doBuy:false},()=>buy(false),'green');
    }
  }else if(game.phase==='auction'){
    let q=game.auction;
    if(q&&q.bidder===game.turn){
      actBtn(`Bỏ qua${q.bid?` · giá ${formatMoney(q.bid)}`:''}`,'auctionpass',null,()=>auctionPass());
      actBtn(`Trả ${formatMoney(nextAuctionBid(q))}`,'bid',null,()=>auctionBid(),'green');
    }else a.innerHTML='<span class="small full">Chờ đấu giá…</span>';
  }else if(game.phase==='jail'){
    actBtn(moneyText('Trả 50₫'),'payjail',null,()=>payJail());
  }else if(game.phase==='travel'){
    addLocal('✈️ Chọn ô để du lịch tới',openTravelPicker,'primary full');
  }else if(game.phase==='done'){
    if(!center&&(!game.extraRoll||current().jail||current().out)) actBtn('✅ Kết thúc lượt','pass',null,()=>nextTurn(),'green full');
  }
}

function clearTile(){game.phase='done';render();persist();}
async function extraRoll(fromNet=false){
  if(!game||game.skillWindow||game.phase!=='done'||!game.extraRoll||(online&&!fromNet&&!activeHuman()))return;
  if(current().jail||current().out){game.extraRoll=false;render();persist();return}
  const state=game,p=current();
  if(usesModernCharacterSkills(state)){
    if(await skillV2AfterLand(state,p)||game!==state||current()!==p)return;
    await skillV2Event('bonus',p,{dest:p.pos});
    if(game!==state)return;
    if(!game.extraRoll){render();persist();return;}
  }
  game.extraRoll=false;game.phase='roll';
  log(`${current().name} đổ tiếp nhờ xúc xắc đôi.`);
  render();persist();return roll(fromNet,true);
}
function openTravelPicker(){
  if(!game||game.phase!=='travel'||!activeHuman())return;
  let board=activeBoard(),p=current();
  let btns=board.map((d,i)=>i===p.pos?'':`<button type="button" class="travel-opt" onclick="window.travelPick(${i})"><b>${esc(d[4]||d[0])}</b><small>${d[2]&&d[1]!=='tax'?formatMoney(d[2],{compact:true}):esc({start:'Nhận tiền',jail:'Thăm tù',vacation:'Mất 1 lượt',gotojail:'Vào tù',chance:'Rút thẻ',luck:'Rút thẻ',tax:'Nộp '+formatMoney(d[2],{compact:true})}[d[1]]||'')}</small></button>`).join('');
  showModal(`<h2>✈️ Du lịch — chọn ô muốn tới</h2><p class="small">Bay thẳng tới ô bất kỳ, ô đích xử lý như đáp bình thường (mua đất, trả thuê, rút thẻ, vào tù…).</p><div class="travel-grid">${btns}</div>`);
}
async function travelTo(i,fromNet=false){
  if(!game||game.skillWindow||game.phase!=='travel'||(online&&!fromNet&&!activeHuman()))return;
  let board=activeBoard(),p=current();
  i=Number(i);
  if(!Number.isInteger(i)||i<0||i>=board.length||i===p.pos)return;
  const travelGame=game;
  closeModal();
  game.phase='rolling';
  log(`✈️ ${p.name} du lịch tới ${board[i][0]}.`);
  p.pos=i;sfx('bonus');render();persist();
  await delay(350);
  if(game!==travelGame)return;
  await land(game.turn,{viaTravel:true});
  if(game!==travelGame)return;
  if(current()===p&&(p.jail||p.out))game.extraRoll=false;
  render();persist();
}
async function roll(fromNet=false,bonusRoll=false){
  if(!game||game.skillWindow||!game.started||game.phase!=='roll'||(online&&!fromNet&&!activeHuman()))return;
  const rollingGame=game;
  game.phase='rolling';render();persist();
  let p=current();
  if(usesModernCharacterSkills(rollingGame)){
    await skillV2BeforeRoll(p,bonusRoll);
    if(game!==rollingGame)return;
  }
  game.dice=diceRoll();
  let [a,b]=game.dice;
  game.lastRoll=a+b;
  log(`${p.name} đổ ${a} + ${b} = ${a+b}.`);sfx('dice');
  game.diceSeq=(game.diceSeq||0)+1;render();persist();
  await delay(1900);
  if(game!==rollingGame)return;
  const fromJail=p.jail>0;
  if(p.jail){
    if(a===b){p.jail=0;game.doubles=0;game.extraRoll=false;log(`${p.name} đổ đôi, ra tù và đi tiếp ${a+b} ô.`);sfx('jail');}
    else{
      p.jail--;
      if(p.jail<=0){p.jail=0;log(`${p.name} đã ở tù đủ 3 lượt, được ra tù. Lượt sau đổ bình thường.`)}
      else log(`${p.name} vẫn ở tù (còn tối đa ${p.jail} lượt nữa).`);
      game.phase='done';render();persist();return;
    }
  }else if(a===b){
    game.doubles++;
    if(game.doubles>=3){log(`${p.name} đổ đôi 3 lần liên tiếp!`);sendJail(game.turn);if(usesModernCharacterSkills(rollingGame))await skillV2FlushJail();if(game===rollingGame){game.phase='done';if(!usesModernCharacterSkills(rollingGame)||!await skillV2FinishAction(rollingGame,p))clearTile();}return}
    game.extraRoll=!usesModernCharacterSkills(game)||!tsv2HasLock(game,p,'bonusLock');
    if(!game.extraRoll)log(p.name+' đổ đôi, nhưng lượt đổ thêm bị khóa.');
    if(game.extraRoll)log(`${p.name} đổ xúc xắc đôi (${game.doubles}/3) — xử lý xong ô này được đổ tiếp một lượt.`);
  }
  if(a===b)activeCharacterSkill(p,'doubles');
  await moveSteps(game.turn,a+b,{fromJail});
  if(game!==rollingGame)return;
  if(current()===p&&(p.jail||p.out))game.extraRoll=false;
  render();
  persist();
}
function delay(ms){return new Promise(r=>setTimeout(r,ms))}
async function moveSteps(pi,count,opts={}){
  const movingGame=game;
  let p=game.players[pi],len=boardLen(),board=activeBoard();
  let context=null;
  if(usesModernCharacterSkills(movingGame)){
    context=await skillV2Landing(p,count,opts);
    if(game!==movingGame)return;
    count+=context.offset||0;
  }
  for(let j=0;j<count;j++){
    p.pos=(p.pos+1)%len;
    if(game.event==='traffic'&&board[p.pos]?.[1]==='station'){
      p.cash+=30;
      log(`🚦 Kẹt xe hoàn vé: ${p.name} qua ${board[p.pos][0]} nhận +${formatMoney(30)}.`);
    }
    if(p.pos===0){
      let tetBonus=game.event==='tet'?50:0;
      let passAmt=game.pass+tetBonus;
      p.cash+=passAmt;
      activeCharacterSkill(p,'start');
      log(`${p.name} qua Trạm khởi hành, nhận ${formatMoney(game.pass)}${tetBonus?` + ${formatMoney(tetBonus)} lì xì Tết`:''}.`);
      let living=game.players.filter(x=>!x.out),min=Math.min(...living.map(x=>x.cash));
      if(p.cash-passAmt===min){p.cash+=100;log(`Lội ngược dòng công khai: ${p.name} nhận trợ cấp ${formatMoney(100)}.`)}
      sfx('bonus');
      triggerConfettiEvent(game.event==='tet'?'tet':'fest');
    }
    render();sfx('step');await delay(80);
    if(game!==movingGame)return;
  }
  if(context?.noBuy&&game.owners[p.pos]===null)p.noBuyTurn=true;
  await land(pi);
  if(game===movingGame&&current()===p&&context&&!p.jail&&!p.out&&!['winner','defeat','travel'].includes(game.phase)){
    movingGame.skillLanding={owner:p.id,round:movingGame.round,ctx:{...context,board:undefined}};
    await skillV2AfterLand(movingGame,p);
  }
}

async function land(pi,opts={}){
  const landingGame=game;
  let board=activeBoard(),p=game.players[pi],d=board[p.pos],own=game.owners[p.pos];
  if(d[1]==='property'&&usesLots()){
    const id=propertyArrival(pi),owner=game.owners[id],open=openLotsOn(p.pos);
    const arrivalSeq=(game.arrivalSeq||0)+1;
    game.arrivalSeq=arrivalSeq;
    game.landedAsset=id;
    game.arrival={seq:arrivalSeq,tile:p.pos,player:pi,asset:id,paid:0};
    if(owner!=null&&owner!==pi&&!game.mortgaged[id]){
      let rent=rentFor(id,game.lastRoll);
      if(game.event==='festival')rent=Math.ceil(rent*1.5);
      if(game.event==='storm')rent=Math.ceil(rent*.5);
      if(p.rentShield>0){p.rentShield--;log(`🛡️ ${p.name} được miễn thuê ${assetName(id)}.`);}
      else{payRent(pi,owner,rent,`${p.name} trả ${formatMoney(rent)} tiền thuê ${assetName(id)} cho ${game.players[owner].name}.`);game.arrival.paid=rent;}
    }
    if(p.noBuyTurn){p.noBuyTurn=false;log(`👛 ${p.name} quên ví, không thể mua lô trong lượt này.`);}
    else if(open.length){game.phase='buy';log(`${d[0]} còn ${open.length} lô trống.`);}
  }else if(d[1]==='property'||d[1]==='station'||d[1]==='company'){
    if(own===null){
      if(p.noBuyTurn){
        p.noBuyTurn=false;
        log(`👛 ${p.name} quên ví nên không thể mua ${d[0]} lượt này!`);
        toast('Quên ví: bỏ lỡ cơ hội mua đất!');
      }else{
        let minPrice=d[1]==='property'?tilePurchasePrice(p.pos,0):d[2];
        game.phase='buy';
        if(p.cash<minPrice&&d[1]==='property')log(`${p.name} có thể huy động thêm tiền để mua ${d[0]} hoặc bỏ qua.`);
        else if(p.cash<minPrice){if(auctionOn()){log(`${p.name} không đủ tiền mua ${d[0]}; đưa ra đấu giá.`);startAuction()}else{log(`${p.name} không đủ tiền mua ${d[0]}; đấu giá đang tắt nên bỏ qua.`);game.phase='done'}}
        else log(`${d[0]} còn trống, giá gốc ${formatMoney(d[2])}.`);
      }
    }else if(own!==pi&&!game.mortgaged[p.pos]){
      const rent=rentWithCurrentEvent(rentFor(p.pos,game.lastRoll),d[1]);
      if(p.rentShield>0){
        p.rentShield--;
        log(`🛡️ ${p.name} dùng thẻ Hàng xóm tốt bụng, được miễn ${formatMoney(rent)} tiền thuê cho ${game.players[own].name}!`);
        toast(`Miễn ${formatMoney(rent)} tiền thuê!`);
        sfx('bonus');
      }else{
        payRent(pi,own,rent,`${p.name} trả ${formatMoney(rent)} tiền thuê cho ${game.players[own].name}.`);
      }
    }else{
      if(own===pi&&d[1]==='property'&&!game.mortgaged[p.pos])activeCharacterSkill(p,'own');
      log(`${p.name} ghé thăm ${d[0]}.`);
    }
  }else if(d[1]==='tax'){
    chargeCash(p,d[2],'Thuế tài sản');activeCharacterSkill(p,'tax',d[2]);game.jackpot=(game.jackpot||0)+d[2];
    log(`${p.name} nộp ${formatMoney(d[2])} vào Quỹ xóm (đang có ${formatMoney(game.jackpot)}).`);
    if(p.cash<0)resolveDebt(p);
  }else if(d[1]==='bell'){
    startSpeedQuiz({player:pi,single:true,returnPhase:'done'});
  }else if(d[1]==='lottery'){
    startLotteryVisit(pi);
  }else if(d[1]==='nhanpham'){
    await drawCard('nhanpham',pi);
    if(game!==landingGame)return;
  }else if(d[1]==='chance'||d[1]==='luck'){
    await drawCard(d[1],pi,{quiz:Math.random()<0.25&&!game.pending});
    if(game!==landingGame)return;
  }else if(d[1]==='gotojail'){
    sendJail(pi);
    if(usesModernCharacterSkills(landingGame))await skillV2FlushJail();
    if(game!==landingGame)return;
  }else if(d[1]==='vacation'){
    let prize=game.jackpot||0;
    if(prize>0){game.jackpot=0;p.cash+=prize}
    p.skipTurns=(p.skipTurns||0)+1;
    log(`🏖️ ${p.name} vào ô Kỳ nghỉ${prize?`, nhận Quỹ xóm ${formatMoney(prize)}`:''} — nghỉ dưỡng nên mất 1 lượt đi.`);
    toast('Kỳ nghỉ: mất 1 lượt đi!');
    if(prize)triggerConfettiEvent('fest');
    sfx('bonus');
  }else if(d[1]==='travel'){
    activeCharacterSkill(p,'travel');
    game.phase='travel';
    if(usesModernCharacterSkills(landingGame)){
      const ctx=await skillV2Event('travel',p,{dest:p.pos});
      if(game!==landingGame)return;
      if(Number.isInteger(ctx?.travelTo)){await travelTo(ctx.travelTo,true);return;}
    }
    log(`✈️ ${p.name} đáp ô Du lịch — được chọn bay tới ô bất kỳ trên bàn.`);
    toast('Ô Du lịch: chọn ô muốn tới!');
    sfx('bonus');
  }else if(d[1]==='start'&&opts.viaTravel){
    p.cash+=game.pass;
    log(`${p.name} du lịch về Trạm khởi hành, nhận ${formatMoney(game.pass)}.`);
    sfx('bonus');triggerConfettiEvent('fest');
  }else log(`${p.name} đến ${d[0]}.`);
  checkWinner();
  if(game.phase!=='buy'&&game.phase!=='auction'&&game.phase!=='pending'&&game.phase!=='travel'&&game.phase!=='winner')game.phase='done';
  if(usesModernCharacterSkills(landingGame)&&await skillV2FinishAction(landingGame,p))return;
  render();persist();
}

function rentFor(i,rollv){
  let board=activeBoard(),d=assetEntry(i),owner=game.owners[i],level=game.houses[i];
  if(!d||owner==null||game.mortgaged[i])return 0;
  if(usesLots()&&d[1]==='property')return quoteRent(lotProvince(i),assetArea(i),level);
  if(d[1]==='station'){let n=game.players[owner].properties.filter(j=>board[j]?.[1]==='station').length;return[0,25,50,100,200][n]||25}
  if(d[1]==='company'){let n=game.players[owner].properties.filter(j=>board[j]?.[1]==='company').length;return rollv*(n===2?10:4)}
  return quoteRent(i,game.subAreas?.[i]??1,level,{set:ownsSet(owner,d[3]),full:ownsFullRegion(owner,d[3])});
}
function payRent(from,to,amount,msg){
  const payer=game.players[from],owner=game.players[to];
  if(!payer||!owner||payer===owner||!Number.isFinite(amount)||amount<0)return;
  const tile=payer.pos, kind=activeBoard()[tile]?.[1];
  const cut=kind==='property'?rocketRentReduction(tile,amount):0;
  if(cut){
    delete game.rocketHit;
    amount-=cut;
    log(`🚀 ${assetName(tile)}: tiền thuê giảm ${formatMoney(cut)} trong lần này.`);
    msg=`${payer.name} trả ${formatMoney(amount)} tiền thuê cho ${owner.name}.`;
  }
  chargeCash(payer,amount,'Trả tiền thuê cho '+owner.name);owner.cash+=amount;
  if(kind==='property')activeCharacterSkill(payer,'rent',amount);
  activeCharacterSkill(owner,'collect',amount);
  sfx('cash');log(msg);
  if(payer.cash<0)resolveDebt(payer);
}
function resolveDebt(p){
  if(p.cash>0||p.out)return;
  enqueueDebt(p);
}
function checkRegionComboBonus(pi,color){
  if(usesColorSets()||usesLots()||getActiveMode()!=='vn63'||!color)return;
  game.regionBonusClaimed=game.regionBonusClaimed||{};
  if(game.regionBonusClaimed[color])return;
  if(ownsFullRegion(pi,color)){
    game.regionBonusClaimed[color]=true;
    let p=game.players[pi];
    p.cash+=150;
    log(`🏆 COMBO ĐỦ VÙNG ${REGION_NAMES[color]||color}: ${p.name} nhận thưởng +${formatMoney(150)} và tăng tiền thuê vùng!`);
    toast(`Combo Đủ Vùng ${REGION_NAMES[color]||color}: +${formatMoney(150)}!`);
    triggerConfettiEvent('fest');sfx('bonus');
  }
}

async function buy(doBuy,fromNet=false,subIdx=1){
  if(game?.skillWindow)return;
  if(!game||game.phase!=='buy'||(online&&!fromNet&&!activeHuman()))return;
  let board=activeBoard(),p=current(),i=p.pos,d=board[i];
  if(p.out)return;
  let sIdx=[0,1,2].includes(Number(subIdx))?Number(subIdx):1;
  if(usesLots()&&d?.[1]==='property'){
    const additions=openLotsOn(i);
    if(doBuy){
      const target=lotsAt(i)[sIdx];
      if(!additions.includes(target)||p.cash<landValue(target))return;
      const price=landValue(target);
      chargeCash(p,price,'Mua '+assetName(target));p.properties.push(target);game.owners[target]=game.turn;
      log(`${p.name} mua ${assetName(target)} với giá ${formatMoney(price)}.`);
      closeModal();moneyEffect(`−${formatMoney(price)}`);sfx('buy');
      game.phase='done';
      if(game.arrival)game.arrival.shown=true;
      render();persist();return;
    }
    closeModal();
    if(game.arrival)game.arrival.shown=true;
    const nominated=lotsAt(i)[sIdx];
    const target=additions.includes(nominated)?nominated:additions.includes(game.landedAsset)?game.landedAsset:additions[0];
    if(target!==undefined&&auctionOn())startAuction(target);
    else{game.phase='done';render();persist();}
    return;
  }
  if(usesColorSets()&&(game.owners[i]!==null||p.noBuyTurn))return;
  let price=d[1]==='property'?tilePurchasePrice(i,sIdx):d[2];
  if(doBuy&&p.cash>=price){
    chargeCash(p,price,'Mua '+d[0]);p.properties.push(i);game.owners[i]=game.turn;
    if(d[1]==='property'&&!usesColorSets()){
      game.subAreas=game.subAreas||{};
      game.subAreas[i]=sIdx;
      let subs=getSubAreas(i);
      log(`${p.name} mua ${d[0]} — ${subs[sIdx]} (${AREA_NAMES[sIdx]}) với giá ${formatMoney(price)}.`);
    }else{
      log(`${p.name} mua ${d[0]} với giá ${formatMoney(price)}.`);
    }
    if(d[1]==='property')activeCharacterSkill(p,'buy');
    updateMarketRent();
    stampBuy();moneyEffect(`−${formatMoney(price)}`);sfx('buy');
    if(d[1]==='property')checkRegionComboBonus(game.turn,d[3]);
    closeModal();
    game.phase='done';checkWinner();
    if(usesModernCharacterSkills(game)){
      const state=game;
      if(d[1]==='property')await skillV2Event('buy',p,{asset:i,dest:i});
      if(game===state&&current()===p)await skillV2AfterLand(state,p);
    }
    render();persist();
  }else{
    closeModal();
    if(auctionOn())startAuction();
    else{log(`${p.name} không mua ${d[0]}. Đấu giá đang tắt nên đất vẫn trống.`);game.phase='done';checkWinner();render();persist()}
  }
}
