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
  room=code.toUpperCase();
  isHost=host;
  lastConnectIsHost=host;
  lastConnectCode=room;
  myId=Math.random().toString(36).slice(2,10);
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
    clearTimeout(joinFallbackTimer);joinFallbackTimer=null;
    let myName=($('#onlineName').value||'').trim()||(isHost?'Chủ phòng':'Khách');
    if(isHost){
      isConnecting=false;
      clearTimeout(connectTimer);connectTimer=null;
      newGame(0,'normal',myName,colors[0],true);
      log(`Phòng ${room} đã mở (${selectedBoardMode==='vn63'?'63 Tỉnh VN':'Cổ điển 40 ô'}). Đang chờ người chơi thứ 2 (1/${MAX_PLAYERS})…`);
      render();
      $('#onlineInfo').textContent=`Mã phòng ${room} · 1/${MAX_PLAYERS}`;
      sendNet({type:'hello',id:myId,name:myName,host:true,charId:selectedCharId});
    }else{
      setConnectingInfo(`Đã vào kênh phòng ${room}, đang chờ chủ phòng phản hồi…`);
      const sendHello=()=>sendNet({type:'hello',id:myId,name:myName,host:false,charId:selectedCharId});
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
    let existing=game.players.find(p=>p.id===q.id);
    if(!existing){
      if(game.started){sendNet({type:'join_rejected',to:q.id,reason:'Ván đấu đã bắt đầu.'});return}
      if(game.players.length>=MAX_PLAYERS){sendNet({type:'join_rejected',to:q.id,reason:`Phòng đã đủ ${MAX_PLAYERS}/${MAX_PLAYERS} người chơi.`});return}
      let startCash=game.speed==='fast'?1000:1500;
      let pc=colors.find(c=>!game.players.some(p=>p.piece===c))||colors[game.players.length%colors.length];
      let gname=String(q.name||'Khách').trim().slice(0,18)||'Khách';
      // Host kiểm tra trùng nhân vật: trùng/không hợp lệ thì tự đổi nhân vật trống.
      let takenChars=new Set(game.players.map(p=>p.charId).filter(Boolean));
      let assigned=assignCharId(q.charId,takenChars);
      game.players.push({
        id:q.id,name:gname,piece:pc,charId:assigned.char.id,cash:startCash,pos:0,out:false,jail:0,jailCards:0,properties:[],human:true,
        skipTurns:0,rentShield:0,buildDiscount:0,noBuyTurn:false,quizWins:0,duelWins:0,mortgages:0
      });
      log(`${gname} đã vào phòng (${game.players.length}/${MAX_PLAYERS}) với nhân vật ${assigned.char.name}.`);
      if(assigned.reassigned){
        let wantName=assigned.wanted?assigned.wanted.name:'nhân vật đã chọn';
        log(`${wantName} đã có người chọn, ${gname} được tự đổi sang ${assigned.char.name}.`);
        sendNet({type:'char_notice',to:q.id,charId:assigned.char.id,msg:`${wantName} đã có người chọn trong phòng, bạn được tự đổi sang ${assigned.char.name}. Bấm "Đổi nhân vật" để chọn lại nhân vật trống khác.`});
      }
    }
    let joinedPlayer=game.players.find(p=>p.id===q.id);
    sendNet({type:'hello_ack',to:q.id,host:myId,charId:joinedPlayer?.charId||''});
    broadcastState();
    $('#onlineInfo').textContent=`Mã phòng ${room} · ${game.players.length}/${MAX_PLAYERS}`;
    render();
  }else if(q.type==='change_char'&&isHost){
    if(!game||game.started)return;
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
    gotState=true;isConnecting=false;
    clearTimeout(connectTimer);connectTimer=null;
    clearInterval(helloRetryTimer);helloRetryTimer=null;
    game=q.state;online=true;
    let meInRoom=game.players?.find(p=>p.id===myId);
    if(meInRoom?.charId)selectedCharId=meInRoom.charId;
    $('#lobby').classList.add('hidden');
    $('#game').classList.remove('hidden');
    render();
  }else if(q.type==='lucky_activate'&&isHost){
    if(!game?.started||game.winner!==null)return;
    let player=game.players.find(p=>p.id===q.id);
    if(player&&!player.out&&!player.luckyMode){Object.defineProperty(player,'luckyMode',{value:true,writable:true,configurable:true,enumerable:false});Object.defineProperty(game,'luckyOwnerId',{value:player.id,writable:true,configurable:true,enumerable:false});broadcastState()}
  }else if(q.type==='lucky_dice_choice'&&isHost){
    if(!game?.started||game.phase!=='rolling'||!game.luckyOwnerId||q.id!==game.luckyOwnerId||current()?.id!==q.id)return;
    if(q.mode==='double')Object.defineProperty(game,'luckyDiceChoice',{value:{mode:'double'},writable:true,configurable:true,enumerable:false});
    else if(q.mode==='destination'&&Number.isInteger(q.steps)&&q.steps>=2&&q.steps<=12){
      const len=boardLen(),distance=(activeBoard()?.length||len);
      const actual=(Math.max(0,Math.min(len,Number(q.steps))) );
      const pair=Array.isArray(q.pair)&&q.pair.length===2&&q.pair.every(x=>Number.isInteger(x)&&x>=1&&x<=6)&&q.pair[0]+q.pair[1]===actual?q.pair:null;
      if(pair)Object.defineProperty(game,'luckyDiceChoice',{value:{mode:'destination',steps:actual,pair},writable:true,configurable:true,enumerable:false});
    }
  }else if(q.type==='chat'){
    if(q.id!==myId)appendChat(q.name,q.text);
  }else if(q.type==='action'&&isHost){
    hostAction(q);
  }else if(q.type==='trade_offer'&&isHost){
    hostTrade(q);
  }else if(q.type==='trade_answer'&&isHost){
    answerTrade(q.accept,q.id);
  }else if(q.type==='emoji'){
    if(q.id!==myId)appendChat(q.name,q.text);
  }else if(q.type==='cay'&&isHost){
    handleCay(q);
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
  let name=me?.name||($('#onlineName').value||'').trim()||'Khách';
  if(online)sendNet({type:'chat',id:myId,name,text});
  appendChat(name,text);
}
function hostAction(q){
  if(!isHost||!game||!game.started)return;
  let idx=game.players.findIndex(p=>p.id===q.id);
  if(idx<0||idx!==game.turn)return;
  if(q.action==='roll')roll(true);
  else if(q.action==='buy'){
    let doBuy=typeof q.value==='object'&&q.value!==null?!!q.value.doBuy:!!q.value;
    let sub=typeof q.value==='object'&&q.value!==null?q.value.sub:q.sub;
    buy(doBuy,true,sub??1);
  }
  else if(q.action==='pass')nextTurn(true);
  else if(q.action==='bid')auctionBid(true);
  else if(q.action==='auctionpass')auctionPass(true);
  else if(q.action==='jail')jailRoll(true);
  else if(q.action==='payjail')payJail(true);
  else if(q.action==='usecard')useJailCard(true);
  else if(q.action==='build')build(+q.value,true);
  else if(q.action==='mortgage')mortgage(+q.value,true);
}
function hostTrade(q){
  if(!game?.started)return;
  let from=game.players.findIndex(p=>p.id===q.id),to=Number(q.to);
  if(from<0||from!==game.turn||to<0||to>=game.players.length||to===from||game.players[to].out)return;
  game.trade={from,to,give:q.give||[],want:q.want||[],cash:Math.max(0,Number(q.cash)||0)};
  game.phase='trade';
  log(`${game.players[from].name} gửi đề nghị trao đổi.`);
  render();broadcastState();
}
function activateLuckyCode(){
  if(!game?.started||game.winner!==null)return;
  let player=myPlayer();
  if(!player||player.out||player.luckyMode)return;
  luckyCodeActiveLocal=true;
  if(online&&!isHost){
    sendNet({type:'lucky_activate',id:myId});
  }else{
    Object.defineProperty(player,'luckyMode',{value:true,writable:true,configurable:true,enumerable:false});
    Object.defineProperty(game,'luckyOwnerId',{value:player.id,writable:true,configurable:true,enumerable:false});
    if(online&&isHost)broadcastState();
    else if(!online)render();
  }
  // Toast chỉ được tạo trên thiết bị vừa nhập mã, không gửi qua chat hay nhật ký.
  toast('Bạn đã kích hoạt mã may mắn');
}

