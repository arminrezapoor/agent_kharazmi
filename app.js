/* دستیار مستقل جشنواره خوارزمی — صفحه‌ی ایستای HTTPS (بدون هیچ کلید/رمز). Backend: Google Apps Script از طریق دروازه‌ی امن. */
(function(){'use strict';
var CFG=window.KHZ_CONFIG||{};
function el(t,a,k){var e=document.createElement(t);a=a||{};Object.keys(a).forEach(function(x){if(x==='class')e.className=a[x];else if(x==='text')e.textContent=a[x];else e.setAttribute(x,a[x])});(k||[]).forEach(function(c){if(c!=null)e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
function clear(n){while(n.firstChild)n.removeChild(n.firstChild)}
function $(s){return document.querySelector(s)}
function hl(text,parent){String(text||'').split(/(\d+(?:[.]\d+)?٪?)/).forEach(function(p,i){parent.appendChild(i%2?el('strong',{text:p}):document.createTextNode(p))})}
function note(p,t,c){p.appendChild(el('div',{class:'mut '+(c||''),text:t}))}
function uuid(){try{return crypto.randomUUID()}catch(e){var a=new Uint8Array(16);crypto.getRandomValues(a);return Array.prototype.map.call(a,function(b){return('0'+b.toString(16)).slice(-2)}).join('')}}
var NS='http://www.w3.org/2000/svg';
function sv(t,a,k){var e=document.createElementNS(NS,t);Object.keys(a||{}).forEach(function(x){e.setAttribute(x,a[x])});(k||[]).forEach(function(c){e.appendChild(c)});return e}
var STATE_FA={idle:'آماده',listening:'در حال شنیدن…',thinking:'در حال پردازش…',speaking:'در حال پاسخ‌گویی…',error:'مشکلی پیش آمد',success:'انجام شد'};
var Avatar={root:null,state:'idle',build:function(){
  var body=sv('g',{class:'body-grp'},[sv('rect',{x:'48',y:'160',width:'104',height:'50',rx:'22',fill:'var(--av-body)'}),sv('rect',{x:'84',y:'150',width:'32',height:'16',rx:'6',fill:'var(--av-head)'}),
   sv('circle',{cx:'100',cy:'100',r:'62',fill:'var(--av-head)',stroke:'var(--line)','stroke-width':'2'}),sv('rect',{x:'56',y:'70',width:'88',height:'60',rx:'24',fill:'var(--av-screen)'}),
   sv('g',{class:'eyes'},[sv('ellipse',{class:'eye',cx:'82',cy:'96',rx:'7',ry:'9'}),sv('ellipse',{class:'eye',cx:'118',cy:'96',rx:'7',ry:'9'}),sv('path',{class:'brow',d:'M72 80 L92 84'}),sv('path',{class:'brow',d:'M128 80 L108 84'})]),
   sv('path',{class:'mouth-smile',d:'M84 114 Q100 124 116 114'}),sv('path',{class:'mouth-frown',d:'M86 120 Q100 110 114 120'}),sv('ellipse',{class:'mouth-open',cx:'100',cy:'116',rx:'11',ry:'8'}),
   sv('polygon',{points:'100,28 150,46 100,64 50,46',fill:'var(--av-body)'}),sv('rect',{x:'80',y:'54',width:'40',height:'12',rx:'4',fill:'var(--av-body)'}),sv('line',{x1:'150',y1:'46',x2:'150',y2:'66',stroke:'#d9a21b','stroke-width':'3'})]);
  var dots=sv('g',{class:'dots'},[sv('circle',{cx:'84',cy:'14',r:'5',fill:'var(--st)'}),sv('circle',{cx:'100',cy:'14',r:'5',fill:'var(--st)'}),sv('circle',{cx:'116',cy:'14',r:'5',fill:'var(--st)'})]);
  var ok=sv('g',{class:'badge-ok'},[sv('circle',{cx:'164',cy:'44',r:'16',fill:'#2e9e6b'}),sv('path',{d:'M156 44 L162 51 L173 38',stroke:'#fff','stroke-width':'4',fill:'none','stroke-linecap':'round'})]);
  var er=sv('g',{class:'badge-err'},[sv('circle',{cx:'164',cy:'44',r:'16',fill:'#b3261e'}),sv('path',{d:'M164 36 L164 47 M164 52 L164 53',stroke:'#fff','stroke-width':'4',fill:'none','stroke-linecap':'round'})]);
  var s=sv('svg',{class:'av',viewBox:'0 0 200 214',role:'img','aria-label':'آواتار دستیار: آماده','data-state':'idle'},[sv('circle',{class:'halo',cx:'100',cy:'104',r:'94'}),sv('circle',{class:'pulse',cx:'100',cy:'104',r:'94'}),body,dots,ok,er]);
  s.style.direction='ltr';this.root=s;return s},
 set:function(st){this.state=st;if(!this.root)return;this.root.setAttribute('data-state',st);this.root.setAttribute('aria-label','آواتار دستیار: '+STATE_FA[st]);var l=document.getElementById('statline');if(l){l.textContent=STATE_FA[st]}},
 mouth:function(v){if(this.root)this.root.style.setProperty('--m',String(Math.max(0,Math.min(1,v))))}};
var Voice={SR:window.SpeechRecognition||window.webkitSpeechRecognition,rec:null,listening:false,voice:null,ttsOk:false,on:true,rate:1,speaking:false,sents:[],idx:0,mt:null,boundaryAt:0,watch:null,
 micBlocked:function(){try{var fp=document.permissionsPolicy||document.featurePolicy;if(fp&&fp.allowsFeature)return !fp.allowsFeature('microphone')}catch(e){}return false},
 initTTS:function(){var self=this;function pick(){var vs=(window.speechSynthesis&&speechSynthesis.getVoices())||[];self.voice=vs.filter(function(v){return /^fa([-_]|$)/i.test(v.lang)})[0]||null;self.ttsOk=!!self.voice;if(self.onVoices)self.onVoices()}
  if(!window.speechSynthesis){this.ttsOk=false;return}pick();if('onvoiceschanged' in speechSynthesis)speechSynthesis.onvoiceschanged=pick},
 sentences:function(t){return String(t||'').split(/(?<=[.؟!?؛\n])\s*/).map(function(x){return x.trim()}).filter(function(x){return x})},
 clean:function(t){return String(t).replace(/\[\d+\]/g,'').replace(/[•⚠️]/g,'').replace(/\.{3,}/g,' ').replace(/\s+/g,' ').trim()},
 speak:function(spans){this.stopSpeak(true);if(!this.on||!this.ttsOk||!spans.length)return false;this.sents=spans;this.idx=0;this.speaking=true;this._next();return true},
 _next:function(){var self=this;if(!this.speaking)return;if(this.idx>=this.sents.length){this._end(false);return}
  var sp=this.sents[this.idx],txt=this.clean(sp.textContent);sp.classList.add('on');if(!txt){sp.classList.remove('on');this.idx++;return this._next()}
  var u=new SpeechSynthesisUtterance(txt);u.voice=this.voice;u.lang=this.voice.lang;u.rate=this.rate;
  u.onstart=function(){Avatar.set('speaking');self._lip(true)};u.onboundary=function(){self.boundaryAt=Date.now();Avatar.mouth(.9)};
  u.onend=function(){sp.classList.remove('on');self.idx++;self._next()};u.onerror=function(e){sp.classList.remove('on');if(e&&(e.error==='canceled'||e.error==='interrupted'))return;self._end(true)};
  this.cur=u;try{speechSynthesis.speak(u)}catch(e){this._end(true)}},
 _lip:function(on){var self=this;clearInterval(this.mt);if(!on){Avatar.mouth(0);return}var t=0;this.mt=setInterval(function(){t+=1;var base=(Date.now()-self.boundaryAt<250)?.8:.25+.5*Math.abs(Math.sin(t*1.3));Avatar.mouth(base)},110)},
 _end:function(err){this.speaking=false;this._lip(false);this.sents.forEach(function(s){s.classList.remove('on')});Avatar.set(err?'error':'success');var f=document.getElementById('btnstop');if(f)f.disabled=true;setTimeout(function(){if(!Voice.speaking&&!Voice.listening&&Avatar.state!=='thinking')Avatar.set('idle')},1400)},
 stopSpeak:function(silent){this.speaking=false;try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}this._lip(false);this.sents.forEach(function(s){s.classList.remove('on')});if(!silent&&Avatar.state==='speaking')Avatar.set('idle')},
 startMic:function(ta,msg){var self=this;if(!this.SR){msg('مرورگر شما تشخیص گفتار را پشتیبانی نمی‌کند (Chrome یا Safari لازم است). می‌توانید تایپ کنید.');return}
  if(this.micBlocked()){msg('این صفحه اجازه‌ی میکروفون ندارد (محدودیت iframe/Apps Script). تایپ کنید یا نسخه‌ی مستقل صفحه را باز کنید.');return}
  this.stopSpeak(true);var r=new this.SR();r.lang='fa-IR';r.interimResults=true;r.continuous=false;r.maxAlternatives=1;this.rec=r;var got=false,base=ta.value?ta.value.trim()+' ':'';
  r.onstart=function(){self.listening=true;Avatar.set('listening');self.uiMic(true);msg('')};
  r.onresult=function(ev){var t='';for(var i=ev.resultIndex;i<ev.results.length;i++)t+=ev.results[i][0].transcript;got=true;ta.value=(base+t).slice(0,600)};
  r.onerror=function(ev){var m={'not-allowed':'اجازه‌ی میکروفون داده نشد یا در این صفحه مسدود است.','service-not-allowed':'سرویس تشخیص گفتار در این مرورگر/صفحه مجاز نیست.','audio-capture':'میکروفونی پیدا نشد.','no-speech':'صدایی شنیده نشد؛ دوباره تلاش کنید.','network':'تشخیص گفتار به شبکه نیاز دارد و اتصال برقرار نشد.','language-not-supported':'زبان فارسی روی این مرورگر برای تشخیص گفتار پشتیبانی نمی‌شود.','aborted':''}[ev.error];self._err=ev.error;if(m!=='')msg(m||('خطای تشخیص گفتار: '+ev.error));if(ev.error!=='aborted'&&ev.error!=='no-speech')Avatar.set('error')};
  r.onend=function(){clearTimeout(self.watch);self.listening=false;self.uiMic(false);if(Avatar.state==='listening')Avatar.set(self._err&&self._err!=='aborted'&&self._err!=='no-speech'?'error':'idle');self._err=null;if(got)msg('متن را بررسی و در صورت نیاز اصلاح کنید، سپس «ارسال» را بزنید.')};
  try{r.start();this.watch=setTimeout(function(){self.stopMic(false)},30000)}catch(e){msg('شروع ضبط ممکن نشد: '+e.message);Avatar.set('error')}},
 stopMic:function(cancel){clearTimeout(this.watch);if(this.rec){try{cancel?this.rec.abort():this.rec.stop()}catch(e){}}this.listening=false;this.uiMic(false);if(Avatar.state==='listening')Avatar.set('idle')},
 uiMic:function(on){var b=document.getElementById('btnmic'),c=document.getElementById('btncancel'),d=document.getElementById('micdot'),t=document.getElementById('mictxt');if(b){b.classList.toggle('live',on);b.setAttribute('aria-pressed',on?'true':'false')}if(c)c.disabled=!on;if(d)d.className='dot'+(on?' live':'');if(t)t.textContent=on?'میکروفون فعال است':'میکروفون خاموش'}};
document.addEventListener('visibilitychange',function(){if(document.hidden){Voice.stopMic(true);Voice.stopSpeak()}});
window.addEventListener('pagehide',function(){Voice.stopMic(true);Voice.stopSpeak()});
Voice.initTTS();

/* ===== لایه‌ی انتقال (قابل تعویض): فقط fetch به دروازه‌ی Apps Script ===== */
var Transport={token:null,role:null,email:null,onAuthLost:null,
 configured:function(){return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(CFG.BACKEND_URL||'')&&!!CFG.GOOGLE_CLIENT_ID},
 call:function(action,payload,extra){
  var body=Object.assign({action:action,token:Transport.token,payload:payload||{}},extra||{});if(action==='assistant')body.rid=uuid();
  var ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},60000);
  return fetch(CFG.BACKEND_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),redirect:'follow',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctl.signal})
  .then(function(r){clearTimeout(to);if(!r.ok)throw mkErr('network','پاسخ نامعتبر از سرور ('+r.status+')');return r.json().catch(function(){throw mkErr('network','پاسخ سرور قابل خواندن نیست.')})})
  .then(function(j){if(!j||j.ok!==true){var e=mkErr((j&&j.code)||'error',(j&&j.error)||'خطای ناشناخته');if(e.code==='auth'){Transport.token=null;if(Transport.onAuthLost)Transport.onAuthLost()}throw e}return j})
  .catch(function(e){clearTimeout(to);if(e&&e.code)throw e;if(e&&e.name==='AbortError')throw mkErr('timeout','پاسخ دیر رسید؛ دوباره تلاش کنید.');throw mkErr('network',navigator.onLine===false?'اینترنت قطع است.':'اتصال به سرور برقرار نشد.')})}};
