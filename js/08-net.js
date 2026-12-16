function persist(){if(online&&isHost)broadcastState()}

function cleanupNet(closeWs=true){
  clearTimeout(connectTimer);connectTimer=null;
  clearTimeout(joinFallbackTimer);joinFallbackTimer=null;
  clearInterval(helloRetryTimer);helloRetryTimer=null;
  clearInterval(heartbeatTimer);heartbeatTimer=null;
  clearMiniTimers();
  isConnecting=false;joined=false;gotState=false;
  if(closeWs&&ws){
    ws.onopen=ws.onmessage=ws.onerror=ws.onclose=null;
    try{ws.close()}catch{}
    ws=null;
  }
}

function cancelConnect(msg='Đã hủy kết nối.'){
  cleanupNet(true);
  online=false;room='';isHost=false;
  $('#onlineInfo').textContent=msg;
}

function showConnectError(msg){
  cleanupNet(true);
  online=false;
  let info=$('#onlineInfo');
  info.innerHTML=`<div class="net-err">${esc(msg)}</div><div class="net-btns"><button type="button" class="primary" id="retryConnectBtn">Thử lại</button><button type="button" id="cancelConnectBtn">Hủy</button></div>`;
  $('#retryConnectBtn').onclick=()=>{
    if(lastConnectIsHost){
      let c=randomCode();
      $('#roomCode').value=c;
      connect(c,true);
    }else{
      connect(lastConnectCode,false);
    }
  };
  $('#cancelConnectBtn').onclick=()=>cancelConnect('Đã hủy kết nối.');
}

