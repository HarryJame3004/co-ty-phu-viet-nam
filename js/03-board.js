function posStyle(i,len=boardLen()){
  let side=len/4,grid=side+1;
  if(i===0)return`grid-column:${grid};grid-row:${grid}`;
  if(i<=side)return`grid-column:${grid-i};grid-row:${grid}`;
  if(i<=side*2)return`grid-column:1;grid-row:${side*2+1-i}`;
  if(i<=side*3)return`grid-column:${i-side*2+1};grid-row:1`;
  return`grid-column:${grid};grid-row:${i-side*3+1}`;
}

// Reflow only the visible loop. The board array and every tile's game index stay intact.
const wideBoardDesktop=matchMedia('(min-width:851px) and (hover:hover) and (pointer:fine)');
function boardGridPosition(i,cols,rows){
  const h=cols-1,v=rows-1;
  if(i<=h)return [cols-i,rows];
  if(i<=h+v)return [1,rows-(i-h)];
  if(i<=2*h+v)return [1+i-h-v,1];
  return [cols,1+i-2*h-v];
}
function syncBoardViewport(b,force=false){
  const frame=b?.closest('.board-wrap'), viewport=frame?.closest('.board-viewport');
  const len=Number(b?.dataset.boardLength);
  if(!viewport||!len)return;
  let cols=len/4+1,rows=cols,cell=0;
  const wide=wideBoardDesktop.matches&&viewport.clientWidth>0&&viewport.clientHeight>0;
  if(wide){
    const sum=len/2+2,candidates=[];
    // 6 px combined frame and grid borders. The desktop grid gaps are half a pixel.
    for(let c=Math.ceil(sum*.44);c<=Math.floor(sum*.67);c++){
      const r=sum-c;
      const fit=Math.min((viewport.offsetWidth-6-(c-1)*.5)/c,(viewport.offsetHeight-6-(r-1)*.5)/r);
      if(fit>0)candidates.push({c,r,fit,used:c*fit+c-1});
    }
    const largest=Math.max(0,...candidates.map(x=>x.fit));
    if(!largest)return;
    const shape=candidates.filter(x=>x.fit>=largest*.988).sort((a,b)=>b.used-a.used)[0];
    cols=shape.c;rows=shape.r;cell=shape.fit;
    const zoom=viewport.closest('#game').hasAttribute('data-zoom-board')?1.4:1;
    cell=Math.floor(cell*zoom*64)/64;
    frame.style.setProperty('--board-fit-width',(cols*cell+(cols-1)*.5+6)+'px');
    frame.style.setProperty('--board-fit-height',(rows*cell+(rows-1)*.5+6)+'px');
    b.style.setProperty('--board-fit-cols',cols);
    b.style.setProperty('--board-fit-rows',rows);
  }else{
    frame.style.removeProperty('--board-fit-width');
    frame.style.removeProperty('--board-fit-height');
    b.style.removeProperty('--board-fit-cols');
    b.style.removeProperty('--board-fit-rows');
  }
  const shape=cols+'x'+rows;
  if(!force&&b.dataset.visualShape===shape)return;
  b.dataset.visualShape=shape;
  for(let i=0;i<len;i++){
    const tile=b.children[i];
    const [col,row]=boardGridPosition(i,cols,rows);
    const left=col===1,right=col===cols,top=row===1,bottom=row===rows;
    tile.style.gridColumn=col;
    tile.style.gridRow=row;
    tile.classList.toggle('corner',(left||right)&&(top||bottom));
    tile.classList.toggle('tile-side',(left||right)&&!top&&!bottom);
    tile.classList.toggle('tile-left',left&&!top&&!bottom);
    tile.classList.toggle('tile-right',right&&!top&&!bottom);
    if(tile.hasAttribute('data-owner-edge')){
      tile.dataset.ownerEdge=bottom?'above':top?'below':left?'right':'left';
    }
  }
}

