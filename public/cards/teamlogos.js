
(function(){
var L={'MURRAY MICE':'/cards/img/logo-mice.png','RIVER KINGS':'/cards/img/logo-riverkings.png',"BDT'S":'/cards/img/logo-bdts.png','TRAMPOLINE TITANS':'/cards/img/logo-titans.png','FREAKY FREDHOLERS':'/cards/img/logo-fredholers.png'};
function add(st){
  if(st.dataset.logo)return; var t=st.textContent; if(t.indexOf('2026 SERIES 1')<0)return;
  var k=Object.keys(L).find(function(n){return t.indexOf(n)>=0;}); if(!k)return;
  var num=[].find.call(st.querySelectorAll('.card div'),function(d){return d.children.length===0&&/^#\d{3} · /.test(d.textContent);}); if(!num)return;
  st.dataset.logo='1';
  var im=document.createElement('img'); im.className='tlogo'; im.src=L[k]; im.alt=''; im.draggable=false; im.decoding='async';
  im.style.cssText='position:absolute;left:16px;top:446px;height:46px;max-width:58px;width:auto;object-fit:contain;object-position:left bottom;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.3));pointer-events:none';
  num.style.left='62px'; var ft=num.parentNode; ft.parentNode.insertBefore(im,ft.nextSibling);
}
function scan(r){(r.querySelectorAll?r:document).querySelectorAll('.stage').forEach(add); if(r.classList&&r.classList.contains('stage'))add(r);}
scan(document);
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)scan(n);});});}).observe(document.body,{childList:true,subtree:true});
})();
