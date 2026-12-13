const CHAR_CAT_LABELS={
  all:'Tất cả',
  original:'Nhân vật gốc',
  celebrity:'Nhân vật',
  supercar:'Siêu xe',
  university:'Đại học'
};

const ORIGINAL_CHAR_SVGS={
  'bac-si-tu':`<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#e0f2fe"/>
    <path d="M14 58c2-11 9-16 18-16s16 5 18 16z" fill="#ffffff" stroke="#18181b" stroke-width="2.2"/>
    <path d="M27 42l5 8 5-8" fill="#0284c7" stroke="#18181b" stroke-width="1.8"/>
    <circle cx="32" cy="27" r="13" fill="#fde68a" stroke="#18181b" stroke-width="2.2"/>
    <path d="M19 25c1-9 7-13 13-13s12 4 13 13c-3-4-7-5-13-5s-10 1-13 5z" fill="#1e293b"/>
    <circle cx="27" cy="27" r="2" fill="#18181b"/><circle cx="37" cy="27" r="2" fill="#18181b"/>
    <path d="M27 33q5 4 10 0" fill="none" stroke="#b91c1c" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="29" y="13" width="6" height="6" rx="1" fill="#ef4444"/>
  </svg>`,
  'co-gai-ao-dai':`<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#fce7f3"/>
    <path d="M15 60c2-12 8-18 17-18s15 6 17 18z" fill="#ec4899" stroke="#18181b" stroke-width="2.2"/>
    <path d="M26 42l6 6 6-6" fill="#fbcfe8" stroke="#18181b" stroke-width="1.8"/>
    <circle cx="32" cy="49" r="3" fill="#fde047"/>
    <path d="M17 34c0-11 6-19 15-19s15 8 15 19v10h-4v-9H21v9h-4z" fill="#1e293b"/>
    <circle cx="32" cy="29" r="11.5" fill="#fed7aa" stroke="#18181b" stroke-width="2"/>
    <path d="M21 26c4-4 8-5 11-5s7 1 11 5c-1-6-5-10-11-10s-10 4-11 10z" fill="#1e293b"/>
    <circle cx="27.5" cy="29" r="1.7" fill="#18181b"/><circle cx="36.5" cy="29" r="1.7" fill="#18181b"/>
    <circle cx="24" cy="32" r="2.2" fill="#fb7185" opacity=".55"/><circle cx="40" cy="32" r="2.2" fill="#fb7185" opacity=".55"/>
    <path d="M28 34q4 3.5 8 0" fill="none" stroke="#be123c" stroke-width="2" stroke-linecap="round"/>
    <polygon points="32,6 10,20 54,20" fill="#fef08a" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>
    <line x1="20" y1="15" x2="44" y2="15" stroke="#d97706" stroke-width="1.3"/>
  </svg>`,
  'anh-nong-dan':`<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#dcfce7"/>
    <path d="M14 60c2-12 9-18 18-18s16 6 18 18z" fill="#15803d" stroke="#18181b" stroke-width="2.2"/>
    <path d="M23 43l9 7 9-7" fill="#1e293b" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="3 2"/>
    <circle cx="32" cy="30" r="12" fill="#fdba74" stroke="#18181b" stroke-width="2"/>
    <circle cx="27.5" cy="29" r="1.8" fill="#18181b"/><circle cx="36.5" cy="29" r="1.8" fill="#18181b"/>
    <path d="M26 34.5q6 4.5 12 0" fill="#ffffff" stroke="#18181b" stroke-width="1.8" stroke-linecap="round"/>
    <polygon points="32,7 9,22 55,22" fill="#fde047" stroke="#92400e" stroke-width="2" stroke-linejoin="round"/>
    <path d="M16 18h32" stroke="#b45309" stroke-width="1.5"/>
    <path d="M51 36c-2 6-2 12-1 18M51 39l4-3M51 44l4-3M51 49l4-3" stroke="#eab308" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,
  'chi-ban-hang':`<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#ffedd5"/>
    <path d="M14 60c2-12 9-18 18-18s16 6 18 18z" fill="#f97316" stroke="#18181b" stroke-width="2.2"/>
    <rect x="23" y="45" width="18" height="15" rx="3" fill="#fffbeb" stroke="#18181b" stroke-width="1.8"/>
    <circle cx="32" cy="14" r="6" fill="#1e293b" stroke="#18181b" stroke-width="1.5"/>
    <circle cx="38" cy="13" r="2.2" fill="#ef4444"/>
    <circle cx="32" cy="29" r="12" fill="#fed7aa" stroke="#18181b" stroke-width="2"/>
    <path d="M20 27c2-7 6-10 12-10s10 3 12 10c-4-3-8-4-12-4s-8 1-12 4z" fill="#1e293b"/>
    <circle cx="27.5" cy="29" r="1.8" fill="#18181b"/><circle cx="36.5" cy="29" r="1.8" fill="#18181b"/>
    <path d="M27 34q5 4 10 0" fill="none" stroke="#b91c1c" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="48" cy="48" r="5" fill="#ef4444" stroke="#18181b" stroke-width="1.6"/>
    <path d="M48 43l2-3" stroke="#16a34a" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  'chu-cong-an':`<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#fef9c3"/>
    <path d="M14 60c2-12 9-18 18-18s16 6 18 18z" fill="#eab308" stroke="#18181b" stroke-width="2.2"/>
    <path d="M24 43l16 17" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="24" y="42" width="16" height="4" fill="#ca8a04"/>
    <circle cx="32" cy="30" r="12" fill="#fdba74" stroke="#18181b" stroke-width="2"/>
    <circle cx="27.5" cy="30" r="1.8" fill="#18181b"/><circle cx="36.5" cy="30" r="1.8" fill="#18181b"/>
    <path d="M26.5 35q5.5 4.2 11 0" fill="#ffffff" stroke="#18181b" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M18 22l4-10h20l4 10z" fill="#ca8a04" stroke="#18181b" stroke-width="2" stroke-linejoin="round"/>
    <rect x="17" y="20" width="30" height="4" rx="2" fill="#1e293b"/>
    <circle cx="32" cy="16" r="3.5" fill="#dc2626" stroke="#fde047" stroke-width="1.2"/>
    <polygon points="32,14 32.8,16 34.8,16 33.2,17.2 33.8,19 32,17.8 30.2,19 30.8,17.2 29.2,16 31.2,16" fill="#fde047"/>
  </svg>`,
  'em-hoc-sinh':`<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#dbeafe"/>
    <path d="M14 60c2-12 9-18 18-18s16 6 18 18z" fill="#ffffff" stroke="#18181b" stroke-width="2.2"/>
    <path d="M22 43l10 11 10-11" fill="#ef4444" stroke="#991b1b" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M30 51h4v8h-4z" fill="#dc2626"/>
    <circle cx="32" cy="28" r="12" fill="#fed7aa" stroke="#18181b" stroke-width="2"/>
    <path d="M20 26c1-8 6-12 12-12s11 4 12 12c-3-4-6-6-12-5s-9 1-12 5z" fill="#0f172a"/>
    <circle cx="27.5" cy="28" r="1.9" fill="#18181b"/><circle cx="36.5" cy="28" r="1.9" fill="#18181b"/>
    <circle cx="28.2" cy="27.3" r=".6" fill="#ffffff"/><circle cx="37.2" cy="27.3" r=".6" fill="#ffffff"/>
    <path d="M27.5 33.5q4.5 3.8 9 0" fill="none" stroke="#b91c1c" stroke-width="2" stroke-linecap="round"/>
    <rect x="44" y="42" width="10" height="13" rx="2" fill="#3b82f6" stroke="#18181b" stroke-width="1.6"/>
  </svg>`,
  'ba-ban-tra-da':`<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#ccfbf1"/>
    <path d="M14 60c2-12 9-18 18-18s16 6 18 18z" fill="#0d9488" stroke="#18181b" stroke-width="2.2"/>
    <circle cx="32" cy="13" r="5.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>
    <circle cx="32" cy="29" r="12" fill="#fed7aa" stroke="#18181b" stroke-width="2"/>
    <path d="M20 27c2-7 6-10 12-10s10 3 12 10c-4-3-8-4-12-4s-8 1-12 4z" fill="#94a3b8"/>
    <circle cx="27.5" cy="29" r="1.7" fill="#18181b"/><circle cx="36.5" cy="29" r="1.7" fill="#18181b"/>
    <path d="M27 34q5 3.8 10 0" fill="none" stroke="#991b1b" stroke-width="2" stroke-linecap="round"/>
    <polygon points="46,42 54,42 52.5,56 47.5,56" fill="#fef08a" stroke="#18181b" stroke-width="1.6"/>
    <rect x="48" y="44" width="3.5" height="3.5" fill="#e0f2fe"/>
    <line x1="51" y1="36" x2="49.5" y2="50" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`,
  'anh-shipper':`<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#fee2e2"/>
    <path d="M14 60c2-12 9-18 18-18s16 6 18 18z" fill="#ef4444" stroke="#18181b" stroke-width="2.2"/>
    <path d="M28 42v18m8-18v18" stroke="#fde047" stroke-width="2"/>
    <circle cx="32" cy="30" r="11.5" fill="#fdba74" stroke="#18181b" stroke-width="2"/>
    <path d="M19 26c1-9 6-14 13-14s12 5 13 14H19z" fill="#dc2626" stroke="#18181b" stroke-width="2"/>
    <rect x="21" y="21" width="22" height="5" rx="2.5" fill="#38bdf8" stroke="#18181b" stroke-width="1.5"/>
    <circle cx="27.5" cy="31" r="1.8" fill="#18181b"/><circle cx="36.5" cy="31" r="1.8" fill="#18181b"/>
    <path d="M27 35.5q5 3.8 10 0" fill="none" stroke="#991b1b" stroke-width="2" stroke-linecap="round"/>
    <rect x="43" y="45" width="12" height="11" rx="2" fill="#fbbf24" stroke="#78350f" stroke-width="1.6"/>
    <line x1="43" y1="50" x2="55" y2="50" stroke="#92400e" stroke-width="1.5"/>
  </svg>`
};

