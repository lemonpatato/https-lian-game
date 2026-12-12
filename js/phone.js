/* 《莲》第一层：主人公的手机 */
(function(){
  'use strict';
  var D = L.DATA, A = L.ART, esc = L.esc;
  var UI = L.UI = {};
  var stack = [{ v: 'lock' }];
  UI.cur = function(){ return stack[stack.length - 1]; };
  UI.stack = function(){ return stack; };

  // ---------- 导航 ----------
  UI.open = function(v, p){ UI.keepPos(); var o = { v: v }; if(p) for(var k in p) o[k] = p[k]; stack.push(o); if(stack.length > 30) stack.shift(); L.Audio.sfx('tap'); UI.render(); };
  UI.replace = function(v, p){ stack.pop(); UI._noKeep = true; UI.open(v, p); };
  // 打开新页面前记住当前页面的滚动位置（试玩反馈：从聊天里点开图片再返回，要重新往上翻）
  UI.keepPos = function(){ if(UI._noKeep){ UI._noKeep = false; return; } var c = UI.cur(), el = L.$('#view'); if(!c || !el) return; var sc = L.$('.scroll', el) || L.$('.bview', el); if(sc){ c._sc = sc.scrollTop; c._n = c.v === 'chat' ? L.thread(c.th).msgs.length : null; } };
  UI.back = function(){ if(stack.length > 1) stack.pop(); else stack = [{ v: 'home' }]; UI.render(); };
  UI.home = function(){ stack = [{ v: 'home' }]; UI.render(); };
  UI.lock = function(){ stack = [{ v: 'lock' }]; UI.render(); };
  UI.viewingThread = function(){ var c = UI.cur(); return c.v === 'chat' ? c.th : null; };

  // ---------- 渲染 ----------
  var V = UI.V = {};
  UI.render = function(){
    var c = UI.cur(), el = L.$('#view');
    if(!el) return;
    if(!V[c.v]){ console.warn('无此页面', c.v); c = { v: 'home' }; stack = [c]; }
    var prevScroll = null;
    var sc = L.$('.scroll', el) || L.$('.bview', el);
    if(sc && UI._last === c) prevScroll = sc.scrollTop;
    el.innerHTML = V[c.v](c);
    UI._last = c;
    var f = V[c.v].after; if(f) f(c, el);
    if(prevScroll == null && c._sc != null){ prevScroll = c._sc; if(c.v === 'chat' && c._n !== L.thread(c.th).msgs.length) prevScroll = null; }
    c._sc = null;
    if(prevScroll != null){ var s2 = L.$('.scroll', el) || L.$('.bview', el); if(s2) s2.scrollTop = prevScroll; }
    L.Audio.ambient(V[c.v].amb ? V[c.v].amb(c) : (L.S.ch === 'ch3' && !L.fired('E_VOICE_SRC') ? 'night' : null));
    UI.visit(c);
    UI.assist(c);
  };
  // ---------- 悬浮的“回到桌面”小圆点（试玩反馈：误进浏览器后找不到回桌面的办法） ----------
  UI.assist = function(c){
    var b = L.$('#assist');
    if(!b){
      var scr = L.$('#screen'); if(!scr) return;
      b = document.createElement('div'); b.id = 'assist'; b.title = '回到桌面'; b.innerHTML = '<i></i>';
      scr.appendChild(b);
      var sy = null, moved = false, top0 = 0;
      b.addEventListener('pointerdown', function(e){ sy = e.clientY; moved = false; top0 = b.offsetTop; try{ b.setPointerCapture(e.pointerId); }catch(er){} e.stopPropagation(); });
      b.addEventListener('pointermove', function(e){ if(sy == null) return; var dy = e.clientY - sy; if(Math.abs(dy) > 6) moved = true; if(moved){ var h = scr.clientHeight; b.style.top = Math.max(60, Math.min(h - 110, top0 + dy / (scr.getBoundingClientRect().height / h))) + 'px'; } });
      b.addEventListener('pointerup', function(e){ sy = null; if(!moved){ L.Audio.unlock(); if(L.SH && L.SH.st) L.SH.close(); UI.home(); } else { L.S.assistY = b.style.top; } });
      b.addEventListener('click', function(e){ e.stopPropagation(); });
      if(L.S.assistY) b.style.top = L.S.assistY;
    }
    var hide = { lock: 1, home: 1, inter: 1, call: 1 }[c.v];
    b.style.display = hide ? 'none' : '';
    if(!hide && !L.S.assistTip){ L.S.assistTip = 1; L.save(); setTimeout(function(){ L.toast('右边的小圆点＝回到桌面（屏幕最下面的横条也可以）'); b.classList.add('tip'); setTimeout(function(){ b.classList.remove('tip'); }, 4200); }, 600); }
  };
  UI.visit = function(c){ var k = c.v + (c.th ? ':' + c.th : '') + (c.id ? ':' + c.id : ''); if(!L.S.visited[k]){ L.S.visited[k] = L.now(); } };
  UI.refresh = function(soft){
    if(!L.$('#view')) return;
    var c = UI.cur();
    if(V[c.v] && V[c.v].live){ var keep = null; var inp = L.$('#chatInput'); if(inp) keep = inp.value; UI.render(); if(keep){ var i2 = L.$('#chatInput'); if(i2) i2.value = keep; } }
    else { var sb = L.$('#view .sb'); if(sb) sb.outerHTML = UI.sb(sb.classList.contains('light') ? 'light' : 'dark'); }
  };
  UI.sb = function(tone){
    var c = L.S.clock, low = c.bat <= 20;
    return '<div class="sb ' + tone + '"><span>' + c.t + (L.S.rec ? '<span class="recd" title="识别度">◉ ' + L.S.rec + '%</span>' : '') + '</span><span class="r">' + (L.S.ch === 'ch5' && c.t < '04' ? '仁通 3G' : c.net) + ' · ' + c.bat + '% <span class="bat' + (low ? ' low' : '') + '"><i style="width:' + Math.max(2, c.bat * 0.2) + 'px"></i></span></span></div>';
  };
  function head(title, act, cls){ return '<div class="apphead ' + (cls || '') + '"><button class="back" data-act="back">‹</button>' + esc(title) + (act || '') + '</div>'; }
  UI.head = head;
  function homeBar(light){ return '<div class="home-ind' + (light ? ' light' : '') + '" data-act="home" title="回到桌面"></div>'; }
  UI.homeBar = homeBar;
  UI.homeBar = homeBar;
  function unreadTotal(){ var n = 0; for(var k in L.S.th) n += L.S.th[k].unread || 0; return n; }
  function avatarOf(id){
    var t = D.THREADS[id]; if(t && t.av) return A.avatar(t.av[0], t.av[1]);
    var p = D.PEOPLE[(t && t.p) || id] || { c: '?', bg: '#999' }; return A.avatar(p.c, p.bg, p.img);
  }
  function lastMsg(th){ var t = L.S.th[th]; if(!t || !t.msgs.length) return null; for(var i = t.msgs.length - 1; i >= 0; i--) if(t.msgs[i].k !== 'sys') return t.msgs[i]; return t.msgs[t.msgs.length - 1]; }
  function preview(m, group){
    if(!m) return '';
    var who = group && m.f !== 'me' && D.PEOPLE[m.f] ? D.PEOPLE[m.f].n.replace(/（.*）/, '') + '：' : '';
    var x = { t: m.x, img: '[图片]', link: '[链接] ' + (m.title || ''), voice: '[语音] ' + (m.dur || 3) + '″', art: '[文章] ' + (D.ARTICLES[m.id] ? D.ARTICLES[m.id].t : ''), fail: '[未发出] ' + m.x, sys: m.x, file: '[文件]' }[m.k];
    return who + (x || '');
  }
  UI.preview = preview;
  function fmtTs(ts){ if(!ts) return ''; var p = ts.split(' '); var d = p[0], t = p[1] || ''; if(d === L.S.clock.d) return t; var di = d.split('-'); return +di[0] + '月' + (+di[1]) + '日 ' + t; }
  UI.fmtTs = fmtTs;

  // ---------- 锁屏 ----------
  function lockCard(k){
    var th, m;
    if(k === 'sh' || k === 'mom' || k === 'xt' || k === 'food'){
      th = L.S.th[k]; if(!th) return '';
      m = lastMsg(k); var name = D.THREADS[k].n.replace(/（\d+）/, '');
      var more = th.unread > 1 ? '<div class="m">另有 ' + (th.unread - 1) + ' 条消息</div>' : '';
      return '<div class="ncard" data-act="open:chat:' + k + '"><div class="ic" style="background:' + (k === 'food' ? '#f5a623' : '#07c160') + '">' + A.icon(k === 'food' ? 'shuye' : 'chat') + '</div><div class="b"><div class="t">' + esc(k === 'food' ? '饿了就点' : name) + '<span>' + (th.unread ? (k === 'sh' && L.S.ch === 'prologue' ? '现在' : fmtTs(m.ts)) : '') + '</span></div><div class="x">' + esc(preview(m, D.THREADS[k].group)) + '</div>' + more + '</div></div>';
    }
    if(k === 'cal') return '<div class="ncard" data-act="open:cal"><div class="ic" style="background:#ff3b30;font-weight:700">18</div><div class="b"><div class="t">日历<span>明天</span></div><div class="x">10:00 去图书馆还书</div></div></div>';
    if(k === 'peep') return '<div class="ncard" data-act="open:peep"><div class="ic" style="background:#333">' + A.icon('eye') + '</div><div class="b"><div class="t">智能猫眼<span>1分钟前</span></div><div class="x">检测到门外有人停留</div><div style="margin-top:6px;border-radius:8px;overflow:hidden;height:86px;background:#111">' + A.ph.peephole('figure').replace('<svg ', '<svg style="width:100%;height:100%" preserveAspectRatio="xMidYMid slice" ') + '</div></div></div>';
    if(k === 'sms'){ var s = L.S.sms[L.S.sms.length - 1]; return '<div class="ncard" data-act="open:sms"><div class="ic" style="background:#34c759">' + A.icon('mail') + '</div><div class="b"><div class="t">信息 · ' + esc(s.from) + '<span>' + fmtTs(s.at) + '</span></div><div class="x">' + esc(s.x) + '</div></div></div>'; }
    if(k === 'lian') return '<div class="ncard" data-act="br:lian-game.renmin.site/chapters"><div class="ic" style="background:#111">' + A.icon('lotus') + '</div><div class="b"><div class="t">莲<span>' + fmtTs('10-28 02:49') + '</span></div><div class="x">《莲》第五章 · 野佛 已开放。点击继续。</div></div></div>';
    if(k === 'lianc'){ var cd = L.toSatMidnight(); return '<div class="ncard" data-act="br:lian-game.renmin.site/"><div class="ic" style="background:#111">' + A.icon('lotus') + '</div><div class="b"><div class="t">莲<span>现在</span></div><div class="x">距周六午夜：' + cd.text + '。请确认你已读懂规则。</div></div></div>'; }
    if(k === 'weather') return '<div class="ncard" data-act="home"><div class="ic" style="background:#4aa3df">☀</div><div class="b"><div class="t">天气<span>现在</span></div><div class="x">仁民市 晴 12°～19°　空气质量 优</div></div></div>';
    return '';
  }
  V.lock = function(){
    var c = L.S.clock, di = L.dateInfo(c.d);
    var wall = (L.S.ch === 'ch5' || L.S.ch === 'ch6') && !L.flag('calm') ? 'lotus' : '';
    var notes = (L.S.locknotes || []).map(lockCard).join('');
    var acts = '';
    if(L.S.ch === 'ch3' && !L.fired('E_DOOR_NO')){
      acts = '<div class="acts"><button class="' + (L.fired('E_PEEP') ? 'done' : '') + '" data-act="open:peep">看看猫眼</button><button class="' + (L.fired('E_MOMCALL') ? 'done' : '') + '" data-act="call:mom">给妈妈打电话</button><button data-act="open:chat:mom">翻聊天记录</button>' +
        (L.fired('E_PEEP') && L.fired('E_MOMCALL') ? '<button style="background:#5a1f1a" data-act="open:door">门外的人……</button>' : '') + '</div>';
    }
    return '<div class="view lock"><div class="wall">' + A.lockWall(wall) + '</div>' + UI.sb('light').replace('<span>' + c.t + '</span>', '<span>' + c.net.replace('5G', '仁通 5G') + '</span>') +
      '<div class="date">' + di.m + '月' + di.d + '日 星期' + di.w + '</div><div class="clock">' + c.t + '</div>' +
      '<div class="notes">' + notes + '</div>' + acts +
      '<div class="bottom"><div class="round">🔦</div><div class="fp" data-act="unlock"><div class="fpi">' + FP + '</div><span>轻触指纹解锁</span></div><div class="round">📷</div></div>' + homeBar(true) + '</div>';
  };
  V.lock.live = true;
  var FP = '<svg viewBox="0 0 48 48" width="34" height="34" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M14 12a16 16 0 0 1 20 0"/><path d="M10 20a16 16 0 0 1 28 0"/><path d="M15 34c2-4 2-8 2-11a7 7 0 0 1 14 0c0 5-1 10-3 14"/><path d="M21 37c2-4 3-9 3-14"/><path d="M11 30c1-2 1.5-4.5 1.5-7"/><path d="M36 26c0 4-.6 7-1.6 10"/></svg>';
  V.lock.after = function(c, el){
    // 指纹：轻触即可；也保留“上滑解锁”（触屏、鼠标拖动、滚轮都可以）
    var y0 = null, v = L.$('.lock', el);
    v.addEventListener('pointerdown', function(e){ if(e.target.closest('.acts,.ncard,button')) return; y0 = e.clientY; });
    v.addEventListener('pointerup', function(e){ if(y0 != null && y0 - e.clientY > 80) UI.unlock(); y0 = null; });
    v.addEventListener('wheel', function(e){ if(e.deltaY > 40) UI.unlock(); }, { passive: true });
  };
  UI.unlock = function(){ L.Audio.sfx('unlock'); stack = [{ v: 'home' }]; UI.render(); };

  // ---------- 桌面 ----------
  var APPS = [
    ['chat', '聊聊', '#07c160', 'chats'], ['browser', '浏览器', '#fff', 'browser'], ['album', '相册', '#fff', 'album'], ['notes', '备忘录', '#fff', 'notes'],
    ['cal', '日历', '#fff', 'cal'], ['files', '文件', '#4a90e2', 'files'], ['shuye', '薯页', '#ef4b6b', 'shuye'], ['settings', '设置', '#8e8e93', 'settings'],
    ['eye', '智能猫眼', '#333', 'peep'], ['tv', '仁民有线', '#b8382a', 'tv'], ['cam', '看家', '#1f8a6e', 'cam']
  ];
  V.home = function(){
    var di = L.dateInfo(L.S.clock.d);
    var wall = (L.S.ch === 'ch5' || L.S.ch === 'ch6') && !L.flag('calm') ? 'lotus' : '';
    var weather = L.weatherNow ? L.weatherNow() : L.S.ch === 'epilogue' ? ['晴', '19°', '空气质量 优 · AQI 32'] : L.S.ch === 'ch3' ? ['小雨', '11°', '空气质量 轻度污染 · AQI 141'] : ['多云', '17°', '空气质量 轻度污染 · AQI 128'];
    var grid = APPS.map(function(a){
      var ico = a[0] === 'cal' ? '<div style="text-align:center;line-height:1.05"><div style="font-size:calc(10px*var(--fs));color:#ff3b30">周' + di.w + '</div><div style="font-size:calc(26px*var(--fs));color:#111">' + di.d + '</div></div>' : A.icon(a[0]);
      var b = '';
      if(a[0] === 'chat'){ var n = unreadTotal(); if(n) b = '<span class="badge">' + n + '</span>'; }
      if(a[0] === 'album'){ var np = Object.keys(L.S.newPh).length; if(np) b = '<span class="badge">' + np + '</span>'; }
      return '<button class="app" data-act="open:' + a[3] + '"><div class="ico" style="background:' + a[2] + '">' + ico + '</div><span>' + a[1] + '</span>' + b + '</button>';
    }).join('');
    var sticky = UI.sticky();
    var miss = L.S.calls.filter(function(x){ return x.t === 'miss' && !x.seen; }).length;
    return '<div class="view home"><div class="wallsvg">' + A.homeWall(wall) + '</div>' + UI.sb('light') +
      '<div class="widget"><div class="c">仁民市 · ' + weather[0] + '</div><div class="deg">' + weather[1] + '</div><div class="s">' + weather[2] + '</div></div>' +
      '<div class="grid">' + grid + '</div>' + sticky +
      '<div class="dock"><button class="app" data-act="open:dial"><div class="ico" style="background:#34c759">' + A.icon('phone') + '</div>' + (miss ? '<span class="badge">' + miss + '</span>' : '') + '</button>' +
      '<button class="app" data-act="open:sms"><div class="ico" style="background:#30b35a">' + A.icon('mail') + '</div>' + ((L.S.sms || []).some(function(s){ return /wy\.renmin-life\.com/.test(s.x); }) && !L.flag('wyChecked') ? '<span class="badge">1</span>' : '') + '</button>' +
      '<button class="app" data-act="open:camera"><div class="ico" style="background:#1c1c1e">' + A.icon('camera') + '</div></button>' +
      '<button class="app" data-act="open:music"><div class="ico" style="background:#ff9f0a">' + A.icon('music') + '</div></button></div>' + homeBar() + '</div>';
  };
  V.home.live = true;
  // 桌面引导条：“游戏提示”关闭时，只保留推进剧情必需的那几条（睡觉、天亮、门外的敲门声……），其余方向提示改到备忘录“调查记录”里手动查看
  var ESSENTIAL = ['week', 'morning3', 'epi', 'open:door', 'open:peep', 'call:mom', 'open:p08'];
  UI.sticky = function(){
    var h = UI._sticky(); if(!h || L.settings.hintsEnabled) return h;
    var m = h.match(/data-act="([^"]+)"/); return m && ESSENTIAL.indexOf(m[1]) >= 0 ? h : '';
  };
  UI.stickyText = function(){ return (UI._sticky() || '').replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/→/g, '').trim(); };
  UI._sticky = function(){
    var s = '', act = 'noop';
    function go(a, t){ act = a; s = t; }
    if(L.S.ch === 'prologue' && !L.fired('E_LINK')) go('open:chat:sh', '<b>沈槐</b>发来了一个链接。<b>去聊聊看看 →</b>');
    if(L.S.ch === 'ch1' && !L.fired('E_CH2')) go('br:lian-game.renmin.site/', '《莲》还开着。<b>回到游戏 →</b>');
    if(L.S.ch === 'ch2' && !L.flag('sleepReady')) go('open:chat:sh', '沈槐好像还有话说。<b>打开聊天 →</b>');
    if(L.flag('sleepReady')) return '<div class="sticky" data-act="week">已经快十二点了。明天还要去图书馆还书。<br><b>锁屏休息 →</b></div>';
    if(L.S.ch === 'ch3' && !L.fired('E_DOOR_NO')){
      if(L.fired('E_PEEP') && L.fired('E_MOMCALL')) return '<div class="sticky" data-act="open:door" style="background:rgba(70,20,18,.9)">咚、咚、咚。门外的人还在敲门。<br><b>决定怎么做 →</b></div>';
      if(L.fired('E_PEEP')) return '<div class="sticky" data-act="call:mom" style="background:rgba(40,20,18,.85)">门外的人说自己是妈妈。<br><b>先给妈妈打个电话 →</b></div>';
      return '<div class="sticky" data-act="open:peep" style="background:rgba(40,20,18,.85)">咚、咚、咚——有人在敲门。<br><b>先看看猫眼 →</b></div>';
    }
    if(L.fired('E_VOICE') && !L.solved('P08')) return '<div class="sticky" data-act="open:p08" style="background:rgba(40,20,18,.88)">卧室里传来一声：“舟舟——”<br>你想起楼道告示上那半句话。<b>拼出第五条 →</b></div>';
    if(L.solved('P08') && !L.fired('E_VOICE_SRC')) return '<div class="sticky" data-act="open:p08">第五条：请先确认声音的来源。<b>去确认 →</b></div>';
    if(L.fired('E_VOICE_SRC') && !L.fired('E_MORNING3')) return '<div class="sticky" data-act="morning3">那一夜，再没有人敲门。<br><b>天亮了 →</b></div>';
    if(L.fired('E_MORNING3') && !L.solved('P07')) go('open:chat:xt', '业主群里，何姨昨晚有一条消息没发出去。<b>去看看 →</b>');
    if(L.S.ch === 'ch4' && !L.solved('P10')) go('br:rmdfz-archive.net/old/', '查查这个小区以前是什么地方。<b>打开地方志资料库 →</b>');
    if(L.S.ch === 'ch5' && !L.fired('E_DIARY')) go('br:rmdfz-archive.net/old/admin.asp', '管理员档案里，还有一份<b>手稿</b>没有读。<b>继续 →</b>');
    if(L.flag('ch5Open') && !L.solved('P11')) go('br:lian-game.renmin.site/chapters', '《莲》第五章 · 野佛 已开放。<b>章节选择 →</b>');
    if(L.solved('P11') && !L.fired('E_VISION')) go('br:lian-game.renmin.site/vision', '供桌上的神像动了一下。<b>回到《莲》→</b>');
    if(L.fired('E_VISION') && !L.fired('E_CH6')) go('br:lian-game.renmin.site/vision', '幻象还没有结束。<b>回到《莲》→</b>');
    if(L.S.ch === 'ch6' && !L.flag('finalOpen') && L.fired('E_CH6_TALK')) go('open:chat:sh', '沈槐还在等你回复。<b>打开聊天 →</b>');
    if(L.S.ch === 'ch6' && L.flag('finalOpen') && !L.S.choice.end) go('br:lian-game.renmin.site/final', '最后一份档案，在《莲》第六章里。<b>打开 →</b>');
    if(L.flag('sleepReady2')) return '<div class="sticky" data-act="epi">十一点五十。所有的声音都停了。<br><b>睡吧 →</b></div>';
    if(L.S.ch === 'epilogue') go('br:lian-game.renmin.site/save', '好像做了一个很长、很真实的梦。浏览器里还开着一个网页。<b>看看 →</b>');
    return s ? '<div class="sticky" data-act="' + act + '">' + s + '</div>' : '';
  };

  // ---------- 聊天列表 ----------
  V.chats = function(){
    var ids = Object.keys(L.S.th).filter(function(k){ return L.S.th[k].msgs.length; });
    ids.sort(function(a, b){ var ma = lastMsg(a), mb = lastMsg(b); return (mb ? mb.ts : '') > (ma ? ma.ts : '') ? 1 : -1; });
    var list = ids.map(function(k){
      var t = L.S.th[k], m = lastMsg(k), meta = D.THREADS[k] || { n: k };
      return '<div class="citem' + (meta.muted ? ' muted' : '') + '" data-act="open:chat:' + k + '">' + avatarOf(k) + (t.unread ? '<span class="dot">' + t.unread + '</span>' : '') +
        '<div class="b"><div class="n">' + esc(meta.n) + '<span>' + (m ? fmtTs(m.ts) : '') + '</span></div><div class="p">' + esc(preview(m, meta.group)) + '</div></div></div>';
    }).join('');
    return '<div class="view chatlist">' + UI.sb('dark') + '<div class="apphead"><button class="back" data-act="home">‹</button>聊聊' + (unreadTotal() ? '（' + unreadTotal() + '）' : '') + '</div><div class="scroll">' + list + '</div>' + homeBar() + '</div>';
  };
  V.chats.live = true;

  // ---------- 聊天 ----------
  function bubble(m, th, i){
    var meta = D.THREADS[th] || {};
    if(m.k === 'sys') return '<div class="msys">' + esc(m.x) + '</div>';
    var me = m.f === 'me';
    var av = me ? A.avatar(D.PEOPLE.me.c, D.PEOPLE.me.bg, D.PEOPLE.me.img) : (D.PEOPLE[m.f] ? A.avatar(D.PEOPLE[m.f].c, D.PEOPLE[m.f].bg, D.PEOPLE[m.f].img) : avatarOf(th));
    var who = meta.group && !me ? '<div class="who">' + esc(D.PEOPLE[m.f] ? D.PEOPLE[m.f].n : m.f) + '</div>' : '';
    var b = '';
    if(m.k === 't') b = '<div class="bub">' + esc(m.x) + '</div>';
    else if(m.k === 'img') b = '<div class="bub img" data-act="photo:' + m.id + '">' + UI.photoHTML(m.id, 'ph') + '</div>';
    else if(m.k === 'link') b = '<div class="bub link" data-act="link:' + m.url + '"><div class="lt">' + esc(m.title) + '</div><div class="lr"><div class="ld">' + esc(m.desc) + '</div><div class="li">莲</div></div><div class="lu">' + esc(m.url) + '</div></div>';
    else if(m.k === 'voice') b = '<div class="bub voice" data-act="voice:' + th + ':' + i + '">' + (me ? '' : '◖) ') + m.dur + '″' + (m.open ? '<div class="vt">' + esc(m.x) + '</div>' : '') + '</div>';
    else if(m.k === 'art'){ var a = D.ARTICLES[m.id]; b = '<div class="bub art" data-act="open:article:' + m.id + '"><div style="height:90px;background:#111;display:flex;align-items:center;justify-content:center">' + A.lotusMini('#d8bf86').replace('<svg ', '<svg style="width:90px" ') + '</div><div class="ah">' + esc(a.t) + '</div><div class="as">' + esc(a.date) + '</div></div>'; }
    else if(m.k === 'fail') return '<div class="m' + (me ? ' me' : '') + '">' + av + '<div class="col">' + who + '<div style="display:flex;align-items:center">' + (me ? '<span class="failmark">!</span>' : '') + '<div class="bub' + (me ? ' fail' : '') + '" data-act="failmsg:' + th + ':' + i + '" style="cursor:pointer;' + (me ? '' : 'border:1px dashed #fa5151;color:#777') + '">' + esc(m.x) + '</div>' + (me ? '' : '<span class="failmark" style="margin:0 0 0 4px">!</span>') + '</div>' + (me ? '' : '<div style="font-size:calc(11px*var(--fs));color:#fa5151;margin-top:3px">消息未送达 · 点击查看</div>') + '</div></div>';
    return '<div class="m' + (me ? ' me' : '') + '">' + av + '<div class="col">' + who + b + '</div></div>';
  }
  function gap(a, b){ if(!a) return true; if(a.slice(0, 5) !== b.slice(0, 5)) return true; var ta = a.slice(6).split(':'), tb = b.slice(6).split(':'); return Math.abs((+tb[0] * 60 + +tb[1]) - (+ta[0] * 60 + +ta[1])) > 10; }
  V.chat = function(c){
    var th = c.th, t = L.thread(th), meta = D.THREADS[th] || { n: th };
    t.unread = 0;
    var out = '', last = null;
    t.msgs.forEach(function(m, i){ if(m.ts && gap(last, m.ts)){ out += '<div class="mt">' + fmtTs(m.ts) + '</div>'; last = m.ts; } out += bubble(m, th, i); });
    var opts = '';
    if(t.opt && D.CHAT[t.opt] && D.CHAT[t.opt].opt && !L.S.q.some(function(x){ return x.th === th; })){
      opts = '<div class="opts"><div class="ol">选择回复</div>' + D.CHAT[t.opt].opt.map(function(o, i){ return '<button data-act="reply:' + t.opt + ':' + i + '">' + esc(o.t) + '</button>'; }).join('') + '</div>';
    }
    var canType = !meta.group;
    var input = '<div class="chatin">' + opts + (canType ? '<div class="row"><input id="chatInput" placeholder="' + (th === 'sh' && L.S.ch === 'ch2' ? '问问后续什么时候更新…' : '说点什么…') + '" maxlength="60"><button class="send" data-act="send:' + th + '">发送</button></div>' : '<div style="text-align:center;font-size:calc(12px*var(--fs));color:#999;padding:6px">群消息免打扰中</div>') + '</div>';
    var prof = (!meta.group && !meta.sub) ? '<span class="act" data-act="open:profile:' + th + '" style="font-size:calc(20px*var(--fs));color:#111">···</span>' : '';
    return '<div class="view chat">' + UI.sb('dark') + head(meta.n, prof) + '<div class="scroll" id="msgScroll"><div class="msgs">' + out + '</div>' + (L.typing === th ? '<div class="typing">对方正在输入…</div>' : '') + '</div>' + input + homeBar() + '</div>';
  };
  V.chat.live = true;
  V.chat.after = function(c, el){
    var s = L.$('#msgScroll', el); if(s) s.scrollTop = s.scrollHeight;
    var inp = L.$('#chatInput', el);
    if(inp) inp.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); UI.sendText(c.th); } });
    if(inp && L.zaiFill) L.zaiFill();
  };
  UI.sendText = function(th){ var inp = L.$('#chatInput'); if(!inp) return; var v = inp.value.trim(); if(!v) return; inp.value = ''; L.freeText(th, v); if(L.zaiCheck) L.zaiCheck(v); };
  UI.typing = function(th){ if(UI.cur().v === 'chat') UI.refresh(); };
  V.profile = function(c){
    var p = D.PEOPLE[c.th] || {};
    return '<div class="view profile">' + UI.sb('dark') + head('') + '<div class="scroll"><div class="top">' + A.avatar(p.c, p.bg, p.img) + '<div><div style="font-size:calc(19px*var(--fs));font-weight:600">' + esc(p.n) + '</div><div style="font-size:calc(13px*var(--fs));color:#888;margin-top:4px">地区：' + esc(p.region || '') + '</div></div></div>' +
      '<div class="kv"><div><b>个性签名</b>' + esc(p.sign || '') + '</div><div><b>来源</b>' + esc(p.src || '') + '</div>' + (p.added ? '<div><b>添加时间</b>' + esc(p.added) + '</div>' : '') + '</div>' +
      (c.th === 'sh' ? '<div class="kv"><div style="cursor:pointer" data-act="open:shuye"><b>薯页</b>@槐树下 ›</div></div>' : '') + '</div>' + homeBar() + '</div>';
  };
  V.article = function(c){
    var a = D.ARTICLES[c.id]; L.addNote('a_' + c.id);
    var body = a.body().map(function(p){ return '<p>' + p + '</p>'; }).join('');
    return '<div class="view article">' + UI.sb('dark') + head('莲规则怪谈') + '<div class="scroll"><div class="in"><h1>' + esc(a.t) + '</h1><div class="meta"><a>莲规则怪谈</a>　' + esc(a.date) + '</div>' + (a.cover ? '<img src="assets/img/' + a.cover + '.jpg" class="f-dim" style="margin-bottom:14px">' : '') + body + '</div></div>' + homeBar() + '</div>';
  };

  // ---------- 照片 ----------
  var ARTMAP = { campus: 'campus', cake: 'cake', cat: 'cat', sunset: 'sunset', group: 'group', food: 'food', book: 'book', duck: 'duck', stair: 'stairNotice', lotusYard: 'lotusYard', notebook: 'notebook', notePaper: 'notePaper', oldnotice: 'oldnotice', noRemember: 'noRemember', p1978: 'p1978', monitor: 'monitor' };
  UI.photoHTML = function(id, cls){
    if(id === 'monitor') return A.ph.monitor();
    if(id === 'peephole') return A.ph.peephole('figure');
    if(id === 'p1978') return A.ph.p1978();
    if(id === 'neg') return A.ph.p1978(true);
    var p = D.PHOTOS[id]; if(!p) return '';
    if(p.img) return '<img src="assets/img/' + p.img + '.jpg" class="' + (cls || '') + '" alt="">';
    if(p.src) return '<img src="' + p.src + '" class="' + (cls || '') + '" alt="" style="width:100%;height:100%;object-fit:cover">';
    var f = A.ph[ARTMAP[p.art] || p.art]; return f ? f().replace('<svg ', '<svg class="' + (cls || '') + '" ').replace('<img class="phimg"', '<img class="phimg ' + (cls || '') + '"') : '';
  };
  V.album = function(){
    var ids = L.S.album.slice().reverse();
    var g = ids.map(function(id){ return '<div data-act="photo:' + id + '">' + UI.photoHTML(id).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ') + (L.S.newPh[id] ? '<span class="new"></span>' : '') + '</div>'; }).join('');
    var f = D.PHOTOS.p_group;
    return '<div class="view album">' + UI.sb('dark') + '<div class="scroll"><div class="big"><h1>相册<span data-act="home">完成</span></h1></div>' +
      '<div class="feat" data-act="photo:p_group">' + UI.photoHTML('p_group') + '<div class="cap"><b>中文系2020届 · 毕业后第一次聚会</b><div>10月10日 19:52 · 仁民市 惠民商场三楼</div></div></div>' +
      '<div class="sec">最近项目<span>' + (229 + ids.length) + ' 张</span></div><div class="g">' + g + '</div></div>' + homeBar() + '</div>';
  };
  V.album.live = true;
  V.photo = function(c){
    var id = c.id, p = D.PHOTOS[id] || { t: '', d: '', loc: '' };
    if(L.S.phd && L.S.phd[id]){ var p0 = p; p = {}; for(var k0 in p0) p[k0] = p0[k0]; p.d = L.S.phd[id]; }
    delete L.S.newPh[id];
    var list = L.S.album.slice().reverse(), idx = list.indexOf(id);
    var spots = (p.spots || []).map(function(s, i){ return '<div class="hot' + (c.inv ? ' reveal' : '') + '" style="left:' + s.x + '%;top:' + s.y + '%;width:' + s.w + '%;height:' + s.h + '%" data-act="spot:' + id + ':' + i + '"></div>'; }).join('');
    var note = c.note != null && p.spots ? '<div class="zoomnote">' + esc(p.spots[c.note].n) + '</div>' : '';
    // 照片上的字太小看不清时，可以切到“文字版”（试玩反馈）
    if(c.tr && p.tr) note += '<div class="phtr">' + esc(p.tr) + '</div>';
    var info = c.info ? '<div class="info"><b>' + esc(p.t) + '</b><br>拍摄时间：' + esc(id === 'p_1978' ? '1981-06-03 （？）' : '2026-' + p.d) + '<br>地点：' + esc(p.loc || '—') + (id === 'p_noremember' ? '<br>设备：本机　前置/后置：后置<br><span style="color:#e88">你不记得自己拍过这张。</span>' : '') + (id === 'p_1978' ? '<br><span style="color:#e88">它出现在你的相册里。你没有下载过它。</span>' : '') + (id === 'p_unknown' ? '<br>设备：未知　来源：未知<br><span style="color:#e88">' + ({ '10-25': '今天', '10-26': '昨天', '10-27': '前天' }[L.S.clock.d] || '10月25日') + '凌晨03:12，你在睡觉。这是你家楼道。</span>' : '') + '</div>' : '';
    var nav = '<button data-act="pnav:' + (idx + 1) + '"' + (idx >= list.length - 1 || idx < 0 ? ' disabled style="opacity:.3"' : '') + '>‹ 上一张</button>' +
      (p.spots ? '<button data-act="pinv:' + id + '">' + (c.inv ? '结束调查' : '🔍 调查细节') + '</button>' : '') +
      (p.tr ? '<button data-act="ptr">' + (c.tr ? '看照片' : '📄 文字版') + '</button>' : '') +
      '<button data-act="pinfo:' + id + '">ⓘ 信息</button>' +
      '<button data-act="pnav:' + (idx - 1) + '"' + (idx <= 0 ? ' disabled style="opacity:.3"' : '') + '>下一张 ›</button>';
    if(id === 'p_1978' && !L.hasEvid('I05')) setTimeout(function(){ L.addEvid('I05'); }, 300);
    return '<div class="view phview">' + UI.sb('light') + '<div class="ptop"><button data-act="back" style="font-size:calc(16px*var(--fs))">‹ 返回</button><span>' + esc(p.d) + '</span><span style="width:50px"></span></div>' +
      '<div class="pwrap"><div class="pin">' + UI.photoHTML(id) + spots + note + '</div></div>' + info + '<div class="pbot">' + nav + '</div>' + homeBar(true) + '</div>';
  };

  // ---------- 备忘录 ----------
  D.NOTES = {
    n_inv: { t: '调查笔记（《莲》）', b: function(){ var ks = Object.keys(L.S.inner.notes); return ks.length ? ks.map(function(k){ return '· ' + D.INV[k]; }).join('\n') : '（在社区公告里点击可疑的地方，会自动记在这里）'; } },
    n_task: { t: '《莲》新居民任务', b: function(){ var t = L.S.inner.tasks; return (t.t1 ? '☑' : '☐') + ' 阅读社区公告\n' + (t.t2 ? '☑' : '☐') + ' 到物业办公室完成新居民登记\n' + (t.t3 ? '☑' : '☐') + ' 熟悉小区环境'; } },
    n_five: { t: '第五条？', act: 'open:p08', b: function(){ return '公告里第五条是空白的。\n今晚卧室里有人叫我的名字。\n\n点击开始拼合 →'; } },
    n_shop: { t: '购物清单', b: function(){ return '牙膏\n洗衣液\n灯泡（楼道那个是物业管的，别买）\n橘子'; } },
    n_book: { t: '想读的书', b: function(){ return '《仁民市地方志·民俗卷》✓ 10.18还\n《看不见的城市》\n《夜航西飞》'; } },
    n_tl: { t: '时间线草稿', b: function(){ return D.TIMELINE.filter(function(e){ return L.hasEvid(e.need); }).map(function(e){ return e.y + '　' + e.x + (e.cf ? '　（矛盾！）' : ''); }).join('\n') || '（收集到带年份的线索后自动整理）'; } }
  };
  V.notes = function(){
    var ids = ['n_mine', 'n_log'].concat(L.S.notes.filter(function(n){ return D.NOTES[n]; }).reverse()).concat(['n_inv', 'n_tl', 'n_shop', 'n_book']);
    var seen = {};
    var list = ids.filter(function(i){ if(seen[i]) return false; seen[i] = 1; return true; }).map(function(id){
      if(id === 'n_mine') return '<div class="it" data-act="open:note:n_mine"><b>我的笔记</b><div>' + esc(L.S.myNote ? L.S.myNote.slice(0, 30) : '随手记点什么') + '</div></div>';
      var n = D.NOTES[id]; return '<div class="it" data-act="' + (n.act || 'open:note:' + id) + '"><b>' + esc(n.t) + '</b><div>' + esc(n.b().split('\n')[0]) + '</div></div>';
    }).join('');
    return '<div class="view notesapp">' + UI.sb('dark') + '<div class="apphead" style="background:#f7f5ef"><button class="back" data-act="home">‹</button>备忘录</div><div class="scroll">' + list + '</div>' + homeBar() + '</div>';
  };
  V.note = function(c){
    if(c.id === 'n_mine') return '<div class="view notesapp">' + UI.sb('dark') + head('我的笔记') + '<textarea id="myNote" placeholder="在这里记录你的推理……（自动保存）">' + esc(L.S.myNote) + '</textarea>' + homeBar() + '</div>';
    var n = D.NOTES[c.id];
    var extra = c.id === 'n_log' && !L.settings.hintsEnabled ? '<div style="padding:0 16px 14px"><button class="lgbtn sm" style="width:100%;margin:0;color:#333;border-color:#bbb" data-act="showguide">' + (L.S.showGuide ? '隐藏调查方向' : '显示调查方向') + '</button></div>' : '';
    return '<div class="view notesapp">' + UI.sb('dark') + head(n.t) + '<div class="scroll"><div class="notebody">' + esc(n.b()) + '</div>' + extra + '</div>' + homeBar() + '</div>';
  };
  V.note.after = function(c, el){ var t = L.$('#myNote', el); if(t) t.addEventListener('input', function(){ L.S.myNote = t.value; L.save(); }); };

  // ---------- 日历 ----------
  var CAL = { '10-10': '18:00 同学聚会（惠民商场三楼）', '10-18': '10:00 去图书馆还书', '10-24': '', '10-31': '', '11-01': '' };
  V.cal = function(c){
    var m = c.m || +L.S.clock.d.split('-')[0];
    var first = new Date(2026, m - 1, 1).getDay(), days = new Date(2026, m, 0).getDate();
    var cells = '';
    for(var i = 0; i < first; i++) cells += '<div></div>';
    var today = L.S.clock.d;
    for(var d = 1; d <= days; d++){ var k = L.pad(m) + '-' + L.pad(d); cells += '<div class="' + (k === today ? 't ' : '') + (CAL[k] ? 'e' : '') + '" data-act="calday:' + k + '">' + d + '</div>'; }
    var sel = c.day || today;
    var ev = CAL[sel] ? '<div>' + esc(CAL[sel]) + (sel === '10-18' && L.S.ch !== 'prologue' && L.S.ch !== 'ch1' ? ' ✓' : '') + '</div>' : '<div style="border-color:#ddd;color:#999">无日程</div>';
    return '<div class="view cal">' + UI.sb('dark') + '<div class="apphead" style="background:#fff"><button class="back" data-act="home">‹</button>2026年<span class="act" data-act="calm:' + (m === 10 ? 11 : 10) + '">' + (m === 10 ? '11月 ›' : '‹ 10月') + '</span></div><div class="scroll"><div class="mh">' + m + '月</div><div class="wk">' + L.WEEK.map(function(w){ return '<div>' + w + '</div>'; }).join('') + '</div><div class="days">' + cells + '</div><div class="evs"><div style="font-size:calc(13px*var(--fs));color:#999;border:0;background:none;padding:0">' + sel.replace('-', '月') + '日</div>' + ev + '</div></div>' + homeBar() + '</div>';
  };

  // ---------- 文件 ----------
  function files(){
    var f = [{ id: 'contract', n: '房屋租赁合同.pdf', s: '09-10 · 2.1MB' }, { id: 'proof', n: '校对稿_第三章_v3.docx', s: '10-16 · 186KB' }, { id: 'cv', n: '简历_许一舟.pdf', s: '03-02 · 420KB' }];
    if(L.S.ch !== 'prologue' && L.S.ch !== 'ch1' && L.S.ch !== 'ch2') f.unshift({ id: 'attach', n: '附件1_社区公告.jpg', s: '10-24 18:00 · 随短信下载' });
    return f;
  }
  V.files = function(){
    return '<div class="view files" style="background:#f2f2f7">' + UI.sb('dark') + '<div class="apphead"><button class="back" data-act="home">‹</button>文件</div><div class="scroll">' +
      files().map(function(x){ return '<div class="it" data-act="open:file:' + x.id + '"><div class="fi">' + x.n.split('.').pop().toUpperCase() + '</div><div><div class="n">' + esc(x.n) + '</div><div class="s">' + esc(x.s) + '</div></div></div>'; }).join('') + '</div>' + homeBar() + '</div>';
  };
  V.file = function(c){
    var body = '';
    if(c.id === 'contract') body = '<div class="paper white"><h2 class="c">房屋租赁合同</h2><p class="ni">出租方（甲方）：陈××（委托 仁民物业管理有限公司 代管）</p><p class="ni">承租方（乙方）：许一舟</p><p class="ni">房屋地址：仁民市老城区西塘路17号 <b>西塘新村D栋402室</b></p><p class="ni">租期：2026年9月10日至2027年9月9日</p><p class="ni">第七条　乙方须遵守小区管理规定（见附件1）。</p><p class="ni" style="color:#8e2a22">附件1：（未附）</p></div>';
    if(c.id === 'attach') body = '<p style="font-size:calc(12px*var(--fs));color:#888;padding:10px 14px 0">附件1_社区公告.jpg（10月24日 18:00 随物业短信自动下载）</p>' + L.renderDoc('R00') + '<p style="font-size:calc(13px*var(--fs));color:#8e2a22;padding:0 14px 20px">……和游戏里那张公告，一字不差。</p>';
    if(c.id === 'proof') body = '<div class="paper white"><p class="ni">第三章　（校对第三遍）</p><p class="ni">……她把钥匙放在门垫底下，说：“回来晚了就自己开门，别敲。”</p><p class="ni" style="color:#8e2a22">【批注】此处“别敲”后应为句号。</p></div>';
    if(c.id === 'cv') body = '<div class="paper white"><p class="ni"><b>许一舟</b>　1998年生　仁民大学中文系2020届</p><p class="ni">现任：文化公司文案编辑（校对）</p><p class="ni">爱好：推理小说、解谜游戏、城市散步</p></div>';
    if(c.id === 'contract') L.flag('readContract', true);
    return '<div class="view" style="background:#2a2a2a">' + UI.sb('light') + head('文件') + '<div class="scroll">' + body + '</div>' + homeBar(true) + '</div>';
  };

  // ---------- 信息 ----------
  V.sms = function(){
    var list = L.S.sms.slice().sort(function(a, b){ return a.at < b.at ? 1 : -1; });
    return '<div class="view" style="background:#fff">' + UI.sb('dark') + '<div class="apphead" style="background:#fff"><button class="back" data-act="home">‹</button>信息</div><div class="scroll">' +
      list.map(function(s){ var link = /wy\.renmin-life\.com/.test(s.x) ? ' data-act="br:wy.renmin-life.com"' : /lian-game/.test(s.x) ? ' data-act="br:lian-game.renmin.site/chapters"' : ''; var dot = /wy\.renmin-life\.com/.test(s.x) && !L.flag('wyChecked') ? '<span class="dot">1</span>' : ''; return '<div class="citem"' + link + '><div class="avatar" style="background:#8e8e93;border-radius:50%">信</div>' + dot + '<div class="b"><div class="n">' + esc(s.from) + '<span>' + fmtTs(s.at) + '</span></div><div style="font-size:calc(14px*var(--fs));color:#333;line-height:1.5;margin-top:3px;white-space:normal">' + esc(s.x) + '</div></div></div>'; }).join('') + '</div>' + homeBar() + '</div>';
  };
  V.sms.after = function(){ if(L.S.ch === 'ch3') L.addEvid('X03'); };

  // ---------- 电话 ----------
  var CONTACTS = [['妈妈', 'mom'], ['沈槐', 'sh'], ['保安室', '01412709'], ['物业前台', '01412701'], ['公司-陈姐', 'boss']];
  V.dial = function(c){
    var tab = c.tab || 'pad';
    L.S.calls.forEach(function(x){ x.seen = 1; });
    var body = '';
    if(tab === 'pad'){
      var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
      body = '<div class="num">' + esc(c.num || '') + '</div><div class="pad">' + keys.map(function(k){ return '<button data-act="key:' + k + '">' + k + '</button>'; }).join('') + '</div><div style="display:flex;justify-content:center;gap:30px;align-items:center"><span style="width:50px"></span><button class="call" data-act="dialgo">✆</button><button style="width:50px;font-size:calc(20px*var(--fs));color:#999" data-act="key:del">⌫</button></div>';
    } else if(tab === 'rec'){
      body = '<div class="scroll recent">' + L.S.calls.map(function(x){ return '<div class="it"><div><div class="n' + (x.t === 'miss' ? ' miss' : '') + '">' + esc(x.n) + '</div><div class="s">' + (x.t === 'miss' ? '未接来电' : x.t === 'in' ? '呼入' : '呼出') + (x.d ? ' · ' + x.d : '') + '</div></div><div class="s">' + fmtTs(x.at) + '</div></div>'; }).join('') + '</div>';
    } else {
      body = '<div class="scroll recent">' + CONTACTS.map(function(x){ return '<div class="it" data-act="call:' + x[1] + '"><div class="n">' + x[0] + '</div><div class="s">' + (/^\d/.test(x[1]) ? x[1].replace(/^(\d{4})/, '$1-') : '') + '</div></div>'; }).join('') + '</div>';
    }
    return '<div class="view dial">' + UI.sb('dark') + '<div class="apphead" style="background:#fff"><button class="back" data-act="home">‹</button>电话</div><div style="flex:1;display:flex;flex-direction:column;overflow:hidden">' + body + '</div><div class="tabs"><button class="' + (tab === 'rec' ? 'on' : '') + '" data-act="dtab:rec">最近通话</button><button class="' + (tab === 'con' ? 'on' : '') + '" data-act="dtab:con">联系人</button><button class="' + (tab === 'pad' ? 'on' : '') + '" data-act="dtab:pad">拨号</button></div>' + homeBar() + '</div>';
  };
  // 通话脚本
  UI.callScript = function(who){
    var ch = L.S.ch, n = L.norm(who);
    if(who === 'mom'){
      if(ch === 'ch3' && !L.fired('E_MOMCALL')) return { name: '妈妈', lines: [['n', '正在呼叫…'], ['n', '嘟——嘟——'], ['o', '喂？舟舟？这么晚了还没睡？'], ['me', '妈，你在哪？'], ['o', '我在你们小区门口的保安室呢！本来想给你个惊喜，坐晚班车过来的，七点多到的，大门关了。'], ['o', '保安说周六晚上六点就关门，非让我在这登记，等到早上十点才能进……他们说给你打过电话，你没接。'], ['me', '那……我家门外敲门的是谁？'], ['o', '什么门外？你别吓我。'], ['o', '保安小伙子说了，晚上谁敲门都别开。我挺好的，这有暖气。'], ['o', '我没给你发消息啊，手机快没电了一直没看。你睡你的，明早见。'], ['n', '通话结束 01:48']], fx: 'E_MOMCALL' };
      if(ch === 'ch3') return { name: '妈妈', lines: [['n', '正在呼叫…'], ['o', '又咋了？妈在保安室挺好的，别开门，快睡。'], ['n', '通话结束']] };
      if(ch === 'epilogue') return { name: '妈妈', lines: [['o', '喂，舟舟？起这么早。'], ['me', '妈……上周六你来过我这吗？'], ['o', '来过啊，你忘啦？在保安室待了一晚上，第二天给你带的橘子。'], ['o', '你是不是又熬夜了？'], ['n', '通话结束']] };
      return { name: '妈妈', lines: [['o', '喂？吃饭没？'], ['me', '吃了。没事，就打个电话。'], ['o', '没事就好，早点睡，别老熬夜。'], ['n', '通话结束']] };
    }
    if(who === 'sh'){
      if(ch === 'ch6' || ch === 'epilogue') return { name: '沈槐', lines: [['o', '喂。'], ['o', '我在。你要说什么，发消息就行，我都看。'], ['n', '通话结束']] };
      if(ch === 'ch3') return { name: '沈槐', lines: [['n', '正在呼叫…'], ['n', '对方未接听'], ['n', '（他发来消息：在呢，打字吧，外婆睡了）']], fx: null };
      return { name: '沈槐', lines: [['n', '正在呼叫…'], ['n', '对方正忙，请稍后再拨']] };
    }
    if(n === '01412709') return { name: '保安室', lines: ch === 'ch3' ? [['o', '保安室。'], ['me', '我是D栋402的，我妈是不是在你们那儿？'], ['o', '许先生是吧？阿姨在这，登记了，挺好的。七点多给你打过电话没打通。'], ['o', '晚上不管谁敲门，都别开。我们一直在岗。'], ['me', '可是现在就有人在敲我家的门，用我妈的声音。'], ['o', '……你等一下。'], ['n', '（键盘声。监控切换的声音。）'], ['o', 'D栋四楼走廊的监控我调出来了。你家门口，一个人都没有。'], ['o', '许先生，别开门，也别出声。我们这就上去。'], ['n', '通话结束']] : ch === 'ch5' ? [['o', '保安室，07号。'], ['o', '……许先生？晚上别站在窗户边上。'], ['n', '对方已挂断']] : [['o', '保安室。有事请到岗亭登记。'], ['n', '通话结束']] };
    if(n === '01412701') return { name: '物业前台', lines: [['n', '您好，仁民物业服务时间为工作日9:00至17:00。'], ['n', '夜间事务请联系保安室。']] };
    if(n === '01427035' || n === '0142703' || n === '01412703'){
      if(ch === 'prologue' || ch === 'ch1' || ch === 'ch2') return { name: who, lines: [['n', '您拨打的号码是空号，请查证后再拨。']] };
      return { name: '014-2703-5', lines: [['n', '嘟——'], ['n', '（接通了。很长一段水声。）'], ['o', '……这里是……环卫处……'], ['o', '……池子里……多了一条……'], ['n', '（“啪”的一声，像鱼打挺。）'], ['n', '通话中断'], ['n', '【提示】014-2703-5 是游戏内虚构号码，请勿在现实中拨打任何游戏中的号码。']] };
    }
    if(who === 'boss') return { name: '公司-陈姐', lines: [['o', '一舟？周末别找我，周一说。'], ['n', '通话结束']] };
    if(who === 'momx') return L.momxScript();
    if(who === 'sh6') return { name: '沈槐', incoming: true, lines: [
      ['o', '一舟。'], ['o', '对不起。'], ['o', '这个游戏不是我偶然发现的。八月份，我在外婆的旧电脑里看见一个收藏夹，里面只有一个链接。'],
      ['o', '我玩到第一章结束。然后……晚上开始有人敲门。是外公的声音。外公2019年就走了。'],
      ['o', '后来游戏首页多了一行小字：邀请一位好友，可继续游玩。'],
      ['me', '所以你找了我。'],
      ['o', '我拖了一个多月。聚会那天你说你住惠民商场后面，我就知道，你住在西塘新村。'],
      ['o', '外婆日记里写，要有一个外人从头读一遍，祂的事才算有人知道。我是陈家的外孙。网站从来不给我权限，我试了几十次。'],
      ['o', '我不是想害你。可我也怕……我怕我只是把祂，从我这里递到了你那里。'],
      ['me', '……'],
      ['o', '我给你发消息。电话里说不完。'],
      ['n', '通话结束 06:12']], fx: 'E_CH6_TALK' };
    return { name: who.replace(/^(\d{4})(\d+)/, '$1-$2'), lines: [['n', '正在呼叫…'], ['n', '您拨打的号码是空号，请查证后再拨。']] };
  };
  V.call = function(c){
    var sc = c.sc;
    var lines = sc.lines.slice(0, c.shown || 0).map(function(l){ return '<p class="' + (l[0] === 'me' ? 'me' : l[0] === 'n' ? 'n' : '') + '">' + esc(l[1]) + '</p>'; }).join('');
    var st = c.incoming && !c.accepted ? '来电' : (c.shown >= sc.lines.length ? '通话结束' : '通话中');
    var btn = c.incoming && !c.accepted ? '<div style="display:flex;gap:60px"><button class="hang" data-act="callno">✆</button><button class="hang" style="background:#34c759;transform:none" data-act="callyes">✆</button></div>' : '<button class="hang" data-act="hangup">✆</button>';
    return '<div class="view callv">' + UI.sb('light') + '<div class="nm">' + esc(sc.name) + '</div><div class="st">' + st + '</div><div class="subs" id="subs">' + lines + '</div>' + btn + '</div>';
  };
  V.call.after = function(c){ var s = L.$('#subs'); if(s) s.scrollTop = s.scrollHeight; };
  V.call.amb = function(){ return null; };
  UI.call = function(who){
    var sc = UI.callScript(who);
    stack.push({ v: 'call', sc: sc, shown: 0, who: who, incoming: !!sc.incoming }); UI.render();
    if(!sc.incoming) UI.runCall();
    else L.Audio.sfx('ringtone');
  };
  UI.incoming = function(id){ L.Audio.sfx('vibe'); UI.call(id); };
  UI.runCall = function(){
    var c = UI.cur(); if(c.v !== 'call') return;
    clearTimeout(UI._callT);
    function step(){
      var cc = UI.cur(); if(cc !== c) return;
      if(c.shown >= c.sc.lines.length){ if(c.sc.fx && !c.fxDone){ c.fxDone = 1; L.fire(c.sc.fx); } return; }
      var l = c.sc.lines[c.shown]; c.shown++;
      var vd = 0;
      if(l[0] === 'o' && L.VOICE_TEXT && L.VOICE_TEXT[l[1]] && !L.settings.fast){ L.Audio.voice(l[1]); vd = L.Audio.clipDur(L.VOICE_TEXT[l[1]]) * 1000 + 350; }
      if(/嘟/.test(l[1])) L.Audio.sfx('ring');
      if(/水声/.test(l[1])) { L.Audio.sfx('underwater'); L.cue('听筒里是很长一段水声'); }
      if(/打挺/.test(l[1])) { L.Audio.sfx('fish'); L.cue('“啪”——像是鱼在水面上打挺'); }
      if(/呼吸/.test(l[1])) { L.Audio.sfx('breath'); L.cue('听筒里有很轻的呼吸声'); }
      if(/叠在一起/.test(l[1])) { if(L.SFXDATA && L.SFXDATA.mom_v1 && L.settings.horrorSfxEnabled){ L.Audio.clip('mom_v1', { gain: 0.55, lp: 2600, bus: 'hor' }); L.Audio.clip('mom_v2', { gain: 0.5, lp: 2200, rate: 0.97, delay: 0.18, bus: 'hor' }); } else L.Audio.sfx('whisper'); L.cue('两个“妈妈”的声音叠在一起'); }
      if(/木鱼/.test(l[1])) { L.Audio.clip('muyu', { gain: 0.55, lp: 1600 }); L.cue('电话背景里，有很规律的木鱼声'); }
      UI.render();
      UI._callT = setTimeout(step, Math.max(vd, (l[0] === 'n' ? 1100 : 900 + l[1].length * 70) * (L.settings.fast ? 0.4 : 1)));
    }
    step();
  };

  // ---------- 设置 / 相机 / 音乐 ----------
  V.settings = function(){
    return '<div class="view settings">' + UI.sb('dark') + '<div class="apphead" style="background:#f2f2f7"><button class="back" data-act="home">‹</button>设置</div><div class="scroll">' +
      '<div class="grp"><div><b>一舟的手机</b><span>仁通 5G</span></div></div>' +
      '<div class="grp"><div data-act="outer:settings" style="cursor:pointer">游戏设置（音量 · 字号 · 惊吓效果）<span>›</span></div><div data-act="outer:saves" style="cursor:pointer">存档与读档<span>›</span></div></div>' +
      '<div class="cap">以上两项属于《莲》网站本身（真实玩家层），并非主人公手机的设置。</div>' +
      '<div class="grp"><div>壁纸<span>' + ((L.S.ch === 'ch5' || L.S.ch === 'ch6') && !L.flag('calm') ? '默认（？）' : '默认') + '</span></div><div>电池<span>' + L.S.clock.bat + '%</span></div><div>关于本机<span>型号 RM-2026</span></div></div>' +
      '<div class="cap">本机所有应用均为虚构，不会读取你的真实通讯录、账号或位置。</div></div>' + homeBar() + '</div>';
  };
  // 新入住居民须知第5条：请勿悬挂镜子或反光物品。前置镜头，就是一面镜子
  V.camera = function(c){
    var night = L.S.ch !== 'prologue' && L.S.ch !== 'ch1' && L.S.ch !== 'epilogue' && (L.S.clock.t >= '21' || L.S.clock.t < '06');
    var txt = c.front ? (night ? '前置镜头里是你的脸。屏幕的光把你照得很白。<br>你身后的黑暗里，有一个方方正正的轮廓，挂着帘子。<br>你转过头。身后只有墙。<br>你转回来。轮廓离你近了一点。' : '前置镜头里是你自己，一脸没睡好的样子。') : '（取景框里是你的房间）<br>' + (L.S.ch === 'ch3' ? '镜头对着门。门把手，没有动。' : '这里没什么好拍的。');
    return '<div class="view" style="background:#000;color:#fff">' + UI.sb('light') + '<div style="flex:1;display:flex;align-items:center;justify-content:center;background:linear-gradient(#2a2a2a,#111)"><div style="text-align:center;color:#aaa;font-size:calc(14px*var(--fs));line-height:1.9;padding:0 24px">' + txt + '</div></div><div style="height:120px;display:flex;align-items:center;justify-content:space-around;padding:0 30px"><span style="width:44px"></span><div style="width:66px;height:66px;border-radius:50%;border:4px solid #fff" data-act="back"></div><button style="width:44px;height:44px;border-radius:50%;background:#333;color:#fff;font-size:calc(20px*var(--fs))" data-act="camflip" title="翻转镜头">⟲</button></div>' + homeBar(true) + '</div>';
  };
  V.music = function(){ return '<div class="view" style="background:#1c1c1e;color:#fff;align-items:center">' + UI.sb('light') + head('音乐', '', 'dark').replace('apphead dark', 'apphead dark" style="background:#1c1c1e;color:#fff;border:0;align-self:stretch') + '<div style="width:240px;height:240px;margin-top:30px;background:#3a3a3c;border-radius:12px;display:flex;align-items:center;justify-content:center">' + A.lotusMini('#777').replace('<svg ', '<svg style="width:120px" ') + '</div><div style="margin-top:24px;font-size:calc(18px*var(--fs))">晚风</div><div style="color:#999;font-size:calc(13px*var(--fs));margin-top:4px">暂停中</div>' + homeBar(true) + '</div>'; };

  // ---------- 薯页 ----------
  var CH_ORDER = ['prologue', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'epilogue'];
  UI.chAtLeast = function(c){ return CH_ORDER.indexOf(L.S.ch) >= CH_ORDER.indexOf(c); };
  function cover(k){
    if(k === 'corridor' || k === 'gate') return '<img src="assets/img/' + k + '.jpg" class="f-dim" style="width:100%;height:100%;object-fit:cover">';
    if(k === 'logo') return '<div style="width:100%;height:100%;background:#111;display:flex;align-items:center;justify-content:center">' + A.lotusLogo().replace('<svg ', '<svg style="width:80%" ') + '</div>';
    if(k === 'notice') return '<div style="width:100%;height:100%;background:#e9dfc6;padding:10px;font-family:var(--serif);font-size:calc(11px*var(--fs));line-height:1.7;color:#333">五、<br>________<br>________<br><br>发布日期：____</div>';
    if(k === 'lotus') return A.ph.lotusYard().replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
    if(k === 'campus') return A.ph.sunset().replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
    var f = A.ph[k]; return f ? f().replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ') : '';
  }
  V.shuye = function(){
    var ps = D.POSTS.filter(function(p){ return !p.when || UI.chAtLeast(p.when); });
    return '<div class="view shuye">' + UI.sb('dark') + '<div class="tabs"><span>关注</span><b>发现</b><span>仁民</span><span data-act="home" style="position:absolute;left:14px">‹</span></div><div class="scroll"><div class="feed">' +
      ps.map(function(p){ return '<div class="card" data-act="open:post:' + p.id + '"><div class="cv">' + cover(p.cv) + '</div><div class="ct">' + esc(p.t) + '</div><div class="cu"><span>' + esc(p.u) + '</span><span>♡ ' + (p.cm.length * 37 + 12) + '</span></div></div>'; }).join('') + '</div></div>' + homeBar() + '</div>';
  };
  V.post = function(c){
    var p = D.POSTS.filter(function(x){ return x.id === c.id; })[0];
    return '<div class="view post">' + UI.sb('dark') + head(p.u) + '<div class="scroll"><div class="cvb" style="aspect-ratio:4/3;overflow:hidden">' + cover(p.cv) + '</div><div class="in"><h2>' + esc(p.t) + '</h2><div>' + p.body + '</div><div class="meta">' + esc(p.date) + ' · 仁民</div><div class="cm">' + p.cm.map(function(x){ return '<div><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</div>'; }).join('') + '</div></div></div>' + homeBar() + '</div>';
  };
  V.post.after = function(c){ if(c.id === 'y5' || c.id === 'y4') L.addEvid('P_SH'); };

  // ---------- 智能猫眼 ----------
  V.peep = function(c){
    var ch3 = L.S.ch === 'ch3' && !L.fired('E_VOICE_SRC');
    var pk = L.S.peepN || 0, img, txt;
    if(ch3){
      img = L.fired('E_DOOR_NO') ? 'peep_wet' : 'peep_door';
      txt = L.fired('E_DOOR_NO') ? '门外没有人了。地上的水迹，一直延伸到楼梯口。' : '猫眼里没有人。<br>门口的地上，摆着一只铜香炉。香是新点的，烟往门缝里飘。<br>香炉旁边，有一只湿透的旧布鞋，鞋尖朝着你的门。不是你的。（D栋告示第3条：请勿将鞋子放在门口。）' + (L.violated && L.violated('p02d') ? '<br>猫眼最边上的阴影里，好像站着那天在小区门口说“我也住这儿”的人。' : '') + '<br>可是敲门声还在响。';
    } else {
      var near = L.hzSeen('H_PEEP_NEAR');
      img = near ? 'peep_wet' : pk <= 1 ? 'peep_1' : pk === 2 ? 'peep_2' : 'peep_3';
      txt = near ? '楼道里很安静。门口的地上湿了一小片。' : pk === 2 ? '楼道很长。<br>最远的那一头，地上好像摆着一个方方正正的东西。' : pk >= 3 ? '楼道很长。尽头什么也没有。<br>尽头的灯，灭了一盏。' : '楼道里很安静。声控灯亮着。';
    }
    var cap = ch3 ? L.S.clock.d.replace('-', '.') + ' ' + L.S.clock.t + ':07' : '实时画面 · ' + L.S.clock.t;
    var acts = '<button data-act="back">返回</button>';
    if(ch3 && !L.flag('fragB')) acts += '<button data-act="fragb">看看门缝下面</button>';
    if(ch3 && !L.fired('E_DOOR_NO')) acts += '<button data-act="open:door" style="background:#5a1f1a">门外的人……</button>';
    return '<div class="view peep">' + UI.sb('light') + '<div class="lens"><div class="cap">' + cap + '</div><div class="fish"><img src="assets/scene/' + img + '.jpg" alt="猫眼画面"></div></div><div style="padding:0 20px 8px;font-size:calc(14px*var(--fs));line-height:1.7;color:#ccc;text-align:center">' + txt + '</div><div class="pacts">' + acts + '</div>' + homeBar(true) + '</div>';
  };
  V.peep.after = function(c){
    if(L.S.ch === 'ch3'){ L.fire('E_PEEP'); if(!L.fired('E_DOOR_NO')){ L.Audio.sfx('knock'); L.cue('咚、咚、咚——敲门声。猫眼里却没有人'); } return; }
    if(c._counted) return; c._counted = 1;
    L.S.peepN = (L.S.peepN || 0) + 1; var n = L.S.peepN; L.save();
    if(n === 2){ L.hzMark('H_PEEP_FAR'); L.hid('h_peep_far'); UI.render(); }
    else if(n >= 4 && L.hasEvid('R10') && !L.hzSeen('H_PEEP_NEAR')){
      L.hz('H_PEEP_NEAR', { text: '猫眼里一片暗红色的木纹。\n那座木龛贴在你家门上，堵住了整个猫眼。\n一只手从上面扣住了猫眼。泡得发白发紫，皱成一层一层的；有一截指尖烂得发黑，压在镜片上，留下一道湿痕。\n门把手，轻轻转了半圈。', onEnd: function(){ UI.render(); } });
    } else UI.render();
  };
  V.peep.amb = function(){ return 'hall'; };

  // ---------- 门外的人（第三章） ----------
  V.door = function(c){
    var chk = [['E_PEEP', '看过猫眼'], ['E_MOMCALL', '给妈妈打过电话'], ['wy', '查过保安室留宿登记（短信里的链接）']];
    var list = chk.map(function(x){ var ok = x[0] === 'wy' ? L.flag('wyChecked') : L.fired(x[0]); return '<div style="color:' + (ok ? '#cfe3c7' : '#666') + '">' + (ok ? '☑ ' : '☐ ') + x[1] + '</div>'; }).join('');
    var msg = c.msg ? '<div class="say" style="margin:14px 0">' + c.msg + '</div>' : '';
    return '<div class="view" style="background:#0b0b0c;color:#d9d4c8">' + UI.sb('light') + '<div class="scroll" style="padding:30px 22px"><div style="font-family:var(--serif);font-size:calc(22px*var(--fs));letter-spacing:4px;color:#e9dfc8">咚、咚、咚。</div>' +
      '<div class="lgp">门外的声音说：“舟舟，开门，妈冷。”</div><div style="font-size:calc(13px*var(--fs));line-height:1.9;margin:14px 0;border-left:2px solid #5a5248;padding-left:10px">' + list + '</div>' + msg +
      '<div class="choices" style="padding:6px 0"><button data-act="door:open"><b>A</b>开门</button><button data-act="door:talk"><b>B</b>隔着门问一句</button><button data-act="door:no"><b>C</b>不开门，也不回应</button></div>' +
      '<div style="margin-top:4px"><button class="ghostbtn" data-act="call:014-1270-9">☎ 先打给保安室（新入住须知第7条：致电保安室 2709）</button></div>' +
      '<div style="text-align:center;margin-top:14px"><button style="color:#777;font-size:calc(13px*var(--fs))" data-act="back">‹ 先去确认点什么</button></div></div>' + homeBar(true) + '</div>';
  };
  V.door.amb = function(){ return 'hall'; };
  V.door.after = function(c){ if(c._snd) return; c._snd = 1; L.Audio.sfx('knock'); L.cue('咚、咚、咚——敲门声'); L.Audio.clip('door_mom', { delay: 2.0 }); setTimeout(function(){ L.cue('门外：“舟舟，开门，妈冷。”', 3200); }, 2000); };

  // ---------- 第五条（谜题08） ----------
  V.p08 = function(c){
    var P = L.puz('P08');
    var frags = { A: { t: '如果您听见……', have: L.flag('fragA'), where: '你10月22日在楼道里拍过一张告示（相册 → 调查细节）' },
                  B: { t: '有人从室内呼唤您的名字……', have: L.flag('fragB'), where: '门缝下面好像有东西（智能猫眼）' },
                  C: { t: '……请先确认声音的来源。', have: L.flag('fragC'), where: '沈槐发来的外婆的本子（聊聊 → 点开图片 → 调查细节）' } };
    var stage = P.ok ? (c.st || 1) : 0;
    var body = '';
    if(stage === 0){
      var sel = c.sel || [];
      body = '<div class="lgp">把三块碎片按正确顺序排列。</div><div class="order"><div class="slots">' + [0, 1, 2].map(function(i){ var k = sel[i]; return '<div class="slot2" data-act="p08un:' + i + '"><i>' + (i + 1) + '</i>' + (k ? frags[k].t : '<span style="color:#555">（空）</span>') + '</div>'; }).join('') + '</div><div class="pool">' +
        ['C', 'A', 'B'].map(function(k){ var f = frags[k]; return f.have ? '<button data-act="p08pick:' + k + '"' + (sel.indexOf(k) >= 0 ? ' disabled' : '') + '>碎片' + k + '：' + f.t + '</button>' : '<button disabled style="opacity:.6">碎片' + k + '：（未找到）<br><span style="font-size:calc(12px*var(--fs));color:#8f877a">' + f.where + '</span></button>'; }).join('') + '</div></div>' +
        (sel.length === 3 ? '<div class="lgacts"><button class="pri" data-act="p08check">拼合</button><button data-act="p08clear">清空</button></div>' : '') + (c.fb ? '<div class="fb no">' + c.fb + '</div>' : '');
    } else if(stage === 1){
      body = '<div class="paper hand" style="margin:12px 0"><p>五、如果您听见</p><p>有人从室内呼唤您的名字，</p><p>请先确认声音的来源。</p></div><div class="lgp">规则拼好了。可这条规则是谁写的？</div>' +
        '<div class="choices" style="padding:0"><button data-act="p08src:wy"><b>A</b>物业2003年版公告</button><button data-act="p08src:old"><b>B</b>1980年管理处原版公告</button><button data-act="p08src:res"><b>C</b>居民自己添加的</button></div>' + (c.fb ? '<div class="fb no">' + c.fb + '</div>' : '');
    } else if(stage === 2){
      body = '<div class="fb ok">纸条右下角手写着“D栋 何 2011.4”，没有公章——这是居民自行添加的提醒。规则不只物业能改，居民也能改。</div><div class="lgp">“舟舟——”<br>声音又响了一次。请先确认声音的来源。</div>' +
        '<div class="choices" style="padding:0"><button data-act="p08voice:wardrobe"><b>A</b>衣柜</button><button data-act="p08voice:window"><b>B</b>卧室窗外</button><button data-act="p08voice:tablet"><b>C</b>床头的平板</button></div>' + (c.fb ? '<div class="fb">' + c.fb + '</div>' : '');
    } else {
      body = '<div class="fb ok">平板亮着。聊聊里，妈妈发来一条语音，正在自动播放：<br>“舟舟——舟舟啊，妈在你们小区保安室呢，保安让我在这睡，你别下来了啊，明早见。”</div><div class="lgp">是妈妈。真的妈妈。<br>你在床边坐了很久。</div><div class="lgacts"><button class="pri" data-act="home">回到桌面</button></div>';
    }
    return '<div class="view" style="background:#101214;color:#d8d2c4">' + UI.sb('light') + '<div class="lghead" style="position:static"><button class="bk" data-act="back">‹ 返回</button><span class="t">第五条？</span><span class="tm">' + L.S.clock.t + '</span></div><div class="scroll" style="padding:4px 16px 20px">' + body + (stage === 0 ? L.hintBar('P08') : '') + '</div>' + homeBar(true) + '</div>';
  };
  V.p08.amb = function(){ return 'room'; };

  // ---------- 过场 ----------
  V.inter = function(c){
    var card = c.cards[c.i || 0];
    return '<div class="view inter" data-act="internext"><div class="d">' + esc(card[0]) + '</div><div class="x">' + esc(card[1]) + '</div><div class="n">点击继续</div></div>';
  };
  V.inter.amb = function(){ return null; };
  UI.interlude = function(cards, done){ stack = [{ v: 'inter', cards: cards, i: 0, done: done }]; UI.render(); };

  // ---------- 通知 ----------
  UI.notify = function(o){
    var b = L.$('#banner'); if(!b) return;
    var ic = { chat: ['#07c160', 'chat'], album: ['#fff', 'album'], lian: ['#111', 'lotus'], sms: ['#34c759', 'mail'], cam: ['#1f8a6e', 'cam'], tv: ['#b8382a', 'tv'], eye: ['#333', 'eye'] }[o.app] || ['#07c160', 'chat'];
    b.innerHTML = '<div class="ncard"><div class="ic" style="background:' + ic[0] + '">' + A.icon(ic[1]) + '</div><div class="b"><div class="t">' + esc(o.title) + '<span>现在</span></div><div class="x">' + esc(o.text) + '</div></div></div>';
    b._go = o.go;
    b.classList.add('show'); L.Audio.sfx('notify');
    clearTimeout(UI._bt); UI._bt = setTimeout(function(){ b.classList.remove('show'); }, 4200);
  };
  UI.notifyMsg = function(th, m){
    var meta = D.THREADS[th] || { n: th };
    if(meta.muted) return;
    UI.notify({ app: 'chat', title: meta.n.replace(/（\d+）/, ''), text: preview(m, meta.group), go: ['chat', th] });
  };
})();