// Supabase Realtime Phoenix wire protocol: host is authoritative, all state changes broadcast on topic.
function connect(code,host){
  cleanupNet(true);
  resetCharacterRoom();
  room=code.toUpperCase();
  isHost=host;
  lastConnectIsHost=host;
  lastConnectCode=room;
  myId=Math.random().toString(36).slice(2,10);
  if(!host){
    // Giữ chỗ của khách khi tải lại cùng tab hoặc kết nối lại vào phòng.
    try{
      const key='cotiphu_guest_'+room,saved=sessionStorage.getItem(key);
      if(/^[a-z0-9]{8}$/.test(saved||''))myId=saved;
      else sessionStorage.setItem(key,myId);
    }catch{}
  }
  isConnecting=true;joined=false;gotState=false;

  const setConnectingInfo=txt=>{
    let info=$('#onlineInfo');
    info.innerHTML=`<span>${esc(txt)}</span><div class="net-btns"><button type="button" id="cancelConnectBtn">Hủy</button></div>`;
    $('#cancelConnectBtn').onclick=()=>cancelConnect('Đã hủy kết nối.');
  };
  setConnectingInfo(`Đang ${host?'tạo':'vào'} phòng ${room}…`);

  connectTimer=setTimeout(()=>{
    if(!isConnecting)return;
    showConnectError(host
      ?`Hết thời gian 10 giây khi tạo phòng ${room}. Kiểm tra kết nối mạng và thử lại.`
      :`Hết thời gian 10 giây khi vào phòng ${room}. Phòng có thể chưa tồn tại hoặc chủ phòng không phản hồi.`);
  },10000);

  let sock;
  try{
    sock=new WebSocket(URLBASE+encodeURIComponent(KEY)+'&vsn=1.0.0');
  }catch{
    showConnectError('Không thể khởi tạo kết nối WebSocket.');
    return;
  }
  ws=sock;
  let joinRef=null;

  const onChannelJoined=()=>{
    if(joined||ws!==sock||sock.readyState!==1)return;
    joined=true;
    setRoomInUrl(room);
    clearTimeout(joinFallbackTimer);joinFallbackTimer=null;
    const myName=isHost?'Chủ phòng':'Khách';
    if(isHost){
      isConnecting=false;
      clearTimeout(connectTimer);connectTimer=null;
      newGame(0,'normal',myName,colors[0],true);
      log(`Phòng ${room} đã mở (đấu giá ${selectedAuction?'BẬT':'TẮT'}). Xác nhận nhân vật rồi bắt đầu, hoặc gửi link mời bạn bè (1/${MAX_PLAYERS}).`);
      render();
      $('#onlineInfo').textContent=`Mã phòng ${room} · 1/${MAX_PLAYERS}`;
      sendNet({type:'hello',id:myId,name:myName,host:true,charId:selectedCharId});
    }else{
      setConnectingInfo(`Đã vào kênh phòng ${room}, đang chờ chủ phòng phản hồi…`);
      const sendHello=()=>sendNet({type:'hello',id:myId,name:myName,host:false,charId:selectedCharId,characterSkills:1,characterSkillsV2:2,combatVersion:3});
      sendHello();
      helloRetryTimer=setInterval(()=>{
        if(gotState||!isConnecting||ws!==sock||sock.readyState!==1){
          clearInterval(helloRetryTimer);helloRetryTimer=null;return;
        }
        sendHello();
      },1500);
    }
  };

  sock.onopen=()=>{
    if(ws!==sock)return;
    joinRef=String(++netSeq);
    sock.send(JSON.stringify({
      topic:`realtime:cotiphu-${room}`,
      event:'phx_join',
      payload:{config:{broadcast:{ack:false,self:true},presence:{key:myId}}},
      ref:joinRef
    }));
    heartbeatTimer=setInterval(()=>{
      if(ws===sock&&sock.readyState===1){
        sock.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++netSeq)}));
      }
    },25000);
    joinFallbackTimer=setTimeout(()=>{
      if(!joined&&isConnecting&&ws===sock&&sock.readyState===1)onChannelJoined();
    },3500);
  };

  sock.onmessage=e=>{
    if(ws!==sock)return;
    let m;try{m=JSON.parse(e.data)}catch{return}
    if(m.event==='phx_reply'&&(m.ref===joinRef||m.topic===`realtime:cotiphu-${room}`)){
      if(m.payload?.status==='ok'){onChannelJoined();}
      else if(m.payload?.status==='error'){
        let reason=m.payload?.response?.reason||'Máy chủ từ chối tham gia kênh phòng.';
        showConnectError(`Không thể ${isHost?'tạo':'vào'} phòng ${room}: ${reason}`);
      }
      return;
    }
    if(m.event==='phx_error'){
      if(isConnecting)showConnectError(`Lỗi kênh phòng ${room} (phx_error).`);
      else if(online)toast('Kênh phòng gặp sự cố kết nối.');
      return;
    }
    if(m.event==='broadcast'||m.event==='msg'){
      let q=m.payload?.payload||m.payload;
      if(!q)return;
      handleNet(q);
    }
  };

  sock.onerror=()=>{
    if(ws!==sock)return;
    if(isConnecting)showConnectError('Lỗi kết nối WebSocket. Kiểm tra mạng và thử lại.');
    else if(online)toast('Lỗi kết nối WebSocket.');
  };

  sock.onclose=()=>{
    if(ws!==sock)return;
    if(isConnecting)showConnectError('Kết nối WebSocket đã bị ngắt trước khi vào phòng.');
    else if(online){cleanupNet(false);ws=null;toast('Mất kết nối phòng.');}
  };
}

