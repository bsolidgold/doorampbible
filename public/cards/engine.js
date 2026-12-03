/* Card tilt and foil lighting, lifted from the NDL card gallery. */
window.NDLCards = (function(){
var UID = 0;
function initStage(stage){
  var card=stage.querySelector('.card');
  var A=+stage.dataset.a, AG=+stage.dataset.ag, B=+stage.dataset.b, BG=+stage.dataset.bg;
  var active=false;
  var IB=+(stage.dataset.icebase||0.08), IG=+(stage.dataset.icegain||1);
  var lgs=Array.prototype.slice.call(stage.querySelectorAll('.ice .lg')).map(function(g){return [g,+g.dataset.a];});
  var shards=stage.dataset.ice?Array.prototype.slice.call(stage.querySelectorAll('.ice .sh')).map(function(p){return [p,+p.dataset.a];}):[];
  var grads=Array.prototype.slice.call(stage.querySelectorAll('linearGradient.hg')).map(function(g){return [g,+g.dataset.a];});
  function iceLight(mx,my,on){
    for(var j=0;j<grads.length;j++){
      var ga=grads[j][1], sh=(Math.cos(ga)*(mx-.5)+Math.sin(ga)*(my-.5))*260+j*23;
      grads[j][0].setAttribute('gradientTransform','rotate('+(ga*180/Math.PI).toFixed(1)+' 180 252) translate('+sh.toFixed(1)+' 0)');
    }
    if(!shards.length&&!lgs.length)return;
    var la=Math.atan2(my-.5,mx-.5), d=Math.min(1,Math.hypot(mx-.5,my-.5)*2), k=on?1:0.45;
    for(var i=0;i<shards.length;i++){
      var c=Math.cos(shards[i][1]-la-d*2.2);
      var v=IB+Math.pow(Math.max(0,c),6)*0.9*IG*(0.35+d*0.65)*k;
      shards[i][0].setAttribute('fill-opacity',Math.min(1,v).toFixed(3));
    }
    for(var q=0;q<lgs.length;q++){
      var cq=Math.cos(lgs[q][1]-la-d*2.2);
      var vq=IB+Math.pow(Math.max(0,cq),4)*0.7*IG*(0.35+d*0.65)*k;
      lgs[q][0].setAttribute('opacity',Math.min(1,vq).toFixed(3));
    }
    for(var q=0;q<lgs.length;q++){
      var cq=Math.cos(lgs[q][1]-la-d*2.2);
      var vq=IB+Math.pow(Math.max(0,cq),4)*0.7*IG*(0.35+d*0.65)*k;
      lgs[q][0].style.opacity=Math.min(1,vq).toFixed(3);
    }
  }
  function apply(mx,my){
    var ry=(mx-.5)*26, rx=(.5-my)*22, d=Math.min(1,Math.hypot(mx-.5,my-.5)*2);
    var s=card.style;
    s.setProperty('--t','rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg) scale('+(active?1.04:1)+')');
    s.setProperty('--tt',active?'transform .08s linear':'transform .6s cubic-bezier(.2,.8,.2,1)');
    s.setProperty('--ft',active?'none':'opacity .6s ease, background-position .6s ease');
    s.setProperty('--sh',active?((-ry*.8).toFixed(1)+'px '+(rx*.8+14).toFixed(1)+'px 30px rgba(0,0,0,.45)'):'0 8px 20px rgba(0,0,0,.35)');
    s.setProperty('--px',mx.toFixed(3));s.setProperty('--py',my.toFixed(3));
    s.setProperty('--fp',(mx*100).toFixed(1)+'% '+(my*100).toFixed(1)+'%');
    s.setProperty('--fa',(A+d*AG*(active?1:.5)).toFixed(3));
    s.setProperty('--fb',(B+d*BG*(active?1:.5)).toFixed(3));
    s.setProperty('--gl','radial-gradient(circle at '+(mx*100).toFixed(1)+'% '+(my*100).toFixed(1)+'%, rgba(255,255,255,.95) 0%, rgba(255,255,255,.35) 22%, rgba(0,0,0,.25) 70%)');
    s.setProperty('--ga',active?'.9':'0');
    iceLight(mx,my,active);
  }
  function pt(e){var r=stage.getBoundingClientRect();return [Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))];}
  card.addEventListener('pointerdown',function(e){active=true;try{card.setPointerCapture(e.pointerId);}catch(x){}var p=pt(e);apply(p[0],p[1]);e.preventDefault();});
  card.addEventListener('pointermove',function(e){if(!active)return;var p=pt(e);apply(p[0],p[1]);});
  function up(){if(!active)return;active=false;apply(.5,.5);}
  card.addEventListener('pointerup',up);card.addEventListener('pointercancel',up);card.addEventListener('lostpointercapture',up);
  apply(.5,.5);
}

