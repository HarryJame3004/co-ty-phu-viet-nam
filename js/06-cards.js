function brokerLots(pi){
  return (game.players[pi]?.properties||[]).filter(i=>game.owners[i]===pi&&assetEntry(i)?.[1]==='property'&&game.houses[i]===0&&!game.mortgaged[i]);
}
function startBrokerSell(pi){
  let p=game.players[pi];
  let sellable=brokerLots(pi);
  if(!sellable.length){
    p.cash+=60;
    log(`🤝 Cò đất: ${p.name} chưa có đất trống để bán, nhận +${formatMoney(60)} tiền môi giới.`);
    return;
  }
  game.pending={
    kind:'broker',
    player:pi,
    publicRule:'Cò đất: Chọn 1 bất động sản chưa xây nhà để bán cho ngân hàng với giá 1.5×!'
  };
  game.phase='pending';
  armOptionalStage(game.pending);
  log(`🤝 Cò đất: ${p.name} có quyền bán 1 đất giá 1.5× cho ngân hàng.`);
  render();persist();
}

function findNearestStop(pos){
  let board=activeBoard(),len=board.length;
  if(getActiveMode()==='classic'){
    for(let s=1;s<=len;s++){let idx=(pos+s)%len;if(board[idx][1]==='station')return idx}
  }
  for(let s=1;s<=len;s++){let idx=(pos+s)%len;if(board[idx][1]==='property')return idx}
  return (pos+3)%len;
}

function findFeatureTile(){
  let board=activeBoard();
  if(getActiveMode()==='classic')return 19;
  let idx=board.findIndex(x=>x[0]==='TP. Hồ Chí Minh');
  return idx>=0?idx:boardSpecial('vacation');
}

// Mỗi vòng 20 lá có 10 hên / 10 xui, tổng tiền đúng bằng 0.
// Không lưu thứ tự lá vào state gửi sang người chơi.
const NHAN_PHAM_EVENTS=[
  ['Chú giữ xe thối lại đúng tiền lẻ',15,'gift'],
  ['Mua bánh mì sáng được cô bán tặng thêm',20,'momfood'],
  ['Quán cơm quen giảm giá ngày mưa',25,'specialty'],
  ['Đổi chai nhựa lấy phiếu mua đồ',30,'gift'],
  ['Chủ trọ hoàn tiền điện thu dư',35,'electric'],
  ['Tìm thấy tiền lẻ trong túi áo khoác cũ',40,'wallet'],
  ['Bạn cùng xóm gửi tiền chia chuyến xe',45,'station'],
  ['Phiên chợ cuối tuần hoàn tiền mua hàng',50,'gift'],
  ['Giúp trang trí hội xóm, nhận tiền cảm ơn',55,'festival'],
  ['Bán thanh lý chiếc ghế không dùng nữa',60,'salary'],
  ['Máy bán nước nuốt mất tiền lẻ',-15,'wallet'],
  ['Đi chợ gặp mưa, mua vội áo mưa',-20,'rain'],
  ['Quên mang bình nước, phải mua một chai',-25,'sun'],
  ['Lỡ chuyến xe, mất tiền mua vé mới',-30,'station'],
  ['Xe đạp xì lốp, trả tiền vá',-35,'crash'],
  ['Làm rơi cáp sạc, phải mua sợi mới',-40,'electric'],
  ['Shipper giao lại vì ghi nhầm địa chỉ',-45,'lost'],
  ['Cúp mạng đúng giờ làm, mua gói 4G',-50,'wifi'],
  ['Gió lớn làm bung mái hiên, góp tiền sửa',-55,'storm'],
  ['Vũng nước bắn bẩn đồ, trả tiền giặt',-60,'flood']
];
const nhanPhamBags=new WeakMap();
const nhanPhamDeck=NHAN_PHAM_EVENTS.map(([description,amount,art])=>[
  `${amount>0?'Hên':'Xui'} · ${description}: ${amount>0?'+':''}${amount}₫`,
  p=>{if(amount<0)chargeCash(p,-amount,description);else p.cash+=amount},art
]);

function takeNhanPhamCard(state){
  let bag=nhanPhamBags.get(state);
  if(!bag?.length){
    bag=[...nhanPhamDeck,['Song ca hàng xóm: mời một người đi hát. Cả hai nhận quà nếu đồng ý.',(p,pi)=>startNeighborhoodFun('duet',pi),'karaoke',true]];
    for(let i=bag.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [bag[i],bag[j]]=[bag[j],bag[i]];
    }
    nhanPhamBags.set(state,bag);
  }
  return bag.pop();
}

