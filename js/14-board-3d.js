/* Optional depth renderer. All authoritative game/model state stays untouched. */
(()=>{
  const root=document.documentElement;
  const viewPref='ctpv-board-view-v1';
  let mode='depth';
  try{if(localStorage.getItem(viewPref)==='flat')mode='flat';}catch{}
  const top=document.querySelector('header.top>div:last-child');
  const gamePanel=document.getElementById('game');
  const control=document.createElement('button');
  control.id='boardViewMode';
  control.type='button';
  control.hidden=true;
  const menu=document.getElementById('menuBtn');
  if(top&&menu?.parentElement===top)top.insertBefore(control,menu);
  const setMode=(next,persist=false)=>{
    mode=next;
    const depth=mode==='depth';
    root.dataset.boardView=mode;
    control.textContent=depth?'3D':'2D';
    control.title=depth?'Bàn nổi 3D · bấm để trở về 2D':'Bàn phẳng 2D · bấm để bật 3D';
    control.setAttribute('aria-label','Bật bàn nổi 3D');
    control.setAttribute('aria-pressed',String(depth));
    if(persist){try{localStorage.setItem(viewPref,mode);}catch{}}
  };
  const visibility=()=>{control.hidden=!gamePanel||gamePanel.classList.contains('hidden');};
  setMode(mode);
  visibility();
  control.addEventListener('click',()=>setMode(mode==='depth'?'flat':'depth',true));
  if(gamePanel)new MutationObserver(visibility).observe(gamePanel,{attributes:true,attributeFilter:['class']});
  window.addEventListener('storage',event=>{
    if(event.key===viewPref)setMode(event.newValue==='flat'?'flat':'depth');
  });

  // Five different solid silhouettes, each with a top face, front face,
  // shaded side face, ground shadow and windows drawn in perspective.
  const models=[
    '',
    '<path d="M4 15 12 20 21 15 13 11Z" fill="#2b4134" opacity=".23"/><path d="M5 10 12 14 12 21 5 17Z" fill="#ffc57b"/><path d="M12 14 19 10 19 17 12 21Z" fill="#d88d53"/><path d="M4 10 11 4 20 10 12 15Z" fill="#c75b38"/><path d="M9 12v4m6-1v3" stroke="#fff2cf" stroke-width="1"/>',
    '<path d="M3 15 11 21 22 15 13 10Z" fill="#243d39" opacity=".29"/><path d="M5 8 12 12 12 21 5 17Z" fill="#8bc9fd"/><path d="M12 12 20 8 20 17 12 21Z" fill="#3976bd"/><path d="M4 8 11 3 21 8 12 13Z" fill="#627ec9"/><path d="M7 11v2m2 1v2m6-4v2m2-3v2" stroke="#f3faff" stroke-width="1"/>',
    '<path d="M2 17 10 22 22 17 13 12Z" fill="#243d39" opacity=".29"/><path d="M3 12 10 16 10 22 3 18Z" fill="#99d5ac"/><path d="M10 16 19 11 19 17 10 22Z" fill="#397f59"/><path d="M3 12 10 8 19 11 10 16Z" fill="#6bb98b"/><path d="M9 6 14 9 14 16 9 13Z" fill="#7ce4b3"/><path d="M14 9 20 5 20 12 14 16Z" fill="#2b7756"/><path d="M9 6 15 2 20 5 14 9Z" fill="#a8efba"/><path d="m5 15 2 1m-2 1 2 1m9-10 2-1m-2 3 2-1" stroke="#ecffeb" stroke-width="1"/>',
    '<path d="M4 17 12 22 22 16 14 12Z" fill="#2b2b49" opacity=".3"/><path d="M6 6 12 10 12 22 6 18Z" fill="#b3a5fa"/><path d="M12 10 20 6 20 18 12 22Z" fill="#654e9c"/><path d="M6 6 13 2 20 6 12 10Z" fill="#d8c9fe"/><path d="m8 10 2 1m-2 2 2 1m-2 2 2 1m4-5 4-2m-4 5 4-2m-4 5 4-2" stroke="#f2e4ff" stroke-width="1"/>',
    '<path d="M2 17 11 22 23 17 15 11Z" fill="#684b19" opacity=".33"/><path d="M3 12 11 17 11 22 3 17Z" fill="#f8d373"/><path d="M11 17 22 11 22 16 11 22Z" fill="#b3762d"/><path d="M3 12 12 7 22 11 11 17Z" fill="#f7c666"/><path d="M7 6 12 9 12 18 7 15Z" fill="#ffe39a"/><path d="M12 9 19 5 19 14 12 18Z" fill="#c48a37"/><path d="M7 6 14 2 19 5 12 9Z" fill="#fff0b3"/><path d="M15 3V1l4 1-4 1Zm-1 8 3-2m-3 4 3-2m-3 4 3-2M9 9v2m0 1v2" stroke="#fff4c6" stroke-width="1"/>'
  ];
  const oldModel=buildingIcon;
  buildingIcon=function(level,decorative=false){
    const icon=oldModel(level,decorative);
    if(!icon||!models[level])return icon;
    return icon.replace(/^(<svg[^>]*>(?:<title>[^<]*<\/title>)?)([\s\S]+)<\/svg>$/,'$1<g class="building-flat">$2</g><g class="building-depth" stroke="#473924" stroke-width=".58">'+models[level]+'</g></svg>');
  };

  const ns='http://www.w3.org/2000/svg';
  const view=document.createElementNS(ns,'svg');
  view.classList.add('board-relief');
  view.setAttribute('aria-hidden','true');
  view.setAttribute('focusable','false');
  view.setAttribute('viewBox','0 0 800 500');
  view.setAttribute('preserveAspectRatio','none');
  const f=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>';
  // A miniature jade basin with rice terraces, a river and a few town blocks.
  const terrace=(x,y,w,h,fill,edge)=>'<g transform="translate('+x+' '+y+')">'+f('M0 0 '+w/2+' '+-h+' '+w+' 0 '+w/2+' '+h+'Z',fill)+f('M0 0 '+w/2+' '+h+' '+w+' 0 v9 l'+-w/2+' '+h+' '+-w/2+' '+-h+'Z',edge)+'</g>';
  const block=(x,y,w,h,front,side,roof,cap)=>{
    const d=w*.47,t=d*.57,v=w*.27;
    return '<g transform="translate('+x+' '+y+')">'+
      f('M-3 0 '+v+' '+t+' '+(w+d)+' '+-t*.75+' '+(w-v)+' '+-t*2+'Z','#214b4242')+
      f('M0 0V'+-h+'l'+v+' '+t+'V'+t+'Z',front)+
      f('M'+v+' '+t+'V'+(-h+t)+'l'+w+' '+-t*1.55+'V'+(-t*.55)+'Z',side)+
      f('M0 '+-h+'l'+w+' '+-t*1.55+' '+v+' '+t+' '+-w+' '+t*1.55+'Z',roof)+
      (cap?f('M'+v*.71+' '+(-h-2)+'l'+w*.52+' '+-t*.9+' '+v*.64+' '+t*.78+' '+-w*.52+' '+t*.9+'Z',cap):'')+
      f('M'+v*1.3+' '+(-h+t+6)+'l'+w*.25+' '+-t*.38+'v5l'+-w*.25+' '+t*.38+'Z','#f7ecc1')+
      (h>27?f('M'+v*1.3+' '+(-h+t+15)+'l'+w*.25+' '+-t*.38+'v5l'+-w*.25+' '+t*.38+'Z','#f7ecc1'):'')+'</g>';
  };
  const town=[
    [118,334,26,28,'#e1bd8e','#986f5c','#ffe1a2','#ba674f'],
    [147,322,30,43,'#eac99e','#b1835f','#fae6b4','#bd6950'],
    [170,337,31,24,'#e4ba8e','#8a755c','#fff0be','#a85c4b'],
    [100,352,32,38,'#d8b285','#986647','#f4ddb5','#ba674f'],
    [133,365,34,26,'#ead3a3','#ad7c52','#fff0be','#bd7251'],
    [614,348,31,33,'#e8d1ad','#9c7d62','#fae6b4','#b96a51'],
    [638,318,40,71,'#c9debb','#7ba68b','#ecf1c7','#7da891'],
    [666,330,31,53,'#dbe6c4','#789b84','#fff0be','#8bae97'],
    [697,345,31,39,'#ecd2a7','#a67d60','#fbedbc','#b66c51'],
    [639,366,32,31,'#ead3a3','#a57355','#fff2c5','#ba674f']
  ];
  view.innerHTML='<g class="relief-terrain">'+
    f('M15 349 89 303 217 312 301 355 428 340 535 298 716 304 787 352 787 402 558 453 253 432 41 394Z','#5d8069')+
    f('M15 349 89 303 217 312 301 355 428 340 535 298 716 304 787 352 558 412 253 404 41 374Z','#82a887')+
    f('M599 304 539 328 552 344 485 356 410 365 334 350 287 352 254 368 244 397 210 402 275 404 292 375 332 371 408 382 509 366 582 347 583 332 652 307Z','#8cc4b8')+
    f('M617 306 547 326 566 347 488 362 407 371 340 358 289 360 267 379 255 402 245 402 255 375 291 355 336 353 410 366 496 358 557 344 544 326Z','#c3e3cd')+
    terrace(82,307,112,34,'#b7ca91','#748a68')+terrace(96,291,97,31,'#b1c381','#728e63')+
    terrace(124,272,72,25,'#d4d092','#89977a')+
    terrace(561,318,91,29,'#b2be82','#778d67')+
    town.map(a=>block(...a)).join('')+
    f('M225 252 242 205 266 229 284 168 334 226 355 186 411 242 375 251Z','#97b28a76')+
    f('M266 229 284 168 334 226 298 212 288 201Z','#dae3b8bb')+
    f('M455 236 509 172 560 206 582 178 641 248 567 246Z','#95ac8380')+
    f('M503 178 509 172 560 206 524 196Z','#e2e6c2')+
    '</g>';
  const plainRender=renderBoard;
  renderBoard=function(board,state=null){
    plainRender(board,state);
    const center=board?.querySelector('.center');
    if(center)center.prepend(view);
  };
})();