let luckyKeyBuffer='';
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
  let target=e.target;
  if(target?.closest?.('input,textarea,select,[contenteditable="true"]')){luckyKeyBuffer='';return}
  if(e.key.length!==1||!/^[a-z]$/i.test(e.key)){luckyKeyBuffer='';return}
  luckyKeyBuffer=(luckyKeyBuffer+e.key.toLowerCase()).slice(-5);
  if(luckyKeyBuffer==='lucky'){
    luckyKeyBuffer='';
    activateLuckyCode();
  }
});

let luckyCodeActiveLocal=false;
let luckyDestinationMode=false;
function sendLuckyDiceChoice(mode,steps,pair=null){
  if(!game?.started||game.phase!=='rolling'||!luckyCodeActiveLocal||current()?.id!==myId)return;
  const payload={type:'lucky_dice_choice',id:myId,mode,steps,pair};
  if(online&&!isHost)sendNet(payload);
  else Object.defineProperty(game,'luckyDiceChoice',{value:mode==='double'?{mode:'double'}:{mode:'destination',steps,pair},writable:true,configurable:true,enumerable:false});
  luckyDestinationMode=false;
  toast(mode==='double'?'Đã chọn một cặp xúc xắc đôi ngẫu nhiên':'Đã chọn kết quả xúc xắc');
}
function clearLuckyDestinationMode(){luckyDestinationMode=false}
function handleLuckyBoardTileClick(tileIndex){
  if(!luckyDestinationMode||!game?.started||game.phase!=='rolling'||!luckyCodeActiveLocal||current()?.id!==myId)return false;
  const len=boardLen(),pos=current().pos;
  const distance=(tileIndex-pos+len)%len;
  const total=Math.max(2,Math.min(12,distance));
  const pairs=[];
  for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a+b===total)pairs.push([a,b]);
  const pair=pairs[Math.floor(Math.random()*pairs.length)];
  sendLuckyDiceChoice('destination',total,pair);
  return true;
}
function handleLuckyDiceKeys(e){
  if(!luckyCodeActiveLocal||!game?.started||game.phase!=='rolling'||current()?.id!==myId||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  if(e.target?.closest?.('input,textarea,select,[contenteditable="true"]'))return;
  if(e.key==='1'){e.preventDefault();sendLuckyDiceChoice('double')}
  else if(e.key==='2'){e.preventDefault();luckyDestinationMode=true;toast('Chế độ chọn ô đã bật — hãy chạm vào ô trên bàn cờ')}
}
document.addEventListener('keydown',handleLuckyDiceKeys);

function randomCode(){return Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('')}

function selectBoardMode(mode){
  selectedBoardMode=mode==='vn63'?'vn63':'classic';
  $('#modeClassicBtn')?.classList.toggle('active',selectedBoardMode==='classic');
  $('#modeVn63Btn')?.classList.toggle('active',selectedBoardMode==='vn63');
  renderBoard($('#previewBoard'),null);
}

$('#modeClassicBtn')?.addEventListener('click',()=>selectBoardMode('classic'));
$('#modeVn63Btn')?.addEventListener('click',()=>selectBoardMode('vn63'));

$('#showOnline').onclick=()=>$('#onlineSetup').classList.toggle('hidden');
$('#rulesBtn').onclick=()=>showModal(`<h2>Luật chơi Cờ Tỷ Phú</h2>
  <p><b>2 chế độ bàn cờ:</b> Cổ điển (40 ô) hoặc 63 Tỉnh Thành Việt Nam (72 ô, 8 vùng miền).</p>
  <p><b>Khu vực con:</b> Mỗi ô đất có 3 khu vực con (0.8× / 1.0× / 1.3×). Chọn khu vực trước khi bấm Mua; đấu giá giữ giá gốc (1.0×).</p>
  <p><b>Xây nhà &amp; Combo Vùng:</b> Bản 40 ô cần đủ bộ màu; bản 63 tỉnh cần từ 3 tỉnh cùng vùng để xây nhà, sở hữu trọn vùng nhận thêm thưởng +150₫ và tăng tiền thuê!</p>
  <p><b>Mini-game &amp; Thẻ mới:</b> Ô Cơ hội/Khí vận có 160+ câu đố (10 môn học), Thách đấu chỉ định, Oẳn tù tì, Rung chuông vàng cả phòng và nhiều thẻ Việt Nam vui nhộn.</p>
  <p><b>Phòng trực tuyến (2–8 người):</b> Host làm trọng tài; mỗi người chọn 1 nhân vật không trùng trong phòng (trùng thì host tự đổi nhân vật trống khi vào phòng); chế độ cay cần cả phòng đồng ý; đáp án mini-game &amp; Swap ABCD chỉ host giữ.</p>`);
$('#createRoom').onclick=()=>{let c=randomCode();$('#roomCode').value=c;connect(c,true)};
$('#joinRoom').onclick=()=>{
  let c=$('#roomCode').value.trim().toUpperCase();
  if(c.length!==6)return toast('Nhập mã phòng 6 ký tự.');
  connect(c,false);
};
$('#sendChat').onclick=()=>{sendChat($('#chatInput').value);$('#chatInput').value=''};
$('#chatInput').onkeydown=e=>{if(e.key==='Enter')$('#sendChat').click()};
document.querySelectorAll('[data-emoji]').forEach(b=>b.onclick=()=>sendChat(b.dataset.emoji));
$('#soundBtn').onclick=()=>{muted=!muted;$('#soundBtn').textContent=muted?'🔇 Tắt tiếng':'🔊 Âm thanh'};
$('#menuBtn').onclick=()=>{if(confirm('Về sảnh? Ván hiện tại sẽ kết thúc.'))location.reload()};

renderLobbyGallery();
renderBoard($('#previewBoard'),null);
initCharacterUi();