const decks={
  nhanpham:nhanPhamDeck,
  chance:[
    ['Chụp ảnh đôi: mời một người tạo dáng để cả hai nhận quà từ ban tổ chức.',(p,pi)=>startNeighborhoodFun('selfie',pi),'festival'],
    ['Giao hàng bằng xe đạp: nhận 35₫; nếu chưa sở hữu đất, nhận 50₫ để tích vốn.',p=>{const n=p.properties.length?35:50;p.cash+=n;log(`🚲 ${p.name} nhận ${formatMoney(n)} tiền giao hàng.`);},'salary'],
    ['Tìm lại chìa khóa: xóa 1 lượt nghỉ đã có; nếu không phải nghỉ lượt nào thì nhận 25₫.',p=>{if(p.skipTurns>0){p.skipTurns--;log('🔑 Đã xóa một lượt nghỉ.');}else{p.cash+=25;log(`🔑 Nhận ${formatMoney(25)} tiền thưởng.`);}},'gift'],
    ['Đội thi kéo co khu phố: người rút nhận 25₫, người chơi khác ít tiền nhất nhận 15₫ từ ban tổ chức.',(p,pi)=>{p.cash+=25;const peer=funGiftTarget(pi);if(peer!==null){const partner=game.players[peer];partner.cash+=15;log(`🎏 ${partner.name} nhận ${formatMoney(15)} giải đồng đội.`);}},'festival'],
    ['Ảnh check-in được lên bảng tin: nhận 15₫ cho mỗi nhà hoặc khách sạn, tối thiểu 20₫, tối đa 50₫.',p=>{const improved=new Set(p.properties.filter(id=>game.houses[id]>0).map(id=>lotProvince(id)));const prize=Math.min(50,Math.max(20,improved.size*15));p.cash+=prize;log(`📸 ${p.name} nhận ${formatMoney(prize)} tiền ảnh.`);},'specialty'],
    ['Sổ đỏ thần tốc: được giảm 50% tiền xây nhà 1 lần',p=>{p.buildDiscount=(p.buildDiscount||0)+1},'redbook'],
    ['Cò đất: bán 1 đất chưa xây nhà cho ngân hàng giá 1.5×!',(p,pi)=>startBrokerSell(pi),'broker'],
    ['Vòng quay Lì xì: cả bàn cùng xem. Bạn sẽ nhận lì xì từ mọi người, hoặc lì xì lại cho mọi người!',(p,pi)=>startLixi(pi),'gift'],
    ['Cao hay thấp? Đoán lá tiếp theo, trúng nhận 24₫. Không mất tiền.',(p,pi)=>startNeighborhoodFun('high',pi),'gift'],
    ['Xếp hàng lên phà: chọn kiện hàng vừa tải trọng còn lại, nhận 25₫.',(p,pi)=>startNeighborhoodFun('ferry',pi),'specialty'],
    ['Gói bánh chưng: ghi nhớ 3 món rồi xếp lại đúng thứ tự. Chơi miễn phí, đúng nhận 28₫.',(p,pi)=>startNeighborhoodFun('wrap',pi),'momfood'],
    ['Hàng xóm tốt bụng: nhận 1 khiên miễn tiền thuê 1 lần',p=>{p.rentShield=(p.rentShield||0)+1},'shield'],
    ['Đặc sản quê nhà: nhận 25₫ cho mỗi bất động sản đang giữ (tối thiểu 50₫)',p=>{let bonus=Math.max(50,p.properties.length*25);p.cash+=bonus;log(`🎁 ${p.name} nhận ${formatMoney(bonus)} tiền đặc sản quê nhà.`)},'specialty'],
    ['Gặp quý nhân: nhận thẻ thoát tù miễn phí + 100₫ lì xì!',p=>{p.jailCards++;p.cash+=100;if(p.jail){p.jail=0;log(`✨ ${p.name} được quý nhân giúp ra tù ngay!`)}},'noble'],
    ['Thử thách trí tuệ Bác sĩ Tú! Giải đúng nhận thưởng, sai phạt nhẹ',(p,pi)=>startQuiz(pi,{reason:'Thẻ Cơ hội: Đố vui kiến thức!'}),'quiz'],
    ['Thách đấu chỉ định! Chọn 1 đối thủ giải câu hỏi cược 100₫ hoặc mất lượt',(p,pi)=>startQuizDuel(pi),'duel'],
    ['Kèo Oẳn tù tì! Thách cược 50–150₫ với người cùng bàn',(p,pi)=>startRps(pi),'rps'],
    ['HÊN: Thẻ Nhân phẩm — đổi một bất động sản với đối phương, có thể bù chênh lệch',()=>startSwap('land'),'swap_land'],
    ['HÊN: Vé số đầu phố — quay thưởng 0₫, 100₫ hoặc 250₫',p=>{let prize=[0,100,250][Math.floor(Math.random()*3)];p.cash+=prize;log(`${p.name} trúng Vé số đầu phố: ${formatMoney(prize)}.`);if(prize>=100)triggerConfettiEvent('fest')},'lottery'],
    ['HÊN: Swap ABCD — thử vận may, chọn cược 50–300₫',()=>startSwap('abcd'),'swap_abcd'],
    ['Lương về đúng hẹn: nhận 120₫, chuẩn bị đi mua đất!',p=>{p.cash+=120},'salary'],
    ['Mẹ gửi thùng đồ ăn quê lên phố: tiết kiệm được 80₫',p=>{p.cash+=80},'momfood'],
    ['Bị chó rượt chạy thục mạng: tiến nhanh thêm 3 ô!',async p=>await moveForwardSteps(p,3),'dog'],
    ['Mưa rào bất chợt: cả phòng mỗi người mất 20₫ mua áo mưa',()=>{game.players.forEach(x=>{if(!x.out){chargeCash(x,20,'Mua áo mưa');resolveDebt(x)}})},'rain'],
    ['Lạc đường vào hẻm cụt: đi lùi 3 ô',p=>moveBack(p,3),'lost'],
    ['Kẹt xe giờ tan tầm: mất 1 lượt đứng chờ',p=>{p.skipTurns=(p.skipTurns||0)+1},'traffic'],
    ['Mất điện thoại ngoài bến xe: mất 100₫',p=>{chargeCash(p,100,'Mất điện thoại')},'phone'],
    ['Quên ví ở nhà: lượt này không mua được đất mới',p=>{p.noBuyTurn=true},'wallet'],
    ['Té xe nhẹ trước ngõ: trả 60₫ tiền sửa xe',p=>{chargeCash(p,60,'Sửa xe')},'crash'],
    ['Săn sale 0 đồng thành công: lời ngay 60₫',p=>{p.cash+=60},'gift'],
    ['Đi thẳng đến Trạm khởi hành, nhận tiền qua Trạm',p=>{p.pos=0;p.cash+=game.pass;triggerConfettiEvent('fest')},'home'],
    ['Tiến đến địa điểm trung tâm (Nguyễn Huệ / TP.HCM)',async p=>await moveTo(p,findFeatureTile()),'station'],
    ['Tiến đến bến xe / tỉnh tiếp theo gần nhất',async p=>await moveTo(p,findNearestStop(p.pos)),'station'],
    ['Vào tù ngay, không qua Trạm',()=>sendJail(game.turn),'jail']
  ],
  luck:[
    ['Chung tay xách giỏ: mời một người giúp xách đồ. Đồng ý thì cả hai có quà.',(p,pi)=>startNeighborhoodFun('market',pi),'specialty'],
    ['Kẹt dép dưới chân cầu: trả 20₫ mua dép mới, rồi lùi 1 ô.',p=>{chargeCash(p,20,'Mua dép mới');moveBack(p,1);},'lost'],
    ['Quán bún đổi chủ: có khiên miễn thuê thì mất 1 khiên; nếu không có khiên, trả 25₫ tiền ăn.',p=>{if(p.rentShield>0){p.rentShield--;log('🍜 Đã mất một khiên miễn thuê.');}else chargeCash(p,25,'Trả tiền bún');},'momfood'],
    ['Ve chai cuối tuần: nhận 20₫, hoặc 40₫ nếu có ít nhất một tài sản đang cầm cố.',p=>{const n=p.properties.some(id=>game.mortgaged[id])?40:20;p.cash+=n;log(`♻️ ${p.name} nhận ${formatMoney(n)} tiền ve chai.`);},'gift'],
    ['Cửa hàng in nhầm hóa đơn: đang giữ phiếu giảm xây nhà thì được nhận thêm 15₫; nếu không thì mất 15₫ phí in lại.',p=>{if(p.buildDiscount>0){p.cash+=15;log(`🧾 Nhận ${formatMoney(15)} bồi thường.`);}else chargeCash(p,15,'In lại hóa đơn');},'tax'],
    ['Trúng vé số xóm: cả phòng mỗi người góp bạn 30₫!',p=>{game.players.forEach((x,i)=>{if(i!==game.turn&&!x.out){chargeCash(x,30,'Góp thưởng vé số xóm');p.cash+=30;resolveDebt(x)}});triggerConfettiEvent('fest')},'lottery'],
    ['Bão lũ tốc mái: trả 100₫ sửa nhà (chưa có nhà chỉ trả 25₫)',p=>{let hasHouse=p.properties.some(i=>game.houses[i]>0);chargeCash(p,hasHouse?100:25,'Sửa nhà sau bão')},'storm'],
    ['Tìm đồng xu: chọn một trong ba gáo, trúng nhận 36₫. Không mất tiền.',(p,pi)=>startNeighborhoodFun('cup',pi),'gift'],
    ['Chợ nổi chia quà: bán hết giỏ hàng hoặc chia phần với người còn ít tiền nhất. Không mất tiền.',(p,pi)=>startNeighborhoodFun('gift',pi),'specialty'],
    ['Hít bụi viêm phổi nhập viện: mất 1 lượt + viện phí 80₫',p=>{p.skipTurns=(p.skipTurns||0)+1;chargeCash(p,80,'Viện phí')},'hospital'],
    ['Ngộ độc trà sữa trân châu: mất 50₫ và đi lùi 2 ô',p=>{chargeCash(p,50,'Ngộ độc trà sữa');moveBack(p,2)},'milktea'],
    ['Say nắng giữa trưa hè: nghỉ 1 lượt uống nước mía',p=>{p.skipTurns=(p.skipTurns||0)+1},'sun'],
    ['Mưa ngập chết máy xe: mất 70₫ sửa bugi + mất 1 lượt',p=>{chargeCash(p,70,'Sửa bugi do mưa ngập');p.skipTurns=(p.skipTurns||0)+1},'flood'],
    ['Kẹt thang máy chung cư: mất 1 lượt, được bồi thường ly nước 20₫',p=>{p.skipTurns=(p.skipTurns||0)+1;p.cash+=20},'elevator'],
    ['Hết xăng giữa cầu: mất 35₫ dắt bộ và lùi 1 ô',p=>{chargeCash(p,35,'Hết xăng');moveBack(p,1)},'gas'],
    ['Tiền điện tháng cao điểm tăng giá: nộp 55₫',p=>{chargeCash(p,55,'Tiền điện')},'electric'],
    ['Đứt cáp mất Wi-Fi: tốn 40₫ đăng ký gói 4G',p=>{chargeCash(p,40,'Mua gói 4G')},'wifi'],
    ['Hàng xóm hát karaoke tới khuya: mất ngủ nghỉ 1 lượt',p=>{p.skipTurns=(p.skipTurns||0)+1},'karaoke'],
    ['Trà đá vỉa hè gặp bạn cũ: nhận lì xì 50₫',p=>{p.cash+=50},'gift'],
    ['Shipper giao nhầm đơn hời: nhận 45₫ hoàn tiền',p=>{p.cash+=45},'gift'],
    ['Đóng tiền rác & bảo vệ khu phố: nộp 30₫',p=>{chargeCash(p,30,'Tiền rác và bảo vệ')},'tax'],
    ['XUI: Thẻ Swap tiền — đổi tiền mặt, chênh tối đa 400₫',()=>startSwap('cash'),'swap_cash'],
    ['HÊN: Thẻ Nhân phẩm — đổi một bất động sản với đối phương',()=>startSwap('land'),'swap_land'],
    ['XUI: Swap ABCD — cược 50–300₫, đoán sai mất nửa cược',()=>startSwap('abcd'),'swap_abcd'],
    ['Thách đấu trí tuệ! Chọn đối thủ giải câu hỏi ngay',(p,pi)=>startQuizDuel(pi),'duel'],
    ['Oẳn tù tì giao lưu! Cược 50–150₫',(p,pi)=>startRps(pi),'rps'],
    ['Sổ đỏ thần tốc: giảm 50% chi phí xây nhà 1 lần',p=>{p.buildDiscount=(p.buildDiscount||0)+1},'redbook'],
    ['Hàng xóm tốt bụng: miễn tiền thuê 1 lần',p=>{p.rentShield=(p.rentShield||0)+1},'shield'],
    ['Ra tù miễn phí: lưu thẻ phòng thân',p=>{p.jailCards++},'jail_free'],
    ['Tiến đến ô Kỳ nghỉ (mất 1 lượt)',async p=>await moveTo(p,boardSpecial('vacation')),'park'],
    ['Lễ hội xóm: nhận thưởng 100₫',p=>{p.cash+=100;triggerConfettiEvent('fest')},'festival'],
    ['Vào tù ngay, không qua Trạm',()=>sendJail(game.turn),'jail']
  ]
};

