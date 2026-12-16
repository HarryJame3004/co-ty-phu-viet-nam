/* Character choice belongs to the waiting room, not the public lobby or live match. */
let characterDraft='', characterPaint='', practiceCharacter='', practiceStart=null;
function resetCharacterRoom(){
  characterDraft='';characterPaint='';practiceCharacter='';practiceStart=null;
  $('#characterCategory').value='all';
}
function waitingHumans(){
  return game?.players.filter(p=>p.human&&!p.isBot&&!p.out)||[];
}
function roomStartBlock(){
  const people=waitingHumans();
  if(people.length<2)return 'Cần ít nhất 2 người để bắt đầu. Mời thêm bạn vào phòng.';
  if(!people.every(p=>p.charConfirmed&&p.charId)||new Set(people.map(p=>p.charId)).size!==people.length){
    return 'Đang chờ mọi người xác nhận nhân vật.';
  }
  return '';
}
function hostConfirmCharacter(id,charId){
  if(!isHost||!game?.characterLobby||game.started)return;
  const p=game.players.find(p=>p.id===id&&p.human&&!p.isBot&&!p.out);
  if(!p)return;
  const ch=getCharacterCatalog().find(c=>c.id===charId);
  const owner=game.players.find(other=>other.id!==id&&!other.out&&other.charId===charId&&(other.charConfirmed||!other.human));
  if(!ch||owner){
    const msg=owner?'Nhân vật này vừa được người khác chọn. Chọn người khác nhé.':'Nhân vật không hợp lệ.';
    if(id===myId)toast(msg);
    else sendNet({type:'char_notice',to:id,msg});
    return;
  }
  if(p.charConfirmed&&p.charId===charId)return;
  p.charId=ch.id;p.name=ch.name;p.charConfirmed=true;
  if(id===myId)selectedCharId=charId;
  broadcastState();render();
}
function removeWaitingGuest(id){
  if(!isHost||!game?.characterLobby||game.started||typeof id!=='string'||id===myId)return;
  const i=game.players.findIndex(p=>p.id===id&&p.human&&!p.isBot);
  if(i<0)return;
  game.players.splice(i,1);
  broadcastState();render();
}
function openPracticeCharacterRoom(start){
  if(isConnecting||online)return;
  resetCharacterRoom();practiceStart=start;
  renderCharacterRoom();$('#characterCarousel').focus();
}
function leaveCharacterRoom(msg='',notify=true){
  if(practiceStart){
    resetCharacterRoom();
    $('#characterRoom').classList.add('hidden');
    $('#lobby').classList.remove('hidden');
    $('#practiceBot').focus();return;
  }
  if(!game?.characterLobby||game.started)return;
  if(notify)sendNet({type:isHost?'character_room_closed':'character_leave',id:myId});
  if(!isHost&&notify){
    // An explicit exit releases the seat. Reloading instead preserves the same identity.
    try{sessionStorage.removeItem('cotiphu_guest_'+room)}catch{}
  }
  cancelConnect(msg);
  game=null;resetCharacterRoom();
  try{
    const url=new URL(location.href);url.searchParams.delete('room');
    history.replaceState(null,'',url);
  }catch{}
  $('#roomCode').value='';
  $('#createRoom').classList.remove('hidden');
  $('#inviteBanner').classList.add('hidden');
  $('#characterRoom').classList.add('hidden');
  $('#game').classList.add('hidden');
  $('#lobby').classList.remove('hidden');
  $('#createRoom').focus();
}
function characterRoomList(){
  const category=$('#characterCategory').value;
  return getCharacterCatalog().filter(c=>category==='all'||c.category===category);
}
function renderCharacterRoom(){
  const panel=$('#characterRoom');
  const practice=!!practiceStart, waiting=practice||!!(game?.characterLobby&&!game.started);
  const wasHidden=panel.classList.contains('hidden');
  panel.classList.toggle('hidden',!waiting);
  if(!waiting){
    if(!wasHidden&&game?.started)$('#game').classList.remove('hidden');
    return false;
  }
  $('#lobby').classList.add('hidden');
  $('#game').classList.add('hidden');
  const people=practice?[]:waitingHumans();
  const me=people.find(p=>p.id===myId);
  const pick=practice?practiceCharacter:(me?.charConfirmed?me.charId:'');
  const picked=!!pick;
  const list=characterRoomList();
  const set=(id,value)=>{const target=$('#'+id);if(target.textContent!==value)target.textContent=value};
  if(!list.some(c=>c.id===characterDraft)){
    characterDraft=list.find(c=>c.id===(pick||selectedCharId))?.id||list[0]?.id||'';
  }
  const ch=list.find(c=>c.id===characterDraft);
  const owner=!practice&&people.find(p=>p.id!==myId&&p.charConfirmed&&p.charId===ch?.id);
  set('characterRoomTitle',practice?'Phòng chơi với bot':'Phòng chờ '+(game.roomCode||room));
  set('characterRoomMeta',practice?'Chọn nhân vật trước khi vào bàn.':people.length+' / '+MAX_PLAYERS+' người · '+people.filter(p=>p.charConfirmed).length+' đã xác nhận');
  $('#characterRoomOptions').classList.toggle('hidden',practice);
  const canChooseMap=practice||isHost;
  const mapMode=practice?selectedBoardMode:game.boardMode;
  $('#characterMapLabel').hidden=!canChooseMap;
  $('#characterMap').value=mapMode;
  $('#characterMapReadout').hidden=canChooseMap;
  set('characterMapReadout','Bản đồ: '+boardTitle(game)+' · '+boardLen(game)+' ô');
  const auction=$('#characterAuction');
  auction.hidden=!isHost;
  auction.setAttribute('aria-pressed',String(auctionOn()));
  set('characterAuction','🔨 Đấu giá: '+(auctionOn()?'Bật':'Tắt'));
  if(characterPaint!==ch?.id){
    characterPaint=ch?.id;
    const portrait=$('#characterPortrait');
    portrait.innerHTML=ch?charMediaInner(ch):'';
    portrait.style.setProperty('--character-color',charColor(ch));
  }
  set('characterName',ch?.name||'Không có nhân vật');
  const newPower=(!game||practice||usesModernCharacterSkills(game))&&skillV2Info({charId:ch?.id});
  const power=newPower||characterSkill({charId:ch?.id});
  $('#characterPower').hidden=!power;
  if(newPower){set('characterPowerName',newPower.name);set('characterPowerText','Khi: '+newPower.activate+' Được: '+newPower.benefit+' Mất: '+newPower.drawback+' Hồi: '+(newPower.cooldown?newPower.cooldown+' lượt của mình.':'Không hồi; một lần/ván.'));}
  else if(power){set('characterPowerName',power[0]);set('characterPowerText',characterSkillDescription(power));}
  set('characterIndex',ch?(list.indexOf(ch)+1)+' / '+list.length:'');
  set('characterAvailability',owner?'Đã được '+owner.name+' chọn':ch&&pick===ch.id?'Đã xác nhận':ch?'Còn trống':'');
  $('#characterPrev').disabled=list.length<2;
  $('#characterNext').disabled=list.length<2;
  const confirmBtn=$('#characterConfirm');
  confirmBtn.disabled=!ch||!!owner||pick===ch.id||(!practice&&!me);
  set('characterConfirm',ch&&pick===ch.id?'✓ Đã xác nhận':picked?'Đổi sang nhân vật này':'Xác nhận nhân vật');
  const blocker=practice?(picked?'':'Xác nhận nhân vật để bắt đầu.'):roomStartBlock();
  const roster=$('#characterRoster');
  const rosterHtml=people.map(p=>`<li><b>${esc(p.name)}${p.id===myId?' (bạn)':''}</b><span>${p.charConfirmed?'✓ Đã xác nhận':'Đang chọn…'}</span></li>`).join('');
  if(roster.innerHTML!==rosterHtml)roster.innerHTML=rosterHtml;
  const start=$('#characterStart');
  start.classList.toggle('hidden',!practice&&!isHost);
  start.disabled=!!blocker;
  set('characterStartStatus',blocker||(practice?'Sẵn sàng vào bàn.':isHost?'Mọi người đã sẵn sàng.':'Mọi người đã sẵn sàng. Chờ chủ phòng bấm Bắt đầu.'));
  set('characterReady',!picked?'Lướt ngang hoặc dùng mũi tên để chọn.':'✓ Bạn đã xác nhận nhân vật.');
  if(wasHidden)$('#characterCarousel').focus({preventScroll:true});
  return true;
}
function advanceCharacter(delta){
  const list=characterRoomList();
  if(list.length<2)return;
  const at=list.findIndex(c=>c.id===characterDraft);
  characterDraft=list[(at+delta+list.length)%list.length].id;
  renderCharacterRoom();
}
(function initWaitingCharacterUi(){
  const select=$('#characterCategory');
  for(const [id,label] of Object.entries(CHAR_CAT_LABELS)){
    if(id!=='all'&&!getCharacterCatalog().some(c=>c.category===id))continue;
    select.add(new Option(label,id));
  }
  select.onchange=()=>{characterDraft='';renderCharacterRoom()};
  $('#characterPrev').onclick=()=>advanceCharacter(-1);
  $('#characterNext').onclick=()=>advanceCharacter(1);
  const rail=$('#characterCarousel');
  let swipe=null;
  rail.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();advanceCharacter(event.key==='ArrowLeft'?-1:1);
  });
  rail.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.target.closest('button')||event.button!==0)return;
    rail.setPointerCapture?.(event.pointerId);
    swipe={x:event.clientX,y:event.clientY,id:event.pointerId};
  });
  rail.addEventListener('pointerup',event=>{
    if(swipe?.id!==event.pointerId)return;
    const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;swipe=null;
    if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.25)advanceCharacter(dx<0?1:-1);
  });
  rail.addEventListener('pointercancel',()=>{swipe=null});
  $('#characterConfirm').onclick=()=>{
    if(practiceStart){practiceCharacter=characterDraft;renderCharacterRoom()}
    else if(isHost)hostConfirmCharacter(myId,characterDraft);
    else sendNet({type:'character_confirm',id:myId,charId:characterDraft});
  };
  $('#characterStart').onclick=()=>{
    if(practiceStart){
      if(!practiceCharacter)return;
      selectedCharId=practiceCharacter;
      const start=practiceStart;practiceStart=null;start();
    }else startOnlineGame();
  };
  $('#characterMap').onchange=event=>{
    const mode=event.target.value;
    if(![BOARD_MODE,VN63_COLOR_MODE].includes(mode))return;
    if(practiceStart){selectedBoardMode=mode;renderCharacterRoom();return}
    if(!isHost||!game?.characterLobby||game.started)return;
    selectedBoardMode=mode;game.boardMode=mode;
    const len=assetSlots();
    game.owners=Array(len).fill(null);
    game.houses=Array(len).fill(0);
    game.mortgaged=Array(len).fill(false);
    broadcastState();render();
  };
  $('#characterBack').onclick=()=>leaveCharacterRoom();
  $('#characterInvite').onclick=()=>copyInviteLink(game?.roomCode||room);
  $('#characterAuction').onclick=()=>{
    if(!isHost||game?.started||!game?.characterLobby)return;
    const next=!auctionOn();
    selectAuction(next);game.settings.auction=next;broadcastState();render();
  };
  $('#menuBtn').addEventListener('click',event=>{
    if($('#characterRoom').classList.contains('hidden'))return;
    event.stopImmediatePropagation();leaveCharacterRoom();
  },true);
})();
