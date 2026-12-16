// Battle v3 overlays the original signature catalog only for new rooms.
const TSV3_PAID_ATTACK=12,TSV3_PAID_GUARD=18,TSV3_CASH_RESERVE=70,TSV3_PAID_COOLDOWN=3;
const TSV3_GUARDABLE=['push','buildLock','shieldLock','moveLock','forwardLock','bonusLock','tradeLock','reroute'];
// [name, types, advantage, tradeoff, filter, response, counter, own penalty]
const TSV3_REACTIONS={
  3:['Búa chặn sóng',['downgrade'],'Chặn hạ cấp và khóa tăng bước của người ra đòn ở lượt kế.','Lượt kế của bạn mất quyền đổ thêm.',{},'block','forwardLock','bonusLock'],
  5:['Tạt nước phản đòn',['push'],'Chặn cú đẩy ngay tại ô nhà mình và khóa đổi đích của đối thủ.','Lượt kế bạn cũng không được đổi đích.',{pawnOnOwnLand:true},'block','moveLock','moveLock'],
  12:['Cắt băng phản công',['buildLock','downgrade'],'Chặn đòn đánh vào một nhà cấp 1–3 và khóa nâng nhà của người tấn công ở lượt kế.','Lượt kế của bạn không nâng được nhà.',{minLevel:1,maxLevel:3,propertyCountMax:1},'block','buildLock','buildLock'],
  20:['Phản lực đường đua',['downgrade'],'Cô lập một đòn hạ cấp, rồi khóa đổi đích người ra đòn trong lượt kế.','Lượt kế không được đổ tiếp khi ra đôi.',{},'block','moveLock','bonusLock'],
  21:['Bẻ nhịp hai hướng',['buildLock','shieldLock'],'Khi bị nhắm hai nhà, cứu một nhà bạn chọn và cắt đà đổ thêm của đối thủ ở lượt kế.','Nhà còn lại vẫn chịu đòn.',{propertyCountMin:2},'removeAttackTarget','bonusLock',null],
  22:['Phát lại cú đẩy',['push'],'Đảo hướng đòn lùi một bước thành tiến một bước hợp lệ, không xử lý ô mới.','Lượt kế của bạn không được đổi đích bằng chiêu.',{offset:-1,oppositeStepValid:true},'reversePush',null,'moveLock'],
  30:['Đổi nhịp trên sân khấu',['push','bonusLock'],'Chặn cú đẩy hay cú cắt đổ thêm và khóa tăng bước của đối thủ.','Lượt kế của bạn không được đổ thêm.',{},'block','forwardLock','bonusLock'],
  31:['Lật kèo trúng đích',['buildLock','shieldLock'],'Chặn đòn nhắm một nhà và khóa đổi đích của đối thủ trong lượt kế.','Lượt kế bạn không dùng đường tắt.',{propertyCountMax:1},'block','moveLock','moveLock'],
  38:['Bẻ khóa ngược',['buildLock'],'Chặn đòn khóa nâng nhắm một nhà, rồi khóa nâng của đối thủ lượt kế.','Bạn cũng không được nâng nhà ở lượt kế.',{propertyCountMax:1},'block','buildLock','buildLock'],
  40:['Phản đòn tổng lực',['downgrade'],'Chặn đòn hạ cấp và khóa lượt đổ thêm của đối thủ trong lượt kế.','Bạn mất lượt đổ thêm ở lượt kế.',{},'block','bonusLock','bonusLock'],
  46:['Turbo đánh chặn',['downgrade'],'Chặn đòn hạ cấp và khóa đổi đích của người ra đòn ở lượt kế.','Bạn mất quyền đổi đích ở lượt kế.',{},'block','moveLock','moveLock'],
  49:['Lật mặt sơn',['buildLock'],'Chặn khóa nâng nhắm một nhà cấp 2–4 và khóa tăng bước của đối thủ.','Ở lượt kế bạn không đổi được ô đích.',{minLevel:2,maxLevel:4,propertyCountMax:1},'block','forwardLock','moveLock'],
  58:['Cắt nhiễu giàn giáo',['buildLock','shieldLock'],'Chặn một đòn làm tê liệt công trình, rồi khóa lời mời trao đổi của người ra đòn.','Lượt kế chỉ nhận trao đổi, không tự gửi lời mời.',{propertyCountMax:1},'block','tradeLock','tradeLock'],
  61:['Ghe bẻ sóng',['push'],'Đổi hướng cú đẩy tới thành lùi một ô hợp lệ, không xử lý ô mới.','Lượt kế mất quyền đổ thêm.',{offset:1,oppositeStepValid:true},'reversePush',null,'bonusLock'],
  67:['Phản còi đôi',['bonusLock'],'Giữ lượt đổ thêm của bạn và khóa đổ thêm của đối thủ ở lượt kế.','Lượt kế của bạn không được dùng đường tắt.',{},'block','bonusLock','moveLock'],
};
const TSV3_OFFENSE={
  16:[
    {name:'Thùng giấy đổ giàn giáo',benefit:'Khóa nâng công trình đối thủ cùng cạnh tới đầu lượt tới của bạn.',drawback:'Lô bạn vừa mua cũng không nâng được trong cùng khoảng đó.'},
    {on:'buy',target:{kind:'enemyHouse',min:1,max:4,sameSideAs:'eventHouse'},effect:{kind:'attack',attack:'buildLock',when:'untilSourceNextStart'},cost:[{kind:'lock',lock:'buildLock',scope:'eventHouse',when:'untilNextOwnStart'}]}
  ],
  24:[
    {name:'Loa dội sập giàn giáo',benefit:'Cản nâng một nhà đối thủ đúng lượt kế của họ.',drawback:'Nhà cùng cấp bạn chọn cũng bị khóa nâng trong lượt kế của mình.'},
    {on:'turnEnd',target:{kind:'opposedMatchingHouses',match:'level',min:1,max:4},effect:{kind:'attack',attack:'buildLock',when:'nextOwnTurn'},cost:[{kind:'lock',lock:'buildLock',scope:'ownPairHouse',when:'nextOwnTurn'}]}
  ]
};
function tsv3SkillInfo(info,version){
  if(info&&version===3&&TSV3_OFFENSE[info.number])return {...info,...TSV3_OFFENSE[info.number][0]};
  const r=info&&version===3&&TSV3_REACTIONS[info.number];
  return r?{...info,name:r[0],role:'defense',activate:'Ngay khi đối thủ ra đòn phù hợp. Chọn phản đòn trong 5 giây.',benefit:r[2],drawback:r[3]}:info;
}
function tsv3SkillRule(number){
  if(TSV3_OFFENSE[number])return TSV3_OFFENSE[number][1];
  const r=TSV3_REACTIONS[number];
  if(!r)return TYPHOON_SKILL_RULES_V2[number]||null;
  return {on:'attack',filter:{attacks:r[1],...r[4]},effect:{kind:r[5]},
    ...(r[5]==='removeAttackTarget'?{target:{kind:'attackHouse'}}:{}),
    ...(r[7]?{cost:[{kind:'lock',lock:r[7],when:'nextOwnTurn'}]}:{})};
}
const tsv3Live=g=>!!g&&g.characterSkills===3;
function tsv3Payable(g,p,key,fee){
  if(!tsv3Live(g)||!tsv2Live(p)||p.jail||!Number.isFinite(p.cash)||p.cash-fee<TSV3_CASH_RESERVE)return false;
  return (p.skillV2?.finished||0)>=(p.skillClash?.[key]||0);
}
function tsv3Debit(g,p,key,fee,label){
  if(!tsv3Payable(g,p,key,fee))return false;
  (p.skillClash??={})[key]=(p.skillV2?.finished||0)+TSV3_PAID_COOLDOWN+Number(g.players[g.turn]===p);
  chargeCash(p,fee,label);
  return true;
}
function tsv3AttackQuote(g,p){
  if(!tsv3Live(g)||!g.started||g.winner!==null||g.players[g.turn]!==p||!['done','buy','roll'].includes(g.phase)||
     g.pending||g.auction||g.trade||g.skillWindow||startingCashWaiting()||turnClockExpired()||
     g.round<4||!tsv3Payable(g,p,'attack',TSV3_PAID_ATTACK))return [];
  return tsv2Board(g).flatMap((_,i)=>{
    const q=tsv2Owner(g,i);
    if(!tsv2House(g,i,1,4)||q===p||!tsv2Attackable(g,q)||
       tsv2Locks(g,q,['buildLock'],i,true).length)return [];
    return [{id:'house-'+i,label:tsv2Name(g,i)+' · '+formatMoney(TSV3_PAID_ATTACK),house:i,target:q.id}];
  });
}
async function tsv3RequestPaidAttack(playerId){
  const g=game,p=g?.players[g.turn];
  if(!skillV2Authority(g)||p?.id!==playerId)return;
  const choices=tsv3AttackQuote(g,p);
  if(!choices.length)return toast('Chưa thể khiêu chiến.');
  const pick=await skillV2Choose(g,p,{
    title:'Khiêu chiến · '+formatMoney(TSV3_PAID_ATTACK),
    detail:'Khóa nâng một nhà đối thủ trong lượt tới của họ. Tiền trả cho ngân hàng kể cả bị chặn. Không đổi chủ, hạ cấp hay trừ tiền đối thủ.',
    choices,ms:9000
  });
  if(!skillV2Authority(g))return;
  if(!pick){render();persist();return;}
  const validated=tsv3AttackQuote(g,p).find(x=>x.id===pick.id&&x.target===pick.target);
  if(!validated||!tsv3Debit(g,p,'attack',TSV3_PAID_ATTACK,'Khiêu chiến')){if(game===g){render();persist();}return;}
  const result=await tsv3Attack(g,p,{attack:'buildLock',when:'nextOwnTurn',targetId:validated.target,houses:[validated.house]}, {settled:true});
  if(!skillV2Authority(g))return;
  log('⚔ '+p.name+' · Khiêu chiến: '+result.message);
  render();persist();
}
function tsv3Emit(g,kind,attack,label,flipped=false){
  if(typeof emitCombatFx==='function')emitCombatFx(g,{kind,sourceId:flipped?attack.targetId:attack.sourceId,
    targetId:flipped?attack.sourceId:attack.targetId,house:flipped?undefined:attack.houses[0],label});
}
async function tsv3Attack(g,p,op,c={}){
  const attack=tsv2MakeAttack(g,p,op,c);
  if(!attack)return {landed:false,message:'đòn không còn mục tiêu hợp lệ.'};
  const victim=tsv2Player(g,attack.targetId),rocket=attack.kind==='downgrade';
  const destination=attack.houses.map(i=>tsv2Name(g,i)).join(' + ')||victim.name;
  const title=rocket?'Tên lửa giấy':'Tấn công';
  const point=title+' nhắm '+destination;
  tsv3Emit(g,rocket?'rocket':'attack',attack,point);
  const rule=skillV2Rule(victim);
  const signature=skillV2Ready(victim)?tsv2DefenseChoices(g,victim,rule,attack):[];
  const canPay=TSV3_GUARDABLE.includes(attack.kind)&&tsv3Payable(g,victim,'guard',TSV3_PAID_GUARD);
  const options=signature.map(x=>({id:'sig:'+x.id,label:x.id==='self'?'Dùng '+skillV2Info(victim).name:'Phản đòn: '+x.label}));
  if(canPay)options.push({id:'paid',label:'Đánh chặn · '+formatMoney(TSV3_PAID_GUARD)});
  let remaining=attack;
  if(options.length){
    const desc=(signature.length?' '+skillV2Info(victim).benefit+' '+skillV2Info(victim).drawback:'')+
      (canPay?' Đánh chặn trả phí chặn lần này; tiền về ngân hàng.':'');
    // Bots can use their signature, but never commit optional cash.
    const pick=await skillV2Choose(g,victim,{title:'Phản ứng · '+title,detail:p.name+': '+point+'.'+desc,choices:options,bot:signature.length?options[0].id:false});
    if(!skillV2Authority(g))return {landed:false};
    if(pick?.id==='paid'&&canPay&&tsv3Debit(g,victim,'guard',TSV3_PAID_GUARD,'Đánh chặn')){
      remaining=null;
      tsv3Emit(g,'guard',attack,'Đánh chặn thành công');
    }else if(pick?.id.startsWith('sig:')&&rule){
      const info=skillV2Info(victim),dc={on:'attack',playerId:attack.sourceId,attack,ruleNumber:info.number};
      const plan=tsv2Plan(g,victim,rule,dc,pick.id.slice(4));
      if(plan&&skillV2Spend(g,victim)){
        for(const step of plan){
          if(step.cost){tsv2ApplyStateOp(g,victim,step,dc);continue;}
          remaining=tsv2ResolveDefense(g,victim,remaining,step);
        }
        const reaction=TSV3_REACTIONS[info.number];
        if(reaction?.[6])tsv2PutLock(g,victim,p,reaction[6],'nextOwnTurn');
        tsv3Emit(g,reaction?.[6]||['reversePush','redirectAttack'].includes(rule.effect.kind)?'reflect':'guard',attack,info.name,true);
        skillV2Report(g,victim,remaining?'đã đổi cách nhận đòn.':'đã phản đòn thành công.');
      }
    }
  }
  if(!remaining)return {landed:false,message:point+'; đòn đã bị chặn.'};
  const actual=remaining.houses.map(i=>tsv2Name(g,i)).join(' + ')||victim.name;
  const landed=tsv2Impact(g,remaining,{restoreBaseDestination:()=>{c.offset=0;c.noBuy=false;c.ignorePush=false;}});
  if(landed)tsv3Emit(g,'hit',remaining,rocket?'Tụt về Nhà cấp 1':actual+' trúng đòn');
  return {landed,message:landed?(rocket?actual+' tụt thẳng về Nhà cấp 1.':'trúng '+actual+'.'):point+'; hiệu ứng không trúng.'};
}
