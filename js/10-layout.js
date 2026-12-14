
/* Bố cục một màn hình: tab chi tiết trên điện thoại (laptop hiện hết). */
(function(){
  var tabs=document.querySelectorAll('.side-tabs button[data-tab]');
  var cards=document.querySelectorAll('.side .tab-card[data-tab]');
  if(!tabs.length||!cards.length)return;
  function show(name){
    tabs.forEach(function(b){b.classList.toggle('active',b.dataset.tab===name);});
    cards.forEach(function(c){c.classList.toggle('tab-open',c.dataset.tab===name);});
    if(name==='log')renderLog();
  }
  tabs.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.tab);});});
  show('players');
})();


(function(){
  const viewport=document.querySelector('#boardViewport');
  const game=document.querySelector('#game');
  const zoom=document.querySelector('#boardZoom');
  if(!viewport||!game||!zoom)return;
  const board=document.querySelector('#board');
  const desktop=wideBoardDesktop;
  if(typeof ResizeObserver==='function')new ResizeObserver(()=>syncBoardViewport(board)).observe(viewport);
  window.addEventListener('resize',()=>syncBoardViewport(board));
  function setZoom(active){
    game.toggleAttribute('data-zoom-board',active);
    syncBoardViewport(board);
    zoom.textContent=active?'Thu vừa màn hình':'Phóng ô đất';
    zoom.setAttribute('aria-pressed',String(active));
    if(!active){
      viewport.removeAttribute('tabindex');
      viewport.scrollTo(0,0);
      return;
    }
    viewport.setAttribute('tabindex','0');
    viewport.scrollTo({
      left:(viewport.scrollWidth-viewport.clientWidth)/2,
      top:(viewport.scrollHeight-viewport.clientHeight)/2
    });
  }
  zoom.addEventListener('click',()=>setZoom(!game.hasAttribute('data-zoom-board')));
  desktop.addEventListener('change',e=>{if(!e.matches)setZoom(false);});
})();