function sendNet(payload){
  if(ws?.readyState===1){
    ws.send(JSON.stringify({
      topic:`realtime:cotiphu-${room}`,
      event:'broadcast',
      payload:{type:'broadcast',event:'msg',payload},
      ref:String(++netSeq)
    }));
  }
}
function broadcastState(){
  if(!game)return;
  let state=JSON.parse(JSON.stringify(game));
  if(state.pending?.kind==='abcd')delete state.pending.secret;
  sendNet({type:'state',host:myId,state});
}
function handleNet(q){
  if(q.type==='hello'){
    if(!isHost||!game||q.id===myId)return;
    if(game.characterSkills===3&&q.combatVersion!==3){sendNet({type:'join_rejected',to:q.id,reason:'Bạn cần tải lại trang để chơi phòng đấu kỹ năng mới.'});return;}
    if(game.characterSkills===2&&q.characterSkillsV2!==2){sendNet({type:'join_rejected',to:q.id,reason:'Bạn cần tải lại trang để dùng bộ kỹ năng mới.'});return;}
    if(game.characterSkills===1&&q.characterSkills!==1){sendNet({type:'join_rejected',to:q.id,reason:'Bạn cần tải lại trang để dùng kỹ năng nhân vật trong phòng này.'});return;}
    let existing=game.players.find(p=>p.id===q.id);
    if(!existing){
      if(game.started){sendNet({type:'join_rejected',to:q.id,reason:'Ván đấu đã bắt đầu.'});return}
      if(game.players.length>=MAX_PLAYERS){sendNet({type:'join_rejected',to:q.id,reason:`Phòng đã đủ ${MAX_PLAYERS}/${MAX_PLAYERS} người chơi.`});return}
      let startCash=0;
      let pc=colors.find(c=>!game.players.some(p=>p.piece===c))||colors[game.players.length%colors.length];
      const guestLabel='Khách';
      const takenChars=new Set(game.players.map(p=>p.charId).filter(Boolean));
      const assigned=game.characterLobby?null:assignCharId(q.charId,takenChars);
      game.players.push({
        id:q.id,name:guestLabel,piece:pc,charId:assigned?.char.id||'',charConfirmed:false,cash:startCash,pos:0,out:false,jail:0,jailCards:0,properties:[],human:true,
        skipTurns:0,rentShield:0,buildDiscount:0,noBuyTurn:false,quizWins:0,duelWins:0,mortgages:0
      });
      log(`${guestLabel} đã vào phòng (${game.players.length}/${MAX_PLAYERS}).`);
    }
    let joinedPlayer=game.players.find(p=>p.id===q.id);
    sendNet({type:'hello_ack',to:q.id,host:myId,charId:joinedPlayer?.charId||''});
    broadcastState();
    if(existing)sendRoomHistory(q.id);
    $('#onlineInfo').textContent=`Mã phòng ${room} · ${game.players.length}/${MAX_PLAYERS}`;
    render();
  }else if(q.type==='character_confirm'&&isHost){
    hostConfirmCharacter(q.id,q.charId);
  }else if(q.type==='character_leave'&&isHost){
    removeWaitingGuest(q.id);
  }else if(q.type==='character_room_closed'&&!isHost){
    if(game?.characterLobby&&!game.started&&q.id===game.players[0]?.id)leaveCharacterRoom('Chủ phòng đã đóng phòng.',false);
  }else if(q.type==='change_char'&&isHost){
    if(!game||game.started||game.characterLobby)return;
    let player=game.players.find(p=>p.id===q.id);
    if(!player)return;
    let wanted=getCharacterCatalog().find(c=>c.id===q.charId);
    if(!wanted){
      sendNet({type:'char_notice',to:q.id,charId:player.charId,msg:'Nhân vật không hợp lệ, bạn giữ nguyên nhân vật hiện tại.'});
      return;
    }
    let owner=game.players.find(p=>p.id!==q.id&&p.charId===wanted.id);
    if(owner){
      sendNet({type:'char_notice',to:q.id,charId:player.charId,msg:`${wanted.name} đã được ${owner.name} chọn, bạn giữ nguyên ${getCharacter(player.charId).name}. Hãy chọn nhân vật trống khác.`});
      return;
    }
    if(player.charId!==wanted.id){
      player.charId=wanted.id;
      player.name=wanted.name;
      log(`${player.name} đổi nhân vật sang ${wanted.name}.`);
    }
    broadcastState();render();
  }else if(q.type==='char_notice'&&q.to===myId&&!isHost){
    if(q.charId)selectedCharId=q.charId;
    if(q.msg)toast(q.msg);
    renderLobbyCharPicker();
  }else if(q.type==='hello_ack'&&q.to===myId&&!isHost){
    gotState=true;
    if(q.charId)selectedCharId=q.charId;
    clearInterval(helloRetryTimer);helloRetryTimer=null;
  }else if(q.type==='join_rejected'&&q.to===myId&&!isHost){
    showConnectError(q.reason||'Không thể vào phòng.');
  }else if(q.type==='state'&&!isHost){
    const state=q.state;
    if(!state||!Array.isArray(state.players)||!Array.isArray(state.owners))return;
    if(!compatibleBoardState(state)){
      if(!gotState||!game)showConnectError('Phòng này dùng bàn cờ cũ. Nhờ chủ phòng tải lại trang và tạo phòng mới.');
      return;
    }
    if(!state.players.some(p=>p.id===myId))return;
    gotState=true;isConnecting=false;
    clearTimeout(connectTimer);connectTimer=null;
    clearInterval(helloRetryTimer);helloRetryTimer=null;
    if(startingCashStateIsOlder(state))return;
    game=state;online=true;
    let meInRoom=game.players?.find(p=>p.id===myId);
    if(meInRoom?.charId)selectedCharId=meInRoom.charId;
    $('#lobby').classList.add('hidden');
    $('#game').classList.remove('hidden');
    render();
  }else if(q.type==='match_history'&&!isHost&&q.to===myId&&game?.historyId&&game.historyId===q.historyId){
    if(!Number.isSafeInteger(q.seq)||q.seq<1||!Array.isArray(q.entries)||q.entries.length>60)return;
    rememberHistory(q.seq,q.entries);renderLog();
  }else if(q.type==='chat'){
    if(q.id!==myId)appendChat(q.name,q.text);
  }else if(q.type==='skill_v3_paid_attack'&&isHost){
    void tsv3RequestPaidAttack(q.id);
  }else if(q.type==='skill_v2_action'&&isHost){
    skillV2RequestAction(q.id);
  }else if(q.type==='skill_v2_answer'&&isHost){
    skillV2Reply(q.id,q.windowId,q.choice);
  }else if(q.type==='action'&&isHost){
    hostAction(q);
  }else if(q.type==='trade_offer'&&isHost){
    hostTrade(q);
  }else if(q.type==='trade_answer'&&isHost){
    if(!(usesLots()||usesColorSets())||q.tradeId&&q.tradeId===game.trade?.id)answerTrade(q.accept,q.id);
  }else if(q.type==='emoji'){
    if(q.id!==myId)appendChat(q.name,q.text);
  }else if(q.type==='pending_action'&&isHost){
    hostPending(q);
  }
}