function swappableLand(pi){
  return (game.players[pi]?.properties||[]).filter(i=>game.owners[i]===pi&&(usesLots()?game.houses[i]===0:game.houses[i]<5));
}
function validSwapTarget(i,actor){
  return Number.isInteger(i)&&i>=0&&i!==actor&&!!game.players[i]&&!game.players[i].out;
}
function startSwap(kind){
  let othersAlive=game.players.filter((p,i)=>!p.out&&i!==game.turn);
  if(!othersAlive.length&&kind!=='abcd'){
    let p=current();p.cash+=50;
    log(`🧪 Chơi solo: thẻ ${kind==='land'?'Nhân phẩm':'Swap tiền'} cần đối thủ nên đổi thành +${formatMoney(50)} an ủi cho ${p.name}.`);
    toast(moneyText('Solo: thẻ cần đối thủ, nhận +50₫'));
    game.phase='done';render();persist();return;
  }
  if(kind==='land'&&(!swappableLand(game.turn).length||!game.players.some((_,i)=>validSwapTarget(i,game.turn)&&swappableLand(i).length))){
    log('Nhân phẩm: chưa có hai bên có bất động sản hợp lệ, bỏ qua thẻ.');
    toast('Không có hai bất động sản đủ điều kiện để đổi.');
    game.phase='done';render();persist();return;
  }
  game.pending={
    kind,player:game.turn,stage:kind==='abcd'?'challenge':'select',
    publicRule:kind==='land'?moneyText(usesLots()?'Đổi 1 thửa đất chưa xây mỗi bên; chênh giá trên 150₫ phải bù.':'Đổi 1 đất/nhà mỗi bên; không khách sạn; chênh giá trên 150₫ phải bù.')
      :kind==='cash'?moneyText('Đổi tiền mặt; phần chênh tối đa 400₫ được chuyển.')
      :moneyText('Cược 50–300₫. Đúng: x2, x3 từ 200₫, x4 cược 300₫ nếu đang ít tiền nhất. Sai: mất nửa cược cho đối phương.')
  };
  game.phase='pending';
  armOptionalStage(game.pending);
  log(`Thẻ ${kind==='land'?'Nhân phẩm':kind==='cash'?'Swap tiền':'Swap ABCD'}: ${game.pending.publicRule}`);
  render();persist();
}
function pendingUI(){
  let q=game.pending;if(!q)return '';
  if(q.kind==='lottery')return renderLotteryShop(q);
  if(q.kind==='neighborhood')return renderNeighborhood(q);
  if(q.kind==='lixi')return renderLixi(q);
  if(q.kind==='debt_sale')return renderDebtRescue(q);
  if(q.kind==='debt_loan')return renderDebtLoan(q);
  if(['quiz','quiz_duel','speed_quiz','rps'].includes(q.kind))return minigamePendingUI(q);
  let board=activeBoard();
  let ownerIsMe=!online||game.players[q.player]?.id===myId;
  let others=game.players.map((p,i)=>!p.out&&i!==q.player?`<option value="${i}">${esc(p.name)}</option>`:'').join('')||'<option value="-1">Ngân hàng (solo)</option>';
  if(q.kind==='broker'){
    if(!ownerIsMe)return `<div class="minigame-box"><b>🤝 ${esc(game.players[q.player].name)} đang chọn đất bán cho Cò đất…</b></div>`;
    let opts=brokerLots(q.player).map(i=>`<option value="${i}">${esc(assetName(i))} (bán ${formatMoney(Math.round(landValue(i)*1.5))})</option>`).join('');
    return `<div class="minigame-box"><b>🤝 Cò đất giá 1.5×</b><div class="small">${esc(q.publicRule)}</div><div class="formrow"><select id="brokerTile">${opts}</select></div><div class="formrow"><button type="button" class="primary" onclick="window.brokerSell(false)">Bán cho ngân hàng</button><button type="button" onclick="window.brokerSell(true)">Giữ lại</button></div></div>`;
  }
  if(q.kind==='abcd'&&q.stage==='challenge'){
    if(!ownerIsMe)return `<b>🔒 ${esc(game.players[q.player].name)} đang chọn đối thủ và cược…</b><div class="small">${q.publicRule}</div>`;
    return `<b>🔒 ${esc(game.players[q.player].name)} chọn đối thủ và cược.</b><div class="small">${q.publicRule}</div><select id="swapTo">${others}</select><select id="swapBet"><option value="50">${formatMoney(50)}</option><option value="100">${formatMoney(100)}</option><option value="150">${formatMoney(150)}</option><option value="200">${formatMoney(200)}</option><option value="250">${formatMoney(250)}</option><option value="300">${formatMoney(300)}</option></select><button onclick="window.swapChallenge()">Gửi cược</button>`;
  }
  if(q.kind==='abcd'&&q.stage==='secret'){
    return q.target>=0&&(!online||game.players[q.target].id===myId)
      ?`<b>${esc(game.players[q.target].name)}: chọn bí mật A/B/C/D</b><div class="small">Chỉ host nhận lựa chọn; người rút sẽ đoán sau.</div>${['A','B','C','D'].map(x=>`<button onclick="window.swapSecret('${x}')">${x}</button>`).join('')}`
      :`<b>${esc(game.players[q.target].name)} đang chọn bí mật A/B/C/D</b><div class="small">Đáp án chỉ host giữ; luật cược vẫn công khai.</div>`;
  }
  if(q.kind==='abcd'&&q.stage==='guess'){
    if(!ownerIsMe)return `<b>${esc(game.players[q.player].name)} đang đoán bí mật A/B/C/D…</b><div class="small">${q.publicRule}</div>`;
    return `<b>${esc(game.players[q.player].name)}: đoán bí mật</b><div class="small">${q.publicRule}</div>${['A','B','C','D'].map(x=>`<button onclick="window.swapGuess('${x}')">${x}</button>`).join('')}`;
  }
  if(q.kind==='cash'){
    if(!ownerIsMe)return `<b>💱 ${esc(game.players[q.player].name)} đang chọn người Swap tiền…</b><div class="small">${q.publicRule}</div>`;
    return `<b>💱 ${esc(game.players[q.player].name)}: Swap tiền</b><div class="small">${q.publicRule}</div><select id="swapTo">${others}</select><button onclick="window.swapExecute()">Đổi tiền</button>`;
  }
  if(q.kind==='land'){
    if(!ownerIsMe)return `<b>🪷 ${esc(game.players[q.player].name)} đang chọn bất động sản để đổi…</b><div class="small">${q.publicRule}</div>`;
    let targets=game.players.map((_,i)=>i).filter(i=>validSwapTarget(i,q.player)&&swappableLand(i).length);
    let selected=Number($('#swapTo')?.value);
    let t=targets.includes(selected)?selected:targets[0];
    let targetOpts=targets.map(i=>`<option value="${i}"${i===t?' selected':''}>${esc(game.players[i].name)}</option>`).join('');
    let mine=swappableLand(q.player).map(i=>`<option value="${i}">${esc(assetName(i))} (${formatMoney(landValue(i))})</option>`).join('');
    let theirs=swappableLand(t).map(i=>`<option value="${i}">${esc(assetName(i))} (${formatMoney(landValue(i))})</option>`).join('');
    let canSwap=mine&&theirs;
    return `<b>🪷 Nhân phẩm: ${esc(game.players[q.player].name)} chọn trao đổi</b><div class="small">${q.publicRule}</div><select id="swapTo" onchange="window.refreshPending()">${targetOpts}</select><select id="swapOwn">${mine}</select><select id="swapOther">${theirs}</select><button onclick="window.swapExecute()"${canSwap?'':' disabled'}>Đổi hai bất động sản</button><button onclick="window.skipLandSwap()">Bỏ qua đổi đất</button>`;
  }
  return '';
}
function submitPending(action,payload={}){
  let q={type:'pending_action',id:myId,action,data:payload};
  if(online&&!isHost)sendNet(q);else hostPending(q);
}
window.skipLandSwap=()=>submitPending('swap_skip');
function hostPending(q){
  if((online&&!isHost)||!game?.pending||!q)return;
  if(game.pending.kind==='lottery'){hostLotteryPending(q);return;}
  if(game.pending.kind==='neighborhood'){hostNeighborhoodPending(q);return;}
  if(game.pending.kind==='lixi'){hostLixiPending(q);return;}
  if(game.pending.kind==='debt_sale'){hostRescuePending(q);return;}
  if(game.pending.kind==='debt_loan'){hostDebtLoanPending(q);return;}
  if(hostMinigamePending(q))return;
  let x=game.pending,idx=game.players.findIndex(p=>p.id===q.id),board=activeBoard(),data=q.data||{};
  if(idx<0||game.players[idx].out)return;
  if(x.optionalStage&&Date.now()>=x.endsAt){expireOptionalStage(x);return}
  if(x.kind==='broker'&&idx===x.player){
    if(q.action==='broker_sell'){
      let t=data.tile,p=game.players[idx];
      if(!Number.isInteger(t)||!brokerLots(idx).includes(t))return;
      let price=Math.round(landValue(t)*1.5);
      p.cash+=price;p.properties=p.properties.filter(v=>v!==t);
      recordPropertyEvent(t,'sale',p,price,'Cò đất');
      game.owners[t]=null;game.mortgaged[t]=false;if(game.subAreas)delete game.subAreas[t];
      log(`🤝 ${p.name} bán ${assetName(t)} cho Cò đất được ${formatMoney(price)}!`);
      sfx('cash');moneyEffect(`+${formatMoney(price)}`);
    }else if(q.action==='broker_skip')log(`🤝 ${game.players[idx].name} quyết định giữ lại đất.`);
    else return;
    game.pending=null;game.phase='done';
  }else if(x.kind==='abcd'&&x.stage==='challenge'&&q.action==='challenge'&&idx===x.player){
    let target=data.target,bet=data.bet;
    if(![50,100,150,200,250,300].includes(bet))return;
    if(target===-1){
      if(game.players.some((_,i)=>validSwapTarget(i,idx)))return;
    }else if(!validSwapTarget(target,idx))return;
    x.target=target;x.bet=bet;
    if(x.target===-1){x.secret='ABCD'[Math.floor(Math.random()*4)];x.stage='guess';log('🏦 Ngân hàng đã khóa đáp án bí mật A/B/C/D.')}
    else x.stage='secret';
    armOptionalStage(x);
  }else if(x.kind==='abcd'&&x.stage==='secret'&&q.action==='secret'&&idx===x.target&&['A','B','C','D'].includes(data.secret)){
    x.secret=data.secret;x.stage='guess';log(`${game.players[x.target].name} đã khóa đáp án bí mật.`);
    armOptionalStage(x);
  }else if(x.kind==='abcd'&&x.stage==='guess'&&q.action==='guess'&&idx===x.player&&['A','B','C','D'].includes(data.guess)){
    let bet=x.bet,a=game.players[x.player],b=game.players[x.target];
    if(data.guess===x.secret){
      let otherCash=game.players.filter((p,i)=>!p.out&&i!==x.player).map(p=>p.cash);
      let factor=bet===300&&otherCash.length&&a.cash<Math.min(...otherCash)?4:bet>=200?3:2;
      if(b)chargeCash(b,bet*factor,'Thua Swap ABCD');a.cash+=bet*factor;
      log(`Đoán đúng! ${a.name} thắng Swap ABCD hệ số x${factor} (cược ${formatMoney(bet)}).`);
      triggerConfettiEvent('fest');
    }else{
      let loss=Math.ceil(bet/2);chargeCash(a,loss,'Đoán sai Swap ABCD');if(b)b.cash+=loss;
      log(`Đoán sai! ${a.name} mất ${formatMoney(loss)} cho ${b?b.name:'ngân hàng'}.`);
    }
    resolveDebt(a);if(b)resolveDebt(b);checkWinner();game.pending=null;if(game.phase!=='winner')game.phase='done';
  }else if(x.kind==='cash'&&x.stage==='select'&&q.action==='cash'&&idx===x.player){
    let t=data.target,a=game.players[idx],b=game.players[t];
    if(!validSwapTarget(t,idx))return;
    let delta=Math.min(400,Math.abs(a.cash-b.cash)),rich=a.cash>b.cash?a:b,poor=rich===a?b:a;
    chargeCash(rich,delta,'Chênh lệch Swap tiền');poor.cash+=delta;
    log(`Swap tiền: ${a.name} và ${b.name} đổi tiền mặt, giới hạn chênh lệch ${formatMoney(400)}.`);
    resolveDebt(a);resolveDebt(b);checkWinner();game.pending=null;if(game.phase!=='winner')game.phase='done';
  }else if(x.kind==='land'&&x.stage==='select'&&idx===x.player){
    if(q.action==='swap_skip'){
      log(`Nhân phẩm: ${game.players[idx].name} bỏ qua đổi đất.`);
    }else if(q.action==='land'){
      let t=data.target,ia=data.own,ib=data.other;
      if(!validSwapTarget(t,idx)||!swappableLand(idx).includes(ia)||!swappableLand(t).includes(ib))return;
      let a=game.players[idx],b=game.players[t];
      let diff=landValue(ia)-landValue(ib),comp=Math.max(0,Math.abs(diff)-150);
      let payer=diff>0?b:a,receiver=diff>0?a:b;
      if(payer.cash<comp){toast('Không đủ tiền bù chênh lệch.');return}
      chargeCash(payer,comp,'Bù chênh lệch đổi đất Nhân phẩm');receiver.cash+=comp;
      a.properties=a.properties.filter(v=>v!==ia);a.properties.push(ib);
      b.properties=b.properties.filter(v=>v!==ib);b.properties.push(ia);
      game.owners[ia]=t;game.owners[ib]=idx;
      recordPropertyEvent(ia,'trade',a,null,b.name);recordPropertyEvent(ib,'trade',b,null,a.name);
      log(`Nhân phẩm đổi ${assetName(ia)} ↔ ${assetName(ib)}${comp?`; bù ${formatMoney(comp)}`:''}.`);
    }else return;
    game.pending=null;game.phase='done';
  }else return;
  if(!game.pending&&x.optionalStage){clearTimeout(hostMiniTimeout);hostMiniTimeout=null;}
  render();persist();
}

