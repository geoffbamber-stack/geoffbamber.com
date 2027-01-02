// Brick Index page: personal result, share card, ranking, press line and embed code.
// Figures are in brick-index-data.js, sorted by working time after tax.
(function(){
  'use strict';
  var D=window.BRICK_INDEX;
  if(!D)return;
  var $=function(id){return document.getElementById(id);};
  var URL_='geoffbamber.com/brick-index',THE={'United Kingdom':1,'United States':1,'Netherlands':1};
  var first=D[0],last=D[D.length-1];
  function by(n){return D.filter(function(b){return b.n===n;})[0];}
  function place(b){return(THE[b.n]?'the ':'')+b.n;}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';';});}
  function hm(m){m=Math.round(m);var h=Math.floor(m/60);return h?h+'h'+(m%60?' '+(m%60)+'m':''):m+'m';}
  function pl(n,w){return n.toLocaleString('en-GB')+' '+w+(n===1?'':'s');}
  function words(m){m=Math.round(m);if(m<1)return'less than a minute';var h=Math.floor(m/60),r=m%60;return h?pl(h,'hour')+(r?' '+pl(r,'minute'):''):pl(m,'minute');}
  function cash(v,c){return new Intl.NumberFormat('en-GB',{style:'currency',currency:c,minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}).format(v);}
  function sign(c){return new Intl.NumberFormat('en-GB',{style:'currency',currency:c}).formatToParts(1).filter(function(p){return p.type==='currency';})[0].value;}
  function nth(n){var t=n%100;return n+(t>10&&t<14?'th':['th','st','nd','rd'][n%10]||'th');}
  function rank(b){var r=1+D.filter(function(x){return x.m<b.m;}).length,j=D.filter(function(x){return x.m===b.m;}).length>1;return(j?'joint ':'')+nth(r);}

  var opts=D.map(function(b){return b.n;}).sort(function(a,b){return a.localeCompare(b);}).map(function(n){return'<option>'+esc(n)+'</option>';}).join('');
  $('yc').innerHTML=opts;$('pc').innerHTML=opts;
  var start='United Kingdom';
  try{var q=new URLSearchParams(location.search).get('country');if(q){var f=D.filter(function(b){return b.n.toLowerCase().replace(/ /g,'-')===q.toLowerCase();})[0];if(f)start=f.n;}}catch(e){}

  /* ---------- Personal result ---------- */
  function defaults(){
    var b=by($('yc').value);
    $('ycur').textContent=sign(b.c);
    $('yp').value=Number((b.nh*b.h*52*b.p/b.g).toPrecision(3));$('yh').value=b.h;
    you();
  }
  var text='';
  function you(){
    var b=by($('yc').value),p=+$('yp').value,h=+$('yh').value;
    if(!(p>0&&h>0&&h<=168)){$('yout').textContent='Enter your pay and hours.';return;}
    var m=b.p/(p/(h*52))*60,r=Math.round(m),d=r-b.m,beat=D.filter(function(x){return r<x.m;}).length;
    $('yout').innerHTML='You earn the '+esc(cash(b.p,b.c))+' set in <b>'+words(m)+'</b>. '+
      (d===0?'That matches the average in '+esc(place(b))+'.':'That is '+words(Math.abs(d))+(d<0?' less':' more')+' than the average in '+esc(place(b))+'.')+
      (beat===D.length?' It beats the average in all '+D.length+' countries.':beat?' It beats the average in '+beat+' of the '+D.length+' countries.':' Every country in the index has a quicker average.');
    text='I work '+words(m)+' for a box of LEGO® bricks. The average in '+place(b)+' is '+words(b.m)+'. How long do you work? https://'+URL_;
    card(m,b);
  }
  function card(m,b){
    var W=1200,H=630,c=document.createElement('canvas'),x=c.getContext('2d');c.width=W;c.height=H;
    var serif='Georgia,"Times New Roman",serif',sans='-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
    x.fillStyle='#0F2038';x.fillRect(0,0,W,H);
    // one square for every minute, drawn from the bottom up
    var n=Math.max(1,Math.min(20000,Math.round(m))),bw=430,bh=390,cell=44;
    while(cell>1&&Math.floor(bw/cell)*Math.floor(bh/cell)<n)cell-=.25;
    var cols=Math.min(Math.floor(bw/cell),Math.max(1,Math.ceil(Math.sqrt(n*bw/bh)))),s=cell*.8,left=W-80-cols*cell+cell*.2;
    x.fillStyle='#C39A3E';
    for(var i=0;i<n;i++)x.fillRect(left+(i%cols)*cell,470-(Math.floor(i/cols)+1)*cell+cell*.2,s,s);
    x.textBaseline='alphabetic';
    x.fillStyle='#FBF8F1';x.font='44px '+serif;x.fillText('I work',80,150);
    var big=words(m),lines=[big],size=88;x.font=size+'px '+serif;
    if(x.measureText(big).width>560&&/ \d+ minute/.test(big))lines=big.split(/ (?=\d+ minute)/);
    while(size>36&&lines.some(function(l){return x.measureText(l).width>580;})){size-=2;x.font=size+'px '+serif;}
    var y=165;x.fillStyle='#D9B766';lines.forEach(function(l){y+=size*1.05;x.fillText(l,76,y);});
    x.fillStyle='#FBF8F1';x.font='44px '+serif;y+=70;x.fillText('for a box of LEGO® bricks',80,y);
    x.fillStyle='#E6DFD0';x.font='26px '+sans;x.fillText('Average in '+place(b)+': '+words(b.m),80,Math.max(y+58,440));
    x.strokeStyle='#2D3E5C';x.lineWidth=1.5;x.beginPath();x.moveTo(80,525);x.lineTo(W-80,525);x.stroke();
    x.font='24px '+sans;x.fillStyle='#FBF8F1';x.fillText(URL_,80,572);
    x.fillStyle='#B9C2D3';x.textAlign='right';x.fillText('One square for every minute',W-80,572);
    var u=c.toDataURL('image/png');$('ycard').src=u;$('ysave').href=u;
    $('ycard').alt='Card reading: I work '+words(m)+' for a box of LEGO® bricks. Average in '+place(b)+': '+words(b.m)+'.';
  }
  $('yc').addEventListener('change',defaults);
  $('yp').addEventListener('input',you);$('yh').addEventListener('input',you);
  function file(){var a=atob($('ycard').src.split(',')[1]),u=new Uint8Array(a.length);for(var i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return new File([u],'brick-index-card.png',{type:'image/png'});}
  try{if(navigator.canShare&&navigator.canShare({files:[new File([''],'a.png',{type:'image/png'})]}))$('yshare').hidden=false;}catch(e){}
  $('yshare').addEventListener('click',function(){navigator.share({files:[file()],text:text}).catch(function(){});});

  function copy(btn,get,sel){btn.addEventListener('click',function(){
    var was=btn.dataset.was||btn.textContent;btn.dataset.was=was;
    function done(t){btn.textContent=t;setTimeout(function(){btn.textContent=was;},1800);}
    try{navigator.clipboard.writeText(get()).then(function(){done('Copied');},function(){done('Select and copy the text');});}catch(e){done('Select and copy the text');}
  });}
  copy($('ycopy'),function(){return text;});

  /* ---------- Ranking ---------- */
  var measure='m';
  function bars(){
    var k=measure,on=$('yc').value,r=D.slice().sort(function(a,b){return a[k]-b[k]||b.nh-a.nh||a.n.localeCompare(b.n);}),max=r[r.length-1][k];
    $('box-bars').innerHTML=r.map(function(b){
      return'<div class="bar'+(b.n===on?' on':'')+'"><b>'+esc(b.n)+(b.n==='Canada'&&k!=='g'?'*':'')+'</b><span style="width:'+(b[k]/max*100).toFixed(1)+'%"></span><em>'+(k==='g'?cash(b.g,'GBP'):hm(b[k]))+'</em></div>';}).join('')+
      '<p class="small" style="color:var(--muted-light)">'+(k==='g'?'':'* Canada assumes a 40-hour week. ')+'US and Canadian prices exclude sales tax.</p>';
  }
  [].forEach.call(document.querySelectorAll('[data-box]'),function(b){b.addEventListener('click',function(){
    measure=b.dataset.box;[].forEach.call(document.querySelectorAll('[data-box]'),function(x){x.setAttribute('aria-pressed',String(x===b));});bars();});});
  $('yc').addEventListener('change',bars);

  /* ---------- Press ---------- */
  function line(){
    var b=by($('pc').value);
    return'A full-time worker on average pay in '+place(b)+' needs '+words(b.m)+' to earn a LEGO® Classic 10713 set after tax. '+
      (b===first?'That is the shortest time':b===last?'That is the longest time':'That ranks '+rank(b))+' among '+D.length+' countries in Geoff Bamber’s 2026 Brick Index. '+
      (b===first?'Workers in '+place(last)+' need the longest at '+words(last.m)+'.':b===last?'Workers in '+place(first)+' need the shortest at '+words(first.m)+'.':'Times run from '+words(first.m)+' in '+place(first)+' to '+words(last.m)+' in '+place(last)+'.')+
      (b.n==='Canada'?' Canada’s figure assumes a 40-hour week.':b.n==='Türkiye'?' High inflation makes Türkiye’s time look longer than it is.':'');
  }
  function press(){
    $('pline').textContent=line();
    var s=$('pc').value.toLowerCase().replace(/ /g,'-');
    $('pcode').value='<iframe src="https://geoffbamber.com/brick-index-embed?country='+encodeURIComponent(s)+'" title="Brick Index 2026" width="100%" height="1040" style="border:0" loading="lazy"></iframe>\n<p>Source: <a href="https://geoffbamber.com/brick-index">Geoff Bamber’s Brick Index</a></p>';
  }
  $('pc').addEventListener('change',press);
  copy($('pcopy'),line);copy($('ecopy'),function(){return $('pcode').value;});

  $('yc').value=start;$('pc').value=start;defaults();bars();press();
})();