// Keep retired definitions only so a match already underway can still render them.
const RETIRED_CHARACTERS=new Set(['em-hoc-sinh','chi-ban-hang']);
function allCharacterDefinitions(){
  return typeof CHARACTER_CATALOG!=='undefined'&&Array.isArray(CHARACTER_CATALOG)?CHARACTER_CATALOG:[];
}
function getCharacterCatalog(){return allCharacterDefinitions().filter(c=>!RETIRED_CHARACTERS.has(c.id));}
function getCharacter(id){
  return allCharacterDefinitions().find(c=>c.id===id)||getCharacterCatalog()[0]||{id:'bac-si-tu',name:'Bác sĩ Tú',image:'',svgKey:'bac-si-tu',color:'#0284c7',category:'original',initials:'BT',quote:''};
}

function pickAvailableChar(takenIds){
  let list=getCharacterCatalog();
  let used=takenIds instanceof Set?takenIds:new Set(takenIds||[]);
  let orig=list.find(c=>c.category==='original'&&!used.has(c.id));
  if(orig)return orig;
  return list.find(c=>!used.has(c.id))||list[0];
}

// Host dùng khi khách vào phòng: giữ nhân vật khách chọn nếu còn trống,
// trùng/không hợp lệ thì tự đổi sang nhân vật trống (ưu tiên nhân vật gốc).
function assignCharId(requestedId,takenIds){
  let list=getCharacterCatalog();
  let used=takenIds instanceof Set?takenIds:new Set(takenIds||[]);
  let wanted=list.find(c=>c.id===requestedId);
  if(wanted&&!used.has(wanted.id))return{char:wanted,reassigned:false};
  return{char:pickAvailableChar(used),reassigned:true,wanted:wanted||null};
}

