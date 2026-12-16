(function(){
'use strict';
var DATA=JSON.parse(document.getElementById('data').textContent);
var SK=DATA.skills, ROUTES=DATA.routen, BYID={}; SK.forEach(function(e){BYID[e.id]=e});
var NS='http://www.w3.org/2000/svg', SVGT={svg:1,g:1,circle:1,path:1,text:1,line:1,defs:1,pattern:1,rect:1,title:1};
var ZW={
 mods:{t:'Mods & Themes',h:110,k:'mod theme themes aussehen hintergrund statusleiste desktop app',f:'Claude Code eigenen Look und mehr Überblick geben',s:'Neu: Look & Anzeigen'},
 marketing:{t:'Marketing',h:28,k:'seo anzeigen newsletter shop',f:'Meinen Shop oder mein Angebot bekannter machen',s:'Sichtbar werden'},
 social:{t:'Social',h:330,k:'social media linkedin post',f:'Beiträge für LinkedIn & Co. schreiben',s:'Posts, Profil, Stimme'},
 texte:{t:'Texte',h:195,k:'prompt schreiben text',f:'Besser schreiben und besser mit KI sprechen',s:'Schreiben, Prompts'},
 design:{t:'Design',h:270,k:'web website ui logo oberflaeche',f:'Websites, Logos und Oberflächen gestalten',s:'Seiten, Logos, UI'},
 video:{t:'Video',h:5,k:'animation film clip',f:'Videos und Animationen erzeugen',s:'Ohne Kamera'},
 visual:{t:'Diagramme',h:170,k:'bild visuell erklaeren',f:'Pläne und Abläufe als Bild erklären',s:'Erklären mit Bildern'},
 recherche:{t:'Recherche',h:135,k:'wissen trends',f:'Themen recherchieren, Trends finden',s:'Finden, lesen, auswerten'},
 office:{t:'Office',h:85,k:'word excel powerpoint pdf dokument datei',f:'Word, Excel, PowerPoint und PDF erzeugen',s:'Dateien'},
 dev:{t:'Code',h:225,k:'programmieren entwickeln software',f:'Mit KI sauber Software bauen',s:'Planen, testen, bauen'},
 security:{t:'Sicherheit',h:48,k:'security pruefen',f:'Code und Systeme auf Lücken prüfen',s:'Prüfen, härten'},
 skills:{t:'Skill-Tools',h:300,k:'meta skills finden bauen',f:'Skills finden, bauen und bewerten',s:'Meta'},
 extra:{t:'Sonstiges',h:210,k:'',f:'Etwas Besonderes',s:'Randgebiete'}
};
var ORDER=['mods','dev','design','marketing','texte','social','video','skills','recherche','security','visual','office','extra'];
var SIGT={aufsteiger:'Aufsteiger',meistgenutzt:'Meistgenutzt',neu:'Neu',kommend:'Kommend'};
var SIGC={aufsteiger:'up',meistgenutzt:'top',neu:'new',kommend:'soon'};
var TYPE_INFO={skill:'Ein einzelner Skill: eine Anleitung, die Claude bei passenden Aufgaben von selbst nutzt.',sammlung:'Eine Sammlung: viele Skills in einem Paket. Du kannst meist nur die installieren, die du brauchst.',plugin:'Ein Plugin: ein Paket aus Skills, Befehlen und manchmal Automatik, das in Claude Code installiert wird.',mod:'Eine Mod: ein Plugin für Claude Code, das die Oberfläche oder das Verhalten ändert, etwa Anzeigen über dem Eingabefeld oder Seitenbereiche. Mods laufen mit deinen Rechten, also vorher lesen.',theme:'Ein Theme: eine Mod, die Farben und einen (oft bewegten) Hintergrund der Claude-Code-Desktop-App ändert.',werkzeug:'Ein Werkzeug: ein eigenes Programm oder eine App, kein Skill im engeren Sinn. Hier nur als Randfall aufgeführt.'};
var TYPT={skill:'Skill',sammlung:'Sammlung',plugin:'Plugin',werkzeug:'Werkzeug',mod:'Mod',theme:'Theme'};
var state={view:'start',q:'',zweck:null,fav:false,tool:false,sig:'alle',sort:'stars',level:'alle',route:null,sel:null,finder:{step:0,goal:null,level:null}};
var favs=[];
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
try{favs=JSON.parse(store('claski.fav')||'[]').filter(function(i){return BYID[i]})}catch(e){favs=[]}
function saveFavs(){store('claski.fav',JSON.stringify(favs))}
/* Hilfen */
function h(tag,p){
  var el=SVGT[tag]?document.createElementNS(NS,tag):document.createElement(tag);
  if(p)for(var k in p){var v=p[k];if(v==null||v===false)continue;
    if(k==='text')el.textContent=v;else if(k.slice(0,2)==='on')el.addEventListener(k.slice(2),v);else el.setAttribute(k,v===true?'':v)}
  for(var i=2;i<arguments.length;i++){var c=arguments[i];if(c==null||c===false)continue;
    if(Array.isArray(c))c.forEach(function(x){if(x)el.appendChild(x)});else el.appendChild(typeof c==='string'?document.createTextNode(c):c)}
  return el}
function $(id){return document.getElementById(id)}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function nf(n){return String(n).replace('.',',')}
function fmtStars(s){if(s==null)return null;if(s<1)return Math.round(s*1000)+' Sterne';return nf(Math.round(s*10)/10)+'k Sterne'}
function fmtDate(d){if(!d)return null;var p=d.split('-');return p[2]+'.'+p[1]+'.'+p[0]}
function link(e){var u=e.repo?'https://github.com/'+e.repo:e.url;return u&&/^https:\/\//.test(u)?u:null}
function hue(e){return ZW[e.zwecke[0]].h}
function haystack(e){if(e._h)return e._h;return e._h=norm([e.name,e.repo,e.kurz,e.idee,e.erklaerung,e.gutFuer,(e.kann||[]).join(' '),e.zwecke.map(function(z){return ZW[z].t+' '+ZW[z].k}).join(' '),TYPT[e.typ]].join(' '))}
function visible(e){return e.fokus||state.tool}
function matches(e){
  if(!visible(e))return false;
  if(state.zweck&&e.zwecke.indexOf(state.zweck)<0)return false;
  if(state.fav&&favs.indexOf(e.id)<0)return false;
  if(state.q){var hs=haystack(e);var ts=norm(state.q).split(/\s+/).filter(Boolean);for(var i=0;i<ts.length;i++)if(!new RegExp('(^|[^a-z0-9])'+ts[i].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(hs))return false}
  return true}
function toggleFav(id){var i=favs.indexOf(id);if(i<0)favs.push(id);else favs.splice(i,1);saveFavs();updateFavBtn();render(true);if(state.sel===id)drawFavState()}
/* Oberfläche: Tabs, Chips */
var TABS=[['start','Entdecken'],['liste','Skills'],['atlas','Karte'],['routen','Routen'],['finder','Finder']];
var ICO={start:'M4 5h7v7H4zM13 5h7v4h-7zM13 11h7v8h-7zM4 14h7v5H4z',liste:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',atlas:'M3 6.5l6-2 6 2 6-2v13l-6 2-6-2-6 2zM9 4.5v13M15 6.5v13',routen:'M6 18.5a2 2 0 1 0 0-.1M18 5.5a2 2 0 1 0 0 .1M6 16.5V11a4 4 0 0 1 4-4h6',finder:'M12 3.5l2.2 5.3 5.3 2.2-5.3 2.2L12 18.5l-2.2-5.3L4.5 11l5.3-2.2z'};
function icon(d){return svgi(d,24,1.9)}
function buildNav(){var n=$('bnav');n.textContent='';
  TABS.forEach(function(t){n.appendChild(h('button',{'aria-current':state.view===t[0]?'page':null,onclick:function(){setView(t[0])}},icon(ICO[t[0]]),h('span',{text:t[1]})))})}
function buildTabs(){buildNav();var n=$('tabs');n.textContent='';n.setAttribute('role','tablist');
  TABS.forEach(function(t){n.appendChild(h('button',{role:'tab','aria-selected':String(state.view===t[0]),text:t[1],onclick:function(){setView(t[0])}}))})}
function buildChips(){var n=$('chips');n.textContent='';
  var all=SK.filter(visible);
  n.appendChild(h('button',{class:'chip','aria-pressed':String(!state.zweck),onclick:function(){setZweck(null)}},'Alle'));
  ORDER.forEach(function(z){var c=all.filter(function(e){return e.zwecke.indexOf(z)>=0}).length;if(!c)return;
    n.appendChild(h('button',{class:'chip','aria-pressed':String(state.zweck===z),onclick:function(){setZweck(state.zweck===z?null:z)}},ZW[z].t))})}
function setZweck(z){state.zweck=z;buildChips();render(true);if(state.view==='atlas'&&map)map.focusIsland(z)}
function setView(v){state.view=v;buildTabs();hideTip();var f=$('filters');f.style.display=(v==='routen'||v==='finder'||v==='start')?'none':'';render();syncHash();window.scrollTo(0,0)}
function updateFavBtn(){['favBtn'].forEach(function(i){var b=$(i);if(b)b.setAttribute('aria-pressed',String(state.fav))});['favN','favNM'].forEach(function(i){var b=$(i);if(b)b.textContent=favs.length?String(favs.length):''})}
/* Render */
var map=null;
function render(soft){
  var v=$('view');var fl0=$('filters');if(v.contains(fl0)){v.parentNode.insertBefore(fl0,v);fl0.style.display=(state.view==='atlas')?'':'none'}
  if(state.view==='atlas'){
    if(!map||!v.firstChild||v.firstChild.className.indexOf('atlas')<0){v.textContent='';map=makeMap();v.appendChild(map.root);map.build();map.fit(true)}
    map.update();
  }else{map=null;v.textContent='';if(!soft){v.classList.remove('fade');void v.offsetWidth;v.classList.add('fade')}
    if(state.view==='start')renderStart(v);else if(state.view==='liste')renderList(v);else if(state.view==='routen')renderRoutes(v);else renderFinder(v)}
}
/* Karte */
function makeMap(){
  var root=h('div',{class:'atlas'}), svg=h('svg',{class:'map',role:'group','aria-label':'Karte der Skills. Jede Insel ist ein Zweck, jeder Punkt ein Skill.'});
  var W=1000,H=700,k=1,cx=0,cy=0,fitK=1,nodes=[],islands={},gNodes,gRoute;
  var count=h('div',{class:'count'}), ctl=h('div',{class:'ctl'}), lg, bar=h('div',{class:'routebar',hidden:true});
  function rNode(e){return e.stars==null?11:11+17*Math.sqrt(Math.min(e.stars,350)/350)}
  function rnd(seed){var s=seed;return function(){s=(s*9301+49297)%233280;return s/233280}}
  function layout(){
    var all=SK; islands={};
    ORDER.forEach(function(z,zi){
      var list=all.filter(function(e){return e.zwecke[0]===z}).sort(function(a,b){return (b.stars||0)-(a.stars||0)});
      if(!list.length)return;
      list.forEach(function(e){e._r=rNode(e)});
      var placed=[];
      list.forEach(function(e,i){
        if(!i){e._x=0;e._y=0;placed.push(e);return}
        var t=1;for(;;t+=.25){var a=t*2.39996,rad=24*Math.sqrt(t),x=rad*Math.cos(a),y=rad*Math.sin(a),ok=true;
          for(var j=0;j<placed.length;j++){var p=placed[j],d=Math.hypot(p._x-x,p._y-y);if(d<p._r+e._r+14){ok=false;break}}
          if(ok){e._x=x;e._y=y;break}}
        placed.push(e)});
      var R=0;placed.forEach(function(e){R=Math.max(R,Math.hypot(e._x,e._y)+e._r)});
      islands[z]={z:z,list:list,R:R+38};
    })
    var sz0=size(),asp=sz0.w/sz0.h,cols=asp>1.75?6:asp>1.1?4:asp>0.75?3:2,rows=[];ORDER.filter(function(z){return islands[z]}).forEach(function(z,i){var r=Math.floor(i/cols);(rows[r]=rows[r]||[]).push(islands[z])});
    var colW=[],rowH=[];for(var cc=0;cc<cols;cc++)colW.push(0);
    rows.forEach(function(r,ri){rowH[ri]=0;r.forEach(function(is,ci){colW[ci]=Math.max(colW[ci],is.R*2);rowH[ri]=Math.max(rowH[ri],is.R*2)})});
    var gap=64,y0=100,ry=y0;
    rows.forEach(function(r,ri){var x0=90;
      r.forEach(function(is,ci){var xs=90;for(var q=0;q<ci;q++)xs+=colW[q]+gap;
        var rr=rnd(ri*7+ci*13+3);
        is.cx=xs+colW[ci]/2+(rr()-.5)*24;is.cy=ry+rowH[ri]/2+(rr()-.5)*24;
        is.list.forEach(function(e){e._ax=is.cx+e._x;e._ay=is.cy+e._y});
        is.path=blob(is.cx,is.cy,is.R,ri*10+ci+1);is.shore=blob(is.cx,is.cy,is.R+18,ri*10+ci+1,1.1)});
      ry+=rowH[ri]+gap+30});
    W=90*2+colW.reduce(function(a,b){return a+b},0)+gap*(cols-1);H=ry-gap;
  }
  function blob(x,y,R,seed,amp){var r=rnd(seed*31+7),n=22,pts=[];
    for(var i=0;i<n;i++){var a=i/n*Math.PI*2,rr=R*(1+(r()-.5)*.16*(amp||1));pts.push([x+rr*Math.cos(a),y+rr*Math.sin(a)])}
    var m0=mid(pts[n-1],pts[0]);var d='M'+m0[0].toFixed(1)+','+m0[1].toFixed(1);
    for(var i2=0;i2<n;i2++){var p=pts[i2],q=pts[(i2+1)%n],m=mid(p,q);d+=' Q'+p[0].toFixed(1)+','+p[1].toFixed(1)+' '+m[0].toFixed(1)+','+m[1].toFixed(1)}
    return d+'Z'}
  function mid(a,b){return[(a[0]+b[0])/2,(a[1]+b[1])/2]}
  function build(){
    layout();svg.textContent='';
    var defs=h('defs',null,h('pattern',{id:'grat',width:80,height:80,patternUnits:'userSpaceOnUse'},h('path',{class:'grat',d:'M80 0H0V80',fill:'none'})));
    svg.appendChild(defs);
    svg.appendChild(h('rect',{x:-4000,y:-4000,width:W+8000,height:H+8000,fill:'url(#grat)'}));
    var gI=h('g'),gT=h('g');
    ORDER.forEach(function(z){var is=islands[z];if(!is)return;
      var st='--h:'+ZW[z].h;
      is.elShore=h('path',{class:'isl-shore',d:is.shore,style:st});is.elIsl=h('path',{class:'isl',d:is.path,style:st});
      is.elT=h('text',{class:'isl-t',x:is.cx.toFixed(1),y:(is.cy-is.R-14).toFixed(1),style:st,text:ZW[z].t});
      is.elS=h('text',{class:'isl-s',x:is.cx.toFixed(1),y:(is.cy+is.R+22).toFixed(1),text:is.list.length+' '+(is.list.length===1?'Eintrag':'Einträge')+' · '+ZW[z].s});
      [is.elIsl,is.elT,is.elS].forEach(function(n){n.classList.add('click');n.addEventListener('click',function(){if(!dragged)setZweck(state.zweck===z?null:z)})});
      gI.appendChild(is.elShore);gI.appendChild(is.elIsl);gT.appendChild(is.elT);gT.appendChild(is.elS)});
    svg.appendChild(gI);svg.appendChild(gT);
    gRoute=h('g');svg.appendChild(gRoute);gNodes=h('g');svg.appendChild(gNodes);nodes=[];
    SK.forEach(function(e){
      var g=h('g',{class:'node'+(e.stars==null?' unk':'')+(e.fokus?'':' nf')+(e._r>=23?' big':''),style:'--h:'+hue(e),transform:'translate('+e._ax.toFixed(1)+','+e._ay.toFixed(1)+')',tabindex:0,role:'button','aria-label':e.name+'. '+e.kurz,onclick:function(){if(!dragged)openDrawer(e.id)},onkeydown:function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openDrawer(e.id)}},onpointerenter:function(ev){if(ev.pointerType==='mouse')showTip(e,ev)},onpointermove:function(ev){if(ev.pointerType==='mouse')moveTip(ev)},onpointerleave:hideTip,onfocus:function(){showTipAt(e,g)},onblur:hideTip});
      g.appendChild(h('circle',{class:'b',r:e._r.toFixed(1)}));
      g.appendChild(h('text',{class:'ini',y:4,text:ini(e.name),'font-size':Math.max(10,Math.min(14,e._r*.7))}));
      var s=e.signale.filter(function(x){return SIGC[x]!=='top'})[0]||e.signale[0];
      if(s)g.appendChild(h('circle',{class:'sig '+SIGC[s],r:5.5,cx:(e._r*.72).toFixed(1),cy:(-e._r*.72).toFixed(1)}));
      g.appendChild(h('text',{class:'fv',x:(-e._r*.95).toFixed(1),y:(-e._r*.6).toFixed(1),text:'★',hidden:true}));
      e._lb=h('text',{class:'lbl',y:(e._r+16).toFixed(1),text:e.name.length>22?e.name.slice(0,21)+'…':e.name});g.appendChild(e._lb);
      e._el=g;gNodes.appendChild(g);nodes.push(e)});
    root.textContent='';
    root.appendChild(svg);root.appendChild(count);root.appendChild(bar);
    ctl.textContent='';
    ctl.appendChild(h('button',{'aria-label':'Vergrößern',text:'+',onclick:function(){zoomBy(1.5)}}));
    ctl.appendChild(h('button',{'aria-label':'Verkleinern',text:'−',onclick:function(){zoomBy(1/1.5)}}));
    ctl.appendChild(h('button',{'aria-label':'Ganze Karte zeigen',text:'⌂',onclick:function(){fit()}}));
    root.appendChild(ctl);
    lg=h('details',{class:'legend'},h('summary',{text:'Legende'}),h('ul',null,
      h('li',null,h('i',{style:'background:hsl(225 62% 50%)'}),'Größe = GitHub-Sterne'),
      h('li',null,h('i',{style:'border:2px dashed hsl(225 62% 50%)'}),'Gestrichelt = Sterne unbekannt'),
      h('li',null,h('i',{style:'background:var(--amber)'}),'Aufsteiger der Woche'),
      h('li',null,h('i',{style:'background:var(--coral)'}),'Neu erschienen'),
      h('li',null,h('i',{style:'background:#8E6BD8'}),'Kommend'),
      h('li',null,'Ziehen = verschieben, Mausrad oder Zwei-Finger-Geste = zoomen')));
    root.appendChild(lg);
    var cm=h('svg',{class:'compass',viewBox:'0 0 100 100','aria-hidden':'true'},
      h('circle',{cx:50,cy:50,r:44,fill:'none',stroke:'var(--mute)','stroke-width':1.5}),
      h('path',{d:'M50 10L58 50L50 90L42 50Z',fill:'var(--coral)'}),h('path',{d:'M10 50L50 42L90 50L50 58Z',fill:'var(--amber)',opacity:.85}),
      h('circle',{cx:50,cy:50,r:5,fill:'var(--ink)'}),h('text',{x:50,y:8,'text-anchor':'middle','font-size':12,'font-weight':700,fill:'var(--ink)',text:'N'}));
    root.appendChild(cm);
  }
  function ini(n){var w=n.replace(/[^A-Za-z0-9äöüÄÖÜ ._/-]/g,'').split(/[ ._/-]+/).filter(Boolean);return ((w[0]||'?')[0]+((w[1]||w[0]||'')[1]||'')).slice(0,2).toUpperCase()}
  var lt=0;
  function labels(){
    if(svg.classList.contains('ov'))return;
    var vis=nodes.filter(function(e){return visible(e)&&!e._el.classList.contains('dim')});
    vis.sort(function(a,b){return b._r-a._r});
    var placed=[],fs=13/k;
    vis.forEach(function(e){
      var w=(e._lb.textContent.length*7.2+10)/k,hh=18/k,x=e._ax-w/2,y=e._ay+e._r+3/k;
      e._lb.setAttribute('font-size',fs.toFixed(2));e._lb.setAttribute('y',(e._r+14/k).toFixed(2));e._lb.style.strokeWidth=(4/k).toFixed(2)+'px';
      var hit=false;
      for(var i=0;i<placed.length&&!hit;i++){var q=placed[i];if(x<q.x+q.w&&x+w>q.x&&y<q.y+q.h&&y+hh>q.y)hit=true}
      if(!hit)for(var j=0;j<vis.length&&!hit;j++){var o=vis[j];if(o===e)continue;if(x<o._ax+o._r&&x+w>o._ax-o._r&&y<o._ay+o._r&&y+hh>o._ay-o._r)hit=true}
      e._el.classList.toggle('nolbl',hit);if(!hit)placed.push({x:x,y:y,w:w,h:hh})})}
  function labelsSoon(){cancelAnimationFrame(lt);lt=requestAnimationFrame(labels)}
  /* Ansicht */
  function size(){return{w:root.clientWidth||W,h:root.clientHeight||H}}
  function apply(){var s=size(),vw=s.w/k,vh=s.h/k;svg.setAttribute('viewBox',(cx-vw/2).toFixed(1)+' '+(cy-vh/2).toFixed(1)+' '+vw.toFixed(1)+' '+vh.toFixed(1));
    var rt=k/(narrow?homeK:fitK);svg.classList.toggle('ov',rt<1.6);svg.classList.toggle('lbl-all',rt>=1.6);labelsSoon()}
  function clamp(){var s=size();k=Math.max(fitK*.85,Math.min(fitK*9,k));var vw=s.w/k,vh=s.h/k;
    cx=Math.max(-100+vw/2*.2,Math.min(W+100-vw/2*.2,cx));cy=Math.max(-100+vh/2*.2,Math.min(H+100-vh/2*.2,cy))}
  var homeK=1,narrow=false;
  function fit(){var s=size();fitK=Math.min(s.w/(W+40),s.h/(H+40));narrow=s.w<700;homeK=narrow?s.w/(W+40):fitK;k=homeK;cx=W/2;cy=narrow?s.h/homeK/2:H/2;apply()}
  function zoomAt(f,px,py){var s=size(),ox=cx+(px-s.w/2)/k,oy=cy+(py-s.h/2)/k;k*=f;clamp();cx=ox-(px-s.w/2)/k;cy=oy-(py-s.h/2)/k;clamp();apply()}
  function zoomBy(f){var s=size();zoomAt(f,s.w/2,s.h/2)}
  var anim=null;
  function flyTo(tx,ty,tk){cancelAnimationFrame(anim);var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    if(rm){cx=tx;cy=ty;k=tk;clamp();apply();return}
    var sx=cx,sy=cy,sk=k,t0=performance.now();(function step(t){var p=Math.min(1,(t-t0)/450),e=1-Math.pow(1-p,3);
      cx=sx+(tx-sx)*e;cy=sy+(ty-sy)*e;k=sk*Math.pow(tk/sk,e);apply();if(p<1)anim=requestAnimationFrame(step);else{clamp();apply()}})(t0)}
  function focusRect(x0,y0,x1,y1,top){var s=size(),t=top||0;var kk=Math.min(s.w/((x1-x0)*1.25),(s.h-t)/((y1-y0)*1.25));kk=Math.max(fitK,Math.min(fitK*6,kk));flyTo((x0+x1)/2,(y0+y1)/2-t/2/kk,kk)}
  function focusIsland(z){if(!z){flyTo(W/2,narrow?size().h/homeK/2:H/2,homeK);return}var is=islands[z];if(!is)return;focusRect(is.cx-is.R,is.cy-is.R-40,is.cx+is.R,is.cy+is.R+30)}
  /* Zeigen & Ziehen */
  var ptrs={},dragged=false,startPt=null,last=null,pinch0=null;
  svg.addEventListener('pointerdown',function(ev){ptrs[ev.pointerId]={x:ev.clientX,y:ev.clientY};dragged=false;
    if(Object.keys(ptrs).length===1){startPt={x:ev.clientX,y:ev.clientY};last={x:ev.clientX,y:ev.clientY}}
    if(Object.keys(ptrs).length===2){var p=Object.values(ptrs);pinch0={d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),k:k};dragged=true}});
  svg.addEventListener('pointermove',function(ev){if(!ptrs[ev.pointerId])return;ptrs[ev.pointerId]={x:ev.clientX,y:ev.clientY};
    var ids=Object.keys(ptrs);
    if(ids.length===2&&pinch0){var p=ids.map(function(i){return ptrs[i]}),d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),r=root.getBoundingClientRect();
      var mx=(p[0].x+p[1].x)/2-r.left,my=(p[0].y+p[1].y)/2-r.top;zoomAt(pinch0.k*d/pinch0.d/k,mx,my);return}
    if(ids.length===1&&startPt){var dx=ev.clientX-last.x,dy=ev.clientY-last.y;
      if(!dragged&&Math.hypot(ev.clientX-startPt.x,ev.clientY-startPt.y)>6){dragged=true;svg.classList.add('drag');hideTip();try{svg.setPointerCapture(ev.pointerId)}catch(e){}}
      if(dragged){cx-=dx/k;cy-=dy/k;clamp();apply();last={x:ev.clientX,y:ev.clientY}}}});
  function up(ev){delete ptrs[ev.pointerId];svg.classList.remove('drag');if(Object.keys(ptrs).length<2)pinch0=null;if(!Object.keys(ptrs).length)setTimeout(function(){dragged=false},0)}
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('wheel',function(ev){ev.preventDefault();var r=root.getBoundingClientRect();zoomAt(Math.exp(-ev.deltaY*(ev.ctrlKey?.01:.0015)),ev.clientX-r.left,ev.clientY-r.top)},{passive:false});
  svg.addEventListener('dblclick',function(ev){var r=root.getBoundingClientRect();zoomAt(1.8,ev.clientX-r.left,ev.clientY-r.top)});
  window.addEventListener('resize',function(){if(map&&map.root===root){var kr=k/homeK;fit();k=homeK*kr;apply()}});
  /* Zustand anzeigen */
  function update(){
    var r=state.route?ROUTES.filter(function(x){return x.id===state.route})[0]:null,inRoute={};
    if(r)r.schritte.forEach(function(s,i){inRoute[s.skill]=i+1});
    var shown=0,tot=0;
    nodes.forEach(function(e){
      var vis=visible(e);e._el.style.display=vis?'':'none';if(!vis)return;tot++;
      var m=matches(e);if(r)m=m&&true;
      var on=r?!!inRoute[e.id]:m;if(on)shown++;
      e._el.classList.toggle('dim',!on);e._el.classList.toggle('sel',state.sel===e.id);e._el.classList.toggle('inroute',!!inRoute[e.id]);
      e._el.querySelector('.fv').setAttribute('visibility',favs.indexOf(e.id)>=0?'visible':'hidden');e._el.querySelector('.fv').removeAttribute('hidden')});
    ORDER.forEach(function(z){var is=islands[z];if(!is)return;
      var any=is.list.some(function(e){return visible(e)&&(r?inRoute[e.id]:matches(e))});
      [is.elIsl,is.elShore,is.elT,is.elS].forEach(function(n){n.classList.toggle('dim',!any)});
      var vis=is.list.some(visible);[is.elIsl,is.elShore,is.elT,is.elS].forEach(function(n){n.style.display=vis?'':'none'})});
    labelsSoon();count.style.display=r?'none':'';count.textContent=(!state.zweck&&!state.q&&!state.fav)?('Tippe auf eine Insel, um hineinzuzoomen'):(shown+' von '+tot+' sichtbar'+((state.zweck&&islands[state.zweck]&&shown>islands[state.zweck].list.filter(visible).length)?' · '+(shown-islands[state.zweck].list.filter(visible).length)+' davon auf anderen Inseln':''));
    gRoute.textContent='';bar.textContent='';bar.hidden=!r;
    if(r){
      var pts=r.schritte.map(function(s){return BYID[s.skill]});
      var d='';for(var i=0;i<pts.length-1;i++){var a=pts[i],b=pts[i+1],dx=b._ax-a._ax,dy=b._ay-a._ay,L=Math.hypot(dx,dy)||1,mx=(a._ax+b._ax)/2-dy/L*L*.18,my=(a._ay+b._ay)/2+dx/L*L*.18;
        d+='M'+a._ax.toFixed(1)+','+a._ay.toFixed(1)+' Q'+mx.toFixed(1)+','+my.toFixed(1)+' '+b._ax.toFixed(1)+','+b._ay.toFixed(1)+' '}
      gRoute.appendChild(h('path',{class:'route-bg',d:d}));gRoute.appendChild(h('path',{class:'route',d:d}));
      pts.forEach(function(e,i){var g=h('g',{class:'badge',transform:'translate('+(e._ax-e._r*.8).toFixed(1)+','+(e._ay-e._r*.9).toFixed(1)+')'},h('circle',{r:12}),h('text',{text:String(i+1)}));gRoute.appendChild(g)});
      var hd=h('div',{class:'rb-h'},h('h3',{text:r.titel}),h('button',{class:'x','aria-label':'Route schließen',text:'×',onclick:function(){state.route=null;update();flyTo(W/2,narrow?size().h/homeK/2:H/2,homeK)}}));bar.appendChild(hd);
      var ol=h('ol');r.schritte.forEach(function(s,i){var e=BYID[s.skill];ol.appendChild(h('li',null,h('button',{onclick:function(){openDrawer(e.id)}},h('b',{text:String(i+1)}),e.name)))});
      bar.appendChild(ol);
    }
  }
  function flyRoute(){var r=ROUTES.filter(function(x){return x.id===state.route})[0];if(!r)return;var xs=[],ys=[];r.schritte.forEach(function(s){var e=BYID[s.skill];xs.push(e._ax);ys.push(e._ay)});
    focusRect(Math.min.apply(null,xs)-70,Math.min.apply(null,ys)-70,Math.max.apply(null,xs)+70,Math.max.apply(null,ys)+70,bar.offsetHeight+30)}
  function flyNode(id){var e=BYID[id];if(e)flyTo(e._ax,e._ay,Math.max(k,fitK*2.4))}
  return{root:root,build:build,fit:fit,update:update,focusIsland:focusIsland,flyRoute:flyRoute,flyNode:flyNode};
}
/* Tooltip */
var tip=null;
function showTip(e,ev){tip=$('tip');tip.textContent='';tip.appendChild(h('b',{text:e.name}));tip.appendChild(document.createTextNode(e.kurz));var s=fmtStars(e.stars);if(s)tip.appendChild(h('div',{text:s+(e.signale.length?' · '+e.signale.map(function(x){return SIGT[x]}).join(', '):'')}));tip.hidden=false;moveTip(ev)}
function showTipAt(e,g){var r=g.getBoundingClientRect();showTip(e,{clientX:r.right,clientY:r.top})}
function moveTip(ev){if(!tip)return;var x=ev.clientX+14,y=ev.clientY+14,w=tip.offsetWidth,hh=tip.offsetHeight;if(x+w>innerWidth-8)x=ev.clientX-w-14;if(y+hh>innerHeight-8)y=ev.clientY-hh-14;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px'}
function hideTip(){var t=$('tip');if(t)t.hidden=true}
/* ===== Bausteine im Apple-Stil ===== */
var GL={mods:'M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9zM18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
 dev:'M9 7l-5 5 5 5M15 7l5 5-5 5',design:'M4 20l4.5-1 10-10-3.5-3.5-10 10zM13.5 7l3.5 3.5',
 marketing:'M4 10v4h3l8 4.5v-13L7 10zM18 9.5a3.5 3.5 0 0 1 0 5',texte:'M5 7h14M5 12h14M5 17h9',
 social:'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-5 4V6a1 1 0 0 1 1-1z',video:'M4 7h11v10H4zM15 10.5l5-3v9l-5-3',
 skills:'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',recherche:'M10.5 4.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5',
 security:'M12 3.5l7 3v5.5c0 4.2-2.9 7.2-7 8.5-4.1-1.3-7-4.3-7-8.5V6.5zM9 12l2.2 2.2L15.5 10',visual:'M5 19V11M12 19V5M19 19v-7',
 office:'M7 3.5h7l4 4V20.5H7zM14 3.5v4h4M9.5 12h6M9.5 15.5h6',extra:'M12 4.5l2.3 4.7 5.2.8-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.6 5.2-.8z'};
function svgi(d,sz,sw){return h('svg',{viewBox:'0 0 24 24',width:sz||22,height:sz||22,'aria-hidden':'true'},h('path',{d:d,fill:'none',stroke:'currentColor','stroke-width':sw||2,'stroke-linecap':'round','stroke-linejoin':'round'}))}
function aic(e,size){var z=e.zwecke?e.zwecke[0]:e;var hh=ZW[z].h;return h('span',{class:'aic',style:'--h:'+hh+';--s:'+(size||52)+'px','aria-hidden':'true'},svgi(GL[z],Math.round((size||52)*.5),2))}
var CHEV='M9 6l6 6-6 6';
function lt(t,sub,right){return h('div',{class:'lt'},h('div',null,sub?h('p',{class:'lt-s',text:sub}):null,h('h2',{text:t})),right||null)}
function shelfHead(t,sub,act){return h('div',{class:'shh'},h('div',null,h('h3',{text:t}),sub?h('p',{text:sub}):null),act?h('button',{class:'all',text:'Alle',onclick:act}):null)}
function meta(e){var m=[TYPT[e.typ]];var st=fmtStars(e.stars);if(st)m.push(st.replace(' Sterne',' ★'));m.push(e.status==='gelesen'?'geprüft':'Rangliste');return m.join(' · ')}
function row(e,opt){opt=opt||{};
  var r=h('button',{class:'row'+(opt.cls?' '+opt.cls:''),onclick:function(){openDrawer(e.id)},'aria-label':e.name+'. '+e.kurz},
    opt.rank?h('span',{class:'rank',text:String(opt.rank)}):null,aic(e,opt.size||52),
    h('span',{class:'rt'},h('b',{text:e.name}),h('span',{class:'rs',text:opt.sub||e.kurz}),opt.nometa?null:h('span',{class:'rm',text:meta(e)})),
    opt.btn?h('span',{class:'get',text:'Ansehen'}):h('span',{class:'chev'},svgi(CHEV,16,2.4)));
  return r}
function cardFor(e,why){return row(e,{sub:why||e.kurz})}
function sortFn(){return{stars:function(a,b){return (b.stars||0)-(a.stars||0)},name:function(a,b){return a.name.localeCompare(b.name,'de')},
  neu:function(a,b){return (b.gelesen||'').localeCompare(a.gelesen||'')||(b.release||'').localeCompare(a.release||'')}}[state.sort]}
function segmented(opts,cur,fn,label){var s=h('div',{class:'segc',role:'group','aria-label':label});opts.forEach(function(o){s.appendChild(h('button',{'aria-pressed':String(cur===o[0]),text:o[1],onclick:function(){fn(o[0])}}))});return s}
/* Liste */
function renderList(v){
  var wrap=h('div',{class:'page'});
  var title=state.zweck?ZW[state.zweck].t:state.fav?'Merkliste':state.q?'Suche':'Alle Skills';
  wrap.appendChild(lt(title,state.q?'„'+state.q+'“':null));
  var fl=$('filters');fl.style.display='';wrap.appendChild(fl);
  var sel=h('select',{class:'sortsel','aria-label':'Sortierung',onchange:function(ev){state.sort=ev.target.value;render()}},
    [['stars','Beliebteste'],['neu','Neueste'],['name','A–Z']].map(function(o){return h('option',{value:o[0],selected:state.sort===o[0]||null,text:o[1]})}));
  wrap.appendChild(h('div',{class:'ctrls'},segmented([['alle','Alle'],['neu','Neu'],['aufsteiger','Aufsteiger'],['meistgenutzt','Top']],state.sig,function(x){state.sig=x;render()},'Signal'),
    h('div',{class:'ctrl2'},segmented([['alle','Jede Stufe'],['einfach','Ohne Terminal']],state.level==='terminal'?'alle':state.level,function(x){state.level=x;render()},'Einstieg'),sel)));
  var list=SK.filter(matches).filter(function(e){return state.sig==='alle'||e.signale.indexOf(state.sig)>=0}).filter(function(e){return state.level==='alle'||e.stufe===state.level}).sort(sortFn());
  wrap.appendChild(h('p',{class:'cnt',role:'status',text:list.length+(list.length===1?' Eintrag':' Einträge')}));
  if(!list.length)wrap.appendChild(h('div',{class:'empty'},svgi(GL.recherche,44,1.6),h('h3',{text:'Keine Treffer'}),h('p',{text:'Versuche einen anderen Begriff oder entferne einen Filter.'})));
  else wrap.appendChild(h('div',{class:'group rows2'},list.map(function(e){return row(e)})));
  v.appendChild(wrap)}
/* Start */
function goList(z,sig){state.zweck=z||null;state.sig=sig||'alle';state.q='';$('q').value='';buildChips();setView('liste')}
function showRoute(id){state.route=id;state.zweck=null;buildChips();setView('atlas');setTimeout(function(){if(map)map.flyRoute()},60)}
function shelf(list,opt){var s=h('div',{class:'shelf'+(opt&&opt.rows?' r3':'')});list.forEach(function(e,i){s.appendChild(row(e,{rank:opt&&opt.rank?i+1:null,btn:true,nometa:true,sub:opt&&opt.sub?opt.sub(e):e.kurz}))});return s}
var WT=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'],MO=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
function featureArt(){
  var s='<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fa-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F9D29A"/><stop offset=".5" stop-color="#F09A72"/><stop offset="1" stop-color="#BE5A7C"/></linearGradient>'+
  '<linearGradient id="fa-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient></defs>'+
  '<rect width="400" height="400" fill="url(#fa-sky)"/><circle cx="292" cy="128" r="40" fill="#FFEBC9" opacity=".9"/>'+
  '<path d="M0 262 Q80 226 160 250 T320 238 T400 230 V400 H0Z" fill="#9A4470" opacity=".5"/><path d="M0 300 Q100 268 200 292 T400 282 V400 H0Z" fill="#6A2E62" opacity=".7"/>'+
  '<g transform="translate(88 132)"><rect width="224" height="146" rx="13" fill="url(#fa-win)" stroke="#fff" stroke-opacity=".55"/>'+
  '<circle cx="15" cy="14" r="4" fill="#FF5F57"/><circle cx="28" cy="14" r="4" fill="#FEBC2E"/><circle cx="41" cy="14" r="4" fill="#28C840"/>'+
  '<rect x="12" y="30" width="52" height="104" rx="7" fill="#fff" fill-opacity=".28"/><rect x="74" y="34" width="104" height="13" rx="6.5" fill="#fff" fill-opacity=".9"/>'+
  '<rect x="100" y="55" width="112" height="13" rx="6.5" fill="#FFF4E8"/><rect x="74" y="76" width="82" height="13" rx="6.5" fill="#fff" fill-opacity=".9"/>'+
  '<rect x="74" y="112" width="138" height="22" rx="11" fill="#fff" fill-opacity=".95"/></g></svg>';
  var d=h('div',{class:'f-art','aria-hidden':'true'});d.innerHTML=s;return d}
function MOD_N(){return SK.filter(function(e){return e.zwecke[0]==='mods'}).length}
function renderStart(v){
  var F=SK.filter(function(e){return e.fokus}),wrap=h('div',{class:'page home'});
  var dt=new Date(DATA.stand+'T12:00:00');
  var lg=h('button',{class:'acct','aria-label':'Finder öffnen',onclick:function(){setView('finder')}},h('img',{src:document.querySelector('.logo').src,alt:''}));
  var rd=F.filter(function(e){return e.status==='gelesen'}).length;
  wrap.appendChild(h('section',{class:'hero2'},lg,h('p',{class:'eyebrow',text:WT[dt.getDay()]+', '+dt.getDate()+'. '+MO[dt.getMonth()]}),
    h('h2',null,'Der richtige Claude-Skill. ',h('em',{text:'Sofort gefunden.'})),
    h('p',{class:'lead2',text:'Jeder Eintrag erklärt, wofür er gut ist, was er kann, die Idee dahinter und wie du ihn sicher einrichtest.'}),
    h('div',{class:'stats'},h('span',null,h('b',{text:String(F.length)}),'im Fokus'),h('span',null,h('b',{text:String(rd)}),'selbst geprüft'),
      h('span',null,h('b',{text:String(ROUTES.length)}),'Routen'),h('span',null,h('b',{text:String(MOD_N())}),'Mods & Themes'))));
  /* Feature */
  var MOD=SK.filter(function(e){return e.zwecke[0]==='mods'});
  var feat=h('button',{class:'feature',onclick:function(){goList('mods')}},featureArt(),
    h('div',{class:'f-top'},h('span',{class:'f-kick',text:'Neu in Claude Code'}),h('span',{class:'f-title',text:'Mods & Themes'})),
    h('div',{class:'f-bot'},h('span',{text:'Gib Claude deinen eigenen Look: bewegte Hintergründe, eigene Farben, Anzeigen für Limits und Kosten.'}),h('span',{class:'f-n',text:MOD.length+' Einträge'})));
  var side=h('div',{class:'fside'},
    h('button',{class:'mini',onclick:function(){showRoute('claude-aufpimpen')}},h('span',{class:'f-kick',text:'Route'}),h('b',{text:'Claude Code aufpimpen'}),h('span',{text:'In fünf Schritten zum eigenen Look'}),h('span',{class:'stack'},ROUTES.filter(function(r){return r.id==='claude-aufpimpen'})[0].schritte.map(function(s){return aic(BYID[s.skill],36)}))),
    h('button',{class:'mini',onclick:function(){setView('finder')}},h('span',{class:'f-kick',text:'Finder'}),h('b',{text:'Welcher Skill passt zu mir?'}),h('span',{text:'Zwei Fragen, drei Vorschläge'}),h('span',{class:'stack'},['marketing','social','design','video'].map(function(z){return aic(z,36)}))));
  wrap.appendChild(h('div',{class:'fgrid'},feat,side));
  /* Schnellstart */
  var qs=h('div',{class:'quick'});[['marketing','Shop & SEO'],['social','LinkedIn'],['design','Website'],['video','Video'],['office','Office']].forEach(function(g){
    qs.appendChild(h('button',{onclick:function(){state.finder={step:2,goal:g[0],level:'terminal'};setView('finder')}},aic(g[0],22),h('span',{text:g[1]})))});
  wrap.appendChild(qs);
  /* Regale */
  var FR=F.filter(function(e){return e.gelesen===DATA.stand&&e.zwecke[0]!=='mods'}).sort(function(a,b){return (b.stars||0)-(a.stars||0)});
  if(FR.length){wrap.appendChild(shelfHead('Frisch eingetroffen','Diese Woche aufgenommen, README gelesen',function(){state.sort='neu';goList(null,'neu')}));wrap.appendChild(shelf(FR,{rows:true,sub:function(e){return ZW[e.zwecke[0]].t+(e.stars!=null?' · '+fmtStars(e.stars):'')}}))}
  var top=F.filter(function(e){return e.stars!=null&&e.zwecke[0]!=='mods'}).sort(function(a,b){return b.stars-a.stars}).slice(0,9);
  wrap.appendChild(shelfHead('Am beliebtesten','Nach GitHub-Sternen',function(){state.sort='stars';goList(null)}));
  wrap.appendChild(shelf(top,{rows:true,rank:true,sub:function(e){return fmtStars(e.stars)+' · '+ZW[e.zwecke[0]].t}}));
  var ups=F.filter(function(e){return e.signale.indexOf('aufsteiger')>=0}).sort(function(a,b){return ((b.wachstum||{}).wert||0)-((a.wachstum||{}).wert||0)}).slice(0,9);
  if(ups.length){wrap.appendChild(shelfHead('Im Kommen','Schnell wachsend in den Ranglisten',function(){goList(null,'aufsteiger')}));wrap.appendChild(shelf(ups,{rows:true,sub:function(e){var g=e.wachstum;return g?'+'+g.wert.toLocaleString('de-DE')+' '+(g.einheit==='Stars'?'Sterne':'Forks')+' pro Woche':ZW[e.zwecke[0]].t}}))}
  /* Routen */
  wrap.appendChild(shelfHead('Routen','Fertige Abfolgen für ein Ziel',function(){setView('routen')}));
  var rr=h('div',{class:'rshelf'});
  ROUTES.forEach(function(r){rr.appendChild(h('button',{class:'rcard2',onclick:function(){showRoute(r.id)}},h('span',{class:'stack big'},r.schritte.slice(0,5).map(function(s){return aic(BYID[s.skill],44)})),
    h('b',{text:r.titel}),h('span',{text:r.ziel}),h('span',{class:'rn2',text:r.schritte.length+' Schritte'})))});
  wrap.appendChild(rr);
  /* Bereiche */
  wrap.appendChild(shelfHead('Bereiche','Tippe auf einen Bereich für alle Einträge darin',function(){setView('atlas')}));
  var tl=h('div',{class:'tiles'});
  ORDER.forEach(function(z){var L=F.filter(function(e){return e.zwecke.indexOf(z)>=0}).sort(function(a,b){return (b.stars||0)-(a.stars||0)});if(!L.length)return;
    var wd=['mods','dev','design'].indexOf(z)>=0;tl.appendChild(h('button',{class:'tile'+(wd?' w2':''),style:'--h:'+ZW[z].h,onclick:function(){goList(z)}},h('span',{class:'tt'},aic(z,40),h('span',{class:'tn',text:String(L.length)})),
      h('h4',{text:ZW[z].t}),h('p',{text:ZW[z].f}),h('span',{class:'tbar'},L.slice(0,8).map(function(e){return h('i',{style:'flex:'+Math.max(.6,(e.stars||1))})}))))});
  wrap.appendChild(tl);
  v.appendChild(wrap)}
/* Routen */
function renderRoutes(v){
  var wrap=h('div',{class:'page'});wrap.appendChild(lt('Routen','Empfohlene Reihenfolgen'));
  var g=h('div',{class:'rgrid'});
  ROUTES.forEach(function(r){
    var gr=h('div',{class:'group'});
    r.schritte.forEach(function(s,i){var e=BYID[s.skill];gr.appendChild(row(e,{rank:i+1,size:40,sub:s.hinweis,nometa:true}))});
    g.appendChild(h('section',{class:'rsec'},h('div',{class:'rsh'},h('div',null,h('h3',{text:r.titel}),h('p',{text:r.ziel})),h('button',{class:'tbtn',text:'Karte',onclick:function(){showRoute(r.id)}})),gr))});
  wrap.appendChild(g);v.appendChild(wrap)}
/* Finder */
function score(e,goal){var s=0;if(e.zwecke[0]===goal)s+=40;else if(e.zwecke.indexOf(goal)>=0)s+=22;
  s+=Math.log10((e.stars||1)+1)*12;if(e.status==='gelesen')s+=8;if(e.signale.length)s+=4;if(e.typ==='skill')s+=5;if(e.typ==='werkzeug')s-=15;return s}
function renderFinder(v){
  var f=state.finder,wrap=h('div',{class:'page narrow'});
  if(f.step===0){
    wrap.appendChild(lt('Finder','Schritt 1 von 2'));wrap.appendChild(h('p',{class:'intro',text:'Was möchtest du erreichen?'}));
    var g=h('div',{class:'group'});ORDER.forEach(function(z){if(!SK.some(function(e){return e.fokus&&e.zwecke.indexOf(z)>=0}))return;
      g.appendChild(h('button',{class:'row set',onclick:function(){f.goal=z;f.step=1;render()}},aic(z,36),h('span',{class:'rt'},h('b',{text:ZW[z].t}),h('span',{class:'rs',text:ZW[z].f})),h('span',{class:'chev'},svgi(CHEV,16,2.4))))});
    wrap.appendChild(g)}
  else if(f.step===1){
    wrap.appendChild(lt('Finder','Schritt 2 von 2',h('button',{class:'tbtn',text:'Zurück',onclick:function(){f.step=0;render()}})));wrap.appendChild(h('p',{class:'intro',text:'Wie arbeitest du mit Claude?'}));
    var g2=h('div',{class:'group'});
    [['einfach','In der Claude-App','Claude.ai oder Claude Desktop, ohne Terminal'],['terminal','Mit Claude Code','Installation per Befehl ist kein Problem']].forEach(function(o){
      g2.appendChild(h('button',{class:'row set',onclick:function(){f.level=o[0];f.step=2;render()}},h('span',{class:'aic',style:'--h:'+(o[0]==='einfach'?28:225)+';--s:36px'},svgi(o[0]==='einfach'?'M5 5h14v11H9l-4 3z':'M5 6l5 5-5 5M12 18h7',18,2)),h('span',{class:'rt'},h('b',{text:o[1]}),h('span',{class:'rs',text:o[2]})),h('span',{class:'chev'},svgi(CHEV,16,2.4))))});
    wrap.appendChild(g2)}
  else{
    var pool=SK.filter(function(e){return e.fokus&&e.zwecke.indexOf(f.goal)>=0});
    var pref=pool.filter(function(e){return f.level==='terminal'||e.stufe==='einfach'});
    var arr=(pref.length>=3?pref:pool).slice().sort(function(a,b){return score(b,f.goal)-score(a,f.goal)}).slice(0,3);
    wrap.appendChild(lt(ZW[f.goal].t,'Deine Empfehlung',h('button',{class:'tbtn',text:'Neu starten',onclick:function(){f.step=0;render()}})));
    if(pref.length<3&&f.level==='einfach')wrap.appendChild(h('p',{class:'intro small',text:'Ohne Terminal gibt es hier zu wenig. Diese drei passen inhaltlich am besten, brauchen aber meist Claude Code.'}));
    var g3=h('div',{class:'group'});arr.forEach(function(e,i){g3.appendChild(row(e,{rank:i+1,sub:e.gutFuer||e.kurz}))});wrap.appendChild(g3);
    var rts=ROUTES.filter(function(r){return arr.some(function(e){return r.schritte.some(function(s){return s.skill===e.id})})});
    if(rts.length)wrap.appendChild(h('button',{class:'wide',onclick:function(){showRoute(rts[0].id)}},'Passende Route: '+rts[0].titel))}
  v.appendChild(wrap)}
/* Detail */
var lastFocus=null,dtab=0;
var DTABS=['Was es kann','Idee','Einrichten','Prüfung'];
function openDrawer(id){var e=BYID[id];if(!e)return;lastFocus=document.activeElement;state.sel=id;dtab=0;hideTip();drawDrawer(e);$('drawer').hidden=false;$('scrim').hidden=false;document.body.classList.add('noscroll');
  if(map)map.update();syncHash();var c=$('drawer').querySelector('.xbtn');if(c)c.focus({preventScroll:true})}
function closeDrawer(){$('drawer').hidden=true;$('scrim').hidden=true;document.body.classList.remove('noscroll');state.sel=null;if(map)map.update();syncHash();if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}}
function drawFavState(){var b=$('drawer').querySelector('.favd');if(b)b.setAttribute('aria-pressed',String(favs.indexOf(state.sel)>=0))}
function copy(text,btn){var done=function(){btn.textContent='Kopiert';setTimeout(function(){btn.textContent='Kopieren'},1500)};
  try{navigator.clipboard.writeText(text).then(done,function(){fallback()})}catch(e){fallback()}
  function fallback(){var t=h('textarea',{style:'position:fixed;opacity:0'});t.value=text;document.body.appendChild(t);t.select();try{document.execCommand('copy');done()}catch(e){}document.body.removeChild(t)}}
function code(t){var pre=h('div',{class:'code'},h('code',{text:t}),h('button',{type:'button',text:'Kopieren',onclick:function(ev){copy(t,ev.target)}}));return pre}
var BM='M7 4h10v16l-5-3.5L7 20z';
function drawDrawer(e){
  var d=$('drawer');d.textContent='';var u=link(e);
  var grab=h('div',{class:'grab','aria-hidden':'true'},h('i'));
  var top=h('div',{class:'dtop'},h('button',{class:'xbtn','aria-label':'Schließen',onclick:closeDrawer},svgi('M6 6l12 12M18 6L6 18',16,2.6)));
  var head=h('div',{class:'phead'},aic(e,104),h('div',{class:'pmeta'},h('h2',{id:'dTitle',text:e.name}),h('p',{text:ZW[e.zwecke[0]].t+(e.zwecke.length>1?' · '+ZW[e.zwecke[1]].t:'')}),
    h('div',{class:'pacts'},u?h('a',{class:'getbig',href:u,target:'_blank',rel:'noopener noreferrer',text:'GitHub'}):null,
      h('button',{class:'favd','aria-pressed':String(favs.indexOf(e.id)>=0),'aria-label':'Merken',onclick:function(){toggleFav(e.id)}},svgi(BM,20,2)))));
  var info=h('div',{class:'info'});
  function cell(a,b,c){info.appendChild(h('div',null,h('span',{class:'i1',text:a}),h('b',{text:b}),h('span',{class:'i3',text:c})))}
  cell('Sterne',e.stars!=null?fmtStars(e.stars).replace(' Sterne',''):'–',e.stars!=null?'GitHub':'unbekannt');
  cell('Art',TYPT[e.typ],e.fokus?'im Fokus':'Randfall');
  cell('Geprüft',e.status==='gelesen'?'README':'Liste',e.gelesen?fmtDate(e.gelesen):'nicht gelesen');
  cell('Einstieg',e.stufe==='einfach'?'App':'Code',e.stufe==='einfach'?'ohne Terminal':'mit Terminal');
  cell('Lizenz',e.lizenz||'–',e.lizenz?'Open Source':'nicht erfasst');
  var desc=h('p',{class:'pdesc',text:e.kurz});
  var tabs=segmented(DTABS.map(function(t,i){return [i,t]}),dtab,function(i){dtab=i;drawDrawer(e);var b=$('drawer').querySelectorAll('.segc button')[i];if(b)b.focus({preventScroll:true})},'Bereiche');
  tabs.classList.add('dseg');
  var body=h('div',{class:'dbody'});
  function H(t){body.appendChild(h('h4',{text:t}))}
  if(dtab===0){
    H('Wofür es gut ist');body.appendChild(h('p',{text:e.gutFuer||e.kurz}));
    H('So funktioniert es');body.appendChild(h('p',{text:e.erklaerung}));
    if(e.kann.length){H('Was es kann');body.appendChild(h('ul',{class:'checks'},e.kann.map(function(x){return h('li',null,svgi('M5 12.5l4.5 4.5L19 7.5',18,2.4),h('span',{text:x}))})))}
    if(e.beispiel){H('Beispiel');body.appendChild(h('div',{class:'ex'},h('p',{text:e.beispiel}),h('small',{text:'Vorschlag von Claski, nicht aus der README.'})))}
    if(e.enthaelt&&e.enthaelt.length){H('Enthalten');var gg=h('div',{class:'group'});e.enthaelt.forEach(function(x){gg.appendChild(h('details',{class:'drow'},h('summary',null,h('span',{text:x.name}),svgi(CHEV,14,2.4)),h('p',{text:x.text})))});body.appendChild(gg)}
    if(!e.fokus&&e.grund)body.appendChild(h('div',{class:'note',text:e.grund}));
  }else if(dtab===1){
    body.appendChild(h('blockquote',{class:'idea',text:e.idee}));
    H('Einordnung');body.appendChild(h('p',{text:TYPE_INFO[e.typ]}));
  }else if(dtab===2){
    H('Du brauchst');body.appendChild(h('p',{text:e.braucht||'Keine Angabe'}));
    H('Installation');
    if(e.installation.length)e.installation.forEach(function(t){body.appendChild(/^(\/|npx|pip|npm|git|curl|claude )/.test(t)?code(t):h('p',{text:t}))});
    else body.appendChild(h('p',{text:'Keine Schritte erfasst. Sieh auf der GitHub-Seite nach.'}));
    body.appendChild(h('div',{class:'note',text:'Lies Befehle und Skill-Dateien, bevor du sie ausführst. Skills und Mods können Code auf deinem Rechner starten.'}));
  }else{
    var gg2=h('div',{class:'group'});function fr(a,b){if(b)gg2.appendChild(h('div',{class:'row kv'},h('span',{text:a}),h('b',{text:b})))}
    fr('Sterne',fmtStars(e.stars)||'unbekannt');
    if(e.wachstum)fr('Zuwachs','+'+e.wachstum.wert.toLocaleString('de-DE')+' '+e.wachstum.einheit+' pro Woche');
    fr('Signale',e.signale.map(function(x){return SIGT[x]}).join(', '));fr('Lizenz',e.lizenz||'nicht erfasst');fr('Version',fmtDate(e.release));
    fr('Geprüft',e.status==='gelesen'?'README gelesen'+(e.gelesen?' am '+fmtDate(e.gelesen):''):'nur aus Ranglisten');
    body.appendChild(gg2);
    if(e.hinweise.length){H('Vorsicht');e.hinweise.forEach(function(x){body.appendChild(h('div',{class:'note',text:x}))})}
    if(e.mehr.length){H('Mehr');var gg3=h('div',{class:'group'});e.mehr.forEach(function(m){gg3.appendChild(h('details',{class:'drow'},h('summary',null,h('span',{text:m.titel}),svgi(CHEV,14,2.4)),h('p',{text:m.text})))});body.appendChild(gg3)}
    body.appendChild(h('p',{class:'fine',text:'Zahlen sind Momentaufnahmen und ändern sich laufend.'}));
  }
  var sc=h('div',{class:'dscroll'},head,info,desc,tabs,body);
  d.appendChild(grab);d.appendChild(top);d.appendChild(sc);
  var y0=null,dy=0;
  [grab,top].forEach(function(el){el.addEventListener('pointerdown',function(ev){if(innerWidth>820||ev.target.closest('button'))return;y0=ev.clientY;dy=0;d.style.transition='none';try{el.setPointerCapture(ev.pointerId)}catch(x){}});
    el.addEventListener('pointermove',function(ev){if(y0==null)return;dy=Math.max(0,ev.clientY-y0);d.style.transform='translateY('+dy+'px)'});
    el.addEventListener('pointerup',function(){if(y0==null)return;y0=null;d.style.transition='';d.style.transform='';if(dy>110)closeDrawer()});
    el.addEventListener('pointercancel',function(){y0=null;d.style.transition='';d.style.transform=''})})}
/* Hash, Theme, Start */
function syncHash(){var p=[];p.push('ansicht='+state.view);if(state.sel)p.push('skill='+encodeURIComponent(state.sel));try{history.replaceState(null,'','#'+p.join('&'))}catch(e){}}
function readHash(){var o={};location.hash.replace(/^#/,'').split('&').forEach(function(p){var s=p.split('=');if(s[0])o[s[0]]=decodeURIComponent(s[1]||'')});return o}
function theme(){var t=store('claski.theme')||'auto';var r=document.documentElement;if(t==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',t);
  var p=$('themeIco');p.setAttribute('d',t==='dark'?'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z':t==='light'?'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4':'M12 3a9 9 0 1 0 0 18z');
  p.setAttribute('fill',t==='light'?'none':'currentColor');$('themeBtn').setAttribute('aria-label','Erscheinungsbild: '+(t==='dark'?'Dunkel':t==='light'?'Hell':'Automatisch'))}
$('themeBtn').addEventListener('click',function(){var t=store('claski.theme')||'auto';store('claski.theme',t==='auto'?'dark':t==='dark'?'light':'auto');theme()});
$('q').addEventListener('input',function(ev){state.q=ev.target.value;if(state.q&&state.view!=='liste'&&state.view!=='atlas'){setView('liste');$('q').focus()}else render(true)});
$('favBtn').addEventListener('click',function(){state.fav=!state.fav;updateFavBtn();render(true)});
$('tool').addEventListener('change',function(ev){state.tool=ev.target.checked;buildChips();render(true)});
$('scrim').addEventListener('click',closeDrawer);
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&!$('drawer').hidden)closeDrawer();
  if(ev.key==='Tab'&&!$('drawer').hidden){var f=[].slice.call($('drawer').querySelectorAll('button,a[href],summary,[tabindex="0"]'));if(!f.length)return;var a=document.activeElement,i=f.indexOf(a);
    if(ev.shiftKey&&(i<=0)){ev.preventDefault();f[f.length-1].focus()}else if(!ev.shiftKey&&(i===f.length-1||i<0)){ev.preventDefault();f[0].focus()}}});
window.addEventListener('hashchange',function(){var o=readHash();if(o.skill&&BYID[o.skill]&&state.sel!==o.skill)openDrawer(o.skill)});
(function init(){
  var nf2=SK.filter(function(e){return !e.fokus}).length;$('toolN').textContent=nf2;
  $('meta').textContent='Stand '+fmtDate(DATA.stand)+' · '+SK.length+' Einträge, davon '+SK.filter(function(e){return e.fokus}).length+' im Fokus · '+SK.filter(function(e){return e.status==='gelesen'}).length+' mit gelesener README';
  if(DATA.repoUrl&&/^https:\/\//.test(DATA.repoUrl))$('repoLink').href=DATA.repoUrl+'/issues/new/choose';else $('repoLink').removeAttribute('href');
  theme();updateFavBtn();buildTabs();buildChips();
  var o=readHash();if(['start','atlas','liste','routen','finder'].indexOf(o.ansicht)>=0)state.view=o.ansicht;
  $('filters').style.display=(state.view==='routen'||state.view==='finder'||state.view==='start')?'none':'';
  render();if(o.skill&&BYID[o.skill])openDrawer(o.skill);
  window.__sk={state:state,SK:SK};
})();
})();
