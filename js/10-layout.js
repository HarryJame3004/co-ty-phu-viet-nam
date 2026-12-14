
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