function charInitials(ch){
  if(ch?.initials)return String(ch.initials).slice(0,4).toUpperCase();
  let words=String(ch?.name||'NV').trim().split(/[\s.-]+/).filter(Boolean);
  if(words.length>=2)return (words[0][0]+words[words.length-1][0]).toUpperCase();
  return (words[0]||'NV').slice(0,2).toUpperCase();
}

function charColor(ch){
  let c=String(ch?.color||'').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(c)?c:'#0284c7';
}

// Hình nhân vật cố định: logo/ảnh minh họa riêng, ảnh nhúng hoặc ảnh chân dung, rồi đến SVG gốc.
// Người chơi chỉ chọn nhân vật, không tải ảnh riêng.
function resolveCharMedia(ch){
  const badge=typeof CHARACTER_BADGES!=='undefined'&&Object.hasOwn(CHARACTER_BADGES,ch?.id)?CHARACTER_BADGES[ch.id]:'';
  if(badge)return{kind:'img',src:badge};
  if(ch?.image)return{kind:'img',src:ch.image};
  const portrait=typeof LICENSED_PORTRAITS!=='undefined'&&Object.hasOwn(LICENSED_PORTRAITS,ch?.id)?LICENSED_PORTRAITS[ch.id]:'';
  if(portrait)return{kind:'img',src:portrait};
  if(ch?.svgKey&&ORIGINAL_CHAR_SVGS[ch.svgKey])return{kind:'svg',svg:ORIGINAL_CHAR_SVGS[ch.svgKey]};
  return{kind:'initials',text:charInitials(ch)};
}