function appendChat(name,text){
  let c=$('#chatlog');
  if(c)c.insertAdjacentHTML('afterbegin',`<div><b>${esc(name)}:</b> ${esc(text)}</div>`);
}
function sendChat(text){
  text=text.trim();if(!text)return;
  let me=myPlayer();
  const name=me?.name||(isHost?'Chủ phòng':'Khách');
  if(online)sendNet({type:'chat',id:myId,name,text});
  appendChat(name,text);
}
function hostAction(q){
  if(!isHost||!game||!game.started||game.skillWindow)return;
  if(startingCashWaiting()){
    if(q.action==='spinstart')settleStartingCashSpin(q.id,q.value);
    return;
  }
  if(q.action==='bankrupt'){finishDeclaredBankruptcy(q.id,q.value);return;}
  let idx=game.players.findIndex(p=>p.id===q.id);
  if(idx<0||idx!==game.turn)return;
  if(turnClockExpired()&&['roll','buy','pass','extraroll','travel','jail','payjail','usecard','build','mortgage'].includes(q.action)){turnClockPulse();return;}
  if(['lottery','lixi','debt_sale','debt_loan'].includes(game.pending?.kind)||game.phase==='defeat')return;
  if(game.auction?.kind==='debt'&&q.action!=='bid'&&q.action!=='auctionpass')return;
  if(q.action==='roll')roll(true);
  else if(q.action==='buy'){
    if(usesLots()&&activeBoard()[current().pos]?.[1]==='property'&&
       (!game.arrival||q.value?.arrival!==game.arrival.seq||game.arrival.tile!==current().pos))return;
    let doBuy=typeof q.value==='object'&&q.value!==null?!!q.value.doBuy:!!q.value;
    let sub=typeof q.value==='object'&&q.value!==null?q.value.sub:q.sub;
    buy(doBuy,true,sub??1);
  }
  else if(q.action==='pass')nextTurn(true);
  else if(q.action==='extraroll')extraRoll(true);
  else if(q.action==='travel')travelTo(+q.value,true);
  else if(q.action==='bid')auctionBid(true);
  else if(q.action==='auctionpass')auctionPass(true);
  else if(q.action==='jail')jailRoll(true);
  else if(q.action==='payjail')payJail(true);
  else if(q.action==='usecard')useJailCard(true);
  else if(q.action==='build')build(+q.value,true);
  else if(q.action==='mortgage')mortgage(+q.value,true);
}
function hostTrade(q){
  if(!tradeTurnOpen())return;
  const from=game.players.findIndex(p=>p.id===q.id),to=Number(q.to);
  startTradeOffer(from,to,q.give,q.want,q.cash);
}
function randomCode(){return Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('')}

