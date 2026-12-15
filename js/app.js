(function(){
'use strict';
var app=document.getElementById('app'),S={},P=[],raf=0;
var colors=[['#2f5d43','#f3efd8'],['#f2cf5b','#3a2c10'],['#17323a','#9fe0d0'],['#e9e4d8','#2b2a26'],['#a8432f','#ffe9cf']];
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'});}
function imgs(p){return (p.images||[]).map(function(x){return typeof x==='string'?{image:x}:x}).filter(function(x){return x.image});}
function face(p,i){
  var c=colors[i%colors.length],m=imgs(p)[0];
  var style='--c:'+c[0]+';--t:'+c[1]+(m?";background-image:url('"+encodeURI(m.image).replace(/'/g,'%27')+"')":'');
  return '<span class="face" style="'+esc(style)+'"'+(m?' role="img" aria-label="'+esc(p.title)+'"':'')+'>'+(m?'':esc(p.title))+'</span>';
}
function card(p,i,cls){return '<a class="'+cls+'" href="#/work/'+i+'">'+face(p,i)+(cls==='card'?'<span class="cap"><span>View <b>'+esc(p.title)+'</b></span><span>Open ↗</span></span>':'<p>'+esc(p.title)+'</p>')+'</a>';}
function grid(){return '<div class="grid">'+P.map(function(p,i){return card(p,i,'item')}).join('')+'</div>';}
function home(){
  var cards='',n=P.length?Math.max(14,P.length):0;
  for(var k=0;k<n;k++)cards+=card(P[k%P.length],k%P.length,'card');
  app.innerHTML='<section class="hero"><div class="stick"><h1 class="mark"><img src="images/logo.png" alt="Studio Habiba — ستوديو حبيبة"></h1><div class="scene"><div class="ring">'+cards+'</div></div>'+
    (P.length?'':'<p>Projects are coming soon.</p>')+'</div></section>'+
    '<p class="line">'+esc(S.tagline||'')+'<br><span lang="ar" dir="rtl">مُبْدِعَة بَصَرِيّة تَسْتَكْشِف الثَّقَافَة البَصَرِيّة.</span></p><section class="page">'+grid()+'</section>';
  spin();
}
function spin(){
  var scene=app.querySelector('.scene'),ring=app.querySelector('.ring'),mark=app.querySelector('.mark'),cards=[].slice.call(ring.children),n=cards.length;
  if(!n)return;
  var rot=0,vel=0,drag=false,x=0,moved=0,hover=null;
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sp=null,last=0;
  function tick(now){
    var dt=Math.min(50,(now||0)-last)||16;last=now||0;
    var w=cards[0].offsetWidth,R=Math.round((w+14)/(2*Math.tan(Math.PI/n)));
    if(!drag){rot+=vel+(hover||still?0:.08);vel*=.92;}
    var hero=app.querySelector('.hero'),H=innerHeight;
    var goal=Math.min(1,Math.max(0,scrollY/(hero.offsetHeight-H)));
    sp=sp===null||still?goal:sp+(goal-sp)*(1-Math.exp(-dt/170));
    var p=sp;
    var m=Math.min(1,p/.45),q=Math.max(0,(p-.12)/.88);m=m*m*(3-2*m);q=q*q*q*(q*(q*6-15)+10);
    mark.style.transform='translate(-50%,'+(1-m)*H*.03+'px) scale('+(1-m*(1-56/mark.offsetHeight||0))+')';
    scene.style.transform='translateY('+(-q*H*1.15)+'px) scale('+(1+q*1.7)+')';
    scene.style.pointerEvents=p>.3?'none':'auto';
    if(p>.3&&hover)focus(null);
    var tilt=4+q*17;
    ring.style.transform='translateY('+(-R*Math.sin(tilt*Math.PI/180))+'px) translateZ('+-R+'px) rotateX('+-tilt+'deg) rotateY('+rot+'deg)';
    cards.forEach(function(c,i){
      var a=i*360/n;
      c.style.transform='rotateY('+a+'deg) translateZ('+R+'px)';
      c.style.opacity=Math.max(.08,Math.pow(Math.max(0,Math.cos((a+rot)*Math.PI/180)),2));
    });
    raf=requestAnimationFrame(tick);
  }
  function focus(c){if(hover)hover.classList.remove('on');hover=c;scene.classList.toggle('focus',!!c);if(c)c.classList.add('on');}
  cards.forEach(function(c){
    c.draggable=false;
    c.onmouseenter=c.onfocus=function(){if(!drag)focus(c)};
    c.onmouseleave=c.onblur=function(){focus(null)};
    c.onclick=function(e){if(moved>6)e.preventDefault()};
  });
  scene.onpointerdown=function(e){drag=true;x=e.clientX;moved=0;vel=0;};
  scene.onpointermove=function(e){if(!drag)return;var d=e.clientX-x;x=e.clientX;moved+=Math.abs(d);vel=d*.12;rot+=vel;};
  scene.onpointerup=scene.onpointerleave=scene.onpointercancel=function(){drag=false};
  scene.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();vel-=e.deltaX*.01;}},{passive:false});
  tick();
}
function route(){
  cancelAnimationFrame(raf);
  var h=location.hash.replace(/^#\/?/,'').split('/'),page=h[0],p=P[h[1]];
  if(page==='work'&&p){
    app.innerHTML='<article class="page"><h1>'+esc(p.title)+'</h1><p>'+esc(p.description)+'</p>'+imgs(p).map(function(m){return '<img src="'+esc(m.image)+'" alt="'+esc(m.caption||p.title)+'">'}).join('')+'</article>';
  }else if(page==='work'){
    app.innerHTML='<section class="page"><h1>Work <span lang="ar">الْأَعْمَالُ</span></h1>'+grid()+'</section>';
  }else if(page==='about'){
    app.innerHTML='<section class="page"><h1>About <span lang="ar">مَنْ أَنَا</span></h1><p>'+esc(S.about)+'</p></section>';
  }else if(page==='contact'){
    var links=(S.links||[]).concat(S.email?[{label:S.email,url:'mailto:'+S.email}]:[]);
    app.innerHTML='<section class="page links"><h1>Contact <span lang="ar">تَوَاصَلْ</span></h1>'+links.map(function(l){
      var u=/^(https?:|mailto:)/.test(l.url)?l.url:'#';
      return '<a href="'+esc(u)+'" target="_blank" rel="noreferrer">'+esc(l.label)+' ↗</a>'}).join('')+'</section>';
  }else home();
  scrollTo(0,0);
}
function load(u){return fetch(u,{cache:'no-cache'}).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}});}
Promise.all([load('data/site.json'),load('data/projects.json')]).then(function(d){
  S=d[0];P=d[1].projects||[];addEventListener('hashchange',route);route();
});
})();