function charMediaInner(ch){
  let media=resolveCharMedia(ch);
  if(media.kind==='img')return `<img src="${esc(media.src)}" alt="${esc(ch.name)}" decoding="async">`;
  if(media.kind==='svg')return media.svg;
  return `<span class="char-initials" style="background:${charColor(ch)}">${esc(media.text)}</span>`;
}

function renderCharAvatar(target,size='md'){
  let isPlayer=target&&typeof target==='object'&&'charId' in target;
  let ch=isPlayer?getCharacter(target.charId):typeof target==='string'?getCharacter(target):target||getCharacter('');
  return `<span class="char-avatar char-avatar-${size}" style="--char-col:${charColor(ch)}">${charMediaInner(ch)}</span>`;
}

function renderCharToken(player,isActive=false){
  let ch=getCharacter(player?.charId);
  return `<span class="char-token${isActive?' turn':''}" style="--char-col:${charColor(ch)}" title="${esc(player.name)} · ${esc(ch.name)}">${charMediaInner(ch)}</span>`;
}

function applyCharacterPick(charId){
  const ch=getCharacterCatalog().find(c=>c.id===charId);
  if(!ch)return false;
  if(game&&!game.started){
    let me=myPlayer();
    let takenByOther=game.players.some(p=>p.id!==myId&&p.charId===ch.id);
    if(takenByOther){
      toast(`${ch.name} đã có người chọn trong phòng, hãy chọn nhân vật khác!`);
      renderLobbyCharPicker();
      return false;
    }
    selectedCharId=ch.id;
    if(online&&!isHost){
      // Host kiểm tra lại và broadcast state; nếu trùng do đua chọn,
      // host báo rõ qua char_notice và giữ nguyên nhân vật hiện tại.
      sendNet({type:'change_char',id:myId,charId:ch.id});
    }else if(me){
      let changed=me.charId!==ch.id;
      me.charId=ch.id;
      if(changed)log(`${me.name} đổi nhân vật sang ${ch.name}.`);
      render();persist();
    }
  }else{
    selectedCharId=ch.id;
  }
  renderLobbyCharPicker();
  return true;
}

function charBadgeHtml(ch){
  if(ch.category==='original')return '<span class="badge">Nhân vật gốc</span>';
  if(ch.image)return '<span class="badge">Hình cố định</span>';
  return '<span class="badge">Chữ cái phối màu</span>';
}

function renderLobbyCharPicker(){
  let preview=$('#lobbyCharPreview'),strip=$('#lobbyCharStrip');
  if(!preview&&!strip)return;
  let ch=getCharacter(selectedCharId);
  if(preview){
    preview.innerHTML=`
      <div class="char-preview-main">
        ${renderCharAvatar(ch,'lg')}
        <div class="char-preview-info">
          <div class="char-preview-title">
            <b>${esc(ch.name)}</b>
            ${charBadgeHtml(ch)}
          </div>
          <div class="small char-quote">“${esc(ch.quote||'Sẵn sàng chinh phục bàn cờ!')}”</div>
        </div>
      </div>
      <div class="char-pick-row">
        <button type="button" id="pickAllCharsBtn">🎭 Chọn nhân vật (${getCharacterCatalog().length})</button>
      </div>
    `;
    $('#pickAllCharsBtn')?.addEventListener('click',()=>openCharPickerModal(!!game&&!game.started));
  }
  if(strip){
    let originals=getCharacterCatalog().filter(c=>c.category==='original');
    strip.innerHTML=originals.map(c=>`
      <button type="button" class="char-chip${c.id===selectedCharId?' active':''}" data-char-id="${esc(c.id)}" title="${esc(c.name)}">
        ${renderCharAvatar(c,'sm')}
        <span>${esc(c.name)}</span>
      </button>
    `).join('');
    strip.querySelectorAll('.char-chip').forEach(btn=>{
      btn.onclick=()=>applyCharacterPick(btn.dataset.charId);
    });
  }
}