async function moveTo(p,target){
  let len=boardLen();
  target=((target%len)+len)%len;
  if(target<p.pos){
    p.cash+=game.pass;
    activeCharacterSkill(p,'start');
    log(`${p.name} đi qua Trạm, nhận ${formatMoney(game.pass)}.`);
    triggerConfettiEvent('fest');
  }
  p.pos=target;
  await delay(140);
}
function moveBack(p,steps){
  let len=boardLen();
  p.pos=(p.pos-steps+len*4)%len;
}
async function moveForwardSteps(p,steps){
  let len=boardLen();
  if(p.pos+steps>=len){
    p.cash+=game.pass;
    activeCharacterSkill(p,'start');
    log(`${p.name} chạy qua Trạm, nhận ${formatMoney(game.pass)}.`);
    triggerConfettiEvent('fest');
  }
  p.pos=(p.pos+steps)%len;
  await delay(140);
}

const bonusSocialRounds=new WeakMap();
function bonusSocialCard(state,pi){
  if(bonusSocialRounds.get(state)===state.round||!state.players.some((p,i)=>i!==pi&&!p.out))return null;
  if(Math.random()>=.14)return null;
  bonusSocialRounds.set(state,state.round);
  const hasTrade=!state.players[pi].isBot&&state.players.some((p,i)=>i!==pi&&!p.out&&tradableAssets(i).length);
  if(hasTrade&&Math.random()<.5)return [
    'Hội chợ đổi đất: mở mục Đổi để gửi đề nghị. Đất và tiền chỉ chuyển nếu người nhận đồng ý.',
    p=>{state.tradeFair={playerId:p.id,round:state.round};},'swap_land',true
  ];
  return ['Kéo Búa Bao giao lưu: mời một người đấu vui. Thắng được 20₫; thua hoặc từ chối không mất tiền.',(p,i)=>startNeighborhoodFun('hand',i),'rps',true];
}