function mkErr(code,msg){var e=new Error(msg);e.code=code;return e}
var Auth={loaded:false,
 load:function(){return new Promise(function(res,rej){if(window.google&&google.accounts&&google.accounts.id){return res()}var s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=function(){res()};s.onerror=function(){rej(mkErr('gsi','بارگذاری ورود گوگل ممکن نشد (اینترنت/مسدودسازی).'))};document.head.appendChild(s)})},
 render:function(box,onDone,onErr){return Auth.load().then(function(){google.accounts.id.initialize({client_id:CFG.GOOGLE_CLIENT_ID,auto_select:false,cancel_on_tap_outside:true,callback:function(r){Transport.call('login',{},{id_token:r&&r.credential}).then(function(j){Transport.token=j.token;Transport.role=j.role;Transport.email=j.email;onDone(j)}).catch(onErr)}});clear(box);google.accounts.id.renderButton(box,{theme:'outline',size:'large',locale:'fa',text:'signin_with'})})}};

/* ===== رابط ===== */
var App={log:null,ta:null,stop:null,replay:null,send:null,mic:null,consent:null};
function mount(){
  var root=$('#app');clear(root);
  var head=el('header',{class:'top'},[el('h1',{text:'دستیار هوشمند جشنواره خوارزمی'}),el('div',{class:'who',id:'who'})]);root.appendChild(head);
  if(!Transport.configured()){root.appendChild(el('div',{class:'card bad',id:'cfgerr',text:'تنظیمات اتصال (config.js) کامل نیست: BACKEND_URL و GOOGLE_CLIENT_ID لازم است. راهنمای اتصال را ببینید.'}));return}
  var main=el('main',{id:'main'});root.appendChild(main);showLogin(main)}
