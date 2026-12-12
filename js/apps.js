/* 真实手机化：照片壁纸（锁屏 / 主屏，可在设置里换）、锁屏手电筒与相机、控制中心（亮度可调）、
   桌面两页、新应用（天气、时钟、计算器、地图、健康、外卖）、更完整的设置。
   这些都是许一舟的日常：大部分只是生活，只有一两处不显眼的地方，留给愿意细看的人。 */
(function(){
  'use strict';
  var UI = L.UI, V = UI.V, A = L.ART, D = L.DATA, esc = L.esc;
  function $(s, el){ return (el || document).querySelector(s); }
  function P(){
    if(!L.S.phone) L.S.phone = { wall: 'w1', bri: 1, wifi: 1, bt: 0, dnd: 0, rot: 1, torch: 0, air: 0, alarms: {} };
    return L.S.phone;
  }
  var later = function(){ return (L.S.ch === 'ch5' || L.S.ch === 'ch6') && !L.flag('calm'); };

  // ---------- 壁纸 ----------
  var WALLS = L.WALLS = [
    { id: 'w1', n: '晚霞', f: 'assets/wall/w1.jpg' },
    { id: 'w2', n: '猫', f: 'assets/wall/w2.jpg' },
    { id: 'w3', n: '云', f: 'assets/wall/w3.jpg' },
    { id: 'w4', n: '花', f: 'assets/wall/w4.jpg' }
  ];
  function wallOf(id){ for(var i = 0; i < WALLS.length; i++) if(WALLS[i].id === id) return WALLS[i]; return WALLS[0]; }
  // 第五、六章：锁屏不知什么时候换成了一张水面的照片。设置里仍然显示你选的那一张
  var LOTUS_WALL = 'assets/wall/w0.jpg';
  A.lockWall = function(){ var f = later() ? LOTUS_WALL : wallOf(P().wall).f; return '<img class="wp" src="' + f + '" alt="">'; };
  A.homeWall = function(){ return '<img class="wp" src="' + wallOf(P().wall).f + '" alt="">'; };

  // ---------- 图标 ----------
  var IC = {
    weather: '<circle cx="12" cy="12" r="5" fill="#ffd54a"/><path d="M10 25h13a5 5 0 0 0 0-10 7 7 0 0 0-13 2 4 4 0 0 0 0 8z" fill="#fff"/>',
    clock: '<circle cx="16" cy="16" r="11" fill="#fff"/><path d="M16 9v7l5 3" stroke="#111" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    games: '<rect x="9" y="3" width="14" height="26" rx="3" fill="#2a2d22"/><rect x="11" y="6" width="10" height="8" fill="#b6c290"/><g fill="#2a2d22"><rect x="13" y="9" width="2" height="2"/><rect x="15" y="9" width="2" height="2"/><rect x="17" y="11" width="2" height="2"/></g><g fill="#d9dccb"><rect x="12" y="17" width="2" height="2"/><rect x="15" y="17" width="2" height="2"/><rect x="18" y="17" width="2" height="2"/><rect x="12" y="21" width="2" height="2"/><rect x="15" y="21" width="2" height="2"/><rect x="18" y="21" width="2" height="2"/><rect x="12" y="25" width="2" height="2"/><rect x="15" y="25" width="2" height="2"/><rect x="18" y="25" width="2" height="2"/></g>',
    calc: '<rect x="8" y="5" width="16" height="22" rx="3" fill="#fff"/><rect x="11" y="8" width="10" height="5" rx="1" fill="#333"/><g fill="#ff9f0a"><circle cx="12.5" cy="17" r="1.5"/><circle cx="16" cy="17" r="1.5"/><circle cx="19.5" cy="17" r="1.5"/><circle cx="12.5" cy="22" r="1.5"/><circle cx="16" cy="22" r="1.5"/><circle cx="19.5" cy="22" r="1.5"/></g>',
    map: '<path d="M5 8l7-3 8 3 7-3v19l-7 3-8-3-7 3z" fill="#e3eedf"/><path d="M12 5v19M20 8v19" stroke="#a9c1a6" stroke-width="1.4"/><path d="M16 8a4.5 4.5 0 0 1 4.5 4.5c0 3.3-4.5 7.5-4.5 7.5s-4.5-4.2-4.5-7.5A4.5 4.5 0 0 1 16 8z" fill="#e8453c"/><circle cx="16" cy="12.5" r="1.6" fill="#fff"/>',
    health: '<path d="M16 26s-9-5.5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.5-9 12-9 12z" fill="#ff375f"/>',
    food: '<path d="M6 15h20a10 9 0 0 1-20 0z" fill="#fff"/><path d="M12 12l2-6M18 12l3-6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
    torch: '<path d="M11 4h10v5l-3 4v14h-4V13l-3-4z" fill="currentColor"/>',
    camera2: '<path d="M6 10h4l2-3h8l2 3h4v14H6z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="17" r="4" fill="none" stroke="currentColor" stroke-width="2"/>'
  };
  var icon0 = A.icon;
  A.icon = function(k){ return IC[k] ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' + IC[k] + '</svg>' : icon0(k); };

  // ---------- 天气（每天的数据固定，和桌面小组件一致） ----------
  var WX = {
    '10-12': ['晴', 13, 22, 68], '10-13': ['多云', 12, 21, 85], '10-14': ['阴', 11, 18, 96], '10-15': ['多云', 11, 19, 102], '10-16': ['晴', 12, 21, 110],
    '10-17': ['多云', 12, 19, 128], '10-18': ['晴', 11, 20, 74], '10-19': ['多云', 12, 18, 88], '10-20': ['阴', 10, 16, 105], '10-21': ['小雨', 9, 14, 62],
    '10-22': ['阴', 9, 15, 93], '10-23': ['多云', 8, 15, 117], '10-24': ['小雨', 7, 11, 141], '10-25': ['阴', 7, 12, 126], '10-26': ['多云', 6, 13, 98],
    '10-27': ['晴', 6, 14, 71], '10-28': ['晴', 5, 14, 66], '10-29': ['多云', 6, 13, 90], '10-30': ['阴', 5, 11, 133], '10-31': ['阴', 4, 10, 152],
    '11-01': ['晴', 12, 19, 32], '11-02': ['晴', 10, 18, 41], '11-03': ['多云', 9, 16, 58], '11-04': ['多云', 8, 15, 77], '11-05': ['阴', 7, 13, 96], '11-06': ['小雨', 6, 11, 70], '11-07': ['晴', 5, 13, 48]
  };
  function dayAdd(d, n){ var p = d.split('-'), t = new Date(2026, +p[0] - 1, +p[1] + n); return L.pad(t.getMonth() + 1) + '-' + L.pad(t.getDate()); }
  function wx(d){ return WX[d] || ['多云', 8, 15, 90]; }
  function aqiTxt(a){ return a <= 50 ? '优' : a <= 100 ? '良' : a <= 150 ? '轻度污染' : '中度污染'; }
  function nowTemp(){
    var w = wx(L.S.clock.d), h = +L.S.clock.t.slice(0, 2);
    var k = h >= 14 && h <= 16 ? 1 : h >= 10 && h < 14 ? 0.8 : h > 16 && h <= 19 ? 0.65 : h > 19 && h <= 23 ? 0.4 : h >= 6 && h < 10 ? 0.35 : 0.1;
    return Math.round(w[1] + (w[2] - w[1]) * k);
  }
  L.weatherNow = function(){ var w = wx(L.S.clock.d); return [w[0], nowTemp() + '°', '空气质量 ' + aqiTxt(w[3]) + ' · AQI ' + w[3]]; };
  var WICON = { '晴': '☀', '多云': '⛅', '阴': '☁', '小雨': '🌧' };
  V.weather = function(){
    var d = L.S.clock.d, w = wx(d), h = +L.S.clock.t.slice(0, 2), t = nowTemp();
    var bg = w[0] === '晴' ? 'linear-gradient(#3b7fc4,#76aee0)' : w[0] === '小雨' ? 'linear-gradient(#4b5663,#7b8794)' : 'linear-gradient(#5f7d99,#9db2c6)';
    if(h >= 19 || h < 6) bg = 'linear-gradient(#161f33,#344661)';
    var hours = '';
    for(var i = 0; i < 6; i++){ var hh = (h + i) % 24, tt = Math.max(w[1], t - Math.round(i * (hh >= 18 || hh < 6 ? 0.8 : -0.4))); hours += '<div><span>' + (i ? L.pad(hh) + '时' : '现在') + '</span><i>' + ((hh >= 19 || hh < 6) && w[0] === '晴' ? '☾' : WICON[w[0]]) + '</i><b>' + tt + '°</b></div>'; }
    var days = '';
    for(var j = 0; j < 7; j++){ var dd = dayAdd(d, j), x = wx(dd), di = L.dateInfo(dd); days += '<div class="wd"><span>' + (j ? '周' + di.w : '今天') + '</span><i>' + WICON[x[0]] + '</i><em>' + x[1] + '°</em><div class="bar"><b style="left:' + ((x[1] - 2) * 4) + '%;right:' + (100 - (x[2] - 2) * 4) + '%"></b></div><em>' + x[2] + '°</em></div>'; }
    return '<div class="view wx" style="background:' + bg + '">' + UI.sb('light') + '<div class="scroll"><div class="wx-top"><div class="c">仁民市</div><div class="t">' + t + '°</div><div class="s">' + w[0] + '　最高 ' + w[2] + '° 最低 ' + w[1] + '°</div></div>' +
      '<div class="wx-card"><div class="k">逐小时预报</div><div class="wx-h">' + hours + '</div></div>' +
      '<div class="wx-card"><div class="k">7 日预报</div>' + days + '</div>' +
      '<div class="wx-card wx-2"><div><div class="k">空气质量</div><b>' + w[3] + '</b><span>' + aqiTxt(w[3]) + '</span></div><div><div class="k">湿度</div><b>' + (w[0] === '小雨' ? 92 : w[0] === '阴' ? 74 : 51) + '%</b><span>' + (w[0] === '小雨' ? '露点 6°' : '体感舒适') + '</span></div></div>' +
      '<div class="wx-src">仁民市气象台 · 数据仅供参考</div></div>' + UI.homeBar(true) + '</div>';
  };

  // ---------- 时钟 ----------
  var ALARMS = [['a1', '06:50', '', '周一至周五', 0], ['a2', '07:30', '上班', '周一至周五', 1], ['a3', '09:00', '去图书馆还书', '10月18日', 1], ['a4', '23:00', '该睡了', '每天', 0]];
  var sw = { t: 0, run: false, at: 0, laps: [] }, swTimer = null;
  function swNow(){ return sw.t + (sw.run ? Date.now() - sw.at : 0); }
  function fmtSw(ms){ var cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000) % 60, m = Math.floor(ms / 60000); return L.pad(m) + ':' + L.pad(s) + '.' + L.pad(cs); }
  V.clock = function(c){
    var tab = c.tab || 'alarm', ph = P(), body = '';
    if(tab === 'alarm'){
      body = ALARMS.map(function(a){ var on = ph.alarms[a[0]] == null ? a[4] : ph.alarms[a[0]]; return '<div class="al' + (on ? '' : ' off') + '"><div><b>' + a[1] + '</b><span>' + esc(a[2] ? a[2] + '，' + a[3] : a[3]) + '</span></div><button class="ptg' + (on ? ' on' : '') + '" data-act="alarm:' + a[0] + '"><i></i></button></div>'; }).join('');
    } else if(tab === 'world'){
      body = [['仁民', 0, '今天'], ['东京', 1, '今天'], ['伦敦', -8, '今天'], ['纽约', -13, '今天']].map(function(z){ var h = (+L.S.clock.t.slice(0, 2) + z[1] + 24) % 24; return '<div class="al"><div><span>' + (z[1] ? (z[1] > 0 ? '+' : '') + z[1] + ' 小时' : '本地') + '</span><b style="font-size:calc(22px*var(--fs))">' + z[0] + '</b></div><b class="big">' + L.pad(h) + L.S.clock.t.slice(2) + '</b></div>'; }).join('');
    } else {
      body = '<div class="swt" id="swt">' + fmtSw(swNow()) + '</div><div class="swb"><button data-act="sw:lap">' + (sw.run ? '计次' : '复位') + '</button><button class="' + (sw.run ? 'stop' : 'go') + '" data-act="sw:run">' + (sw.run ? '停止' : '启动') + '</button></div>' +
        '<div class="laps">' + sw.laps.map(function(l, i){ return '<div><span>计次 ' + (sw.laps.length - i) + '</span><span>' + fmtSw(l) + '</span></div>'; }).join('') + '</div>';
    }
    var tabs = [['world', '世界时钟'], ['alarm', '闹钟'], ['sw', '秒表']].map(function(t){ return '<button class="' + (t[0] === tab ? 'on' : '') + '" data-act="clocktab:' + t[0] + '">' + t[1] + '</button>'; }).join('');
    return '<div class="view clockv">' + UI.sb('light') + UI.head(tab === 'alarm' ? '闹钟' : tab === 'world' ? '世界时钟' : '秒表').replace('class="apphead ', 'class="apphead dark ') + '<div class="scroll">' + body + '</div><div class="ctabs">' + tabs + '</div>' + UI.homeBar(true) + '</div>';
  };
  V.clock.after = function(c){
    clearInterval(swTimer);
    if(c.tab === 'sw' && sw.run) swTimer = setInterval(function(){ var e = $('#swt'); if(!e){ clearInterval(swTimer); return; } e.textContent = fmtSw(swNow()); }, 47);
  };
  var X = L.ACT_EXTRA = L.ACT_EXTRA || {};
  X.clocktab = function(a){ UI.cur().tab = a[0]; UI.render(); };
  X.alarm = function(a){ var ph = P(), al = ALARMS.filter(function(x){ return x[0] === a[0]; })[0]; var on = ph.alarms[a[0]] == null ? al[4] : ph.alarms[a[0]]; ph.alarms[a[0]] = on ? 0 : 1; L.save(); L.Audio.sfx('tap'); UI.render(); };
  X.sw = function(a){
    if(a[0] === 'run'){ if(sw.run){ sw.t = swNow(); sw.run = false; } else { sw.at = Date.now(); sw.run = true; } }
    else if(sw.run) sw.laps.unshift(swNow()); else { sw.t = 0; sw.laps = []; }
    UI.render();
  };

  // ---------- 计算器 ----------
  var calc = { cur: '0', acc: null, op: null, fresh: false };
  function cnum(s){ var n = parseFloat(s); return isNaN(n) ? 0 : n; }
  function cfmt(n){ if(!isFinite(n)) return '错误'; var s = String(+n.toPrecision(12)); return s.length > 11 ? n.toExponential(5) : s; }
  function apply(a, b, op){ return op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : op === '÷' ? a / b : b; }
  V.calc = function(){
    var keys = [['AC', 'f'], ['±', 'f'], ['%', 'f'], ['÷', 'o'], ['7'], ['8'], ['9'], ['×', 'o'], ['4'], ['5'], ['6'], ['−', 'o'], ['1'], ['2'], ['3'], ['+', 'o'], ['0', 'z'], ['.'], ['=', 'o']];
    return '<div class="view calcv">' + UI.sb('light') + '<div class="cdisp" id="cdisp">' + esc(calc.cur) + '</div><div class="ckeys">' +
      keys.map(function(k){ return '<button class="' + (k[1] || '') + (calc.op === k[0] && calc.fresh ? ' sel' : '') + '" data-ck="' + k[0] + '">' + k[0] + '</button>'; }).join('') + '</div>' + UI.homeBar(true) + '</div>';
  };
  V.calc.after = function(c, el){
    var box = $('.ckeys', el); if(!box) return;
    box.addEventListener('click', function(e){
      var b = e.target.closest('[data-ck]'); if(!b) return; var k = b.getAttribute('data-ck');
      if(/^[0-9]$/.test(k)){ if(calc.fresh || calc.cur === '0'){ calc.cur = k; calc.fresh = false; } else if(calc.cur.length < 11) calc.cur += k; }
      else if(k === '.'){ if(calc.fresh){ calc.cur = '0.'; calc.fresh = false; } else if(calc.cur.indexOf('.') < 0) calc.cur += '.'; }
      else if(k === 'AC'){ calc = { cur: '0', acc: null, op: null, fresh: false }; }
      else if(k === '±'){ calc.cur = cfmt(-cnum(calc.cur)); }
      else if(k === '%'){ calc.cur = cfmt(cnum(calc.cur) / 100); }
      else if(k === '='){ if(calc.op){ calc.cur = cfmt(apply(calc.acc, cnum(calc.cur), calc.op)); calc.acc = null; calc.op = null; calc.fresh = true; } }
      else { if(calc.op && !calc.fresh) calc.cur = cfmt(apply(calc.acc, cnum(calc.cur), calc.op)); calc.acc = cnum(calc.cur); calc.op = k; calc.fresh = true; }
      L.Audio.sfx('tap'); UI.render();
    });
  };

  // ---------- 地图 ----------
  var POI = {
    home: { n: '西塘新村', t: '住宅小区', x: 232, y: 300, d: function(){ return 'A、B、C、D 四栋，小区里有个池塘。<br>我的位置：D栋402' + (L.solved('P10') ? '<br><span class="old">曾用名：仁民小区（2003年更名）</span>' : ''); } },
    mall: { n: '惠民商场', t: '购物中心 · 10:00—22:00', x: 120, y: 205, d: function(){ return '距你 650 米 · 步行 9 分钟<br>三楼：小聚·家常菜（10月10日同学聚会）'; } },
    school: { n: '仁民市中学', t: '学校', x: 300, y: 165, d: function(){ return '距你 900 米'; } },
    lib: { n: '仁民市图书馆', t: '图书馆 · 9:00—17:00（周一闭馆）', x: 92, y: 420, d: function(){ return '距你 1.6 公里 · 公交 4 站<br>借阅到期：《仁民市地方志·民俗卷》10月18日'; } },
    metro: { n: '仁民路站', t: '地铁 2 号线', x: 178, y: 352, d: function(){ return '距你 400 米 · 首班 06:10 末班 22:40'; } },
    office: { n: '公司', t: '工作地点', x: 318, y: 470, d: function(){ return '通勤 25 分钟'; } }
  };
  V.map = function(c){
    var sel = c.p ? POI[c.p] : null, q = c.q || '';
    var hits = q ? Object.keys(POI).filter(function(k){ return (POI[k].n + POI[k].t).indexOf(q) >= 0; }) : [];
    var pins = Object.keys(POI).map(function(k){ var p = POI[k]; return k === 'home' ? '<g data-act="mappoi:home" style="cursor:pointer"><circle cx="' + p.x + '" cy="' + p.y + '" r="13" fill="#3b82f6" opacity=".2"/><circle cx="' + p.x + '" cy="' + p.y + '" r="6" fill="#3b82f6" stroke="#fff" stroke-width="2.5"/></g>' :
      '<g data-act="mappoi:' + k + '" style="cursor:pointer"><path d="M' + p.x + ' ' + p.y + 'c-7-9-9-12-9-16a9 9 0 0 1 18 0c0 4-2 7-9 16z" fill="' + (c.p === k ? '#e8453c' : '#ef6f63') + '"/><circle cx="' + p.x + '" cy="' + (p.y - 16) + '" r="3" fill="#fff"/><text x="' + (p.x + 12) + '" y="' + (p.y - 10) + '" font-size="11" fill="#333">' + p.n + '</text></g>'; }).join('');
    var map = '<svg viewBox="0 0 390 560" class="mapsvg"><rect width="390" height="560" fill="#eef0eb"/>' +
      '<path d="M0 470 C80 450 140 500 220 485 C300 470 340 500 390 490 L390 560 L0 560Z" fill="#a8cde8"/>' +
      '<g fill="#dfe8d6"><rect x="200" y="255" width="80" height="80" rx="6"/><rect x="60" y="380" width="70" height="60" rx="6"/></g><ellipse cx="248" cy="300" rx="14" ry="9" fill="#a8cde8"/>' +
      '<g stroke="#fff" stroke-width="10" fill="none"><path d="M0 230H390"/><path d="M0 360H390"/><path d="M160 0V470"/><path d="M290 0V480"/></g>' +
      '<g stroke="#f6c86b" stroke-width="7" fill="none"><path d="M0 120 C120 140 260 100 390 130"/></g>' +
      '<g font-size="10" fill="#8a8f86"><text x="10" y="226">仁民路</text><text x="10" y="356">西塘街</text><text x="166" y="20" transform="rotate(90 166 20)">惠民大道</text><text x="8" y="116">环城路</text><text x="222" y="250">西塘新村</text></g>' + pins + '</svg>';
    var card = sel ? '<div class="mcard"><b>' + sel.n + '</b><span>' + sel.t + '</span><p>' + sel.d() + '</p></div>' :
      q ? '<div class="mcard">' + (hits.length ? hits.map(function(k){ return '<div class="hit" data-act="mappoi:' + k + '"><b>' + POI[k].n + '</b><span>' + POI[k].t + '</span></div>'; }).join('') : '<span>附近没有找到“' + esc(q) + '”</span>') + '</div>' :
      '<div class="mcard"><span>我的位置</span><b>西塘新村 · D栋</b></div>';
    return '<div class="view mapv">' + UI.sb('dark') + '<div class="msearch"><input id="mq" placeholder="搜索地点" value="' + esc(q) + '"></div><div class="mwrap">' + map + '</div>' + card + UI.homeBar() + '</div>';
  };
  V.map.after = function(c, el){
    var i = $('#mq', el); if(!i) return;
    i.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); c.q = i.value.trim(); c.p = null; UI.render(); } });
  };
  X.mappoi = function(a){ var c = UI.cur(); c.p = a[0]; c.q = ''; UI.render(); };

  // ---------- 健康 ----------
  var STEPS = { '10-11': 6420, '10-12': 8811, '10-13': 9230, '10-14': 7012, '10-15': 8640, '10-16': 10233, '10-17': 3105, '10-18': 6890, '10-19': 9120, '10-20': 8452, '10-21': 7731,
    '10-22': 9004, '10-23': 8210, '10-24': 2954, '10-25': 1730, '10-26': 4210, '10-27': 6650, '10-28': 3820, '10-29': 5106, '10-30': 4877, '10-31': 2390, '11-01': 812 };
  function stepsOf(d){ var s = STEPS[d] || 6000; if(d === L.S.clock.d){ var h = +L.S.clock.t.slice(0, 2), m = +L.S.clock.t.slice(3); s = Math.round(s * Math.min(1, (h * 60 + m) / (21 * 60))); } return s; }
  V.health = function(){
    var d = L.S.clock.d, s = stepsOf(d), bars = '', mx = 11000;
    for(var i = 6; i >= 0; i--){ var dd = dayAdd(d, -i), v = stepsOf(dd), di = L.dateInfo(dd); bars += '<div><i style="height:' + Math.max(4, v / mx * 100) + '%"' + (i ? '' : ' class="on"') + '></i><span>' + (i ? di.w : '今') + '</span></div>'; }
    // 10月24日夜里：他一直在家，门也没有开——可手机记下了一段步数
    var sleep = d >= '10-25' && d <= '10-31' ? '<div class="hc"><div class="k">睡眠 · 10月24日</div><b>5 小时 12 分</b><span>02:10 入睡 · 07:22 醒来</span><p class="dim">睡眠期间记录到步数：412</p></div>' : '';
    return '<div class="view healthv">' + UI.sb('dark') + UI.head('健康') + '<div class="scroll"><div class="hc"><div class="k">今日步数</div><b>' + s.toLocaleString() + '</b><span>约 ' + (s * 0.00068).toFixed(1) + ' 公里 · ' + Math.round(s * 0.04) + ' 千卡</span><div class="hbars">' + bars + '</div></div>' + sleep +
      '<div class="hc"><div class="k">心率</div><b>' + (L.S.ch === 'ch3' ? 96 : 72) + ' <small>次/分</small></b><span>最近一次 · ' + L.S.clock.t + '</span></div>' +
      '<div class="hc"><div class="k">屏幕使用时间 · 今天</div><b>' + (2 + (L.S.ch.length % 4)) + ' 小时 ' + (13 + Object.keys(L.S.evid).length) + ' 分</b><span>使用最多：浏览器</span></div></div>' + UI.homeBar() + '</div>';
  };

  // ---------- 外卖 ----------
  var ORDERS = [
    ['10-09 21:40', '便利店（仁民路店）', '泡面 ×2　酸奶', 18.5, ''],
    ['10-12 19:05', '张记麻辣烫', '麻辣烫（微辣）', 31, ''],
    ['10-14 12:30', '黄焖鸡米饭', '黄焖鸡米饭（大份）', 22, ''],
    ['10-17 20:12', '老街烧腊（惠民店）', '叉烧烧鸭双拼饭', 26, '已放至西塘新村北门保安室取餐柜'],
    ['10-20 19:48', '兰州拉面', '牛肉拉面　加蛋', 19, ''],
    ['10-23 20:31', '张记麻辣烫', '麻辣烫（微辣）', 29, ''],
    ['10-27 12:15', '粥铺', '皮蛋瘦肉粥　油条', 16, '']
  ];
  V.food = function(){
    var now = L.S.clock.d + ' ' + L.S.clock.t;
    var list = ORDERS.filter(function(o){ return o[0] <= now; }).reverse();
    return '<div class="view foodv">' + UI.sb('dark') + UI.head('饿了就点') + '<div class="scroll"><div class="faddr"><span>送至</span><b>西塘新村 D栋402</b><em>默认</em></div><div class="fk">我的订单</div>' +
      list.map(function(o){ var p = o[0].split(' ')[0].split('-'); return '<div class="ford"><div class="fh"><b>' + esc(o[1]) + '</b><span>已送达</span></div><div class="fi">' + esc(o[2]) + '</div><div class="fm"><span>' + (+p[0]) + '月' + (+p[1]) + '日 ' + o[0].split(' ')[1] + '</span><span>¥' + o[3].toFixed(2) + '</span></div>' + (o[4] ? '<div class="fn">' + esc(o[4]) + '</div>' : '') + '<button data-act="food:again">再来一单</button></div>'; }).join('') +
      '</div>' + UI.homeBar() + '</div>';
  };
  X.food = function(){ L.toast(L.S.ch === 'ch3' ? '已经过了配送时间。' : '妈说过，别老点外卖。'); };

  // ---------- 设置 ----------
  function tg(k, on){ return '<button class="ptg' + (on ? ' on' : '') + '" data-act="phtog:' + k + '"><i></i></button>'; }
  V.settings = function(){
    var ph = P(), w = wallOf(ph.wall);
    return '<div class="view settings">' + UI.sb('dark') + '<div class="apphead" style="background:#f2f2f7"><button class="back" data-act="home">‹</button>设置</div><div class="scroll">' +
      '<div class="grp"><div class="me"><i class="ph"><img src="' + L.DATA.PEOPLE.me.img + '" alt="舟"></i><span class="mt"><b>许一舟</b><em>一舟的手机 · 仁通 5G</em></span></div></div>' +
      '<div class="grp"><div>飞行模式' + tg('air', ph.air) + '</div><div>无线局域网<span>' + (ph.wifi ? 'XT-D402' : '关闭') + ' ›</span></div><div>蓝牙' + tg('bt', ph.bt) + '</div><div>蜂窝网络<span>仁通 5G ›</span></div></div>' +
      '<div class="grp"><div>通知<span>›</span></div><div>声音与触感<span>›</span></div><div>勿扰模式' + tg('dnd', ph.dnd) + '</div></div>' +
      '<div class="grp"><div class="bri">显示与亮度<input type="range" min="35" max="100" value="' + Math.round(ph.bri * 100) + '" data-bri></div><div data-act="open:wall" style="cursor:pointer">壁纸<span>' + esc(w.n) + (later() ? '（？）' : '') + ' ›</span></div></div>' +
      '<div class="grp"><div data-act="open:battery" style="cursor:pointer">电池<span>' + L.S.clock.bat + '% ›</span></div><div>存储空间<span>已用 87.3 GB / 128 GB</span></div><div>隐私与安全<span>›</span></div></div>' +
      '<div class="grp"><div data-act="outer:settings" style="cursor:pointer">游戏设置（音量 · 字号 · 惊吓效果）<span>›</span></div><div data-act="outer:saves" style="cursor:pointer">存档与读档<span>›</span></div></div>' +
      '<div class="cap">以上两项属于《莲》网站本身（真实玩家层），并非主人公手机的设置。</div>' +
      '<div class="grp"><div>关于本机<span>RM-2026 · RenOS 14.2</span></div></div>' +
      '<div class="cap">本机所有应用均为虚构，不会读取你的真实通讯录、账号或位置。</div></div>' + UI.homeBar() + '</div>';
  };
  V.settings.after = function(c, el){ var r = $('[data-bri]', el); if(r) r.addEventListener('input', function(){ P().bri = r.value / 100; applyBri(); L.save(); }); };
  X.phtog = function(a){
    var ph = P(), k = a[0];
    if(k === 'air'){ L.toast('开了飞行模式，就收不到消息了。'); return; }
    ph[k] = ph[k] ? 0 : 1; L.save(); L.Audio.sfx('tap'); UI.render(); if(k === 'torch') torchFx();
  };
  V.wall = function(){
    var ph = P();
    return '<div class="view settings">' + UI.sb('dark') + UI.head('壁纸') + '<div class="scroll"><div class="wpick">' + WALLS.map(function(w){ return '<div data-act="setwall:' + w.id + '" class="' + (w.id === ph.wall ? 'on' : '') + '"><img src="' + w.f + '" alt=""><span>' + esc(w.n) + (w.id === ph.wall ? ' ✓' : '') + '</span></div>'; }).join('') + '</div>' +
      '<div class="cap">选中的照片会同时用作锁屏和主屏幕壁纸。</div></div>' + UI.homeBar() + '</div>';
  };
  X.setwall = function(a){ P().wall = a[0]; L.save(); L.toast('已设为锁屏和主屏幕壁纸'); UI.render(); };
  V.battery = function(){
    var rows = [['浏览器', 38], ['聊聊', 17], ['智能猫眼（后台）', 9], ['相册', 6], ['仁民有线', 4], ['相机', 3]];
    if(UI.chAtLeast && UI.chAtLeast('ch4')) rows.splice(1, 0, ['看家', 14]);
    return '<div class="view settings">' + UI.sb('dark') + UI.head('电池') + '<div class="scroll"><div class="grp"><div>电量<span>' + L.S.clock.bat + '%</span></div><div>低电量模式' + tg('low', P().low) + '</div></div>' +
      '<div class="cap">自上次充满电以来的耗电</div><div class="grp">' + rows.map(function(r){ return '<div>' + r[0] + '<span>' + r[1] + '%</span></div>'; }).join('') + '</div></div>' + UI.homeBar() + '</div>';
  };

  // ---------- 亮度 ----------
  function applyBri(){
    var scr = $('#screen'); if(!scr) return;
    var d = $('#bri'); if(!d){ d = document.createElement('div'); d.id = 'bri'; scr.appendChild(d); }
    d.style.opacity = L.S ? (1 - P().bri) * 0.75 : 0;
  }
  function torchFx(){ var b = $('.lock .round.torch'); if(b) b.classList.toggle('on', !!P().torch); }

  // ---------- 控制中心（点状态栏右侧） ----------
  X.cc = function(){
    var scr = $('#screen'); if(!scr || $('#cc')) return;
    var ph = P(), o = document.createElement('div'); o.id = 'cc'; o.className = 'ccv';
    function tile(k, ic, n, on){ return '<button class="cct' + (on ? ' on' : '') + '" data-cc="' + k + '"><i>' + ic + '</i><span>' + n + '</span></button>'; }
    function draw(){
      o.innerHTML = '<div class="cc-in"><div class="cc-g">' + tile('air', '✈', '飞行模式', ph.air) + tile('cell', '▮▮', '蜂窝数据', 1) + tile('wifi', '◠', ph.wifi ? 'XT-D402' : '无线局域网', ph.wifi) + tile('bt', 'ᛒ', '蓝牙', ph.bt) + '</div>' +
        '<div class="cc-r"><div class="cc-music"><b>晚风</b><span>未在播放</span></div><div class="cc-bri"><span>☀</span><input type="range" min="35" max="100" value="' + Math.round(ph.bri * 100) + '"></div></div>' +
        '<div class="cc-g">' + tile('torch', A.icon('torch'), '手电筒', ph.torch) + tile('dnd', '☾', '勿扰', ph.dnd) + tile('rot', '⟳', '竖屏锁定', ph.rot) + tile('calc', A.icon('calc'), '计算器', 0) + '</div>' +
        '<div class="cc-g">' + tile('camera', A.icon('camera2'), '相机', 0) + tile('clock', A.icon('clock'), '闹钟', 0) + tile('weather', A.icon('weather'), '天气', 0) + tile('settings', '⚙', '设置', 0) + '</div><div class="cc-x">点空白处收起</div></div>';
      var r = $('input', o); r.addEventListener('input', function(){ ph.bri = r.value / 100; applyBri(); L.save(); });
    }
    draw(); scr.appendChild(o); L.Audio.sfx('tap');
    o.addEventListener('click', function(e){
      var b = e.target.closest('[data-cc]');
      if(!b){ if(!e.target.closest('.cc-r')) close(); return; }
      var k = b.getAttribute('data-cc');
      if(k === 'air'){ L.toast('开了飞行模式，就收不到消息了。'); return; }
      if(k === 'cell') return;
      if({ calc: 1, camera: 1, clock: 1, weather: 1, settings: 1 }[k]){ close(); UI.open(k === 'clock' ? 'clock' : k); return; }
      ph[k] = ph[k] ? 0 : 1; L.save(); L.Audio.sfx('tap'); draw(); torchFx();
    });
    function close(){ if(o.parentNode) o.parentNode.removeChild(o); UI.render(); }
  };

  // ---------- 状态栏：右侧可点（控制中心）；勿扰时显示月亮 ----------
  var sb0 = UI.sb;
  UI.sb = function(tone){
    var h = sb0(tone);
    if(!L.S) return h;
    return h.replace('<span class="r">', '<span class="r" data-act="cc" title="控制中心">' + (P().dnd ? '☾ ' : ''));
  };

  // ---------- 锁屏：手电筒、相机可用 ----------
  var lock0 = V.lock, lockAfter = V.lock.after;
  V.lock = function(c){
    return lock0(c).replace('<div class="round">🔦</div>', '<div class="round torch' + (P().torch ? ' on' : '') + '" data-act="phtog:torch">' + A.icon('torch') + '</div>')
      .replace('<div class="round">📷</div>', '<div class="round" data-act="open:camera">' + A.icon('camera2') + '</div>');
  };
  for(var k in lock0) if(lock0.hasOwnProperty(k)) V.lock[k] = lock0[k];
  V.lock.after = lockAfter;

  // ---------- 桌面第二页 ----------
  var APPS2 = [['clock', '时钟', '#1c1c1e', 'clock'], ['calc', '计算器', '#3a3a3c', 'calc'], ['map', '地图', '#fff', 'map'], ['health', '健康', '#fff', 'health'], ['food', '饿了就点', '#ffb300', 'food'], ['games', '小游戏', '#5d6b3f', 'games']];
  UI.homePage2 = function(){
    var up = [['10-18 10:00', '去图书馆还书'], ['10-24 18:00', '小区门禁（周六日18:00—次日10:00）'], ['10-25 18:00', '小区门禁（周六日18:00—次日10:00）'], ['10-31 18:00', '小区门禁（周六日18:00—次日10:00）'], ['11-01 18:00', '小区门禁（周六日18:00—次日10:00）']];
    var now = L.S.clock.d + ' ' + L.S.clock.t, nx = up.filter(function(u){ return u[0] >= now; }).slice(0, 2);
    var cal = '<div class="widget cal2"><div class="c">日程</div>' + (nx.length ? nx.map(function(u){ var p = u[0].split(' '), d = p[0].split('-'); return '<div class="ev"><b>' + (+d[0]) + '月' + (+d[1]) + '日 ' + p[1] + '</b>' + esc(u[1]) + '</div>'; }).join('') : '<div class="ev">今天没有日程</div>') + '</div>';
    return cal + '<div class="grid">' + APPS2.map(function(a){ return '<button class="app" data-act="open:' + a[3] + '"><div class="ico" style="background:' + a[2] + '">' + A.icon(a[0]) + '</div><span>' + a[1] + '</span></button>'; }).join('') + '</div>';
  };
  var hp = 0;
  var home0 = V.home, homeAfter = V.home.after;
  V.home = function(c){
    var h = home0(c), i = h.indexOf('<div class="widget">'), j = h.indexOf('<div class="grid">'); if(i < 0 || j < 0) return h;
    var gEnd = h.indexOf('</button></div>', j) + '</button></div>'.length;
    return h.slice(0, i) + '<div class="pages" id="hpages"><div class="pg">' + h.slice(i, gEnd) + '</div><div class="pg">' + UI.homePage2() + '</div></div><div class="pdots"><i data-pg="0"' + (hp ? '' : ' class="on"') + '></i><i data-pg="1"' + (hp ? ' class="on"' : '') + '></i></div>' + h.slice(gEnd);
  };
  for(var k2 in home0) if(home0.hasOwnProperty(k2)) V.home[k2] = home0[k2];
  V.home.after = function(c, el){
    if(homeAfter) homeAfter(c, el);
    var pg = $('#hpages', el); if(!pg) return;
    pg.scrollLeft = hp * pg.clientWidth;
    var dots = el.querySelectorAll('.pdots i');
    function mark(){ var n = Math.round(pg.scrollLeft / pg.clientWidth); if(n !== hp){ hp = n; } [].forEach.call(dots, function(d, x){ d.classList.toggle('on', x === n); }); }
    pg.addEventListener('scroll', mark, { passive: true });
    [].forEach.call(dots, function(d){ d.addEventListener('click', function(){ pg.scrollTo({ left: +d.getAttribute('data-pg') * pg.clientWidth, behavior: 'smooth' }); }); });
    // 电脑上用鼠标拖动翻页
    pg.addEventListener('pointerdown', function(e){ if(e.pointerType !== 'mouse') return; drag = { pg: pg, x0: e.clientX, s0: pg.scrollLeft, moved: false }; });
    pg.addEventListener('click', function(e){ if(dragMoved){ e.stopPropagation(); e.preventDefault(); dragMoved = false; } }, true);
  };
  var drag = null, dragMoved = false;
  window.addEventListener('pointermove', function(e){ if(!drag) return; var dx = e.clientX - drag.x0; if(Math.abs(dx) > 6) drag.moved = true; if(drag.moved){ drag.pg.style.scrollSnapType = 'none'; drag.pg.scrollLeft = drag.s0 - dx; } });
  window.addEventListener('pointerup', function(e){
    if(!drag) return; var d = drag; drag = null; dragMoved = d.moved; if(!d.moved) return;
    var dx = e.clientX - d.x0, n = Math.abs(dx) > 50 ? (dx < 0 ? 1 : 0) : hp;
    d.pg.style.scrollSnapType = ''; d.pg.scrollTo({ left: n * d.pg.clientWidth, behavior: 'smooth' }); hp = n;
  });

  // 回桌面、解锁：回到第一页（和真手机一样）
  var uh = UI.home, uu = UI.unlock;
  UI.home = function(){ hp = 0; return uh.apply(this, arguments); };
  UI.unlock = function(){ hp = 0; return uu.apply(this, arguments); };
  // 每次换页后套用亮度遮罩
  var render0 = UI.render;
  UI.render = function(){ render0.apply(this, arguments); applyBri(); };
})();