function buildCharGridHtml(inRoom){
  let list=getCharacterCatalog();
  let q=charSearchQuery.trim().toLowerCase();
  let filtered=list.filter(c=>{
    if(selectedCharCat!=='all'&&c.category!==selectedCharCat)return false;
    if(q&&!c.name.toLowerCase().includes(q)&&!c.id.includes(q))return false;
    return true;
  });
  let takenBy={};
  if(inRoom&&game){
    game.players.forEach(p=>{
      if(p.id!==myId&&p.charId)takenBy[p.charId]=p.name;
    });
  }
  let curId=(inRoom&&myPlayer()?.charId)||selectedCharId;
  if(!filtered.length)return '<p class="small">Không tìm thấy nhân vật phù hợp.</p>';
  return filtered.map(c=>{
    let owner=takenBy[c.id];
    let sel=c.id===curId;
    return `<button type="button" class="char-card${sel?' active':''}${owner?' taken':''}" data-char-id="${esc(c.id)}" ${owner?'disabled':''} title="${esc(c.quote||c.name)}">
      ${renderCharAvatar(c,'md')}
      <span class="char-card-name">${esc(c.name)}</span>
      ${owner?`<span class="char-taken-lbl">Đã chọn (${esc(owner)})</span>`:sel?'<span class="char-sel-lbl">Đang chọn</span>':''}
    </button>`;
  }).join('');
}

function openCharPickerModal(inRoom=false){
  let curChar=getCharacter((inRoom&&myPlayer()?.charId)||selectedCharId);
  let cats=Object.keys(CHAR_CAT_LABELS).map(k=>`<button type="button" class="char-cat-btn${selectedCharCat===k?' active':''}" data-cat="${k}">${esc(CHAR_CAT_LABELS[k])}</button>`).join('');
  showModal(`
    <h2>🎭 Chọn nhân vật</h2>
    <div class="char-modal-current">
      ${renderCharAvatar(curChar,'lg')}
      <div>
        <b>${esc(curChar.name)}</b> ${charBadgeHtml(curChar)}
        <div class="small">“${esc(curChar.quote||'')}”</div>
        <div class="small">Mỗi người một nhân vật, không trùng trong phòng (tối đa 8 người).</div>
      </div>
    </div>
    <div class="char-cats">${cats}</div>
    <input id="charSearchInput" class="char-search" placeholder="Tìm tên nhân vật, siêu xe, đại học…" value="${esc(charSearchQuery)}">
    <div id="charModalGrid" class="char-grid">${buildCharGridHtml(inRoom)}</div>
  `);
  const refreshGrid=()=>{
    let grid=$('#charModalGrid');
    if(grid)grid.innerHTML=buildCharGridHtml(inRoom);
    bindGridCards();
  };
  const bindGridCards=()=>{
    $('#charModalGrid')?.querySelectorAll('.char-card:not([disabled])').forEach(btn=>{
      btn.onclick=()=>{
        if(applyCharacterPick(btn.dataset.charId)){
          closeModal();
          toast(`Đã chọn nhân vật ${getCharacter(btn.dataset.charId).name}!`);
        }
      };
    });
  };
  bindGridCards();
  $('#dialog')?.querySelectorAll('.char-cat-btn').forEach(btn=>{
    btn.onclick=()=>{
      selectedCharCat=btn.dataset.cat;
      $('#dialog').querySelectorAll('.char-cat-btn').forEach(b=>b.classList.toggle('active',b===btn));
      refreshGrid();
    };
  });
  $('#charSearchInput')?.addEventListener('input',e=>{
    charSearchQuery=e.target.value;
    refreshGrid();
  });
}

function initCharacterUi(){
  renderLobbyCharPicker();
}