function showLogin(main){
  Voice.stopMic(true);Voice.stopSpeak(true);clear(main);$('#who').textContent='';
  var box=el('div',{id:'gbtn'}),msg=el('div',{class:'warn',id:'loginmsg','aria-live':'assertive'});
  main.appendChild(el('div',{class:'card center'},[Avatar.build(),el('div',{class:'statline',id:'statline',text:'برای شروع وارد شوید'}),el('p',{class:'mut',text:'فقط حساب‌های مجاز مدرسه می‌توانند از دستیار استفاده کنند.'}),box,msg]));Avatar.set('idle');
  document.getElementById('statline').textContent='برای شروع وارد شوید';
  Auth.render(box,function(){showAssistant(main)},function(e){msg.textContent=e.message;Avatar.set('error')}).catch(function(e){msg.textContent=e.message;Avatar.set('error')})}
function showAssistant(main){
  clear(main);var who=$('#who');clear(who);who.appendChild(el('span',{class:'chip',text:(Transport.role==='admin'?'مدیر':'مشاهده‌گر')+' · '+Transport.email}));
  var out=el('button',{class:'btn alt',type:'button',text:'خروج'});out.onclick=function(){Transport.call('logout').catch(function(){}).then(function(){Transport.token=null;showLogin(main)})};who.appendChild(out);
  Transport.onAuthLost=function(){showLogin(main);var m=$('#loginmsg');if(m)m.textContent='نشست شما تمام شد؛ دوباره وارد شوید.'};
  var wrap=el('div',{class:'av-wrap'},[Avatar.build(),el('div',{class:'name',text:'دستیار خوارزمی'}),el('div',{class:'statline',id:'statline','aria-live':'polite'})]);Avatar.set('idle');
  var log=el('div',{id:'chatlog','aria-live':'polite'}),msg=el('div',{class:'mut warn',id:'vmsg','aria-live':'assertive'});
  var ta=el('textarea',{rows:'2',maxlength:'600',placeholder:'سؤال خود را بنویسید یا با میکروفون بگویید…','aria-label':'متن سؤال'});
  var consent=el('input',{type:'checkbox',id:'consent'});
  var mic=el('button',{class:'btn mic big',id:'btnmic',type:'button','aria-pressed':'false','aria-label':'شروع ضبط صدا',text:'🎤 بگویید'});
  var cancel=el('button',{class:'btn alt',id:'btncancel',type:'button',text:'لغو ضبط'});cancel.disabled=true;
  var send=el('button',{class:'btn',id:'btnsend',type:'button',text:'ارسال'});
  var stop=el('button',{class:'btn alt',id:'btnstop',type:'button',text:'⏹ توقف صدا'});stop.disabled=true;
  var replay=el('button',{class:'btn alt',id:'btnreplay',type:'button',text:'🔁 پخش مجدد'});replay.disabled=true;
  var voiceOn=el('input',{type:'checkbox',id:'voiceon'});voiceOn.checked=true;
  var rate=el('select',{id:'rate','aria-label':'سرعت پخش'},[['0.7','آهسته'],['0.85','کمی آهسته'],['1','عادی'],['1.15','کمی تند'],['1.3','تند']].map(function(x){var o=el('option',{value:x[0],text:x[1]});if(x[0]==='1')o.selected=true;return o}));
  var clr=el('button',{class:'btn alt',id:'btnclear',type:'button',text:'🗑 پاک کردن مکالمه'});var ex=el('input',{type:'checkbox',id:'ex2'});
  var vnote=el('div',{class:'notice',id:'vnote'}),micstat=el('span',{class:'statline'},[el('span',{class:'dot',id:'micdot'}),el('span',{id:'mictxt',text:'میکروفون خاموش'})]);
  function setMsg(t){msg.textContent=t||''}
  function refreshNotes(){clear(vnote);vnote.appendChild(document.createTextNode('حریم خصوصی: صدا فقط با فشردن دکمه‌ی میکروفون ضبط می‌شود و این برنامه آن را ذخیره یا ارسال نمی‌کند؛ ولی تشخیص گفتار را خود مرورگر انجام می‌دهد و بسته به مرورگر ممکن است صدا را به سرور سازنده‌ی آن بفرستد. فقط متن نهایی سؤال به دستیار می‌رسد. '));
    vnote.appendChild(el('label',{},[consent,' این نکته را متوجه شدم']));var parts=[];
    if(!Voice.SR)parts.push('تشخیص گفتار در این مرورگر موجود نیست (Chrome یا Safari لازم است)؛ فقط تایپ.');if(Voice.micBlocked())parts.push('میکروفون در این صفحه مسدود است.');
    if(!window.speechSynthesis)parts.push('پخش صدا در این مرورگر موجود نیست؛ پاسخ‌ها فقط متن هستند.');else if(!Voice.ttsOk)parts.push('صدای فارسی روی این دستگاه نصب نیست؛ پاسخ‌ها فقط به‌صورت متن نمایش داده می‌شوند (صدای غیرفارسی استفاده نمی‌شود).');else parts.push('صدای فارسی: '+Voice.voice.name);
    vnote.appendChild(el('div',{class:'mut warn',text:parts.join(' ')}));
    mic.disabled=!Voice.SR||Voice.micBlocked()||!consent.checked||Voice.listening;stop.disabled=!Voice.speaking;replay.disabled=!Voice.sents.length||!Voice.ttsOk;voiceOn.disabled=!Voice.ttsOk;rate.disabled=!Voice.ttsOk}
  Voice.onVoices=refreshNotes;vnote.addEventListener('change',function(e){if(e.target.id==='consent')refreshNotes()});
  mic.onclick=function(){if(Voice.listening){Voice.stopMic(false);return}if(!consent.checked){setMsg('ابتدا نکته‌ی حریم خصوصی را تأیید کنید.');return}Voice.startMic(ta,setMsg)};
  cancel.onclick=function(){Voice.stopMic(true);ta.value='';setMsg('ضبط لغو شد.')};stop.onclick=function(){Voice.stopSpeak();stop.disabled=true};
  replay.onclick=function(){if(Voice.sents.length){stop.disabled=false;Voice.speak(Voice.sents)}};
  voiceOn.onchange=function(){Voice.on=voiceOn.checked;if(!Voice.on)Voice.stopSpeak()};rate.onchange=function(){Voice.rate=parseFloat(rate.value)||1};
  clr.onclick=function(){Voice.stopSpeak();Voice.stopMic(true);clear(log);Voice.sents=[];replay.disabled=true;Transport.call('assistant_clear').then(function(){setMsg('مکالمه پاک شد.')}).catch(function(e){setMsg(e.message)});Avatar.set('idle')};
  function bubble(cls,child){var b=el('div',{class:'bub '+cls},[child]);log.appendChild(b);return b}
  function reply(a){var b=el('div',{class:'bub a'}),spans=[],body=el('div',{class:'msg'});Voice.sentences(a.answer).forEach(function(s,i){if(i)body.appendChild(document.createTextNode(' '));var sp=el('span',{class:'sent'});hl(s,sp);body.appendChild(sp);spans.push(sp)});b.appendChild(body);
    if(a.llm&&a.llm.used&&a.llm.text){b.appendChild(el('h2',{text:'توضیح Gemini (اعداد تأییدشده)'}));var t=el('div',{class:'msg'});hl(a.llm.text,t);b.appendChild(t)}
    if(a.advice&&a.advice.length){var ad=el('div',{class:'adv'});ad.appendChild(el('b',{text:'پیشنهادهای اجرایی (جدا از واقعیت‌های آماری)'}));a.advice.forEach(function(x){ad.appendChild(el('div',{text:'• '+x}))});b.appendChild(ad)}
    (a.limitations||[]).forEach(function(x){note(b,'محدودیت: '+x,'warn')});if(a.confidence)note(b,'اطمینان: '+a.confidence+(a.coverage!=null?' · پوشش واژه‌ها '+a.coverage:''));
    (a.sources||[]).forEach(function(s){b.appendChild(el('div',{class:'src'},[el('b',{text:'['+s.n+'] '+s.file+' — صفحه '+s.page}),el('div',{text:s.excerpt})]))});
    if(a.related_sources&&a.related_sources.length)note(b,'متون مرتبط دیگر: '+a.related_sources.map(function(s){return s.file+' ص '+s.page}).join('، '));if(a.stamp)note(b,a.stamp);log.appendChild(b);if(b.scrollIntoView)b.scrollIntoView({block:'nearest'});return spans}
  function doSend(){var q=ta.value.trim();if(!q||send.disabled)return;if(q.length>600){setMsg('حداکثر ۶۰۰ نویسه.');return}Voice.stopMic(true);Voice.stopSpeak(true);setMsg('');send.disabled=true;bubble('u',el('div',{text:q}));ta.value='';Avatar.set('thinking');
    Transport.call('assistant',{question:q,explain:ex.checked}).then(function(r){send.disabled=false;var a=r.data,spans=reply(a);Avatar.set(a.state==='error'?'error':'success');
      if(Voice.on&&Voice.ttsOk&&spans.length){stop.disabled=false;Voice.speak(spans)}else setTimeout(function(){if(Avatar.state==='success')Avatar.set('idle')},1400);refreshNotes()})
    .catch(function(e){send.disabled=false;Avatar.set('error');if(e.code!=='auth')bubble('a',el('div',{class:'bad',text:'خطا: '+e.message}))})}
  send.onclick=doSend;ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();doSend()}});
  window.addEventListener('offline',function(){setMsg('اینترنت قطع شد.')});window.addEventListener('online',function(){setMsg('')});
  main.appendChild(wrap);Avatar.set('idle');
  main.appendChild(el('div',{class:'card'},[log,ta,el('div',{class:'ctrls'},[mic,cancel,send,micstat]),el('div',{class:'ctrls'},[stop,replay,el('label',{},[voiceOn,' صدای دستیار']),el('label',{},['سرعت: ',rate]),(Transport.role==='admin'?el('label',{},[ex,' توضیح با Gemini']):null),clr]),msg,vnote]));refreshNotes()}
document.addEventListener('visibilitychange',function(){if(document.hidden){Voice.stopMic(true);Voice.stopSpeak()}});
window.addEventListener('pagehide',function(){Voice.stopMic(true);Voice.stopSpeak()});
Voice.initTTS();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
window.__KHZ={Avatar:Avatar,Voice:Voice,Transport:Transport};
})();