// Link mời: kernova.click/?room=MÃ — mở link là mã tự điền, sau đó chọn nhân vật.
function parseRoomCodeFromSearch(search){
  try{
    let c=(new URLSearchParams(search||'').get('room')||'').trim().toUpperCase();
    return /^[A-Z0-9]{6}$/.test(c)?c:'';
  }catch{return ''}
}
function inviteLink(code){
  let base=(typeof location!=='undefined'&&location.origin&&location.origin!=='null')
    ?location.origin+location.pathname
    :'https://kernova.click/';
  return base+'?room='+encodeURIComponent(code||room);
}
function copyTextFallback(text,okMsg){
  if(navigator.clipboard?.writeText){
    navigator.clipboard.writeText(text).then(()=>toast(okMsg)).catch(()=>toast(text));
  }else toast(text);
}
function copyInviteLink(code){
  copyTextFallback(inviteLink(code),'Đã sao chép link mời — gửi cho bạn bè là vào chơi!');
}
function shareInviteLink(code){
  let url=inviteLink(code);
  if(navigator.share){
    navigator.share({title:'Cờ Tỷ Phú Việt Nam',text:'Vào chơi Cờ Tỷ Phú cùng Bác sĩ Tú nè!',url}).catch(()=>{});
  }else copyInviteLink(code);
}
function setRoomInUrl(code){
  try{history.replaceState(null,'','?room='+encodeURIComponent(code))}catch{}
}

function selectAuction(on){
  selectedAuction=!!on;
  $('#auctionOnBtn')?.classList.toggle('active',selectedAuction);
  $('#auctionOffBtn')?.classList.toggle('active',!selectedAuction);
}
$('#auctionOnBtn')?.addEventListener('click',()=>selectAuction(true));
$('#auctionOffBtn')?.addEventListener('click',()=>selectAuction(false));

