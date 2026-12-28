// Team-only links (Press/EPK): the address is only put in for the team, so robots never see it
(function () {
  var team = false; try { team = localStorage.getItem('hl_team') === '1'; } catch (e) {}
  if (!team) return;
  document.querySelectorAll('a[data-team-href]').forEach(function (a) { a.setAttribute('href', a.getAttribute('data-team-href')); });
})();
// Quiet signals for stats: counted in Netlify as /e/<name>/. Skipped for the team (?team=1).
function hlPing(n) {
  try { if (localStorage.getItem('hl_team') === '1') return; } catch (e) {}
  try { fetch('/e/' + n + '/', { cache: 'no-store', keepalive: true, credentials: 'omit' }); } catch (e) {}
}
// Real people only: a page counts when it has been visible for 3 s (bots don't run this).
// One "dag" signal per browser per day (unique people), one "ny" the first time ever.
(function () {
  var p = location.pathname.replace(/index\.html$/, '');
  var key = p === '/' ? 'forside'
    : (p.match(/^\/eras\/([a-z0-9-]+)\/?$/) || [])[1] ? 'era-' + p.match(/^\/eras\/([a-z0-9-]+)/)[1]
    : (p.match(/^\/press\/([a-z0-9-]+)\/?$/) || [])[1] ? 'press-' + p.match(/^\/press\/([a-z0-9-]+)/)[1]
    : /^\/press\/?$/.test(p) ? 'press'
    : /^\/epk\/?$/.test(p) ? 'epk'
    : /^\/thanks\/?$/.test(p) ? 'takk' : null;
  if (!key) return;
  var done = false, t = null;
  function count() {
    if (done) return; done = true;
    hlPing('se-' + key);
    // Pitch tracking: ?ref=<name> on any link (e.g. ?ref=nrk-p1). Counted once per browser per ref and page.
    try {
      var q = new URLSearchParams(location.search), r = (q.get('ref') || q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
      if (r && !localStorage.getItem('hl_r_' + r + '_' + key)) { localStorage.setItem('hl_r_' + r + '_' + key, '1'); hlPing('ref/' + r + '/' + key); }
    } catch (e) {}
    try {
      var d = new Date(), today = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      if (localStorage.getItem('hl_d') !== today) { localStorage.setItem('hl_d', today); hlPing('dag'); }
      if (!localStorage.getItem('hl_p')) { localStorage.setItem('hl_p', '1'); hlPing('ny'); }
    } catch (e) {}
  }
  function arm() { if (!done && document.visibilityState === 'visible' && !t) t = setTimeout(count, 3000); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'visible' && t) { clearTimeout(t); t = null; } arm(); });
  arm();
})();
// Press/EPK: a person who stays 10 s with the page visible has read it
(function () {
  var m = location.pathname.match(/^\/(press|epk)(?:\/([a-z0-9-]+))?\/?$/);
  if (!m) return;
  var name = 'les-' + (m[2] || m[1]);
  var t = null;
  function arm() { if (document.visibilityState === 'visible' && !t) t = setTimeout(function () { hlPing(name); }, 10000); }
  function disarm() { if (document.visibilityState !== 'visible' && t) { clearTimeout(t); t = null; } }
  document.addEventListener('visibilitychange', function () { disarm(); arm(); });
  arm();
})();

// Dated letters from Hanne: show the one whose window includes now (data-from / data-until, ISO with offset)
(function () {
  var now = Date.now();
  document.querySelectorAll('.letter-v').forEach(function (el) {
    var f = el.getAttribute('data-from'), u = el.getAttribute('data-until');
    var ok = (!f || now >= Date.parse(f)) && (!u || now < Date.parse(u));
    el.hidden = !ok;
  });
})();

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
function bindYt(el) {
  el.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + el.dataset.id + '?autoplay=1&rel=0';
    f.title = el.getAttribute('aria-label') || 'Video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.allowFullscreen = true;
    el.innerHTML = '';
    el.appendChild(f);
  }, { once: true });
}
document.querySelectorAll('.yt[data-id]').forEach(bindYt);