async function drawCard(type,pi,{quiz=false}={}){
  const state=game,deck=decks[type],p=state?.players[pi];
  if(!deck?.length||!p||p.out||state.winner!==null||state.phase==='card')return;
  let card;
  if(!quiz)card=bonusSocialCard(state,pi);
  if(card){/* Bonus cards do not consume the normal deck. */}
  else if(type==='nhanpham'){
    card=takeNhanPhamCard(state);
  }else if(quiz){
    const reason=type==='chance'?'Thử thách ô Cơ hội!':'Thử thách ô Khí vận!';
    card=['Thử thách trí tuệ Bác sĩ Tú! Giải đúng nhận thưởng, sai bị phạt.',()=>startQuiz(pi,{reason}),'quiz'];
  }else{
    card=deck[state.deck[type]++%deck.length];
  }
  const [description,fn,art='gift',privateCard=false]=card, priorPos=p.pos;
  const txt=moneyText(description);
  state.cardSeq=(state.cardSeq||0)+1;
  const kindLabel=type==='chance'?'Cơ hội':type==='nhanpham'?'Nhân phẩm':'Khí vận';
  const reveal={seq:state.cardSeq,title:kindLabel.toLocaleUpperCase('vi'),txt,art,playerName:p.name,drawerId:p.id,privateReveal:privateCard||type==='chance'||type==='luck'};
  state.lastCard=reveal;
  lastShownCardSeq=reveal.seq;
  state.phase='card';
  log(`${kindLabel}: ${txt}.`);
  render();persist();
  if(reveal.privateReveal&&reveal.drawerId!==myId){
    showCardNotice(reveal);
    await delay(3400);
  }else await cardFlip(reveal.title,txt,art,p.name);
  if(game!==state||state.lastCard!==reveal||state.winner!==null)return;
  if(!quiz)activeCharacterSkill(p,type);
  await fn(p,pi);
  if(game!==state)return;
  if(usesModernCharacterSkills(state)&&state.skillJustJailed)await skillV2FlushJail();
  if(game!==state)return;
  if(p.cash<0)resolveDebt(p);
  sfx('cash');
  if(state.phase==='winner')return;
  if(state.pending){state.phase='pending';return}
  if(state.phase==='card')state.phase='done';
  if(!p.jail&&!p.out&&p.pos!==priorPos)await land(pi);
}

