// Mobile menu
(function () {
  var nav = document.querySelector('.nav');
  var btn = document.querySelector('.menu-btn');
  if (nav && btn) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });
    });
  }
})();

// YouTube: load the player only when clicked (no tracking before that)
document.querySelectorAll('.yt[data-id]').forEach(function (el) {
  el.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + el.dataset.id + '?autoplay=1&rel=0';
    f.title = el.getAttribute('aria-label') || 'Video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.allowFullscreen = true;
    el.innerHTML = '';
    el.appendChild(f);
  }, { once: true });
});

// The surprise: a handwritten note appears after a while
(function () {
  var note = document.getElementById('hl-note');
  var modal = document.getElementById('hl-modal');
  if (!note || !modal) return;
  var delay = parseInt(note.dataset.delay || '15', 10) * 1000;
  if (location.hash === '#psst') delay = 0;
  setTimeout(function () { note.hidden = false; }, delay);
  var lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    var c = modal.querySelector('.close'); if (c) c.focus();
    var v = modal.querySelector('video'); if (v) { try { v.play(); } catch (e) {} }
  }
  function close() {
    modal.hidden = true;
    var v = modal.querySelector('video'); if (v) v.pause();
    if (lastFocus) lastFocus.focus();
  }
  note.addEventListener('click', open);
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  modal.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
})();

// Spotify: load the embedded player only when clicked
document.querySelectorAll('.sp-play[data-sp]').forEach(function (el) {
  el.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://open.spotify.com/embed/' + el.dataset.sp + '?utm_source=generator&theme=0';
    f.title = el.getAttribute('aria-label') || 'Spotify player';
    f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    f.loading = 'lazy';
    var w = document.createElement('div');
    w.className = 'sp-frame';
    w.appendChild(f);
    el.replaceWith(w);
  }, { once: true });
});
/* secret modal: load embed on open, pause video on close */
(function(){var m=document.getElementById('hl-modal');if(!m)return;
new MutationObserver(function(){var f=m.querySelector('iframe[data-src]');if(!m.hidden&&f&&!f.src){f.src=f.getAttribute('data-src');}
var v=m.querySelector('video');if(v){if(m.hidden)v.pause();}}).observe(m,{attributes:true,attributeFilter:['hidden']});})();
/* Christmas stripe: shows until data-until (Oslo), can be closed */
(function(){var x=document.getElementById('xmas');if(!x)return;
var until=new Date(x.getAttribute('data-until')+'T00:00:00+01:00');if(new Date()>=until)return;
try{if(localStorage.getItem('hl-xmas-closed')==='1')return;}catch(e){}
x.hidden=false;var sky=x.querySelector('.xsky');if(sky){var r=function(a,b){return a+Math.random()*(b-a)};
for(var i=0;i<26;i++){var f=document.createElement('span');f.className='xf';f.textContent=Math.random()<.6?'\u2744':'\u2745';f.style.left=r(0,100)+'%';f.style.fontSize=r(8,17)+'px';f.style.opacity=r(.45,.95);f.style.animationDuration=r(6,13)+'s';f.style.animationDelay=(-r(0,13))+'s';sky.appendChild(f);}
for(var j=0;j<14;j++){var t=document.createElement('span');t.className='xst';t.textContent=Math.random()<.5?'\u2726':'\u2727';t.style.left=r(1,99)+'%';t.style.top=r(8,70)+'%';t.style.fontSize=r(7,13)+'px';t.style.animationDuration=r(1.8,3.6)+'s';t.style.animationDelay=(-r(0,3.6))+'s';sky.appendChild(t);}}var b=x.querySelector('.xclose');if(b)b.addEventListener('click',function(){x.hidden=true;try{localStorage.setItem('hl-xmas-closed','1');}catch(e){}});})();