// Ảnh trang trí trên bàn không đổi tên, giá, luật hay dữ liệu đồng bộ.
function landmarkPhotoFor(tile){
  if(tile[1]!=='property'||typeof LANDMARK_PHOTOS==='undefined')return null;
  const key=tile[0]==='Huế'?'Thừa Thiên Huế':tile[0];
  return Object.hasOwn(LANDMARK_PHOTOS,key)?LANDMARK_PHOTOS[key]:null;
}
function landmarkImageUrl(value){
  if(typeof value!=='string'||!value)return '';
  if(/^data:image\/(?:webp|png|jpeg|avif);base64,/i.test(value))return value;
  if(/^https:\/\/[^\s"'\\<>()]+$/i.test(value)||/^(?!\/\/)(?:\.\/|\/)?[\w/-]+\.(?:webp|png|jpe?g|avif)$/i.test(value))return value;
  return '';
}
function renderLandmarkCredits(photo){
  const link=(href,label)=>/^https:\/\/[^\s"'<>]+$/i.test(href||'')
    ?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`
    :esc(label);
  return `<span class="landmark-credit">${link(photo.source,photo.author||'Nguồn ảnh')}${photo.license?' · '+link(photo.licenseUrl,photo.license):''}</span>`;
}
function renderLandmarkPhoto(tile,area=1,compact=false){
  const main=landmarkPhotoFor(tile);
  if(!main)return '';
  const secondary=area===0&&main.secondary&&landmarkImageUrl(main.secondary.image);
  const photo=secondary?main.secondary:main;
  const src=landmarkImageUrl(photo.image);
  if(!src)return '';
  const context=secondary?'Ảnh minh họa Vùng ven':'Ảnh đại diện địa phương, không phải ảnh riêng của lô đất';
  return `<figure class="landmark-photo${compact?' landmark-photo-compact':''}">
    <img src="${esc(src)}" alt="${esc(photo.name||tile[0])}" decoding="async">
    <figcaption><b>${esc(photo.name||tile[0])}</b><small>${context}</small>${renderLandmarkCredits(photo)}</figcaption>
  </figure>`;
}
const landmarkBoardStyles=new WeakMap();
function getLandmarkBoardStyles(board){
  if(landmarkBoardStyles.has(board))return landmarkBoardStyles.get(board);
  const rules=[];
  const indexes=new Set();
  board.forEach((tile,i)=>{
    const photo=landmarkPhotoFor(tile), sprite=Number.isInteger(photo?.spriteIndex)&&photo.spriteIndex>=0&&photo.spriteIndex<64;
    const src=sprite?'landmarks/board-grid-v2.webp':landmarkImageUrl(photo?.thumb||photo?.image);
    if(!src)return;
    // JSON quoting keeps URLs with percent escapes safe in a CSS string.
    const position=sprite?`;--landmark-position:${(photo.spriteIndex%8)/7*100}% ${Math.floor(photo.spriteIndex/8)/7*100}%;--landmark-size:800% 800%`:'';
    rules.push(`.board[data-board-version="${boardVersionKey(board)}"] .tile[data-landmark-photo="${i}"]{--landmark-tile-image:url(${JSON.stringify(src)})${position}}`);
    indexes.add(i);
  });
  if(rules.length){
    const style=document.createElement('style');
    style.textContent=rules.join('\n');
    document.head.append(style);
  }
  landmarkBoardStyles.set(board,indexes);
  return indexes;
}

// Keep the five silhouettes distinct even when the board is small; a label is always available.
const BUILDING_ART=[
  '',
  '<path d="M6 21V12h12v9z" fill="#ffc97c"/><path d="M3 12 12 4l9 8z" fill="#bd541e"/><path d="M10 21v-5h4v5" fill="#fff4d1"/>',
  '<path d="M6 21V7h12v14z" fill="#a9d9fd"/><path d="M3 8 12 2l9 6z" fill="#3065bb"/><path d="M8 11h2m4 0h2m-8 4h2m4 0h2m-5 6v-4h2v4" stroke="#234b88"/>',
  '<path d="M4 21V9h6V4h7v6h4v11z" fill="#69c58b"/><path d="M6 12h3m3-5h3m-3 4h3m3 2h2M6 16h3m4 5v-6h3v6" stroke="#175239"/>',
  '<path d="M7 21V2h10v19z" fill="#b5a2f1"/><path d="M5 4h14m-9 2h4m-4 4h4m-4 4h4m-4 4h4" stroke="#513987"/>',
  '<path d="M3 21V9h4V4h10v5h4v12z" fill="#f5c54e"/><path d="M9 7v6m6-6v6m-6-3h6M5 13h2m10 0h2m-14 3h2m10 0h2m-9 5v-4h4v4" stroke="#684709"/>',
];
function buildingIcon(level,decorative=false){
  const art=BUILDING_ART[level];
  if(!art)return '';
  const name=LOT_BUILD_NAMES[level];
  return `<svg class="building-icon" data-building-level="${level}" viewBox="0 0 24 24" ${decorative?'aria-hidden="true"':`role="img" aria-label="${name}"`} fill="none" stroke="#523925" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">${decorative?'':`<title>${name}</title>`}${art}<path d="M3 21h18"/></svg>`;
}

function renderBoard(b,state=null){
  if(!b)return;
  b.innerHTML='';
  let board=activeBoard(state),len=board.length,side=len/4;
  let corners=[0,side,side*2,side*3];
  const photoTiles=getLandmarkBoardStyles(board);
  b.classList.add('board-regional');
  b.dataset.boardLength=String(len);
  b.dataset.boardVersion=boardVersionKey(board);
  b.style.setProperty('--board-inner',side-1);
  b.style.setProperty('--board-side',side+1);
  board.forEach((d,i)=>{
    let x=el('div','tile'+(corners.includes(i)?' corner':'')+((i>side&&i<side*2)?' tile-side tile-left':(i>side*3)?' tile-side tile-right':''));
    x.dataset.kind=d[1];
    x.dataset.boardTile=String(i);
    if((usesColorSets(state)||board===VN63_DATA||board===VN34_DATA)&&['Hà Nội','TP. Hồ Chí Minh'].includes(d[0]))x.dataset.prestige='true';
    if(photoTiles.has(i))x.dataset.landmarkPhoto=String(i);
    x.style.cssText=posStyle(i,len);
    const splits=usesLots(state)&&d[1]==='property';
    if(splits)x.classList.add('tile-split-lots');
    if(d[3])x.style.setProperty('--color',COLORS[d[3]]);
    const level=splits?provinceLevel(i,state):state?.houses?.[i]||0;
    let own=splits?null:state&&state.owners?state.owners[i]:null;
    let label=d[1]==='tax'?'THUẾ '+formatMoney(d[2],{compact:true,state}):d[4]||d[0];
    let subTag='';
    if(own!=null&&d[1]==='property'&&state?.subAreas?.[i]!=null){
      subTag=`<span class="sub-dot">${esc(areaTag(i,state))}</span>`;
    }
    if(!splits&&state?.mortgaged?.[i])x.classList.add('mortgaged');
    if(d[1]==='property'||d[1]==='station'||d[1]==='company'){
      x.classList.add('clickable');
      x.title=`${d[0]} (${formatMoney(d[2],{full:true,state})}) — Bấm xem chi tiết`;
    }else{
      x.title=d[0];
    }
    const ownedTile=d[1]==='property'&&state?.owners&&(splits?lotsAt(i,state).some(id=>state.owners[id]!=null):own!=null);
    if(ownedTile)x.classList.add('tile-owned');
    const glow=ownedTile?'<span class="tile-ownership-glow" aria-hidden="true"></span>':'';
    const owner=usesColorSets(state)&&d[1]==='property'&&own!=null?state.players[own]:null;
    const ownerBadge=owner?`<span class="tile-owner-avatar" title="Chủ đất: ${esc(owner.name)}" aria-label="Chủ đất: ${esc(owner.name)}" role="img">${charMediaInner(getCharacter(owner.charId))}</span>`:'';
    if(owner){
      if(!state.mortgaged[i]&&colorSetOwned(d[3],own,state).length>=3){
        x.classList.add('tile-set-complete');
        x.title+=' · Đủ bộ cùng màu để xây nhà';
      }
      x.title+=` · Chủ đất: ${owner.name}`;
      x.dataset.ownerEdge=i<=side?'above':i<=side*2?'right':i<=side*3?'below':'left';
    }
    let turnId=state&&state.started?state.players[state.turn]?.id:null;
    x.innerHTML=`${d[1]==='start'?'<div class="tileinner">':''}${!splits&&d[3]?'<div class="stripe"></div>':''}${d[1]==='gotojail'?'<svg viewBox="0 0 40 38" width="28" height="25" aria-label="Cảnh sát"><path d="M7 35V18a13 13 0 0 1 26 0v17" fill="#a94f35" stroke="#292d25" stroke-width="2"/><circle cx="20" cy="13" r="7" fill="#d7a77a" stroke="#292d25"/><path d="M10 10h20l-3-6H13z" fill="#53684a" stroke="#292d25"/><path d="M15 21v14m10-14v14" stroke="#f2dfbd" stroke-width="3"/></svg>':''}<div class="nm">${esc(label)}</div>${ownerBadge}<div class="price">${d[2]&&d[1]!=='tax'?formatMoney(d[2],{compact:true,state}):''}</div>${splits?`<div class="tile-lot-row" role="group" aria-label="Ba lô đất">${provinceLotPreview(i,state)}</div>` :owner?'':`<div class="owner">${own!=null?esc(state.players[own]?.name||'')+subTag:''}</div>`}<div class="houses">${buildingIcon(level)}</div>${glow}${(()=>{let here=state?state.players.filter(q=>!q.out&&q.pos===i):[];return `<div class="tokens" data-count="${here.length}">${here.map(q=>renderCharToken(q,q.id===turnId)).join('')}</div>`})()}${d[1]==='start'?'</div>':''}`;
    if(state?.rocketHit?.i===i&&state.rocketHit.owner===own&&!state.mortgaged[i]){
      const mark=el('span','rocket-skill-marker','🚀');mark.setAttribute('aria-hidden','true');x.append(mark);
      x.title+=' · Tiền thuê giảm trong lần tới';
    }
    if(state&&state.started&&state.players[state.turn]?.pos===i)x.classList.add('current');
    x.onclick=()=>showTileDetail(i,false);
    b.append(x);
  });
  let mascotSrc=getCharacter('bac-si-tu')?.image||'';
  let mascotEl=mascotSrc
    ?`<img class="center-mascot" src="${mascotSrc}" alt="Bác sĩ Tú">`
    :`<div class="center-mascot">${ORIGINAL_CHAR_SVGS['bac-si-tu']||''}</div>`;
  // Vào ván: hình giữa bàn = nhân vật đang tới lượt, đổi ngay khi chuyển
  // lượt (state.turn do host broadcast nên mọi máy thấy giống nhau).
  // Chưa bắt đầu/chờ phòng thì giữ Bác sĩ Tú + slogan như cũ.
  let turnPlayer=state&&state.started?state.players[state.turn]:null;
  if(turnPlayer){
    let ch=getCharacter(turnPlayer.charId);
    let turnKey=`${turnPlayer.id}:${ch.id}`;
    let changed=window.__centerTurnKey!==turnKey;
    window.__centerTurnKey=turnKey;
    mascotEl=`<div class="center-turn${changed?' center-turn-pop':''}" data-turn-char="${esc(ch.id)}" data-turn-player="${esc(ch.name)}">
      <span class="center-turn-img" style="--char-col:${charColor(ch)}">${charMediaInner(ch)}</span>
      <span class="center-turn-label">Lượt của ${esc(ch.name)}</span>
    </div>`;
  }else{
    window.__centerTurnKey='';
  }
  let c=el('div','center');
  c.innerHTML=`
    <svg class="center-scene" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <!-- Sun -->
      <g transform="translate(88,82)">
        <g stroke="#f59e0b" stroke-width="6" stroke-linecap="round">
          <line x1="0" y1="-56" x2="0" y2="-44"/><line x1="0" y1="44" x2="0" y2="56"/>
          <line x1="-56" y1="0" x2="-44" y2="0"/><line x1="44" y1="0" x2="56" y2="0"/>
          <line x1="-40" y1="-40" x2="-31" y2="-31"/><line x1="31" y1="31" x2="40" y2="40"/>
          <line x1="40" y1="-40" x2="31" y2="-31"/><line x1="-31" y1="31" x2="-40" y2="40"/>
        </g>
        <circle r="34" fill="#fde047" stroke="#f59e0b" stroke-width="4"/>
        <circle cx="-10" cy="-5" r="3.5" fill="#92400e"/><circle cx="10" cy="-5" r="3.5" fill="#92400e"/>
        <path d="M-11 7 Q0 17 11 7" fill="none" stroke="#92400e" stroke-width="3" stroke-linecap="round"/>
      </g>
      <!-- Clouds -->
      <g fill="#ffffff" stroke="#7dd3fc" stroke-width="3">
        <path d="M210 78a22 22 0 0 1 40-10a26 26 0 0 1 48 6a19 19 0 0 1 6 37H214a18 18 0 0 1-4-33z"/>
        <path d="M430 112a18 18 0 0 1 34-8a22 22 0 0 1 40 5a16 16 0 0 1 4 30h-74a15 15 0 0 1-4-27z"/>
        <path d="M56 196a16 16 0 0 1 28-8a19 19 0 0 1 36 5a14 14 0 0 1 4 26H58a13 13 0 0 1-2-23z"/>
      </g>
      <!-- Colorful City Skyline -->
      <g stroke="#1e293b" stroke-width="3" stroke-linejoin="round">
        <rect x="24" y="346" width="66" height="160" rx="6" fill="#a855f7"/>
        <rect x="94" y="302" width="76" height="204" rx="6" fill="#0ea5e9"/>
        <path d="M132 272v30" stroke-width="4" stroke-linecap="round"/>
        <circle cx="132" cy="268" r="5" fill="#fde047"/>
        <rect x="176" y="334" width="72" height="172" rx="6" fill="#f43f5e"/>
        <rect x="254" y="286" width="84" height="220" rx="8" fill="#f59e0b"/>
        <rect x="344" y="324" width="74" height="182" rx="6" fill="#10b981"/>
        <rect x="424" y="296" width="78" height="210" rx="6" fill="#3b82f6"/>
        <rect x="506" y="340" width="72" height="166" rx="6" fill="#fb923c"/>
      </g>
      <!-- Windows -->
      <g fill="#fef9c3" stroke="#1e293b" stroke-width="1.5">
        <rect x="38" y="366" width="14" height="16" rx="2"/><rect x="62" y="366" width="14" height="16" rx="2"/>
        <rect x="38" y="394" width="14" height="16" rx="2"/><rect x="62" y="394" width="14" height="16" rx="2"/>
        <rect x="110" y="322" width="16" height="18" rx="2"/><rect x="138" y="322" width="16" height="18" rx="2"/>
        <rect x="110" y="352" width="16" height="18" rx="2"/><rect x="138" y="352" width="16" height="18" rx="2"/>
        <rect x="110" y="382" width="16" height="18" rx="2"/><rect x="138" y="382" width="16" height="18" rx="2"/>
        <rect x="192" y="354" width="15" height="16" rx="2"/><rect x="218" y="354" width="15" height="16" rx="2"/>
        <rect x="192" y="382" width="15" height="16" rx="2"/><rect x="218" y="382" width="15" height="16" rx="2"/>
        <rect x="272" y="308" width="18" height="20" rx="2"/><rect x="302" y="308" width="18" height="20" rx="2"/>
        <rect x="272" y="340" width="18" height="20" rx="2"/><rect x="302" y="340" width="18" height="20" rx="2"/>
        <rect x="360" y="344" width="16" height="18" rx="2"/><rect x="386" y="344" width="16" height="18" rx="2"/>
        <rect x="360" y="374" width="16" height="18" rx="2"/><rect x="386" y="374" width="16" height="18" rx="2"/>
        <rect x="440" y="318" width="16" height="18" rx="2"/><rect x="468" y="318" width="16" height="18" rx="2"/>
        <rect x="440" y="348" width="16" height="18" rx="2"/><rect x="468" y="348" width="16" height="18" rx="2"/>
        <rect x="522" y="360" width="15" height="16" rx="2"/><rect x="548" y="360" width="15" height="16" rx="2"/>
      </g>
      <!-- Park Grass & Road -->
      <path d="M0 492 Q150 472 300 490 T600 486 L600 554 L0 554 Z" fill="#4ade80" stroke="#15803d" stroke-width="3"/>
      <rect x="0" y="544" width="600" height="56" fill="#475569"/>
      <line x1="0" y1="572" x2="600" y2="572" stroke="#fde047" stroke-width="5" stroke-dasharray="28 20"/>
      <!-- Trees -->
      <g stroke="#18181b" stroke-width="2.5">
        <rect x="20" y="476" width="10" height="34" fill="#92400e"/><circle cx="25" cy="462" r="22" fill="#22c55e"/>
        <rect x="164" y="474" width="10" height="36" fill="#92400e"/><circle cx="169" cy="458" r="24" fill="#16a34a"/>
        <rect x="406" y="476" width="10" height="34" fill="#92400e"/><circle cx="411" cy="460" r="22" fill="#22c55e"/>
        <rect x="560" y="472" width="10" height="38" fill="#92400e"/><circle cx="565" cy="456" r="25" fill="#16a34a"/>
      </g>
      <!-- Small Houses -->
      <g stroke="#18181b" stroke-width="3" stroke-linejoin="round">
        <rect x="52" y="468" width="74" height="54" rx="4" fill="#fffbeb"/>
        <polygon points="42,470 89,430 136,470" fill="#ef4444"/>
        <rect x="78" y="492" width="22" height="30" rx="3" fill="#f59e0b"/>
        <rect x="58" y="482" width="14" height="14" rx="2" fill="#7dd3fc"/>
        <rect x="462" y="464" width="78" height="58" rx="4" fill="#ffffff"/>
        <polygon points="452,466 501,424 550,466" fill="#f97316"/>
        <rect x="490" y="490" width="22" height="32" rx="3" fill="#0ea5e9"/>
        <rect x="468" y="480" width="15" height="14" rx="2" fill="#fde047"/>
        <rect x="518" y="480" width="15" height="14" rx="2" fill="#fde047"/>
      </g>
      <!-- Cartoon Car -->
      <g transform="translate(238,512)" stroke="#18181b" stroke-width="3" stroke-linejoin="round">
        <path d="M18 28 L34 6 Q40 2 52 2 L92 2 Q104 2 110 10 L124 28 Z" fill="#ef4444"/>
        <path d="M38 24 L48 9 L88 9 L104 24 Z" fill="#bae6fd"/>
        <rect x="6" y="24" width="134" height="28" rx="12" fill="#dc2626"/>
        <circle cx="132" cy="36" r="6" fill="#fde047"/>
        <circle cx="38" cy="52" r="14" fill="#1e293b"/><circle cx="38" cy="52" r="6" fill="#e2e8f0"/>
        <circle cx="108" cy="52" r="14" fill="#1e293b"/><circle cx="108" cy="52" r="6" fill="#e2e8f0"/>
      </g>
    </svg>
    <svg class="flymoney" viewBox="0 0 600 600" aria-hidden="true">
      <g stroke="#14532d" stroke-width="3" stroke-linejoin="round">
        <g transform="translate(450,48) rotate(14)">
          <rect width="78" height="40" rx="5" fill="#4ade80"/>
          <rect x="6" y="6" width="66" height="28" rx="3" fill="#86efac" stroke="#15803d" stroke-width="2"/>
          <circle cx="39" cy="20" r="10" fill="#fef08a" stroke="#15803d" stroke-width="2"/>
          <text x="39" y="25" text-anchor="middle" font-size="14" font-weight="900" fill="#15803d" stroke="none">$</text>
        </g>
        <g transform="translate(492,118) rotate(-18)">
          <rect width="72" height="36" rx="5" fill="#22c55e"/>
          <rect x="5" y="5" width="62" height="26" rx="3" fill="#86efac" stroke="#15803d" stroke-width="2"/>
          <circle cx="36" cy="18" r="9" fill="#fef08a" stroke="#15803d" stroke-width="2"/>
          <text x="36" y="22" text-anchor="middle" font-size="13" font-weight="900" fill="#15803d" stroke="none">$</text>
        </g>
        <g transform="translate(362,36) rotate(-12)">
          <rect width="66" height="34" rx="5" fill="#4ade80"/>
          <rect x="5" y="5" width="56" height="24" rx="3" fill="#bbf7d0" stroke="#15803d" stroke-width="2"/>
          <circle cx="33" cy="17" r="8" fill="#fef08a" stroke="#15803d" stroke-width="2"/>
          <text x="33" y="21" text-anchor="middle" font-size="12" font-weight="900" fill="#15803d" stroke="none">$</text>
        </g>
        <g transform="translate(36,138) rotate(18)">
          <rect width="68" height="35" rx="5" fill="#22c55e"/>
          <rect x="5" y="5" width="58" height="25" rx="3" fill="#86efac" stroke="#15803d" stroke-width="2"/>
          <circle cx="34" cy="17.5" r="8.5" fill="#fef08a" stroke="#15803d" stroke-width="2"/>
          <text x="34" y="21.5" text-anchor="middle" font-size="12" font-weight="900" fill="#15803d" stroke="none">$</text>
        </g>
        <g transform="translate(154,110) rotate(-8)">
          <rect width="60" height="31" rx="4" fill="#4ade80"/>
          <circle cx="30" cy="15.5" r="8" fill="#fef08a" stroke="#15803d" stroke-width="2"/>
          <text x="30" y="19.5" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d" stroke="none">$</text>
        </g>
      </g>
    </svg>
    <div class="center-content">
      <div class="center-title">
        <h1>CỜ TỶ PHÚ</h1>
        <p class="subtitle">Đi vòng quanh Việt Nam, chơi Cờ Tỷ Phú cùng Bác sĩ Tú</p>
      </div>
      <div class="center-art">
        <div class="deck-stack pink">
          <span class="deck-dollar">$</span>
          <span class="deck-lbl">CƠ HỘI</span>
        </div>
        ${mascotEl}
        <div class="deck-stack gold">
          <span class="deck-dollar">$</span>
          <span class="deck-lbl">KHÍ VẬN</span>
        </div>
      </div>
      <div class="center-controls" id="centerControls"></div>
    </div>
  `;
  b.append(c);
  syncBoardViewport(b,true);
  queueBoardToast();
}
function provinceLotPreview(i,state){
  return lotsAt(i,state).map((id,area)=>{
    const owner=state?.players?.[state.owners?.[id]];
    const mortgage=!!state?.mortgaged?.[id];
    const description=LOT_TIER_NAMES[area]+': '+(owner?owner.name:'Còn trống')+(mortgage?' · Đang cầm cố':'');
    return `<span class="tile-lot${owner?' tile-lot-owned':''}${mortgage?' tile-lot-mortgaged':''}" aria-label="${esc(description)}" role="img" title="${esc(description)}">${owner?charMediaInner(getCharacter(owner.charId)):''}</span>`;
  }).join('');
}
function makeBoard(){
  renderBoard($('#board'),game);
  const label=$('#modal:not(.hidden) [data-property-owner]');
  if(!label||!usesColorSets())return;
  const tile=Number(label.dataset.propertyOwner);
  if(activeBoard()[tile]?.[1]!=='property')return;
  const owner=game?.owners[tile];
  const name=owner==null?'Còn trống':game.players[owner]?.name||'Đã có chủ';
  if(label.textContent!==name)label.textContent=name;
  const rent=$('#modal:not(.hidden) [data-property-rent]');
  if(rent)rent.textContent=colorPropertyRentText(tile);
}

function renderRegionSvg(name,colorKey){
  let col=COLORS[colorKey]||'#0284c7';
  let reg=REGION_NAMES[colorKey]||'Việt Nam';
  return `<div class="detail-svg-hero" style="background:linear-gradient(135deg,${col} 0%,#0f172a 135%)">
    <svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle cx="330" cy="42" r="24" fill="#fde047" opacity=".88"/>
      <path d="M0 132 Q70 72 150 118 T300 96 T400 124 L400 170 L0 170 Z" fill="rgba(255,255,255,.16)"/>
      <path d="M0 148 Q110 112 210 138 T400 132 L400 170 L0 170 Z" fill="rgba(15,23,42,.24)"/>
      <g fill="rgba(255,255,255,.22)">
        <rect x="34" y="96" width="22" height="50" rx="3"/><rect x="62" y="80" width="26" height="66" rx="3"/>
        <rect x="94" y="106" width="18" height="40" rx="3"/><rect x="312" y="98" width="24" height="48" rx="3"/>
      </g>
    </svg>
    <div class="detail-svg-title">
      <span class="badge">${esc(reg)}</span>
      <h3>${esc(name)}</h3>
    </div>
  </div>`;
}

function renderSubAreaChoices(i,selectedSub,canPick){
  let subs=getSubAreas(i);
  if(!subs)return '';
  let cards=subs.map((label,idx)=>{
    let price=tilePurchasePrice(i,idx);
    let active=selectedSub===idx;
    let clickAttr=canPick?`onclick="window.pickSubArea(${i},${idx})"`:'';
    return `<button type="button" class="sub-card ${active?'active':''}" ${canPick?'':'disabled'} ${clickAttr}>
      <div class="sub-factor">Thuê ${formatMoney(quoteRent(i,idx))}</div>
      <div class="sub-name">${esc(label)}</div>
      <div class="sub-price">${formatMoney(price)}</div>
    </button>`;
  }).join('');
  return `<div class="minimap-box">
    <div class="minimap-head"><b>Khu vực khi mua đất</b><span class="small">${canPick?'Chọn 1 khu vực trước khi mua':'Tiền thuê & giá mua'}</span></div>
    <div class="sub-cards">${cards}</div>
  </div>`;
}

function showPropertyPurchase(i,selected){
  const tile=activeBoard()[i],me=current(),names=getSubAreas(i);
  const short=AREA_NAMES;
  const region=REGION_NAMES[tile[3]]||'Đất trống';
  const ids=activeBoard().flatMap((d,n)=>d[1]==='property'&&d[3]===tile[3]?[n]:[]);
  const owned=ids.filter(n=>game.owners[n]===game.turn).length;
  const requirement=Math.min(3,ids.length);
  const progress=`${Math.min(owned,requirement)}/${requirement} tỉnh cùng vùng để xây nhà`;
  showModal(`
    <header class="purchase-head">
      <p class="purchase-region"><i style="--region-color:${COLORS[tile[3]]||'#648271'}"></i>${esc(region)} · Đất trống</p>
      <h2 id="purchaseTitle">${esc(tile[0])}</h2>
    </header>
    <section class="purchase-landmark"></section>
    <fieldset class="purchase-options">
      <legend>Chọn 1 khu vực</legend>
      ${names.map((label,j)=>`<label class="purchase-option" title="${esc(label)}"><input type="radio" name="buy-area" value="${j}" ${j===selected?'checked':''}><span>${short[j]}</span><b>${formatMoney(tilePurchasePrice(i,j))}</b><small>Thuê ${formatMoney(quoteRent(i,j),{compact:true})}</small></label>`).join('')}
    </fieldset>
    <p class="purchase-balance" aria-live="polite"></p>
    <div class="purchase-actions">
      <button type="button" class="purchase-secondary">${auctionOn()?'Đưa ra đấu giá':'Bỏ qua'}</button>
      <button type="button" class="purchase-confirm"></button>
    </div>
    <details class="purchase-details">
      <summary>Chi tiết ô đất</summary>
      <div><span>Khu vực đã chọn</span><b class="purchase-selected-label"></b></div>
      <div><span>Giá gốc</span><b>${formatMoney(tile[2])}</b></div>
      <div><span>Thuê đất trống</span><b class="purchase-base-rent"></b></div>
      <div><span>Chi phí xây một nhà</span><b>${formatMoney(housePrice(tile[3]))}</b></div>
      <p>${progress}. Ba khu vực là ba lựa chọn cho cùng một ô đất. Giá tham khảo đã cân lại cho game.</p>
    </details>`, 'purchase-sheet');
  const sheet=$('#dialog');
  sheet.dataset.purchaseTile=String(i);
  const confirm=sheet.querySelector('.purchase-confirm');
  const secondary=sheet.querySelector('.purchase-secondary');
  let choice=selected,lastPhotoChoice=null;
  const draw=()=>{
    const price=tilePurchasePrice(i,choice);
    const canAfford=me.cash>=price;
    confirm.disabled=!canAfford;
    confirm.textContent=`Mua ${formatMoney(price)}`;
    const balance=sheet.querySelector('.purchase-balance');
    balance.textContent=canAfford?`Bạn có ${formatMoney(me.cash)} · Còn ${formatMoney(me.cash-price)} sau khi mua`:`Bạn có ${formatMoney(me.cash)} · Thiếu ${formatMoney(price-me.cash)}`;
    balance.classList.toggle('short',!canAfford);
    sheet.querySelector('.purchase-selected-label').textContent=names[choice];
    sheet.querySelector('.purchase-base-rent').textContent=formatMoney(quoteRent(i,choice));
    if(choice!==lastPhotoChoice){
      const photo=sheet.querySelector('.purchase-landmark');
      const markup=renderLandmarkPhoto(tile,choice,true);
      if(photo.dataset.photoMarkup!==markup){photo.innerHTML=markup;photo.dataset.photoMarkup=markup;}
      photo.hidden=!markup;
      lastPhotoChoice=choice;
    }
  };
  sheet.querySelector('.purchase-options').onchange=e=>{
    const next=Number(e.target.value);
    if(![0,1,2].includes(next))return;
    selectedSubPick=choice=next;draw();
  };
  confirm.onclick=()=>{if(confirm.disabled)return;confirm.disabled=true;window.buySubArea(choice);};
  secondary.onclick=()=>window.buyDecline();
  draw();
}

function recordPropertyEvent(i,type,player,amount,recipient=''){
  if(!game||assetEntry(i)?.[1]!=='property'||!player)return;
  const events=(game.propertyEvents??={});
  const tile=(events[i]??={});
  if(type==='redeem'){delete tile.pledge;return;}
  tile[type]={name:player.name,amount,recipient};
}
function propertyEventHtml(i){
  if(!game)return '';
  const tile=game.propertyEvents?.[i],own=game.owners[i];
  const pledge=game.mortgaged[i]?(tile?.pledge||{name:game.players[own]?.name}):null;
  const sale=tile?.sale,trade=tile?.trade;
  const info=(label,record)=>`<div><strong>${label}: ${esc(record.name||'Không rõ')}</strong>${record.recipient?` <span>→ ${esc(record.recipient)}</span>`:''}${Number.isFinite(record.amount)?` <span>· ${formatMoney(record.amount)}</span>`:''}</div>`;
  return pledge||sale||trade?`<section class="property-events" aria-label="Giao dịch của ô đất">
    ${pledge?info('Đang cầm cố',pledge):''}
    ${sale?info('Bán gần nhất',sale):''}
    ${trade?info('Đổi gần nhất',trade):''}
  </section>`:'';
}
function remainingHotelCost(i,level,discounts=0){
  let total=0;
  for(let next=level+1;next<=5;next++){
    total+=Math.floor(provinceBuildCost(i,next)*(next-level<=discounts ? .5 : 1));
  }
  return total;
}
function showProvinceLots(i){
  const tile=activeBoard()[i],ids=lotsAt(i);
  const p=game?.players.find(p=>p.id===myId);
  const pi=game?.players.indexOf(p)??-1;
  const myTurn=!!p&&!p.out&&game.started&&game.turn===pi&&!game.pending&&!game.trade;
  const canBuy=myTurn&&p.pos===i&&game.phase==='buy';
  const canOffer=myTurn&&['roll','buy','done'].includes(game.phase)&&!game.auction;
  const arrival=myTurn&&p.pos===i&&game.arrival?.player===pi&&game.arrival?.tile===i?game.arrival:null;
  const ownCount=ids.filter(n=>pi>=0&&game?.owners[n]===pi).length;
  const level=provinceLevel(i), next=level+1;
  const ready=myTurn&&completeProvince(i,pi)&&ids.every(n=>!game.mortgaged[n])&&next<=5;
  const rooms=ids.map((id,area)=>{
    const owner=game?.owners[id],vacant=owner==null;
    const ownerPlayer=vacant?null:game.players[owner];
    const ownerName=vacant?'Còn trống':pi===owner?'Của bạn':ownerPlayer?.name||'Đã có chủ';
    const mortgaged=!!game?.mortgaged?.[id];
    const rent=quoteRent(i,area,level);
    const price=tilePurchasePrice(i,area);
    const canTrade=canOffer&&!vacant&&owner!==pi&&!level;
    return `<div class="province-lot${arrival?.asset===id?' landed':''}" data-lot-area="${area}">
      <div class="province-lot-owner">${ownerPlayer?renderCharAvatar(ownerPlayer,'sm'):''}<div><b>${LOT_TIER_NAMES[area]}</b> <span class="small">${esc(ownerName)}${mortgaged?' · Đang cầm cố':''}</span>
        <small>${esc(getSubAreas(i)[area])}</small>
        <small>Giá ${formatMoney(price)} · Thuê ${mortgaged?'tạm ngừng':formatMoney(rent)}</small>
      </div></div>
      ${propertyEventHtml(id)}
      ${vacant&&canBuy?`<button type="button" class="green" ${p.cash<price?'disabled':''} aria-label="Mua lô ${LOT_TIER_NAMES[area]}" onclick="window.buySubArea(${area})">${p.cash<price?'Không đủ':'Mua lô'}</button>`
      :canTrade?`<button type="button" onclick="window.openOwnerTrade(${id})">Hỏi mua / Đổi</button>`:''}
    </div>`;
  }).join('');
  const selected=arrival?assetArea(arrival.asset):1;
  const region=REGION_NAMES[tile[3]]||'Việt Nam';
  const upgrade=`<section class="province-upgrade" aria-label="Xây nhà"><h3>🏠 Xây nhà</h3>
      <p class="building-state">${buildingIcon(level,true)}<b>${LOT_BUILD_NAMES[level]}</b> · Bạn sở hữu <b>${ownCount}/3 lô</b>.</p>
      <p class="small">Chi phí xây còn lại đến Khách sạn: <b>${formatMoney(remainingHotelCost(i,level,ownCount===3?p?.buildDiscount:0))}</b></p>
      ${ready?`<button type="button" class="green" onclick="window.build(${i});window.refreshProvince(${i})"><span class="building-state">${buildingIcon(next,true)}Nâng lên ${LOT_BUILD_NAMES[next]}</span><b>${formatMoney(Math.floor(provinceBuildCost(i,next)*(p?.buildDiscount>0?.5:1)))}</b></button>`:`<p class="small">${level>=5?'Đã nâng tối đa.':ownCount<3?'Sở hữu cả 3 lô để xây.':ids.some(n=>game.mortgaged[n])?'Chuộc các lô cầm cố trước khi xây.':'Chờ tới lượt của bạn để xây.'}</p>`}
    </section>`;
  showModal(`<header class="purchase-head"><p class="purchase-region">${esc(region)}</p><h2 id="purchaseTitle">${esc(tile[0])}</h2></header>
    ${ready?upgrade:''}
    ${renderLandmarkPhoto(tile,selected,true)}
    ${arrival?`<p class="province-landing">Bạn đáp lô <b>${LOT_TIER_NAMES[selected]}</b>${arrival.paid?` · Đã trả thuê ${formatMoney(arrival.paid)}`:''}.</p>`:''}
    <section class="province-lots">${rooms}</section>
    ${ready?'':upgrade}
    ${canBuy?`<p class="small">Bạn đang có <b>${formatMoney(p.cash)}</b>.</p>`:''}
    ${canBuy?`<button type="button" onclick="window.buyDecline()">${auctionOn()?'Đưa một lô trống ra đấu giá':'Bỏ qua'}</button>`:''}`
  ,'purchase-sheet');
  if(canBuy)$('#dialog').dataset.purchaseTile=String(i);
  else delete $('#dialog').dataset.purchaseTile;
}
window.closePropertyDetail=()=>closeModal();
window.refreshProvince=i=>{if(!online||isHost){if(!game.pending)showProvinceLots(i);}};
function showTileDetail(i,isBuyPrompt=false){
  let b=activeBoard(),d=b[i];
  if(!d)return;
  if(d[1]==='property'&&usesLots())return showProvinceLots(i);
  if(d[1]==='property'&&usesColorSets()){
    const owner=game?.owners[i], pi=game?.players.findIndex(p=>p.id===myId)??-1;
    const ready=pi>=0&&game.started&&game.turn===pi&&!game.pending&&!game.trade&&!game.auction&&owner===pi&&!game.mortgaged[i]&&ownsSet(pi,d[3])&&game.houses[i]<5;
    const buyHere=pi>=0&&game.started&&game.turn===pi&&game.phase==='buy'&&!current().out&&current().pos===i&&owner===null;
    const owned=pi>=0?colorSetOwned(d[3],pi).length:0;
    const level=game?.houses[i]||0, price=d[2];
    const cost=ready?Math.floor(provinceBuildCost(i,level+1)*(game.players[pi].buildDiscount>0?.5:1)):0;
    const upgrade=`<section class="province-upgrade" aria-label="Xây nhà"><h3>🏠 Xây nhà</h3>
      <p class="building-state">${buildingIcon(level,true)}<b>${LOT_BUILD_NAMES[level]}</b> · Bạn có <b>${Math.min(owned,3)}/3 ô cùng màu</b>.</p>
      <p class="small">Chi phí xây còn lại đến Khách sạn: <b>${formatMoney(remainingHotelCost(i,level,pi>=0&&owner===pi?game.players[pi].buildDiscount:0))}</b></p>
      ${ready?`<button type="button" class="green" onclick="window.build(${i});window.closePropertyDetail()" ${game.players[pi].cash<cost?'disabled':''}><span class="building-state">${buildingIcon(level+1,true)}Nâng lên ${LOT_BUILD_NAMES[level+1]}</span><b>${formatMoney(cost)}</b></button>${game.players[pi].cash<cost?'<p class="small">Chưa đủ tiền để nâng cấp.</p>':''}`:`<p class="small">${level>=5?'Đã nâng tối đa.':owner!==pi?'Bạn chưa sở hữu ô này.':!ownsSet(pi,d[3])?'Cần đủ 3 ô cùng màu, không cầm cố.':'Chờ tới lượt của bạn để xây.'}</p>`}
    </section>`;
    showModal(`<h2 id="purchaseTitle">${esc(d[0])}</h2>

      ${ready?upgrade:''}
      ${renderLandmarkPhoto(d,1,true)}
      <p class="purchase-region"><i style="--region-color:${COLORS[d[3]]}"></i> Bộ ${esc(REGION_NAMES[d[3]])} · Bạn có ${Math.min(owned,3)}/3 ô để xây</p>
      <p class="small">${colorSetMembers(d[3]).map(j=>esc(b[j][0])).join(' · ')}</p>
      <p>Giá <b>${formatMoney(price)}</b> · Thuê <b data-property-rent>${colorPropertyRentText(i)}</b></p>
      <p>Chủ: <b data-property-owner="${i}">${owner==null?'Còn trống':esc(game.players[owner].name)}</b> · ${LOT_BUILD_NAMES[level]}</p>
      ${propertyEventHtml(i)}
      ${buyHere?`<button type="button" class="primary" onclick="window.buySubArea(1)" ${current().cash<price?'disabled':''}>Mua ${formatMoney(price)}</button> <button type="button" onclick="window.buyDecline()">${auctionOn()?'Đưa ra đấu giá':'Bỏ qua'}</button>`:''}

      ${ready?'':upgrade}
    `,'purchase-sheet');
    if(buyHere)$('#dialog').dataset.purchaseTile=String(i);else delete $('#dialog').dataset.purchaseTile;
    return;
  }
  if(d[1]!=='property'&&d[1]!=='station'&&d[1]!=='company'){
    let desc=d[1]==='bell'?'Chỉ người đáp ô trả lời. Cả bàn xem kết quả.':d[1]==='start'?`Qua hoặc dừng tại đây nhận ${formatMoney(game?.pass||200)}.`
      :d[1]==='jail'?moneyText('Khách ghé thăm bình yên; người bị bắt giam tối đa 3 lượt, đổ đôi ra ngay, hết 3 lượt tự ra (hoặc trả 50₫/dùng thẻ).')
      :d[1]==='vacation'?`Kỳ nghỉ: đáp vào mất 1 lượt đi${game?.jackpot?` · nhận Quỹ xóm ${formatMoney(game.jackpot)}`:''}.`
      :d[1]==='travel'?'Du lịch: đáp vào được chọn bay tới ô bất kỳ, ô đích xử lý như đáp bình thường.'
      :d[1]==='gotojail'?'Bị đưa thẳng vào tù, không qua Trạm.'
      :d[1]==='tax'?`Nộp thuế ${formatMoney(d[2])} vào Quỹ xóm.`
      :d[1]==='lottery'?'Dừng ở đây để mua tối đa một vé hoặc bỏ qua. Có ba giải, đặc biệt 2 tỷ đồng tiền game.':d[1]==='nhanpham'?moneyText('Rút 1 thẻ Nhân phẩm: nhận hoặc mất từ 15₫ đến 60₫. Mỗi bộ có 10 thẻ may và 10 thẻ xui.')
      :'Rút 1 thẻ ngẫu nhiên (có cơ hội kích hoạt mini-game tri thức!).';
    showModal(`<h2>${esc(d[0])}</h2><p>${esc(desc)}</p>`);
    return;
  }
  let own=game&&game.owners?game.owners[i]:null;
  let ownerName=own!=null?esc(game.players[own]?.name||'—'):'Còn trống';
  let canBuyHere=!!game&&game.started&&game.phase==='buy'&&activeHuman()&&current()?.id===myId&&!current()?.isBot&&current()?.pos===i&&own===null&&!current()?.noBuyTurn;
  if(isBuyPrompt&&canBuyHere&&selectedSubPick==null)selectedSubPick=1;
  if(canBuyHere&&d[1]==='property')return showPropertyPurchase(i,[0,1,2].includes(selectedSubPick)?selectedSubPick:1);
  let activeSub=own!=null?(game.subAreas?.[i]??1):(canBuyHere?selectedSubPick:1);
  let imgKey=matchPlaceImageKey(d[0]);
  let landmark=renderLandmarkPhoto(d,activeSub);
  let hero=landmark||((imgKey&&typeof PLACE_IMAGES!=='undefined'&&PLACE_IMAGES[imgKey])
    ?`<div class="detail-photo-wrap"><img class="detail-hero-img" src="${PLACE_IMAGES[imgKey]}" alt="${esc(d[0])}"><div class="detail-photo-cap"><b>${esc(d[0])}</b><span>${esc(PLACE_CAPTIONS[imgKey]||REGION_NAMES[d[3]]||'Địa danh Việt Nam')}</span></div></div>`
    :renderRegionSvg(d[0],d[3]));

  let rentTable='';
  if(d[1]==='property'){
    const r=(level,set=false)=>quoteRent(i,activeSub,level,{set});
    rentTable=`<div class="rent-grid">
      <div><span>Đất trống</span><b>${formatMoney(r(0))}</b></div>
      <div><span>Đủ bộ màu</span><b>${formatMoney(r(0,true))}</b></div>
      <div><span>1 nhà</span><b>${formatMoney(r(1))}</b></div>
      <div><span>2 nhà</span><b>${formatMoney(r(2))}</b></div>
      <div><span>3 nhà</span><b>${formatMoney(r(3))}</b></div>
      <div><span>4 nhà</span><b>${formatMoney(r(4))}</b></div>
      <div><span>Khách sạn</span><b>${formatMoney(r(5))}</b></div>
      <div><span>Giá xây 1 nhà</span><b>${formatMoney(housePrice(d[3]))}</b></div>
    </div>`;
  }else if(d[1]==='station'){
    rentTable=`<div class="rent-grid"><div><span>1 bến</span><b>${formatMoney(25)}</b></div><div><span>2 bến</span><b>${formatMoney(50)}</b></div><div><span>3 bến</span><b>${formatMoney(100)}</b></div><div><span>4 bến</span><b>${formatMoney(200)}</b></div></div>`;
  }else{
    rentTable=`<div class="rent-grid"><div><span>1 công ty</span><b>4× xúc xắc</b></div><div><span>2 công ty</span><b>10× xúc xắc</b></div></div>`;
  }

  let buyPrice=d[1]==='property'?tilePurchasePrice(i,activeSub):d[2];
  let me=myPlayer();
  let canAfford=!!me&&me.cash>=buyPrice;
  let chosenLabel=own!=null&&d[1]==='property'?`<span class="badge">Khu vực: ${esc(getSubAreas(i)[activeSub])} (${subAreaFactor(i)}x)</span>`:'';
  let buyBtns=canBuyHere
    ?`<div class="formrow buy-footer">
        <button type="button" class="primary" ${canAfford?'':'disabled'} onclick="window.buySubArea(${activeSub})">${canAfford?`Mua ${formatMoney(buyPrice)} · còn ${formatMoney(me.cash-buyPrice)}`:`Không đủ ${formatMoney(buyPrice)} (có ${formatMoney(me?me.cash:0)})`}</button>
        <button type="button" class="green" onclick="window.buyDecline()">${auctionOn()?'Đưa đấu giá':'Bỏ qua (không mua)'}</button>
      </div>`
    :'';

  showModal(`
    ${hero}
    ${propertyEventHtml(i)}
    <div class="detail-meta">
      <span class="badge" style="border-color:${COLORS[d[3]]||'#94a3b8'}">${esc(REGION_NAMES[d[3]]||'Tiện ích')}</span>
      <span class="badge">Giá gốc: ${formatMoney(d[2])}</span>
      <span class="badge">Chủ: ${ownerName}${game?.mortgaged?.[i]?' (Thế chấp)':''}</span>
      ${game?.houses?.[i]?`<span class="badge building-state">${buildingIcon(game.houses[i],true)}${LOT_BUILD_NAMES[game.houses[i]]}</span>`:''}
      ${chosenLabel}
    </div>
    ${d[1]==='property'?renderSubAreaChoices(i,activeSub,canBuyHere):''}
    ${d[1]==='property'&&getActiveMode()==='vn63'?moneyText('<div class="small" style="margin-top:4px">💡 Đủ 3 tỉnh cùng vùng để xây nhà; sở hữu trọn vùng thưởng +150₫ &amp; tăng tiền thuê!</div>'):''}
    ${rentTable}
    ${buyBtns}
  `);
}