function checkWinner(){
  if(game.winner!==null||hasQueuedDebt())return;
  let alive=game.players.map((p,i)=>p.out?-1:i).filter(i=>i>=0);
  if(game.players.length>=2&&alive.length===1){
    game.winner=alive[0];game.phase='winner';
    log(`${game.players[alive[0]].name} thắng ván!`);
    sfx('win');triggerConfettiEvent('tet',game.players[alive[0]].id);
    saveScore(game.players[alive[0]].name,game.round);
  }
}

async function nextTurn(fromNet=false){
  if(!game||game.skillWindow||!game.started||game.pending||game.phase==='defeat'||game.auction?.kind==='debt'||(online&&!fromNet&&!activeHuman()))return;
  if(game.winner!==null){rankGame();return}
  const completed=game.phase==='done'&&!game.extraRoll;
  if(completed)activeCharacterSkill(current(),'turn_end');
  const advancingGame=game,previous=current();
  if(usesModernCharacterSkills(advancingGame)){
    if(completed&&!turnClockExpired()){
      if(!advancingGame.skillForceEndId&&await skillV2AfterLand(advancingGame,previous))return;
      await skillV2Event('turnEnd',previous,{dest:previous.pos});
    }
    if(game!==advancingGame)return;
    skillV2FinishTurn(advancingGame,previous);
  }
  if(current())current().noBuyTurn=false;
  let total=game.players.length,tries=0;
  do{
    game.turn=(game.turn+1)%total;
    let np=game.players[game.turn];
    if(!np.out&&np.skipTurns>0){
      np.skipTurns--;
      if(usesModernCharacterSkills(game)){skillV2BeginTurn(game,np);skillV2FinishTurn(game,np);}
      log(`⏭️ ${np.name} bị mất lượt (còn ${np.skipTurns} lượt nghỉ).`);
    }else if(!np.out){
      break;
    }
    tries++;
  }while(tries<total*4);

  game.round++;game.doubles=0;game.extraRoll=false;game.phase='roll';
  if(usesModernCharacterSkills(game))delete game.skillLanding;
  if(usesModernCharacterSkills(game))skillV2MaybeBegin(game,current());
  updateMarketRent();
  collectDueLoans(game.turn);
  if(game.eventRounds){game.eventRounds--;if(!game.eventRounds)game.event=null}
  if(game.round>0&&game.round%8===0){
    let ev=['festival','storm','flood','traffic','tet'][Math.floor(Math.random()*5)];
    game.event=ev;
    let news={
      festival:'Lễ hội phố: tiền thuê tăng 50% một vòng.',
      storm:'Mưa bão: tiền thuê đất giảm một nửa một vòng.',
      flood:moneyText('Mưa ngập tới yên xe: mọi người đang đứng ngoài Trạm nộp 20₫ tiền bơm nước.'),
      traffic:moneyText('Kẹt xe toàn thành phố: ai qua bến xe vòng này được hoàn 30₫.'),
      tet:moneyText('Mùa Tết sum vầy: mọi người qua Trạm nhận thêm +50₫ lì xì!')
    };
    log('Sự kiện công khai: '+news[ev]);
    if(ev==='flood'){
      const payers=game.players.filter(p=>!p.out&&p.pos!==0);
      game.floodCharge={amount:20,round:game.round,players:payers.map(p=>p.id)};
      payers.forEach(p=>{chargeCash(p,20,'Phí bơm nước do mưa ngập');resolveDebt(p);});
    }
    if(ev==='tet')triggerConfettiEvent('tet');
    game.eventRounds=1;
  }
  if(usesModernCharacterSkills(game)&&!game.pending)await skillV2Event('turnStart',current(),{dest:current().pos});
  if(game!==advancingGame)return;
  if(completed&&game.round>=3&&game.round-(game.lastBellRound??-3)>=3&&
    !hasQueuedDebt()&&game.players.filter(p=>!p.out).length>=2&&Math.random()<.30){
    if(startSpeedQuiz({single:false,returnPhase:'roll'}))return;
  }
  render();persist();
}

