// Powers are game-only, automatic, and limited to one payout per game unless noted.
const CHARACTER_SKILLS=Object.freeze({
  'bac-si-tu':['🩺 Bắt bệnh tại chỗ','quiz',24,'tax',18],
  'co-gai-ao-dai':['🌸 Duyên dáng đầu xuân','chance',22,'start',17],
  'anh-nong-dan':['🌾 Vụ mùa đầu tiên','buy',22,'own',18],
  'chi-ban-hang':['🛍️ Mở hàng lấy vía','collect',22,'luck',15],
  'chu-cong-an':['⚡ Kiểm tra 500K','levy'],
  'em-hoc-sinh':['📒 Điểm mười bất ngờ','quiz',25,'doubles',16],
  'ba-ban-tra-da':['🫖 Trà đá cả xóm','share'],
  'anh-shipper':['🛵 Giao nhanh đúng hẹn','start',27,'travel',22],
  'son-tung-m-tp':['🎤 Encore','doubles',26,'chance',17],
  'jack-j97':['🎵 Bắt nhịp','luck',22,'doubles',20],
  'k-icm':['🎹 Quẩy nhịp','doubles',23,'quiz',23],
  'ronaldo':['⚽ Cú đúp SIUU','doubles',30],
  'messi':['⚽ Kiến tạo chuẩn xác','share','quiz'],
  'donald-trump':['🏢 Chốt thương vụ','auction',31,'buy',20],
  'vladimir-putin':['🚀 Nóng mặt trong tù','rocket'],
  'elon-musk':['🛰️ Hạ cánh đúng trạm','travel',34,'start',21],
  'mark-zuckerberg':['👥 Kết nối hàng xóm','share','chance'],
  'jeff-bezos':['📦 Giao hàng tận nhà','start',20,'build',29],
  'jensen-huang':['🎮 Bật tăng tốc','build',30,'doubles',19],
  'max-verstappen':['🏎️ Vòng đua nhanh nhất','doubles',27,'travel',19],
  'enzo-fernandez':['⚽ Chuyền bóng mở biên','own',26,'travel',18],
  'lewis-hamilton':['🏁 Tăng tốc ở vạch đích','start',29],
  'quang-linh-vlogs':['🌱 Góp một luống rau','share','buy'],
  'lam-vlog':['🧭 Chuyến đi bất ngờ','travel',20,'chance',23],
  'hang-du-muc':['🏕️ Chợ dọc đường','travel',24,'luck',20],
  'binh-gold':['🎙️ Lên beat bất ngờ','chance',24,'doubles',21],
  'kylian-mbappe':['💨 Bứt tốc bên cánh','doubles',25,'start',20],
  'luka-modric':['🧠 Nhãn quan tuyến giữa','quiz',27,'own',20],
  'neymar':['✨ Động tác đánh lừa','rent',30,'doubles',17],
  'haaland':['💥 Dứt điểm một chạm','collect',30,'doubles',18],
  'lamine-yamal':['🌟 Sao trẻ bứt phá','buy',24,'doubles',21],
  'taylor-swift':['🎸 Vé diễn cháy hàng','collect',24,'chance',24],
  'mrbeast':['🎁 Quà cho người ít tiền','share','nhanpham'],
  'bill-gates':['💻 Quỹ khởi nghiệp','buy',26,'build',23],
  'steve-jobs':['📱 One more thing','build',28,'chance',18],
  'albert-einstein':['💡 Chớp sáng thiên tài','quiz',34],
  'michael-jackson':['🕺 Moonwalk về Trạm','start',26,'doubles',22],
  'jackie-chan':['🥋 Thoát thân ngoạn mục','escape'],
  'chau-tinh-tri':['🎬 Cú lật kịch bản','nhanpham',24,'tax',21],
  'den-vau':['🎒 Đi về nhà','own',28,'start',18],
  'hieuthuhai':['🎧 Bắt flow về đích','start',22,'quiz',23],
  'do-mixi':['🎮 Anh em hỗ trợ','share','doubles'],
  'pewpew':['🥖 Bánh mì tiếp sức','buy',20,'chance',21],
  'viruss':['🎹 Bản phối phút chót','luck',23,'build',26],
  'lamborghini':['🏎️ Đạp ga khỏi Trạm','doubles',28,'own',15],
  'ferrari':['🏁 Về đích sắc đỏ','start',28,'collect',21],
  'bugatti':['💨 Bứt tốc đường dài','travel',29,'doubles',23],
  'mclaren':['🔧 Pit stop gọn lẹ','build',27,'rent',19],
  'porsche':['🛞 Ôm cua mượt','rent',24,'travel',21],
  'koenigsegg':['⚙️ Tăng áp chuẩn nhịp','doubles',29,'build',21],
  'pagani':['🛠️ Bản độ thủ công','build',31,'own',16],
  'aston-martin':['🕶️ Hành trình bí mật','escape',null,'travel',26],
  'rolls-royce':['👑 Đón khách VIP','collect',27,'travel',20],
  'bentley':['🚘 Lướt êm phố cổ','own',23,'rent',25],
  'vgu':['📐 Thiết kế chính xác','build',28,'quiz',24],
  'bach-khoa-tphcm':['🧰 Kỹ sư công trường','build',32],
  'bach-khoa-ha-noi':['⚡ Mạch điện chạy thật','build',29,'nhanpham',21],
  'kinh-te-tphcm':['📈 Bài toán lợi nhuận','collect',28,'tax',24],
  'ngoai-thuong':['🤝 Mở cửa giao thương','auction',28,'travel',20],
  'y-duoc-tphcm':['💊 Túi sơ cứu','rent',32,'quiz',22],
  'quoc-gia-ha-noi':['📚 Giải nhanh đề khó','quiz',31,'chance',19],
  'quoc-gia-tphcm':['🏫 Qua cổng làng đại học','own',22,'quiz',26],
  'dh-can-tho':['🛶 Xuôi dòng Cửu Long','travel',30,'luck',19],
  'dh-hue':['🏯 Dạo phố kinh thành','own',25,'nhanpham',21],
  'dh-da-nang':['🌉 Qua cầu Rồng','travel',28,'start',18],
  'fpt':['⌨️ Chạy bản build xanh','build',25,'luck',24],
  'rmit':['🌏 Hộ chiếu toàn cầu','travel',29,'quiz',22],
  'ton-duc-thang':['🏟️ Cú nước rút sân nhà','own',24,'doubles',22],
  'su-pham-tphcm':['📝 Phấn trắng điểm mười','quiz',29,'tax',19],
});
const SKILL_CONDITIONS={
  quiz:'trả lời đúng câu hỏi Cơ hội/Khí vận hoặc Rung chuông',
  tax:'nộp thuế',chance:'rút thẻ Cơ hội',luck:'rút thẻ Khí vận',nhanpham:'rút thẻ Nhân phẩm',
  start:'đi qua Trạm khởi hành',buy:'mua đất trống',own:'đáp ô đất của mình',
  collect:'nhận tiền thuê',rent:'trả tiền thuê đất',travel:'dùng ô Du lịch',
  doubles:'đổ xúc xắc đôi hợp lệ',build:'nâng nhà',auction:'thắng đấu giá đất trống'
};
function characterSkill(p){return Object.hasOwn(CHARACTER_SKILLS,p?.charId)?CHARACTER_SKILLS[p.charId]:null;}
function skillPrizeText(v){return formatMoney(v,{state:{boardMode:BOARD_MODE}});}
function characterSkillDescription(skill){
  if(!skill)return '';
  const [name,main,a,alt,b]=skill;
  if(main==='levy')return 'Từ lượt thứ ba của bạn, mỗi lần kết thúc lượt có 20% cơ hội thu đúng 500.000₫ tiền game từ mỗi đối thủ có ít nhất 50 triệu. Tối đa 2 lần/ván.';
  if(main==='rocket')return 'Lần vào tù đầu tiên khi có nhà đối thủ: nhắm ngẫu nhiên một ô có nhà. Lần thu thuê kế tiếp trên ô đó giảm 25%, tối đa 45 triệu. Không phá nhà. Tối đa một lần/ván.';
  if(main==='escape')return alt?`Vào tù: thoát ngay, vẫn kết thúc lượt. Hoặc ${SKILL_CONDITIONS[alt]}: +${skillPrizeText(b)}. Chỉ tính điều kiện xảy ra trước, một lần/ván.`:'Vào tù: thoát ngay, vẫn kết thúc lượt. Một lần/ván.';
  if(main==='share')return `${a?SKILL_CONDITIONS[a]:'Đi qua Trạm khởi hành'}: bạn và đối thủ ít tiền nhất mỗi người nhận 15 triệu. Một lần/ván.`;
  return `${SKILL_CONDITIONS[main]}: +${skillPrizeText(a)}${alt?` hoặc ${SKILL_CONDITIONS[alt]}: +${skillPrizeText(b)} (điều kiện nào tới trước)`:''}. Một lần/ván.`;
}
function activeCharacterSkill(p,event,amount=Infinity){
  if(game?.characterSkills!==1||game.winner!==null||!p||p.out)return false;
  const s=characterSkill(p);if(!s||(['tax','rent','collect'].includes(event)&&!(amount>0)))return false;
  const [name,main,a,alt,b]=s;
  const used=p.skillUses||0;
  if(used>=(main==='levy'?2:1))return false;
  if(main==='rocket'||main==='levy'||(main==='escape'&&event==='jail')){
    if(main==='escape'){p.jail=0;recordSkillUse(p,name,'thoát tù, không đi thêm lượt.');return true;}
    if(main==='levy'){
      if(event!=='turn_end')return false;
      p.skillTurns=(p.skillTurns||0)+1;
      const targets=game.players.filter(x=>x!==p&&!x.out&&x.cash>=50);
      if(p.skillTurns<3||!targets.length||Math.random()>=.2)return false;
      for(const x of targets)chargeCash(x,.5,'Phí vui Pikachu 500K');
      p.cash+=.5*targets.length;
      recordSkillUse(p,name,`thu 500.000₫ từ mỗi người trong ${targets.length} đối thủ.`);
      return true;
    }
    if(event!=='jail')return false;
    const targets=activeBoard().flatMap((t,i)=>t[1]==='property'&&game.houses[i]>0&&!game.mortgaged[i]&&game.owners[i]!=null&&game.players[game.owners[i]]!==p&&!game.players[game.owners[i]]?.out?[i]:[]);
    if(!targets.length)return false;
    const i=targets[Math.floor(Math.random()*targets.length)];
    game.rocketHit={i,owner:game.owners[i]};
    recordSkillUse(p,name,`nhắm ${assetName(i)}; lượt thu thuê kế tiếp giảm 25%, tối đa 45 triệu.`);
    return true;
  }
  if(main==='share'){
    if(event!==(a||'start'))return false;
    const guest=game.players.filter(x=>x!==p&&!x.out).sort((x,y)=>x.cash-y.cash)[0];
    if(!guest)return false;
    p.cash+=15;guest.cash+=15;
    recordSkillUse(p,name,`chia quà 15 triệu/người với ${guest.name}.`);
    return true;
  }
  const bonus=event===main?a:event===alt?b:0;
  if(!(bonus>0))return false;
  const paid=['tax','rent'].includes(event)?Math.min(bonus,amount):bonus;
  p.cash+=paid;
  recordSkillUse(p,name,`nhận +${formatMoney(paid)}.`);
  return true;
}
function recordSkillUse(p,name,result){
  p.skillUses=(p.skillUses||0)+1;
  game.lastCharacterSkill={seq:(game.lastCharacterSkill?.seq||0)+1,name,text:`${p.name} · ${name}: ${result}`};
  log(game.lastCharacterSkill.text);
}
function rocketRentReduction(i,amount,state=game){
  const hit=state?.rocketHit;
  return hit?.i===i&&hit.owner===state?.owners[i]?Math.min(45,Math.floor(amount*.25)):0;
}
let lastCharacterSkillSeen=null;
function renderCharacterSkillStatus(p){
  const preview=$('#myCharacterSkill'),s=game.characterSkills===1&&characterSkill(p),notice=$('#characterSkillNotice');
  preview.hidden=!s;
  if(usesModernCharacterSkills(game))renderSkillV2Status(p);
  if(s){
    const status=(p.skillUses||0)+'/'+(s[1]==='levy'?2:1);
    const label=s[0]+' · '+status;
    if(preview.textContent!==label)preview.textContent=label;
    preview.onclick=()=>showModal(`<h2>${esc(s[0])}</h2><p>${esc(characterSkillDescription(s))}</p><p>Đã kích hoạt: ${status}</p>`);
  }
  const last=game.lastCharacterSkill,key=last&&game.historyId+':'+last.seq;
  if(!key){notice.hidden=true;lastCharacterSkillSeen=null;return;}
  if(key===lastCharacterSkillSeen)return;
  lastCharacterSkillSeen=key;
  notice.textContent=last.text;
  notice.hidden=false;
  clearTimeout(characterSkillNoticeTimer);
  characterSkillNoticeTimer=setTimeout(()=>{notice.hidden=true;},6500);
}
let characterSkillNoticeTimer;
