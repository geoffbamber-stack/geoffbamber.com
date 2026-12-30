// The price of a brick: value checker, Brick Index, charts and game.
// Data and fitted price models are in bricks-data.js.
(function(){
  'use strict';
  var D=window.BRICKS;
  if(!D)return;
  var $=function(id){return document.getElementById(id);};
  var CUR={UK:'£',US:'$',DE:'€',CA:'C$'},NAME={UK:'United Kingdom',US:'United States',DE:'Germany',CA:'Canada'};
  var COL={UK:5,US:6,DE:7,CA:8},VAT={UK:1.2,US:1,DE:1.19,CA:1};
  var INK='#231A1A',MUTED='#5E5654',LINE='#DCD4CB',OX='#5C1A1F',ROSE='#A8766B',TEAL='#2F5D62';
  var UKPAY=D.box.filter(function(b){return b.n==='United Kingdom';})[0].nh;

  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';';});}
  function money(v,c){return(CUR[c]||c)+v.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function whole(v,c){var n=Math.round(v);return(n<0?'−':'')+CUR[c]+Math.abs(n).toLocaleString('en-GB');}
  function pct(v){var n=Math.round(v);return(n<0?'−':'+')+Math.abs(n)+'%';}
  function hm(m){m=Math.round(m);var h=Math.floor(m/60);return h?h+'h'+(m%60?' '+(m%60)+'m':''):m+'m';}
  function clock(m){var t=540+Math.round(m),h=Math.floor(t/60),n=t%60;return(h>12?h-12:h)+'.'+(n<10?'0':'')+n+(h>=12?'pm':'am');}
  function hours(x){return x<10?(Math.round(x*10)/10)+' hours':Math.round(x)+' hours';}
  function themeOf(s){return D.themes[s[2]];}

  /* ---------- Price model ---------- */
  function base(c,pieces,year){
    var m=D.models[c],lp=Math.log(pieces),y=m.y[year];
    if(y===undefined)y=year<=2018?0:m.y[Math.max.apply(null,Object.keys(m.y).map(Number))];
    return Math.exp(m.b[0]+m.b[1]*lp+m.b[2]*lp*lp+y);
  }
  function rank(c,price,pieces,year){
    var r=Math.log(price/base(c,pieces,year)),q=D.models[c].q,i=0;
    if(r<=q[0])return 0;
    while(i<q.length-1&&r>q[i+1])i++;
    if(i>=q.length-1)return 100;
    return Math.round(2*(i+(r-q[i])/((q[i+1]-q[i])||1)));
  }

  /* ---------- Checker ---------- */
  var current=null,mode='find';
  function verdictWord(p){
    return p<20?'An absolute steal':p<40?'Good value':p<=60?'Fair enough':p<=80?'A bit steep':'Eye-watering';
  }
  function render(){
    var c=$('country').value,out=$('verdict'),pieces,price,year,theme,title,s=null;
    $('own-cur').textContent=CUR[c];
    if(mode==='find'){
      s=current;pieces=s[4];price=s[COL[c]];year=s[3];theme=D.themeKeys[s[2]];
      title=esc(s[1])+' · '+esc(themeOf(s))+' '+esc(s[0])+' · '+s[3];
      if(!price){out.innerHTML='<p class="v-set">'+title+'</p><p class="v-line">No price is available for this set in this country. Choose another country.</p>';return;}
    }else{
      pieces=+$('own-pieces').value;price=+$('own-price').value;theme=$('own-theme').value;year=2026;title='Your set';
      if(!(pieces>=100&&pieces<=12500)||!(price>0)){out.innerHTML='<p class="v-line">Enter between 100 and 12,500 pieces and a price above zero.</p>';return;}
    }
    var b=base(c,pieces,year),t=D.models[c].t[theme]||0,th=b*(Math.exp(t)-1),rest=price-b-th,p=rank(c,price,pieces,year);
    var ppp=price/pieces*100,unit={UK:'p',US:'¢',DE:'c',CA:'¢'}[c];
    var h='<p class="v-set">'+title+'</p><h3 class="v-head">'+verdictWord(p)+'</h3>'+
      '<p class="v-line">'+money(price,c)+' for '+pieces.toLocaleString('en-GB')+' pieces is '+ppp.toFixed(1)+unit+' each. After adjusting for size and year it is '+
      (p>=50?'dearer than '+Math.min(p,99)+'% of sets.':'cheaper than '+Math.min(100-p,99)+'% of sets.')+'</p>'+
      '<div class="track" role="img" aria-label="Position '+p+' out of 100 from cheapest to dearest"><i style="left:'+Math.max(1,Math.min(99,p))+'%"></i></div><div class="track-ends"><span>Cheapest</span><span>Typical</span><span>Dearest</span></div>';
    h+='<table class="tbl"><tbody><tr><td>In-house set of this size</td><td>'+whole(b,c)+'</td></tr>';
    if(t)h+='<tr><td>'+esc(D.themes[D.themeKeys.indexOf(theme)])+(th<0?' discount':' premium')+'</td><td>'+(th>=0?'+':'')+whole(th,c)+'</td></tr>';
    h+='<tr><td>The bit I can’t explain</td><td>'+(Math.round(rest)>0?'+':'')+whole(rest,c)+'</td></tr><tr class="sum"><td>Price</td><td>'+money(price,c)+'</td></tr></tbody></table>';
    if(s){
      var rows=['UK','US','DE','CA'].filter(function(k){return s[COL[k]];}).map(function(k){var g=s[COL[k]]*D.fx[k];return{k:k,l:s[COL[k]],g:g,x:g/VAT[k]};});
      var lo=Math.min.apply(null,rows.map(function(r){return r.g;}));
      h+='<table class="tbl"><thead><tr><th>Country</th><th>List price</th><th>In pounds</th><th>Before VAT</th></tr></thead><tbody>'+rows.map(function(r){
        return'<tr'+(r.g===lo?' class="best"':'')+'><td>'+NAME[r.k]+'</td><td>'+money(r.l,r.k)+'</td><td>'+money(r.g,'UK')+'</td><td>'+money(r.x,'UK')+'</td></tr>';}).join('')+'</tbody></table>'+
        '<p class="small">Rates for 30 December 2026. US and Canadian prices exclude sales tax.</p>'+
        '<p class="small">The average full-time British worker earns this set in about '+hours(s[5]/UKPAY)+' after tax.'+(s[5]/UKPAY>=12?' That is about '+Math.round(s[5]/UKPAY/8.1)+' days at the office.':'')+'</p>';
    }
    out.innerHTML=h;
  }
  function choose(s){current=s;$('q').value='';closeList();render();}
  // Sets outside the analysis (released before 2018) that people can still look up.
  var LOOK=D.sets.concat(D.extra||[]);
  function byNum(n){return LOOK.filter(function(s){return s[0]===n;})[0];}

  var list=$('q-list'),q=$('q'),hits=[],act=-1;
  function closeList(){list.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant');act=-1;}
  function fold(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'.\-]/g,'');}
  var index=LOOK.map(function(s){return fold(s[0]+' '+s[1]+' '+themeOf(s));});
  function search(){
    var w=fold(q.value.trim()).split(/\s+/).filter(Boolean);
    if(!w.length){closeList();return;}
    hits=[];
    for(var i=0;i<LOOK.length;i++)if(w.every(function(x){return index[i].indexOf(x)>-1;}))hits.push(LOOK[i]);
    hits.sort(function(a,b){return b[4]-a[4];});
    hits=hits.slice(0,12);
    list.innerHTML=hits.length?hits.map(function(s,i){return'<li role="option" id="o'+i+'" data-i="'+i+'" aria-selected="false">'+esc(s[1])+'<small>'+esc(themeOf(s))+' '+esc(s[0])+' · '+s[3]+' · '+s[4].toLocaleString('en-GB')+' pieces</small></li>';}).join(''):'<li role="option" aria-disabled="true">No match. Use “Enter the details” instead.</li>';
    list.hidden=false;q.setAttribute('aria-expanded','true');act=-1;
  }
  function mark(n){
    if(!hits.length||list.hidden)return;
    act=(n+hits.length)%hits.length;
    [].forEach.call(list.children,function(li,i){li.setAttribute('aria-selected',i===act?'true':'false');if(i===act)li.scrollIntoView({block:'nearest'});});
    q.setAttribute('aria-activedescendant','o'+act);
  }
  q.addEventListener('input',search);
  q.addEventListener('focus',function(){if(q.value)search();});
  q.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'){e.preventDefault();mark(act+1);}
    else if(e.key==='ArrowUp'){e.preventDefault();mark(act-1);}
    else if(e.key==='Enter'&&!list.hidden&&hits.length){e.preventDefault();choose(hits[Math.max(act,0)]);}
    else if(e.key==='Escape')closeList();
  });
  list.addEventListener('mousedown',function(e){e.preventDefault();});
  list.addEventListener('click',function(e){var li=e.target.closest('li');if(li&&li.dataset.i)choose(hits[+li.dataset.i]);});
  document.addEventListener('click',function(e){if(!e.target.closest('.combo'))closeList();});

  [['10307','Eiffel Tower'],['21065','Sagrada Família'],['71043','Hogwarts Castle'],['75192','Millennium Falcon'],['75419','Death Star']].forEach(function(p){
    var s=byNum(p[0]);if(!s)return;
    var b=document.createElement('button');b.type='button';b.textContent=p[1];b.addEventListener('click',function(){choose(s);});$('picks').appendChild(b);
  });
  $('own-theme').innerHTML=D.themeKeys.map(function(k,i){return'<option value="'+esc(k)+'"'+(k==='Star Wars'?' selected':'')+'>'+esc(D.themes[i])+'</option>';}).join('');
  function setMode(m){
    mode=m;$('pane-find').hidden=m!=='find';$('pane-own').hidden=m==='find';
    $('mode-find').setAttribute('aria-pressed',String(m==='find'));$('mode-own').setAttribute('aria-pressed',String(m!=='find'));render();
  }
  $('mode-find').addEventListener('click',function(){setMode('find');});
  $('mode-own').addEventListener('click',function(){setMode('own');});
  ['own-pieces','own-price','own-theme','country'].forEach(function(i){$(i).addEventListener('input',render);});
  current=byNum('10307')||D.sets[0];render();

  /* ---------- Brick Index ---------- */
  function boxes(k){
    var r=D.box.slice().sort(function(a,b){return a[k]-b[k]||b.nh-a.nh||a.n.localeCompare(b.n);}),max=r[r.length-1][k];
    $('box-bars').innerHTML=r.map(function(b){
      return'<div class="bar'+(b.n==='United Kingdom'?' on':'')+'"><b>'+esc(b.n)+(b.n==='Canada'&&k!=='g'?'*':'')+'</b><span style="width:'+(b[k]/max*100).toFixed(1)+'%"></span><em>'+(k==='g'?money(b.g,'UK'):hm(b[k]))+'</em></div>';}).join('')+
      (k==='g'?'':'<p class="small" style="color:var(--muted-light)">* Canada assumes a 40-hour week. US and Canadian prices exclude sales tax.</p>');
  }
  [].forEach.call(document.querySelectorAll('[data-box]'),function(b){b.addEventListener('click',function(){
    [].forEach.call(document.querySelectorAll('[data-box]'),function(x){x.setAttribute('aria-pressed',String(x===b));});boxes(b.dataset.box);});});
  boxes('m');
  function me(){
    var p=+$('me-pay').value,h=+$('me-hrs').value,o=$('me-out');
    if(!(p>0&&h>0)){o.textContent='Enter your pay and hours.';return;}
    var gb=D.box.filter(function(b){return b.n==='United Kingdom';})[0],m=gb.g/(p/(h*52))*60;
    var near=D.box.slice().sort(function(a,b){return Math.abs(a.m-m)-Math.abs(b.m-m);})[0];
    o.textContent='You earn the £17.99 set in '+hm(m)+'. '+(m<=480?'Start at 9am and the bricks are yours by '+clock(m)+'. ':'Pack a lunch. ')+'The closest national average is '+near.n+' at '+hm(near.m)+'.';
  }
  $('me-pay').addEventListener('input',me);$('me-hrs').addEventListener('input',me);me();

  /* ---------- Charts ---------- */
  $('prem-key').innerHTML=[['United Kingdom',OX],['United States',ROSE],['Germany',TEAL]].map(function(k){return'<span><i style="background:'+k[1]+'"></i>'+k[0]+'</span>';}).join('');
  function premChart(){
    var W=$('prem').clientWidth;if(!W)return;
    var L=W<460?130:178,R=12,rh=34,H=D.prem.length*rh+34,x=function(v){return L+(v+20)/80*(W-L-R);},s='';
    [-20,0,20,40,60].forEach(function(t){s+='<line x1="'+x(t)+'" x2="'+x(t)+'" y1="0" y2="'+(H-28)+'" stroke="'+(t?LINE:MUTED)+'"/><text x="'+x(t)+'" y="'+(H-8)+'" font-size="13" fill="'+MUTED+'" text-anchor="'+(t===60?'end':'middle')+'">'+(W<460&&t===40?'':t?pct(t):'Par')+'</text>';});
    D.prem.forEach(function(p,i){
      var y=i*rh+rh/2,lab=p[0]==='Icons (licensed)'?(W<460?'Icons (licensed)':'Icons (film, TV, games)'):p[1],v=[p[2],p[3],p[4]];
      s+='<text x="0" y="'+(y+5)+'" font-size="14" fill="'+INK+'">'+esc(lab)+'</text><line x1="'+x(Math.min.apply(null,v))+'" x2="'+x(Math.max.apply(null,v))+'" y1="'+y+'" y2="'+y+'" stroke="#C9BDB2" stroke-width="3"/>';
      [[p[4],TEAL],[p[3],ROSE],[p[2],OX]].forEach(function(d){s+='<circle cx="'+x(d[0])+'" cy="'+y+'" r="6" fill="'+d[1]+'" stroke="#FBF9F6" stroke-width="1.5"/>';});
      s+='<rect x="0" y="'+(y-rh/2)+'" width="'+W+'" height="'+rh+'" fill="transparent"><title>'+esc(p[1])+': UK '+pct(p[2])+', US '+pct(p[3])+', Germany '+pct(p[4])+'</title></rect>';
    });
    $('prem').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" height="'+H+'" role="img" aria-label="Theme premiums in the UK, US and Germany. Figures are in the table below.">'+s+'</svg>';
  }
  $('prem-table').innerHTML='<table class="tbl"><thead><tr><th>Theme</th><th>UK</th><th>US</th><th>Germany</th><th>UK margin (95%)</th><th>Sets</th></tr></thead><tbody>'+D.prem.map(function(p){
    return'<tr><td>'+esc(p[1])+'</td><td>'+pct(p[2])+'</td><td>'+pct(p[3])+'</td><td>'+pct(p[4])+'</td><td>'+(p[7]<5?'Too few sets':pct(p[5])+' to '+pct(p[6]))+'</td><td>'+p[7]+'</td></tr>';}).join('')+'</tbody></table>';

  var pts=[],TOP=30;
  $('hl').innerHTML=D.themeKeys.map(function(k,i){return'<option value="'+i+'"'+(k==='Star Wars'?' selected':'')+'>'+esc(D.themes[i])+'</option>';}).join('');
  function sizeChart(){
    var W=$('size').clientWidth;if(!W)return;
    var H=Math.min(400,Math.max(300,W*.7)),L=34,R=8,T=8,B=44,a=Math.log(95),z=Math.log(13000),hl=+$('hl').value;
    var x=function(p){return L+(Math.log(p)-a)/(z-a)*(W-L-R);},y=function(v){return T+(1-v/TOP)*(H-T-B);},s='',front='';
    [0,10,20,30].forEach(function(t){s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(t)+'" y2="'+y(t)+'" stroke="'+LINE+'"/><text x="0" y="'+(y(t)+4)+'" font-size="13" fill="'+MUTED+'">'+t+'p</text>';});
    [100,500,2000,10000].forEach(function(t){s+='<text x="'+x(t)+'" y="'+(H-B+20)+'" font-size="13" fill="'+MUTED+'" text-anchor="middle">'+t.toLocaleString('en-GB')+'</text>';});
    s+='<text x="'+(L+(W-L-R)/2)+'" y="'+(H-4)+'" font-size="13" fill="'+MUTED+'" text-anchor="middle">Pieces in the set</text>';
    pts=[];
    D.sets.forEach(function(d){
      var v=d[5]/d[4]*100;if(v>TOP)return;
      var on=d[2]===hl,cx=x(d[4]),cy=y(v),c='<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="'+(on?4.5:2.2)+'" fill="'+(on?OX:'#C4B8AD')+'"'+(on?' stroke="#FBF9F6"':' opacity=".7"')+'/>';
      pts.push([cx,cy,d,on]);if(on)front+=c;else s+=c;
    });
    s+=front+'<polyline fill="none" stroke="#FBF9F6" stroke-width="6" points="'+line()+'"/><polyline fill="none" stroke="'+TEAL+'" stroke-width="3" points="'+line()+'"/><circle id="ring" r="8" fill="none" stroke="'+INK+'" stroke-width="2" cx="0" cy="0" visibility="hidden"/>';
    function line(){return D.med.map(function(m){return x(m[3]).toFixed(1)+','+y(m[2]).toFixed(1);}).join(' ');}
    $('size').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" height="'+H+'" role="img" aria-label="Price per piece against number of pieces. Medians are in the table below.">'+s+'</svg>';
    $('size-key').innerHTML='<span><i style="background:'+OX+'"></i>'+esc(D.themes[hl])+'</span><span><i style="background:#C4B8AD"></i>Other themes</span><span><i class="ln" style="background:'+TEAL+'"></i>Median, all sets</span>';
  }
  function near(e){
    var svg=$('size').firstChild;if(!svg)return;
    var r=svg.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,best=null,bd=900;
    pts.forEach(function(p){var d=(p[0]-mx)*(p[0]-mx)+(p[1]-my)*(p[1]-my)-(p[3]?120:0);if(d<bd){bd=d;best=p;}});
    if(!best)return;
    var d=best[2],ring=$('ring');ring.setAttribute('visibility','visible');ring.setAttribute('cx',best[0]);ring.setAttribute('cy',best[1]);
    $('size-tip').textContent=d[1]+' ('+themeOf(d)+', '+d[3]+'): '+d[4].toLocaleString('en-GB')+' pieces, '+money(d[5],'UK')+', '+(d[5]/d[4]*100).toFixed(1)+'p a piece.';
  }
  $('size').addEventListener('pointermove',near);$('size').addEventListener('click',near);
  $('hl').addEventListener('input',sizeChart);
  $('size-table').innerHTML='<table class="tbl"><thead><tr><th>Pieces</th><th>Median per piece</th><th>Sets</th></tr></thead><tbody>'+D.med.map(function(m){return'<tr><td>'+(m[1]>12000?m[0].toLocaleString('en-GB')+' and over':m[0].toLocaleString('en-GB')+' to '+(m[1]-1).toLocaleString('en-GB'))+'</td><td>'+m[2].toFixed(1)+'p</td><td>'+m[4]+'</td></tr>';}).join('')+'</tbody></table><p class="small">'+D.sets.filter(function(d){return d[5]/d[4]*100>TOP;}).length+' sets above 30p a piece are off the top of the chart.</p>';

  $('ent-table').innerHTML='<table class="tbl"><thead><tr><th>Country</th><th>Launch price</th><th>In pounds</th></tr></thead><tbody>'+D.ent.map(function(e){return'<tr><td>'+esc(e[0])+'</td><td>'+e[1].toLocaleString('en-GB')+' '+esc(e[2])+'</td><td>£'+e[3]+'</td></tr>';}).join('')+'</tbody></table>';

  // Generic scatter: points {x,y,n,t,c,lab}, optional trend lines, tap or hover for detail.
  function scatter(id,o){
    var el=$(id),W=el.clientWidth;if(!W)return;
    var H=Math.min(420,Math.max(310,W*.72)),L=o.left||44,R=14,T=10,B=48,f=function(v,lg){return lg?Math.log(v):v;};
    var x0=f(o.xr[0],o.xlog),x1=f(o.xr[1],o.xlog),y0=f(o.yr[0],o.ylog),y1=f(o.yr[1],o.ylog);
    var X=function(v){return L+(f(v,o.xlog)-x0)/(x1-x0)*(W-L-R);},Y=function(v){return T+(1-(f(v,o.ylog)-y0)/(y1-y0))*(H-T-B);},s='';
    o.yt.forEach(function(t){s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(t)+'" y2="'+Y(t)+'" stroke="'+LINE+'"/><text x="0" y="'+(Y(t)+4)+'" font-size="13" fill="'+MUTED+'">'+o.yf(t)+'</text>';});
    o.xt.forEach(function(t){s+='<text x="'+X(t)+'" y="'+(H-B+20)+'" font-size="13" fill="'+MUTED+'" text-anchor="middle">'+o.xf(t)+'</text>';});
    s+='<text x="'+(L+(W-L-R)/2)+'" y="'+(H-3)+'" font-size="13" fill="'+MUTED+'" text-anchor="middle">'+o.xl+'</text>';
    var ls='';(o.lines||[]).forEach(function(l){ls+='<polyline fill="none" stroke="'+l.c+'" stroke-width="'+(l.w||2.5)+'"'+(l.d?' stroke-dasharray="5 5"':'')+' points="'+l.p.map(function(q){return X(q[0]).toFixed(1)+','+Y(q[1]).toFixed(1);}).join(' ')+'"/>';});
    if(!o.top)s+=ls;
    var P=o.pts.map(function(p){return[X(p.x),Y(p.y),p];}).sort(function(a,b){return(a[2].n==='United Kingdom')-(b[2].n==='United Kingdom');});
    P.forEach(function(p){var l=p[2].lab;if(!l||(l[3]&&W<l[3]))return;s+='<text x="'+(p[0]+l[0])+'" y="'+(p[1]+l[1])+'" font-size="13" fill="'+INK+'" text-anchor="'+(l[2]||'start')+'" stroke="#FBF9F6" stroke-width="4" paint-order="stroke">'+esc(p[2].s||p[2].n)+'</text>';});
    P.forEach(function(p){s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(o.r||5.5)+'" fill="'+(p[2].c||OX)+'" stroke="#FBF9F6" stroke-width="1.2"/>';});
    if(o.top)s+=ls.replace(/stroke="#\w+" stroke-width="3"/g,'stroke="#FBF9F6" stroke-width="7"')+ls;
    s+='<circle class="ring" r="9" fill="none" stroke="'+INK+'" stroke-width="2" visibility="hidden"/>';
    el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" height="'+H+'" role="img" aria-label="'+esc(o.alt)+'">'+s+'</svg>';
    el.onpointermove=el.onclick=function(e){
      var b=el.firstChild.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top,m=null,d=1600;
      P.forEach(function(p){var q=(p[0]-mx)*(p[0]-mx)+(p[1]-my)*(p[1]-my);if(q<d){d=q;m=p;}});
      if(!m)return;var g=el.querySelector('.ring');g.setAttribute('cx',m[0]);g.setAttribute('cy',m[1]);g.setAttribute('visibility','visible');$(id+'-tip').textContent=m[2].t;};
  }
  function gbp(v){return'£'+v.toLocaleString('en-GB');}
  function key(id,a){$(id).innerHTML=a.map(function(k){return'<span><i'+(k[2]?' class="ln"':'')+' style="background:'+k[1]+'"></i>'+k[0]+'</span>';}).join('');}
  var OWN=['City','Friends','Creator','Ninjago','Icons (own)','Botanicals','Architecture','Technic'];
  var bigs=D.sets.filter(function(d){return d[4]>=2000;}).map(function(d){var own=OWN.indexOf(D.themeKeys[d[2]])>-1;
    return{x:d[4],y:d[5],n:d[1],own:own,c:own?TEAL:OX,t:d[1]+' ('+themeOf(d)+', '+d[3]+'): '+d[4].toLocaleString('en-GB')+' pieces and '+money(d[5],'UK')+'.',s:{'71043':'Hogwarts','75419':'Death Star','10307':'Eiffel Tower','21065':'Sagrada Família'}[d[0]],lab:{'71043':[10,14],'75419':[-10,4,'end'],'10307':[4,22,'middle'],'21065':[6,-12,'end']}[d[0]]};});
  function fit(p){var n=p.length,sx=0,sy=0,xx=0,xy=0;p.forEach(function(q){var a=Math.log(q.x),b=Math.log(q.y);sx+=a;sy+=b;xx+=a*a;xy+=a*b;});var m=(n*xy-sx*sy)/(n*xx-sx*sx),c=(sy-m*sx)/n;return function(x){return Math.exp(c+m*Math.log(x));};}
  function fitLine(p,c){var g=fit(p),a=[];for(var x=2000;x<=9000;x+=500)a.push([x,g(x)]);return{c:c,w:3,p:a};}
  key('big-key',[['Licensed sets',OX],['In-house sets',TEAL],['Trends',MUTED,1]]);
  key('marq-key',[['My children’s sets',TEAL],['Other sets',ROSE],['Average of the ten',OX,1]]);
  var KIDS={'2017':'Falcon','2018':'Hogwarts','2022':'Eiffel Tower','2026':'Sagrada Família'};
  $('marq-table').innerHTML='<table class="tbl"><thead><tr><th>Year</th><th>Largest new set</th><th>Pieces</th><th>Average of ten</th></tr></thead><tbody>'+D.marq.slice().reverse().map(function(m){return'<tr><td>'+m[0]+'</td><td>'+esc(m[1][0][0])+'</td><td>'+m[1][0][1].toLocaleString('en-GB')+'</td><td>'+avg(m).toLocaleString('en-GB')+'</td></tr>';}).join('')+'</tbody></table>';
  function avg(m){return Math.round(m[1].reduce(function(a,b){return a+b[1];},0)/m[1].length);}
  key('trend-key',[['UK consumer prices',ROSE],['LEGO® sets like for like',OX]]);
  function charts(){
    scatter('big',{xr:[1800,12600],yr:[0,1000],xt:[2000,6000,10000],yt:[0,250,500,750,1000],xf:function(v){return v.toLocaleString('en-GB');},yf:gbp,left:52,xl:'Pieces in the set',pts:bigs,r:4.5,
      lines:[fitLine(bigs.filter(function(p){return!p.own;}),OX),fitLine(bigs.filter(function(p){return p.own;}),TEAL)],alt:'Price against pieces for the 130 largest sets. Licensed sets cost more than in-house ones and the gap widens with size.'});
    var mp=[];D.marq.forEach(function(m){m[1].forEach(function(q,i){var k=i===0&&KIDS[m[0]];
      mp.push({x:m[0],y:q[1],n:q[0],s:k||'',kid:!!k,c:k?TEAL:ROSE,lab:k?{Falcon:[-9,-5,'end'],Hogwarts:[-9,-12,'middle'],'Eiffel Tower':[0,-12,'middle'],'Sagrada Família':[-10,4,'end']}[k]:0,t:q[0]+' ('+m[0]+'): '+q[1].toLocaleString('en-GB')+' pieces.'});});});
    mp.sort(function(a,b){return a.kid-b.kid;});
    scatter('marq',{xr:[1999.3,2026.7],yr:[0,13000],xt:[2000,2005,2010,2015,2020,2025],yt:[0,4000,8000,12000],xf:String,yf:function(v){return v.toLocaleString('en-GB');},left:52,r:4,top:1,xl:'Release year',pts:mp,
      lines:[{c:OX,w:3,p:D.marq.map(function(m){return[m[0],avg(m)];})}],alt:'Pieces in the ten largest new sets of each year from 2000 to 2026. The average rises from about 1,300 to about 6,200.'});
    var A=D.trend,cpi=A.filter(function(a){return a[2];});
    scatter('trend',{xr:[2017.6,2026.4],yr:[90,135],xt:[2018,2020,2022,2024,2026],yt:[90,100,110,120,130],xf:String,yf:String,left:36,xl:'Release year',r:6,
      pts:cpi.map(function(a){return{x:a[0],y:a[2],c:ROSE,t:a[0]+': consumer prices stood at '+Math.round(a[2])+' against 100 in 2018.'};}).concat(A.map(function(a){return{x:a[0],y:a[1],t:a[0]+': like-for-like LEGO® prices stood at '+Math.round(a[1])+' against 100 in 2018.'};})),
      lines:[{c:ROSE,p:cpi.map(function(a){return[a[0],a[2]];})},{c:OX,p:A.map(function(a){return[a[0],a[1]];})}],alt:'UK consumer prices reached 130 in 2025 from 100 in 2018. Like-for-like LEGO prices reached 105.'});
    var gl={Brazil:[10,4],India:[-6,24],Mexico:[10,4],Canada:[0,22,'middle'],Switzerland:[0,-12,'middle'],'United Kingdom':[0,-13,'middle',560],Germany:[0,22,'middle',560],'South Korea':[-10,5,'end'],'South Africa':[8,20,'start',560],'United States':[8,16,'start',560]};
    scatter('gdp',{xlog:1,xr:[2300,190000],yr:[200,560],xt:[3000,10000,30000,100000],yt:[200,300,400,500],xf:function(v){return'$'+v.toLocaleString('en-GB');},yf:gbp,xl:'GDP per person in 2025',
      pts:D.gdp.map(function(g){return{x:g[1],y:g[2],n:g[0],lab:gl[g[0]],c:g[0]==='United Kingdom'?TEAL:OX,t:g[0]+': £'+g[2]+' for the Enterprise and $'+g[1].toLocaleString('en-GB')+' of GDP per person.'};}),alt:'Launch price of the Enterprise against GDP per person in 43 countries. There is no upward trend.'});
    var pl={Colombia:[10,4],Chile:[10,4],Mexico:[8,-9],Canada:[0,22,'middle'],Switzerland:[8,-11,'end'],'United Kingdom':[10,5],Japan:[4,20,'middle']};
    scatter('pay',{xr:[0,38],yr:[10,40],xt:[0,10,20,30],yt:[10,20,30,40],xf:gbp,yf:gbp,left:38,xl:'Take-home pay per hour',
      pts:D.box.map(function(b){return{x:b.nh,y:b.g,n:b.n,lab:pl[b.n],c:b.n==='United Kingdom'?TEAL:OX,t:b.n+': '+money(b.g,'UK')+' for the set and '+money(b.nh,'UK')+' an hour after tax.'};}),alt:'Price of the set against hourly take-home pay in 36 countries. Prices are similar whatever the pay.'});
    var tl={Colombia:[-10,4,'end'],Mexico:[-10,-6,'end'],Romania:[-10,-4,'end'],Belgium:[-8,-9,'end'],Germany:[-10,14,'end',560],Switzerland:[10,8],'United Kingdom':[11,8],Slovakia:[12,10],Chile:[10,8],'Türkiye':[-10,-4,'end'],Spain:[12,8]};
    scatter('tax',{xlog:1,ylog:1,xr:[25,900],yr:[25,900],xt:[30,60,120,240,480],yt:[30,60,120,240,480],xf:hm,yf:hm,left:42,xl:'Time before tax',lines:[{c:MUTED,w:1.5,d:1,p:[[25,25],[900,900]]}],
      pts:D.box.map(function(b){return{x:b.gm,y:b.m,n:b.n,lab:tl[b.n],c:b.n==='United Kingdom'?TEAL:OX,t:b.n+': '+hm(b.gm)+' before tax and '+hm(b.m)+' after.'};}),alt:'Time to earn the set before and after tax in 36 countries. Romania, Belgium, Germany and Lithuania sit furthest above the no-tax line.'});
  }
  var lastW=0;
  function draw(){if(window.innerWidth===lastW)return;lastW=window.innerWidth;premChart();sizeChart();charts();}
  window.addEventListener('resize',draw);draw();

  /* ---------- Game ---------- */
  var pool=D.sets.filter(function(s){return s[4]>=700&&!/^(City|Friends)$/.test(themeOf(s));}),round=0,score=0,pair=[];
  function per(s){return s[5]/s[4]*100;}
  function deal(){
    var a,b,r,n=0;
    do{a=pool[Math.floor(Math.random()*pool.length)];b=pool[Math.floor(Math.random()*pool.length)];r=per(a)/per(b);n++;}
    while(n<500&&(a[2]===b[2]||(r<1.15&&r>1/1.15)));
    pair=[a,b];
    $('play').innerHTML='<div class="g-top"><span>Round '+(round+1)+' of 10</span><span>Score '+score+'</span></div><div class="duel">'+pair.map(function(s,i){
      return'<button type="button" class="pick" data-p="'+i+'"><strong>'+esc(s[1])+'</strong><small>'+esc(themeOf(s))+', '+s[3]+'<br>'+s[4].toLocaleString('en-GB')+' pieces</small></button>';}).join('')+'</div><div class="g-foot"></div>';
  }
  function guess(i){
    var d=per(pair[0])>per(pair[1])?0:1,ok=i===d;if(ok)score++;round++;
    [].forEach.call(document.querySelectorAll('.pick'),function(b,k){b.disabled=true;if(k===d)b.classList.add('dear');b.insertAdjacentHTML('beforeend','<em>'+per(pair[k]).toFixed(1)+'p</em><small>'+money(pair[k][5],'UK')+'</small>');});
    var f=document.querySelector('.g-foot');f.innerHTML='<span>'+(ok?['Correct.','Spot on.','Nicely done.']:['Wrong this time.','Unlucky.','Bad luck.'])[round%3]+' '+esc(pair[d][1])+' costs '+Math.round((per(pair[d])/per(pair[1-d])-1)*100)+'% more per piece.</span><button type="button" class="btn g-next" style="background:var(--oxblood);color:var(--warm-white)">'+(round<10?'Next pair':'See your score')+'</button>';
    f.querySelector('button').focus({preventScroll:true});
  }
  function end(){
    var t=score>=9?'A toy shop should hire you.':score>=7?'You clearly read price tags for fun.':score>=5?'A coin would have done about as well.':'The box art got the better of you.';
    $('play').innerHTML='<p class="g-end">You scored '+score+' out of 10. '+t+'</p><button type="button" class="btn g-again" style="background:var(--oxblood);color:var(--warm-white)">Play again</button>';
  }
  $('play').addEventListener('click',function(e){
    var p=e.target.closest('.pick');
    if(p&&!p.disabled)guess(+p.dataset.p);
    else if(e.target.closest('.g-next')){if(round<10)deal();else end();}
    else if(e.target.closest('.g-again')){round=0;score=0;deal();}
  });
  deal();
})();
