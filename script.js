var E=window.EXAMS,view=document.getElementById('view'),L='ABCDEFGHIJ';
var tg=window.Telegram&&Telegram.WebApp,cloud=tg&&tg.initData&&tg.isVersionAtLeast('6.9')?tg.CloudStorage:null;
var P={},D={},ex,idx=0,armed='';
/* Answer-key stubs until an exam file is loaded */
E.forEach(function(e){e[2]=[...e[2]].map(c=>[[],'',[],c==='-'?-1:+c,''])});
function need(e){return e.ready||(e.ready=new Promise(function(ok){var s=document.createElement('script');s.src='d'+e[0]+'.js';s.onload=function(){e[2]=DATA[e[0]];ok()};s.onerror=function(){e.ready=null;s.remove();alert('تعذر تحميل الأسئلة، تحقق من الإنترنت')};document.head.appendChild(s)}))}
function local(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
function put(id){var v=P[id].join('');local('wz'+id,v);if(cloud)cloud.setItem('wz'+id,v,function(err){if(err)alert('تعذر حفظ التقدم في تيليجرام')})}
function unpack(e,v){P[e[0]]=e[2].map(function(q,i){return v&&v[i]||'-'})}
function load(){E.forEach(function(e){unpack(e,local('wz'+e[0]))});if(!cloud)return home();
cloud.getItems(E.map(function(e){return 'wz'+e[0]}),function(err,r){if(err){view.innerHTML='تعذر تحميل تقدمك. <button data-a="reload">إعادة المحاولة</button>';return}E.forEach(function(e){unpack(e,r['wz'+e[0]])});home()})}
function count(e){var d=0,ok=0,no=0;P[e[0]].forEach(function(a,i){if(a=='-')return;d++;var c=e[2][i][3];if(c<0)return;+a==c?ok++:no++});return [d,ok,no,e[2].length]}
function pct(a,b){return b?Math.round(a*100/b):0}
function sum(s){return `<div class="bar"><b style="width:${pct(s[0],s[3])}%"></b></div><div>المحلول ${s[0]} من ${s[3]} (${pct(s[0],s[3])}%)</div><div><span class="good">الصحيح ${s[1]} (${pct(s[1],s[1]+s[2])}%)</span> · <span class="bad">الخطأ ${s[2]} (${pct(s[2],s[1]+s[2])}%)</span></div>`}
/* ---------- Tabs, cards and lists ---------- */
const ICON = {home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z', search:'M11 4a7 7 0 100 14 7 7 0 000-14zm5 12l5 5', flag:'M5 21V4h13l-3 4 3 4H5', wrong:'M6 6l12 12M18 6L6 18', user:'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-8 15-8 16 0', moon:'M20 14A8 8 0 1110 4a7 7 0 0010 10z'};
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
let tab = 'home', subject = 'الكل';
const subjectOf = e => e[1].split(' - ')[0];
const scroller = html => `<div class="chips">${html}</div>`;
function card(e) {
  const s = count(e), n = E.indexOf(e);
  return `<article class="tile ${subjectOf(e)}"><div class="cover"><b>${subjectOf(e)}</b><span>${e[1].split(' - ')[1]}</span></div>
  <small>${s[3]} سؤال · محلول ${pct(s[0], s[3])}%</small><div class="bar"><b style="width:${pct(s[0], s[3])}%"></b></div>
  <small><span class="good">صحيح ${s[1]}</span> · <span class="bad">خطأ ${s[2]}</span></small>
  <button class="main-btn" data-a="open" data-v="${n}">${s[0] ? 'متابعة' : 'ابدأ'}</button>${s[0] ? `<button data-a="reset" data-v="${n}">إعادة</button>` : ''}</article>`;
}
function rows(test) {
  const out = [];
  E.forEach((e, n) => {
    const m = JSON.parse(local('doubt' + e[0]) || '{}');
    e[2].forEach((q, i) => { if (out.length < 60 && test(e, q, i, m)) out.push(`<button class="row ltr" data-a="q" data-v="${n}:${i}"><small>ID ${e[0]}-${i + 1} · ${e[1]}</small><span>${q[1].slice(0, 110)}</span></button>`); });
  });
  return out.join('') || '<p class="empty">لا توجد أسئلة هنا بعد.</p>';
}
function home() {
  ex = null;
  const t = [0, 0, 0, 0];
  E.forEach(e => count(e).forEach((v, i) => t[i] += v));
  let body = '';
  if (tab === 'home') {
    const names = ['الكل', ...new Set(E.map(subjectOf))];
    body = `<div class="banner"><h2>${t[0] ? 'واصل تقدمك' : 'ابدأ أول سؤال'}</h2><p>${t[0]} من ${t[3]} سؤالاً · الصحيح ${pct(t[1], t[1] + t[2])}%</p><div class="bar"><b style="width:${pct(t[0], t[3])}%"></b></div></div>` +
      scroller(names.map(x => `<button class="chip ${x === subject ? 'on' : ''}" data-a="subject" data-v="${x}">${x}</button>`).join('')) +
      `<div class="grid">${E.filter(e => subject === 'الكل' || subjectOf(e) === subject).map(card).join('')}</div>`;
  } else if (tab === 'search') body = '<input id="find" type="search" placeholder="ابحث بنص السؤال أو ID مثل 37-1"><div id="found"></div>';
  else if (tab === 'flag') body = '<h2>المعلّمة Doubtful</h2>' + rows((e, q, i, m) => m[i]);
  else if (tab === 'wrong') body = '<h2>أخطائي</h2>' + rows((e, q, i) => P[e[0]][i] !== '-' && q[3] >= 0 && +P[e[0]][i] !== q[3]);
  else body = `<h2>حسابي</h2><div class="card">${sum(t)}</div><button data-a="reset" data-v="all">إعادة ضبط كل التقدم</button>`;
  const item = (k, label) => `<button class="${tab === k ? 'on' : ''}" data-a="tab" data-v="${k}">${svg(k)}${label}</button>`;
  view.innerHTML = `<header class="top"><i class="logo">و</i><b>بنك الوزاري</b><button data-a="tab" data-v="search" aria-label="بحث">${svg('search')}</button><button data-a="theme" aria-label="الوضع الليلي">${svg('moon')}</button></header>${body}
  <nav class="dock">${item('home', 'الرئيسية')}${item('flag', 'المعلّمة')}${item('wrong', 'أخطائي')}${item('user', 'حسابي')}</nav>`;
}
function theme(mode) { document.body.classList.toggle('dark', mode === 'dark'); }
view.addEventListener('input', ev => {
  if (ev.target.id !== 'find') return;
  const s = ev.target.value.trim().toLowerCase();
  document.getElementById('found').innerHTML = s.length < 2 ? '' : rows((e, q, i) => `${e[0]}-${i + 1}` === s || q[1].toLowerCase().includes(s));
});
view.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (!b) return;
  const { a, v } = b.dataset;
  if (a === 'tab') {
    tab = v; home(); scrollTo(0, 0);
    const list = v === 'flag' ? E.filter(e => local('doubt' + e[0])) : v === 'wrong' ? E.filter(e => count(e)[2]) : v === 'search' ? E : [];
    if (list.length) Promise.all(list.map(need)).then(() => { if (tab === v && !ex) home(); });
  }
  if (a === 'subject') { subject = v; home(); }
  if (a === 'theme') { const m = document.body.classList.contains('dark') ? 'light' : 'dark'; local('theme', m); theme(m); }
  if (a === 'q') { const [n, i] = v.split(':').map(Number); need(E[n]).then(() => { ex = E[n]; idx = i; show(); scrollTo(0, 0); }); }
});
theme(local('theme') || (tg && tg.colorScheme) || 'light');
function marks(){try{return JSON.parse(local('doubt'+ex[0]))||{}}catch(e){return {}}}
function show(){var q=ex[2][idx],a=P[ex[0]][idx],open=a!='-',m=marks();local('at'+ex[0],idx);
var cells=ex[2].map(function(x,i){var p=P[ex[0]][i],c=m[i]?'doubt':p=='-'?'':x[3]<0?'done':+p==x[3]?'ok':'no';return `<button class="${c} ${i==idx?'cur':''}" data-a="go" data-v="${i}">${i+1}</button>`}).join('');
var opts=q[2].map(function(o,j){var c=!open?'':j==q[3]?'ok':j==+a?'no':'';return `<button class="opt ${c}" data-a="pick" data-v="${j}"><i>${open&&j==+a?'✓':''}</i><span>${L[j]}.<br>${o}</span></button>`}).join('');
var why=!open?'':q[3]<0?'<div class="card">لا توجد إجابة مسجلة لهذا السؤال.</div>':`<details class="card ltr"><summary>View Explanation</summary><p><b>Correct answer: ${L[q[3]]}</b></p><p class="text">${q[4]||'No explanation available.'}</p></details>`;
view.innerHTML=`<div class="head"><button data-a="home">الامتحانات</button><span>${ex[1]}</span></div><div class="layout"><aside class="side"><div class="card"><h3>Navigation</h3><div class="nav">${cells}</div></div></aside><section class="main"><div class="card ltr"><div class="head"><b>Question #${idx+1}</b><span class="badge">ID ${ex[0]}-${idx+1}</span></div>${q[0].map(function(x){return '<p class="text">'+x+'</p>'}).join('')}<p class="text">${q[1]}</p>${opts}</div>${why}</section></div>
<div class="foot"><button data-a="go" data-v="${idx-1}" ${idx?'':'disabled'}>‹ Back</button><button class="d" data-a="doubt">Doubtful</button><button class="n" data-a="go" data-v="${idx+1}" ${idx<ex[2].length-1?'':'disabled'}>Next ›</button><button class="f" data-a="finish">Finish</button></div>`}
view.addEventListener('click',function(ev){var b=ev.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,v=b.dataset.v;
if(a=='reload')return location.reload();if(a=='home')return home();
if(a=='open'){b.textContent='جارٍ التحميل…';return need(E[v]).then(function(){ex=E[v];idx=Math.min(+local('at'+ex[0])||0,ex[2].length-1);show();scrollTo(0,0)})}
if(a=='go'){idx=+v;show();return scrollTo(0,0)}
if(a=='pick'){if(P[ex[0]][idx]!='-')return;P[ex[0]][idx]=v;put(ex[0]);return show()}
if(a=='doubt'){var m=marks();m[idx]=!m[idx];local('doubt'+ex[0],JSON.stringify(m));return show()}
if(a=='finish'){view.innerHTML=`<div class="card"><h2>النتيجة</h2>${sum(count(ex))}</div><button data-a="go" data-v="${idx}">مراجعة الأسئلة</button> <button data-a="home">الامتحانات</button>`;return scrollTo(0,0)}
if(a=='reset'){if(armed!=v){armed=v;b.textContent='اضغط مرة أخرى لتأكيد المسح';return}armed='';(v=='all'?E:[E[v]]).forEach(function(e){unpack(e,'');put(e[0]);local('at'+e[0],0);local('doubt'+e[0],'{}')});return home()}});
if(tg){tg.ready();tg.expand();if(/ios|android/.test(tg.platform)&&tg.isVersionAtLeast('8.0'))tg.requestFullscreen()}
load();