function housePrice(color){
  if(['brown','light','taybac'].includes(color))return 50;
  if(['taynguyen'].includes(color))return 75;
  if(['pink','orange','dongbac','bactrungbo','taynambo'].includes(color))return 100;
  if(['red','yellow','namtrungbo','dbsh','dongnambo'].includes(color))return 150;
  return 200;
}
function ownsFullRegion(pi,color){
  let board=activeBoard();
  let ids=board.map((d,i)=>d[3]===color?i:-1).filter(i=>i>=0);
  return ids.length>0&&ids.every(i=>game.owners[i]===pi);
}
function ownsSet(pi,color){
  if(usesColorSets())return colorSetOwned(color,pi).length>=3;
  let board=activeBoard();
  let ids=board.map((d,i)=>d[3]===color?i:-1).filter(i=>i>=0);
  if(!ids.length)return false;
  if(getActiveMode()==='vn63')return ids.filter(i=>game.owners[i]===pi).length>=Math.min(3,ids.length);
  return ids.every(i=>game.owners[i]===pi);
}
async function build(i,fromNet=false){
  if(!game||game.skillWindow||!game.started||game.pending||game.trade||game.auction||game.phase==='defeat')return;
  if(online&&!isHost){
    if(!activeHuman())return toast('Chưa đến lượt của bạn.');
    sendNet({type:'action',id:myId,action:'build',value:i});
    return;
  }
  if(online&&!fromNet&&!activeHuman())return toast('Chưa đến lượt của bạn.');
  if(usesLots()){
    const physical=lotProvince(i),p=current(),ids=lotsAt(physical);
    if(!completeProvince(physical,game.turn))return toast('Cần sở hữu đủ 3 lô của cùng tỉnh mới được xây.');
    if(ids.some(n=>game.mortgaged[n]))return toast('Chuộc lại cả 3 lô trước khi xây thêm.');
    const next=provinceLevel(physical)+1;
    if(next>5)return toast('Đã có khách sạn.');
    let cost=provinceBuildCost(physical,next);
    const discount=p.buildDiscount>0;
    if(discount)cost=Math.floor(cost*.5);
    if(p.cash<cost)return toast(`Không đủ ${formatMoney(cost)} để nâng cấp.`);
    chargeCash(p,cost,'Nâng nhà '+assetName(i));if(discount)p.buildDiscount--;
    ids.forEach(n=>game.houses[n]=next);
    log(`${p.name} nâng ${activeBoard()[physical][0]} lên ${LOT_BUILD_NAMES[next]} (${formatMoney(cost)}).`);
    sfx('buy');render();persist();return;
  }
  let board=activeBoard(),p=current(),d=board[i];
  if(usesColorSets()){
    if(d?.[1]!=='property'||game.owners[i]!==game.turn||game.mortgaged[i])return;
    if(!ownsSet(game.turn,d[3]))return toast('Cần sở hữu đủ 3 ô cùng màu chưa cầm cố.');
    if(usesModernCharacterSkills(game)&&tsv2BuildBlocked(game,p,i))return toast('Kỹ năng đang khóa nâng ô này.');
    const next=game.houses[i]+1;
    if(next>5)return toast('Đã có khách sạn.');
    const cost=Math.floor(provinceBuildCost(i,next)*(p.buildDiscount>0?.5:1));
    if(p.cash<cost)return toast('Không đủ tiền xây nhà.');
    chargeCash(p,cost,'Nâng nhà '+assetName(i));if(p.buildDiscount>0)p.buildDiscount--;
    game.houses[i]=next;
    if(usesModernCharacterSkills(game))game.skillBuiltRound=game.round;
    activeCharacterSkill(p,'build');
    log(`${p.name} nâng ${d[0]} lên ${LOT_BUILD_NAMES[next]} (${formatMoney(cost)}).`);
    sfx('buy');
    if(usesModernCharacterSkills(game))await skillV2Event('build',p,{asset:i,dest:i,level:next});
    render();persist();return;
  }
  if(game.owners[i]!==game.turn)return toast('Bạn không sở hữu ô này.');
  if(game.mortgaged[i])return toast('Chuộc lại đất trước khi xây thêm.');
  if(!ownsSet(game.turn,d[3]))return toast(getActiveMode()==='vn63'?'Cần sở hữu ít nhất 3 tỉnh cùng vùng để xây nhà.':'Cần sở hữu đủ bộ màu.');
  let baseCost=housePrice(d[3]);
  let usedDiscount=p.buildDiscount>0;
  let cost=usedDiscount?Math.floor(baseCost*0.5):baseCost;
  if(p.cash<cost)return toast(`Không đủ ${formatMoney(cost)} để xây.`);
  let ids=p.properties.filter(x=>board[x][3]===d[3]),min=Math.min(...ids.map(x=>game.houses[x]));
  if(game.houses[i]!==min)return toast('Phải xây đều trên các ô cùng bộ/vùng.');
  if(game.houses[i]>=5)return toast('Đã có khách sạn.');
  chargeCash(p,cost,'Nâng nhà '+assetName(i));
  if(usedDiscount)p.buildDiscount--;
  game.houses[i]++;
  log(`${p.name} xây ${game.houses[i]===5?'khách sạn':'nhà'} tại ${d[0]} (${formatMoney(cost)}${usedDiscount?' · dùng Sổ đỏ -50%':''}).`);
  sfx('buy');render();persist();
}
function mortgage(i,fromNet=false){
  if(!game||!game.started||game.pending||game.trade||game.auction||game.phase==='defeat')return;
  if(online&&!isHost){
    if(!activeHuman())return toast('Chưa đến lượt của bạn.');
    sendNet({type:'action',id:myId,action:'mortgage',value:i});
    return;
  }
  if(online&&!fromNet&&!activeHuman())return toast('Chưa đến lượt của bạn.');
  let board=activeBoard(),p=current();
  if(game.owners[i]!==game.turn)return toast('Bạn không sở hữu ô này.');
  if(game.mortgaged[i]){
    let cost=Math.ceil(landValue(i)*.55);
    if(p.cash<cost)return toast('Không đủ tiền chuộc.');
    recordPropertyEvent(i,'redeem',p);
    chargeCash(p,cost,'Chuộc '+assetName(i));game.mortgaged[i]=false;log(`${p.name} chuộc ${assetName(i)} với ${formatMoney(cost)}.`);
  }else{
    const amount=Math.floor(landValue(i)/2);
    recordPropertyEvent(i,'pledge',p,amount);
    game.mortgaged[i]=true;p.cash+=amount;p.mortgages=(p.mortgages||0)+1;
    log(`${p.name} thế chấp ${assetName(i)}, nhận ${formatMoney(Math.floor(landValue(i)/2))}.`);
  }
  render();persist();
}