$('#rulesBtn').onclick=()=>showModal(`<h2>Luật chơi Cờ Tỷ Phú</h2>
  <p><b>Bàn cờ:</b> Chọn 34 tỉnh, thành (52 ô) hoặc 63 tỉnh, thành (84 ô, theo bản đồ trước sắp xếp). Mỗi tỉnh một ô đất; vốn 500 triệu–1 tỷ tiền game.</p>
  <p><b>Đấu giá:</b> Chủ phòng chọn bật/tắt lúc tạo phòng. Tắt thì từ chối mua là đất vẫn trống, không đấu giá.</p><p><b>Khu vực con:</b> Ván mới có một giá mua và một chủ cho mỗi tỉnh.</p>
  <p><b>Xây nhà &amp; Combo Vùng:</b> Ván mới cần sở hữu ít nhất 3 ô cùng màu chưa cầm cố mới được xây. Có đúng 5 cấp từ Nhà cấp 1 đến Khách sạn. Tiền thuê tăng theo cấp; Khách sạn thu 80% giá đất trước hiệu ứng sự kiện. Ván cũ giữ luật màu vùng và thưởng +${formatMoney(150)} và tăng tiền thuê!</p>
  <p><b>Tù · Kỳ nghỉ · Du lịch · Xúc xắc đôi:</b> Vào tù giam tối đa 3 lượt, đổ đôi ra ngay đi tiếp, hết 3 lượt tự ra (trả ${formatMoney(50)}/thẻ ra tù vẫn dùng được); đáp ô Kỳ nghỉ mất 1 lượt; đáp ô Du lịch chọn bay tới ô bất kỳ; đổ xúc xắc đôi được đổ tiếp, đôi 3 lần liên tiếp vào tù.</p>
  <p><b>Mini-game &amp; Thẻ mới:</b> Ô Cơ hội/Khí vận có 160+ câu đố (10 môn học), Thách đấu chỉ định, Oẳn tù tì, Rung chuông vàng (bất ngờ cuối lượt: cả bàn thi; đáp ô chuông: chỉ người đáp ô trả lời) và nhiều thẻ Việt Nam vui nhộn.</p>
  <p><b>Cơ hội, Khí vận &amp; vé số:</b> Cả hai bản đồ đều có ô Cơ hội, Khí vận, cửa hàng vé số và ô Rung chuông vàng.</p><p><b>Vòng quay Lì xì:</b> Thẻ Cơ hội có thể mở vòng quay cho cả bàn. Bạn nhận hoặc gửi 5, 10 hay 15 triệu mỗi người, giới hạn theo số dư.</p><p><b>Thiếu tiền:</b> Chỉ bán được đất chưa xây; đất đã nâng vẫn cầm cố, giữ nhà nhưng ngừng thu thuê tới khi chuộc. Khi hết cách xoay tài sản, có thể hỏi vay trước lúc phá sản.</p><p><b>Nhân phẩm:</b> 10 thẻ may và 10 thẻ xui, mỗi thẻ cộng hoặc trừ ${formatMoneyRange(15,60)}. Trộn lại khi hết bộ.</p>
  <p><b>Phòng trực tuyến (2–8 người):</b> Host làm trọng tài; mọi người xác nhận nhân vật riêng trong phòng chờ rồi chủ phòng mới bắt đầu; đáp án mini-game &amp; Swap ABCD chỉ host giữ.</p>`);
$('#createRoom').onclick=()=>{let c=randomCode();$('#roomCode').value=c;connect(c,true)};
$('#joinRoom').onclick=()=>{
  let c=$('#roomCode').value.trim().toUpperCase();
  if(c.length!==6)return toast('Nhập mã phòng 6 ký tự.');
  connect(c,false);
};
$('#sendChat').onclick=()=>{sendChat($('#chatInput').value);$('#chatInput').value=''};
$('#chatInput').onkeydown=e=>{if(e.key==='Enter')$('#sendChat').click()};
document.querySelectorAll('[data-emoji]').forEach(b=>b.onclick=()=>sendChat(b.dataset.emoji));
$('#soundBtn').onclick=()=>{muted=!muted;$('#soundBtn').textContent=muted?'🔇':'🔊';$('#soundBtn').title=muted?'Bật âm thanh':'Tắt âm thanh'};
$('#menuBtn').onclick=()=>{if(confirm('Về sảnh? Ván hiện tại sẽ kết thúc.'))location.reload()};

(function initLobby(){
  let m=$('#lobbyMascot');
  if(m){
    let src=getCharacter('bac-si-tu')?.image||'';
    m.innerHTML=src?`<img src="${src}" alt="Bác sĩ Tú">`:(ORIGINAL_CHAR_SVGS['bac-si-tu']||'');
  }
  let invited=parseRoomCodeFromSearch(location.search);
  if(invited){
    $('#roomCode').value=invited;
    let b=$('#inviteBanner');
    b.innerHTML=`🎉 Bạn được mời vào phòng <b>${esc(invited)}</b>. Bấm <b>Vào phòng</b> để chọn nhân vật.`;
    b.classList.remove('hidden');
    $('#createRoom')?.classList.add('hidden');
    setTimeout(()=>$('#joinRoom')?.focus(),60);
  }
  $('#roomCode').onkeydown=e=>{if(e.key==='Enter')$('#joinRoom').click()};

})();
initCharacterUi();