// The surprise: a handwritten note. It appears after a few seconds, when the reader scrolls
// past the letter, or when the mouse heads for the tab bar – whichever comes first.
(function () {
  var note = document.getElementById('hl-note');
  var modal = document.getElementById('hl-modal');
  if (!note || !modal) return;
  var delay = parseInt(note.dataset.delay || '7', 10) * 1000;
  if (location.hash === '#psst') delay = 0;
  var wigT = null, shown = false;
  function wiggle() { if (note.hidden) return; note.classList.remove('wig'); void note.offsetWidth; note.classList.add('wig'); }
  function show(how) {
    if (shown) { if (how === 'exit') wiggle(); return; }
    shown = true;
    note.hidden = false; if (document.visibilityState === 'visible' && location.hash !== '#psst') hlPing('lapp-vist');
    setTimeout(function () { wiggle(); wigT = setInterval(wiggle, 11000); }, how === 'exit' ? 300 : 1600);
  }
  setTimeout(function () { show('tid'); }, delay);
  // Trigger 2: the letter from Hanne comes into view
  var letter = document.querySelector('.letter');
  if (letter && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show('brev'); io.disconnect(); } }); }, { threshold: 0.35 });
    io.observe(letter);
  }
  // Trigger 3 (desktop): the mouse leaves through the top of the window
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 0) show('exit'); });
  note.addEventListener('animationend', function (e) { if (e.animationName === 'hlnote') note.classList.add('done'); if (e.animationName === 'hlwig') note.classList.remove('wig'); });
  var lastFocus = null, ytHome = null;
  function open() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    var c = modal.querySelector('.close'); if (c) c.focus();
    var v = modal.querySelector('video'); if (v) { try { v.play(); } catch (e) {} }
  }
  function close() {
    modal.hidden = true;
    var v = modal.querySelector('video'); if (v) v.pause();
    // Stop a YouTube player that was started inside the note: put the thumbnail back
    var y = modal.querySelector('.yt');
    if (y && y.querySelector('iframe') && ytHome) { var n = ytHome.cloneNode(true); y.replaceWith(n); bindYt(n); }
    if (lastFocus) lastFocus.focus();
  }
  var y0 = modal.querySelector('.yt'); if (y0) ytHome = y0.cloneNode(true);
  note.addEventListener('click', function () { if (wigT) { clearInterval(wigT); wigT = null; } hlPing('lapp-apnet'); open(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  modal.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  // Already in the inner circle (signed up in this browser): show the thank-you state instead of the form
  try { if (localStorage.getItem('hl_ic') === '1') { var f = modal.querySelector('.ic-form'), d = modal.querySelector('.ic-done'); if (f && d) { f.hidden = true; d.hidden = false; } } } catch (e) {}
  var em = modal.querySelector('.ic-form input[type=email]'); var pinged = false;
  if (em) em.addEventListener('focus', function () { if (!pinged) { pinged = true; hlPing('lapp-skjema'); } });
})();

// Inner circle signup: the forms post to Netlify Forms from here (form definition in /forms/inner-circle/).
// Robots that only read the HTML never see the form name, so they cannot post to it.
(function () {
  var forms = document.querySelectorAll('form[data-ic]');
  if (!forms.length) return;
  var t0 = Date.now();
  var lang = ''; try { lang = (navigator.language || '').slice(0, 12); } catch (e) {}
  forms.forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = f.querySelector('.ic-err'); if (err) err.hidden = true;
      var hp = f.querySelector('[name=bot-field]');
      if ((hp && hp.value) || Date.now() - t0 < 2500) return; // filled honeypot or inhumanly fast: drop quietly
      var email = (f.querySelector('[name=email]') || {}).value || '';
      var ctry = (f.querySelector('[name=country]') || {}).value || '';
      var src = f.getAttribute('data-ic') || 'site';
      var btn = f.querySelector('button[type=submit]'); var txt = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'One moment…'; }
      var body = new URLSearchParams({ 'form-name': 'inner-circle', 'bot-field': '', email: email, country: ctry, source: src, lang: lang }).toString();
      fetch('/forms/inner-circle/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r; })
        .then(function () {
          try { localStorage.setItem('hl_ic', '1'); } catch (e) {}
          if (src === 'lapp') {
            hlPing('lapp-pamelding'); hlPing('se-takk');
            var d = f.parentNode.querySelector('.ic-done'); f.hidden = true; if (d) d.hidden = false;
            var mf = document.querySelector('form[data-ic=site]'); if (mf) { var md = mf.querySelector('button[type=submit]'); if (md) md.textContent = "You're in ♡"; }
          } else {
            hlPing('join-pamelding');
            location.href = '/thanks/';
          }
        })
        .catch(function () { if (btn) { btn.disabled = false; btn.textContent = txt; } if (err) err.hidden = false; });
    });
  });
  // Funnel signal: the signup section came into view (once per page view)
  var join = document.getElementById('join');
  if (join && 'IntersectionObserver' in window) {
    var jo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { hlPing('join-synlig'); jo.disconnect(); } }); }, { threshold: 0.3 });
    jo.observe(join);
  }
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
/* Christmas glitter: silver sparkle arc over the hero until data-until */
(function(){var x=document.getElementById('xmas');if(!x)return;
var until=new Date(x.getAttribute('data-until')+'T00:00:00+01:00');if(new Date()>=until)return;
x.hidden=false;document.body.classList.add('has-xmas');
var c=x.querySelector('canvas'),g=c.getContext('2d'),W,H,dpr=Math.min(window.devicePixelRatio||1,2),P=[],S=[];
var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function arc(t){/* gentle swoop across the top, dipping under the greeting */return {x:t*W,y:H*(0.36-0.10*Math.sin(Math.PI*t)+0.06*Math.sin(Math.PI*t*2.6+0.4))}}
function rnd(a,b){return a+Math.random()*(b-a)}
function setup(){W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);P=[];S=[];
var n=Math.round(W*1.3);for(var i=0;i<n;i++){var t=Math.random(),p=arc(t),spread=rnd(-1,1)*rnd(0,1)*H*0.17*(0.4+Math.sin(Math.PI*t));
P.push({x:p.x+rnd(-6,6),y:p.y+spread,r:rnd(.3,1.3),a:rnd(.25,.95),ph:rnd(0,6.3),sp:rnd(.6,2.4)});}
var m=Math.round(W/55);for(var j=0;j<m;j++){var t2=Math.random(),q=arc(t2);S.push({x:q.x+rnd(-10,10),y:q.y+rnd(-H*.18,H*.18),s:rnd(5,15),ph:rnd(0,6.3),sp:rnd(.4,1.1)});}
for(var k=0;k<Math.round(W/120);k++){S.push({x:rnd(0,W),y:rnd(0,H*.9),s:rnd(3,7),ph:rnd(0,6.3),sp:rnd(.5,1.3)});}}
function star(x,y,s,a){var grd=g.createRadialGradient(x,y,0,x,y,s*.5);grd.addColorStop(0,'rgba(255,255,255,'+a+')');grd.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=grd;g.beginPath();g.arc(x,y,s*.5,0,6.283);g.fill();
g.strokeStyle='rgba(255,255,255,'+(a*.9)+')';g.lineWidth=.8;g.beginPath();g.moveTo(x-s,y);g.lineTo(x+s,y);g.moveTo(x,y-s);g.lineTo(x,y+s);g.stroke();
g.lineWidth=.5;g.strokeStyle='rgba(220,230,255,'+(a*.5)+')';var d=s*.45;g.beginPath();g.moveTo(x-d,y-d);g.lineTo(x+d,y+d);g.moveTo(x-d,y+d);g.lineTo(x+d,y-d);g.stroke();}
function draw(t){g.clearRect(0,0,W,H);var tt=t/1000;
for(var i=0;i<P.length;i++){var p=P[i],a=p.a*(still?1:(.55+.45*Math.sin(tt*p.sp+p.ph)));g.fillStyle='rgba('+(225+((i*7)%30))+','+(230+((i*3)%25))+',255,'+a+')';g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.fill();}
for(var j=0;j<S.length;j++){var s=S[j],k=still?.8:Math.max(0,Math.sin(tt*s.sp+s.ph));if(k>.05)star(s.x,s.y,s.s*(.6+.4*k),k);}
if(!still)requestAnimationFrame(draw);}
setup();requestAnimationFrame(draw);var to;window.addEventListener('resize',function(){clearTimeout(to);to=setTimeout(setup,200)});})();