function hashStr(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){return function(){seed=(seed+0x6D2B79F5)|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function varyFoil(stage,key){
  var r=rng(hashStr(key));
  var dx=Math.round((r()-0.5)*44), dy=Math.round((r()-0.5)*60);
  var rot=r()<0.5?0:180, flip=r()<0.5?-1:1, sc=(1.12+r()*0.08).toFixed(3);
  var tf='translate('+dx+'px,'+dy+'px) rotate('+rot+'deg) scale('+(flip*sc)+','+sc+')';
  stage.querySelectorAll('.ice, .card > div[style*="repeating-linear-gradient"]').forEach(function(el){ el.style.transform=tf; el.style.transformOrigin='50% 50%'; });
}
function badgeSvg(kind,uid){
  var sh='<path d="M17 1 L32 7 V19 C32 28 25 34 17 37 C9 34 2 28 2 19 V7 Z" ';
  if(kind==='cap') return '<svg role="img" aria-label="Team captain" width="20" height="22" viewBox="0 0 34 38" style="display:block;flex:none"><defs><linearGradient id="'+uid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c4"></stop><stop offset="0.45" stop-color="#d6a640"></stop><stop offset="0.6" stop-color="#fff0b8"></stop><stop offset="1" stop-color="#a87a22"></stop></linearGradient></defs>'+sh+'fill="url(#'+uid+')"></path><path d="M17 4 L29.5 9 V19 C29.5 26.5 23.5 31.5 17 34 C10.5 31.5 4.5 26.5 4.5 19 V9 Z" fill="#10141d"></path><path d="M17 6.6 l1.2 2.4 2.6 0.4 -1.9 1.8 0.45 2.6 -2.35 -1.25 -2.35 1.25 0.45 -2.6 -1.9 -1.8 2.6 -0.4 Z" fill="url(#'+uid+')"></path><text x="17" y="29" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="900" font-style="italic" font-size="15" fill="url(#'+uid+')">C</text></svg>';
  return '<svg role="img" aria-label="Rookie card" width="20" height="22" viewBox="0 0 34 38" style="display:block;flex:none"><defs><linearGradient id="'+uid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"></stop><stop offset="0.45" stop-color="#aeb6c4"></stop><stop offset="0.6" stop-color="#ffffff"></stop><stop offset="1" stop-color="#8a93a6"></stop></linearGradient></defs>'+sh+'fill="#10141d"></path><path d="M17 3.6 L29.6 8.6 V19 C29.6 26.6 23.6 31.6 17 34.2 C10.4 31.6 4.4 26.6 4.4 19 V8.6 Z" fill="url(#'+uid+')"></path><text x="17" y="24.5" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="900" font-style="italic" font-size="14" letter-spacing="-0.5" fill="#10141d">RC</text></svg>';
}
function cardHtml(tplId,pl){
  var u='u'+(++UID), h=document.getElementById(tplId).innerHTML;
  h=h.replace(/id="([^"]+)"/g,'id="$1_'+u+'"').replace(/url\(#([^)]+)\)/g,'url(#$1_'+u+')');
  var b='';
  if(pl.rc||pl.cap){ b='<span class="badges" style="display:flex;gap:3px;filter:drop-shadow(0 1px 1px rgba(0,0,0,0.35))">'+(pl.rc?badgeSvg('rc',u+'r'):'')+(pl.cap?badgeSvg('cap',u+'c'):'')+'</span>'; }
  var map={photo:pl.photo,name:pl.name,pos:pl.pos,nfs:'22px',NAME:pl.NAME,sw:String(pl.sw),color:pl.color,TEAM:pl.TEAM,num:pl.num,BADGES:b};
  return h.replace(/\{\{(\w+)\}\}/g,function(m,k){return map.hasOwnProperty(k)?map[k]:m;});
}

return { initStage: initStage, varyFoil: varyFoil, cardHtml: cardHtml,
  uniquify: function(h){ var u='u'+(++UID);
    return h.replace(/id="([^"]+)"/g,'id="$1_'+u+'"').replace(/url\(#([^)]+)\)/g,'url(#$1_'+u+')'); } };
})();
