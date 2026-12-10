/* 《莲》核心：状态、存档、事件、消息队列、通知、音效（全部本地运行，无需服务器）
 * 注意：当前为本地原型版本。谜题验证与存档均在浏览器本地完成（localStorage）。
 * 正式付费版本应将进度验证、关键答案和付费权限迁移到服务端。 */
var L = window.L || {};
window.L = L;
(function(){
  'use strict';
  L.VERSION = '1.0.0';
  L.KEY = 'lian_save_v1';
  L.SKEY = 'lian_settings_v1';
  L.SLOT = 'lian_slot_';

  // ---------- 小工具 ----------
  L.$ = function(s, r){ return (r || document).querySelector(s); };
  L.$$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  L.esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  L.pad = function(n){ return (n < 10 ? '0' : '') + n; };
  L.norm = function(s){ return String(s || '').replace(/[\s\-—_:：，,。.、"'“”‘’《》()（）]/g, '').toLowerCase(); };
  L.has = function(arr, x){ return arr.indexOf(x) >= 0; };
  L.store = (function(){
    var mem = {};
    function ok(){ try{ localStorage.setItem('__t','1'); localStorage.removeItem('__t'); return true; }catch(e){ return false; } }
    var can = ok();
    return {
      get: function(k){ try{ return can ? localStorage.getItem(k) : (mem[k] || null); }catch(e){ return mem[k] || null; } },
      set: function(k, v){ try{ if(can) localStorage.setItem(k, v); else mem[k] = v; }catch(e){ mem[k] = v; } },
      del: function(k){ try{ if(can) localStorage.removeItem(k); }catch(e){} delete mem[k]; },
      persistent: can
    };
  })();

  // ---------- 设置（真实玩家层）：所有开关都是“正向”的——true 代表该功能生效 ----------
  L.SKEY2 = 'lian_settings_v2';
  L.PRESETS = {
    gentle:   { name: '温和模式', desc: '适合不喜欢突然惊吓，但想完整体验剧情的玩家。', v: { jumpScareEnabled: false, screenShakeEnabled: false, horrorSfxEnabled: true, strongVisualEnabled: false, suddenSoundEnabled: false, flickerEnabled: false, hintsEnabled: true } },
    immersive:{ name: '沉浸模式', desc: '推荐。有跳脸和震动，但没有突发巨响和闪烁。', v: { jumpScareEnabled: true, screenShakeEnabled: true, horrorSfxEnabled: true, strongVisualEnabled: true, suddenSoundEnabled: false, flickerEnabled: false, hintsEnabled: true } },
    intense:  { name: '高强度恐怖模式', desc: '完整恐怖表现，包括突发音效。游戏提示与闪烁可自行调整。', v: { jumpScareEnabled: true, screenShakeEnabled: true, horrorSfxEnabled: true, strongVisualEnabled: true, suddenSoundEnabled: true, flickerEnabled: false, hintsEnabled: true } }
  };
  L.PRESET_KEYS = ['jumpScareEnabled', 'screenShakeEnabled', 'horrorSfxEnabled', 'strongVisualEnabled', 'suddenSoundEnabled', 'flickerEnabled', 'hintsEnabled'];
  L.defaultSettings = function(){
    var d = { preset: 'gentle', subtitlesEnabled: true, masterVol: 0.7, ambientVol: 0.6, horrorVol: 0.6, fs: 1, fast: false, configured: false, fsAuto: 1, wide: 1 };
    var p = L.PRESETS.gentle.v; for(var k in p) d[k] = p[k];
    return d;
  };
  L.settings = L.defaultSettings();
  (function(){
    var ss = null; try{ ss = JSON.parse(L.store.get(L.SKEY2) || 'null'); }catch(e){}
    // 电脑端默认把字放大一档（试玩反馈：桌面端字太小）。只自动调整一次，之后以玩家设置为准
    var desk = window.innerWidth > 900 && !('ontouchstart' in window);
    if(ss){ for(var k in ss) if(k in L.settings) L.settings[k] = ss[k]; if(desk && !ss.fsAuto && +L.settings.fs === 1) L.settings.fs = 1.12; L.settings.fsAuto = 1; return; }
    if(desk) L.settings.fs = 1.12;
    // 旧版设置迁移（v1 用的是 noScare / sound / vol / cues）
    var old = null; try{ old = JSON.parse(L.store.get(L.SKEY) || 'null'); }catch(e){}
    if(old){
      if(typeof old.vol === 'number') L.settings.masterVol = old.vol;
      if(old.sound === false) L.settings.masterVol = 0;
      if(old.cues === false) L.settings.subtitlesEnabled = false;
      if(old.fs) L.settings.fs = old.fs;
      if(old.fast) L.settings.fast = true;
      L.settings.configured = true;   // 老玩家不再弹首启设置页
    }
  })();
  // 根据当前开关判断属于哪个预设；对不上任何一个就是“自定义模式”
  L.detectPreset = function(){
    for(var id in L.PRESETS){
      var p = L.PRESETS[id].v, ok = true;
      for(var k in p){ if(id === 'intense' && (k === 'hintsEnabled' || k === 'flickerEnabled')) continue; if(L.settings[k] !== p[k]){ ok = false; break; } }
      if(ok) return id;
    }
    return 'custom';
  };
  L.presetName = function(id){ return id === 'custom' ? '自定义模式' : (L.PRESETS[id] ? L.PRESETS[id].name : id); };
  L.applyPreset = function(id){
    var p = L.PRESETS[id]; if(!p) return;
    for(var k in p.v) L.settings[k] = p.v[k];
    L.settings.preset = id; L.saveSettings();
  };
  L.saveSettings = function(){
    L.settings.preset = L.detectPreset();
    L.store.set(L.SKEY2, JSON.stringify(L.settings)); L.applySettings();
  };
  L.applySettings = function(){
    var s = L.settings, b = document.body;
    document.documentElement.style.setProperty('--fs', s.fs);
    if(L.fit) setTimeout(L.fit, 0);
    b.classList.toggle('no-shake', !s.screenShakeEnabled);
    b.classList.toggle('no-flicker', !s.flickerEnabled);
    b.classList.toggle('no-strong', !s.strongVisualEnabled);
    b.classList.toggle('no-jump', !s.jumpScareEnabled);
    if(!s.screenShakeEnabled) L.$$('.shake').forEach(function(el){ el.classList.remove('shake'); });   // 关掉震动时，正在进行的震动也立即停止
    if(!s.flickerEnabled) L.$$('.flick').forEach(function(el){ el.classList.remove('flick'); });
    if(L.Audio) L.Audio.setVol();
  };

  // ---------- 游戏状态 ----------
  L.newState = function(){
    return {
      v: 1,
      ch: 'prologue',          // prologue ch1 ch2 ch3 ch4 ch5 ch6 epilogue
      flags: {},               // 剧情标记
      ev: {},                  // 已触发事件
      clock: { d: '10-17', t: '21:36', bat: 62, net: '5G' },
      th: {},                  // 聊天线程 {id:{msgs:[],unread:0,opt:null,seen:0}}
      q: [],                   // 消息队列
      album: [],               // 相册照片id
      newPh: {},               // 未看新照片
      evid: {},                // 证据 {id:{at:'10-17 21:40'}}
      puz: {},                 // 谜题 {P01:{ok,tries,hint,at}}
      inner: { route: '/', time: '六 19:40', tasks: {}, seen: {}, notes: {} },
      br: { hist: [], bm: [], last: null },
      notes: [],               // 备忘录（自动）
      myNote: '',              // 玩家自己写的备忘
      calls: [],               // 通话记录
      visited: {},             // 访问过的页面
      choice: {},              // 关键选择
      hints: 0,                // 使用的提示数量
      log: [],                 // 行为记录
      first: null, done: null, started: Date.now()
    };
  };
  L.S = L.newState();

  L.save = function(){ try{ L.store.set(L.KEY, JSON.stringify(L.S)); }catch(e){} };
  L.load = function(){
    var raw = L.store.get(L.KEY);
    if(!raw) return false;
    try{ var s = JSON.parse(raw); if(s && s.v === 1){ L.S = s; return true; } }catch(e){}
    return false;
  };
  L.reset = function(){ L.S = L.newState(); L.store.del(L.KEY); };
  L.slotInfo = function(n){
    try{ var s = JSON.parse(L.store.get(L.SLOT + n) || 'null'); return s; }catch(e){ return null; }
  };
  L.saveSlot = function(n){
    var o = { at: new Date().toLocaleString('zh-CN'), ch: L.S.ch, clock: L.S.clock, data: L.S };
    L.store.set(L.SLOT + n, JSON.stringify(o));
  };
  L.loadSlot = function(n){
    var o = L.slotInfo(n); if(!o) return false;
    L.S = JSON.parse(JSON.stringify(o.data)); L.S.q = L.S.q || []; L.save(); return true;
  };
  L.exportCode = function(){ try{ return btoa(unescape(encodeURIComponent(JSON.stringify(L.S)))); }catch(e){ return ''; } };
  L.importCode = function(code){
    try{ var s = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if(s && s.v === 1){ L.S = s; L.save(); return true; } }catch(e){}
    return false;
  };

  // ---------- 行为记录 ----------
  L.log = function(type, x){
    L.S.log.push([L.S.clock.d + ' ' + L.S.clock.t, type, x]);
    if(L.S.log.length > 400) L.S.log.shift();
  };
  L.flag = function(k, v){ if(v === undefined) return !!L.S.flags[k]; L.S.flags[k] = v; L.save(); };
  L.solved = function(id){ return !!(L.S.puz[id] && L.S.puz[id].ok); };
  L.puz = function(id){ if(!L.S.puz[id]) L.S.puz[id] = { ok: false, tries: 0, hint: 0 }; return L.S.puz[id]; };

  // ---------- 时间 ----------
  L.WEEK = ['日','一','二','三','四','五','六'];
  L.dateInfo = function(d){ // d: 'MM-DD'（2026年）
    var p = d.split('-'); var dt = new Date(2026, +p[0] - 1, +p[1]);
    return { m: +p[0], d: +p[1], w: L.WEEK[dt.getDay()], wd: dt.getDay() };
  };
  L.setClock = function(d, t, bat){ L.S.clock.d = d; L.S.clock.t = t; if(bat != null) L.S.clock.bat = bat; L.save(); };
  L.now = function(){ return L.S.clock.d + ' ' + L.S.clock.t; };
  // 让手机时间往后走 n 分钟（不跨日）；atLeast 给出时，至少走到该时刻
  L.addMin = function(n, atLeast){
    var p = L.S.clock.t.split(':'), m = +p[0] * 60 + +p[1] + (n || 0);
    if(atLeast){ var q = atLeast.split(':'); m = Math.max(m, +q[0] * 60 + +q[1]); }
    m = Math.min(m, 23 * 60 + 59); L.S.clock.t = L.pad(Math.floor(m / 60)) + ':' + L.pad(m % 60); L.save();
  };
  L.tickMinute = function(){
    var c = L.S.clock; var p = c.t.split(':'); var h = +p[0], m = +p[1] + 1;
    if(m >= 60){ m = 0; h = (h + 1) % 24; }
    c.t = L.pad(h) + ':' + L.pad(m);
    if(Math.random() < 0.25 && c.bat > 8) c.bat -= 1;
  };

  // 距离下一个“周六午夜”（周六 24:00）还有多久——《莲》的倒计时用的是许一舟手机上的时间
  L.toSatMidnight = function(){
    var c = L.S.clock, p = c.d.split('-'), q = c.t.split(':');
    var now = new Date(2026, +p[0] - 1, +p[1], +q[0], +q[1]);
    var days = (6 - now.getDay() + 7) % 7;
    var tgt = new Date(2026, +p[0] - 1, +p[1] + days + 1, 0, 0);
    var m = Math.round((tgt - now) / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
    return { min: m, d: d, h: h, m: mi, text: (d ? d + '天 ' : '') + L.pad(h) + ':' + L.pad(mi) };
  };

  // ---------- 事件系统 ----------
  L.EV = L.EV || {};
  L.fire = function(id, force){
    if(L.S.ev[id] && !force) return false;
    L.S.ev[id] = L.now();
    var f = L.EV[id];
    L.log('event', id);
    if(f) { try{ f(); }catch(e){ console.error('事件出错', id, e); } }
    else console.warn('未定义事件', id);
    if(L.onFire) try{ L.onFire(id); }catch(e){ console.error(e); }
    L.save();
    if(L.UI) L.UI.refresh();
    return true;
  };
  L.fired = function(id){ return !!L.S.ev[id]; };

  // ---------- 证据 ----------
  L.addEvid = function(id, silent){
    if(L.S.evid[id]) return false;
    var e = L.DATA.EVID[id]; if(!e){ console.warn('未知证据', id); return false; }
    L.S.evid[id] = { at: L.now() };
    L.log('evidence', id);
    if(!silent) L.toast('已获得线索：' + e.t);
    L.save();
    if(L.onEvid) L.onEvid(id);
    return true;
  };
  L.hasEvid = function(id){ return !!L.S.evid[id]; };
  L.addNote = function(id){
    if(L.S.notes.indexOf(id) >= 0) return;
    L.S.notes.push(id); L.save();
  };
  L.addPhoto = function(id, silent){
    if(L.S.album.indexOf(id) >= 0) return;
    L.S.album.push(id); L.S.newPh[id] = 1; L.save();
    if(!silent && L.UI) L.UI.notify({ app: 'album', title: '相册', text: '新增 1 张照片', go: ['album'] });
  };

  // ---------- 聊天 ----------
  L.thread = function(id){
    if(!L.S.th[id]) L.S.th[id] = { msgs: [], unread: 0, opt: null };
    return L.S.th[id];
  };
  function stamp(m){ if(!m.ts) m.ts = L.now(); return m; }
  // 立刻写入（历史记录）
  L.chatNow = function(nodeId){
    var n = L.DATA.CHAT[nodeId]; if(!n){ console.warn('无此对话节点', nodeId); return; }
    var t = L.thread(n.th);
    (n.m || []).forEach(function(m){ t.msgs.push(stamp(L.mkMsg(m, n.at))); });
    if(n.opt) L.setOpt(t, nodeId);
    if(n.fx) L.fire(n.fx);
    if(n.next) L.chatNow(n.next);
    L.save();
  };
  L.mkMsg = function(m, at){
    // m: [from, text] 或 {f,k,...}
    var o;
    if(Array.isArray(m)) o = { f: m[0], k: 't', x: m[1] };
    else { o = {}; for(var k in m) o[k] = m[k]; if(!o.k) o.k = 't'; }
    if(at && !o.ts) o.ts = at;
    if(o.ts === undefined) o.ts = L.now();
    return o;
  };
  // 排队发送（带“正在输入”）
  L.chat = function(nodeId, delay){
    var n = L.DATA.CHAT[nodeId]; if(!n){ console.warn('无此对话节点', nodeId); return; }
    var first = true;
    (n.m || []).forEach(function(m){
      L.S.q.push({ th: n.th, msg: L.mkMsg(m, null), d: first ? (delay || 900) : null });
      first = false;
    });
    if(n.opt) L.S.q.push({ th: n.th, op: 'opt', id: nodeId });
    if(n.fx) L.S.q.push({ op: 'fx', id: n.fx });
    if(n.next) L.S.q.push({ op: 'node', id: n.next });
    L.save();
  };
  L.typing = null; // 当前正在输入的线程
  var nextAt = 0;
  L.pump = function(){
    var now = Date.now();
    if(!L.S.q.length){ if(L.typing){ L.typing = null; if(L.UI) L.UI.typing(null); } return; }
    var it = L.S.q[0];
    if(it.op){
      if(it.op === 'call' && L.UI && (L.UI.cur().v === 'inter' || L.UI.cur().v === 'call' || document.getElementById('intro'))) return;
      L.S.q.shift();
      if(it.op === 'opt'){ L.setOpt(L.thread(L.DATA.CHAT[it.id].th), it.id); if(L.UI) L.UI.refresh(true); }
      else if(it.op === 'fx') L.fire(it.id);
      else if(it.op === 'node') L.chat(it.id, 700);
      else if(it.op === 'call') { if(L.UI) L.UI.incoming(it.id); }
      L.save();
      return;
    }
    var m = it.msg;
    var mine = m.f === 'me';
    var speed = L.settings.fast ? 0.35 : 1;
    if(!nextAt){
      var base = it.d != null ? it.d : (mine ? 500 : 650 + Math.min(2200, (m.x ? m.x.length : 8) * 55));
      nextAt = now + base * speed;
      if(!mine && m.k !== 'sys'){ L.typing = it.th; if(L.UI) L.UI.typing(it.th); }
      return;
    }
    if(now < nextAt) return;
    nextAt = 0;
    L.S.q.shift();
    m.ts = L.now();
    var t = L.thread(it.th);
    t.msgs.push(m);
    L.typing = null;
    if(L.UI){
      L.UI.typing(null);
      var viewing = L.UI.viewingThread() === it.th;
      if(!viewing && !mine && m.k !== 'sys'){ t.unread++; L.UI.notifyMsg(it.th, m); }
      else if(!mine && m.k !== 'sys') L.Audio.sfx('pop');
      L.UI.refresh(true);
    }
    L.save();
  };
  // 同一线程可能同时有多组待回复选项：依次排队，不互相覆盖
  L.setOpt = function(t, id){
    if(!t.opt || t.opt === id){ t.opt = id; return; }
    t.optq = t.optq || []; if(t.optq.indexOf(id) < 0) t.optq.push(id);
  };
  L.reply = function(nodeId, idx){
    var n = L.DATA.CHAT[nodeId]; var o = n.opt[idx]; var t = L.thread(n.th);
    t.opt = null;
    if(t.optq && t.optq.length) t.opt = t.optq.shift();
    var say = o.say === undefined ? o.t : o.say;
    if(say) t.msgs.push(stamp({ f: 'me', k: 't', x: say }));
    if(o.fail) t.msgs[t.msgs.length - 1].k = 'fail';
    L.log('reply', nodeId + ':' + idx);
    if(o.fx) L.fire(o.fx);
    if(o.go) L.chat(o.go, 1000);
    L.save();
    if(L.UI) L.UI.refresh(true);
  };
  // 自由输入关键词
  L.freeText = function(th, text){
    var t = L.thread(th);
    t.msgs.push(stamp({ f: 'me', k: 't', x: text }));
    L.log('say', th + ':' + text); L.S.lastSay = text;
    var rules = (L.DATA.KW[th] || []);
    var n = L.norm(text), hit = null;
    for(var i = 0; i < rules.length; i++){
      var r = rules[i];
      if(r.when && !r.when()) continue;
      for(var j = 0; j < r.k.length; j++){ if(n.indexOf(L.norm(r.k[j])) >= 0){ hit = r; break; } }
      if(hit) break;
    }
    if(hit){
      if(hit.go) L.chat(hit.go, 1200);
      else if(hit.r){ var rr = typeof hit.r === 'function' ? hit.r() : hit.r; rr = [].concat(rr); rr.forEach(function(x, i){ L.S.q.push({ th: th, msg: { f: hit.f || th, k: 't', x: x }, d: i ? null : 1200 }); }); }
      if(hit.fx) L.fire(hit.fx);
    } else {
      var fb = L.DATA.FALLBACK[th];
      if(fb){
        var arr = typeof fb === 'function' ? fb() : fb;
        if(arr && arr.length){ var x = arr[Math.floor(Math.random() * arr.length)]; L.S.q.push({ th: th, msg: { f: th, k: 't', x: x }, d: 1400 }); }
      }
    }
    L.save();
    if(L.UI) L.UI.refresh(true);
  };

  // ---------- 提示 / 音效文字 ----------
  L.toast = function(text){
    var box = document.getElementById('toast'); if(!box) return;
    var d = document.createElement('div'); d.textContent = text; box.appendChild(d);
    setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 2600);
  };
  // 字幕：开启时显示所有声音的文字描述；关闭时只在完全静音时显示。所有字幕都记入“声音记录”，随时可在备忘录查看。
  L.cue = function(text, ms){
    var box = document.getElementById('cue'); if(!box) return;
    try{ var lg = L.S.cues || (L.S.cues = []); if(lg[lg.length - 1] !== text){ lg.push(text); if(lg.length > 40) lg.shift(); } }catch(e){}
    if(L.paused) return;
    if(!L.settings.subtitlesEnabled && L.settings.masterVol > 0) return;
    box.innerHTML = '<span>【声音】' + L.esc(text) + '</span>';
    clearTimeout(L._cueT); L._cueT = setTimeout(function(){ box.innerHTML = ''; }, ms || 3600);
  };
  // 画面震动 / 闪烁：分别受“画面震动”“画面闪烁”控制；闪烁只用低频、短时的版本
  L.scare = function(el, cls){
    cls = cls || 'shake'; if(!el || L.paused) return;
    if(cls === 'shake' && !L.settings.screenShakeEnabled) return;
    if(cls === 'flick' && !L.settings.flickerEnabled) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(function(){ el.classList.remove(cls); }, 1400);
  };

  // ---------- 程序化音效（无需音频文件） ----------
  L.Audio = (function(){
    var ctx = null, master = null, ui = null, envBus = null, hor = null, amb = null, ambName = null, live = [];
    function ensure(){
      if(ctx) return ctx;
      var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination);
      ui = ctx.createGain(); ui.connect(master); envBus = ctx.createGain(); envBus.connect(master); hor = ctx.createGain(); hor.connect(master);
      // 限制最大音量：压缩器挡住突发声音的峰值
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 8; master.disconnect(); master.connect(comp); comp.connect(ctx.destination);
      setVol(); return ctx;
    }
    function setVol(){
      if(!master) return; var s = L.settings, p = L.paused ? 0 : 1;
      master.gain.value = s.masterVol * p; ui.gain.value = 1;
      envBus.gain.value = s.ambientVol; hor.gain.value = s.horrorSfxEnabled ? s.horrorVol : 0;
    }
    var out = null;   // 当前声音要送去的总线
    function tone(f, t0, dur, type, g){
      var o = ctx.createOscillator(), gn = ctx.createGain();
      o.type = type || 'sine'; o.frequency.value = f;
      gn.gain.setValueAtTime(0, t0); gn.gain.linearRampToValueAtTime(g || 0.2, t0 + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(gn); gn.connect(out || ui); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    function noiseBuf(sec){
      var b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0), last = 0;
      for(var i = 0; i < d.length; i++){ var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      return b;
    }
    function whiteBuf(sec){ var b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0); for(var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
    function burst(t0, dur, freq, q, g, type){
      var s = ctx.createBufferSource(); s.buffer = whiteBuf(dur + 0.1);
      var f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
      var gn = ctx.createGain(); gn.gain.setValueAtTime(g, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      s.connect(f); f.connect(gn); gn.connect(out || ui); s.start(t0); s.stop(t0 + dur + 0.05);
    }
    var S = {
      pop: function(t){ tone(880, t, 0.12, 'sine', 0.15); tone(1320, t + 0.07, 0.15, 'sine', 0.12); },
      notify: function(t){ tone(1046, t, 0.18, 'triangle', 0.14); tone(1568, t + 0.12, 0.25, 'triangle', 0.1); },
      tap: function(t){ tone(600, t, 0.05, 'square', 0.03); },
      knock: function(t){ for(var i = 0; i < 3; i++){ burst(t + i * 0.42, 0.16, 140, 3, 0.9, 'lowpass'); tone(90, t + i * 0.42, 0.14, 'sine', 0.5); } },
      splash: function(t){ burst(t, 0.5, 1800, 0.6, 0.5); burst(t + 0.04, 0.9, 600, 0.8, 0.35); tone(220, t, 0.2, 'sine', 0.15); },
      flip: function(t){ burst(t, 0.12, 900, 2, 0.6); burst(t + 0.13, 0.6, 1400, 0.7, 0.45); },
      ring: function(t){ for(var i = 0; i < 2; i++){ tone(440, t + i * 0.5, 0.35, 'sine', 0.12); tone(480, t + i * 0.5, 0.35, 'sine', 0.12); } },
      busy: function(t){ for(var i = 0; i < 3; i++) tone(450, t + i * 0.5, 0.25, 'sine', 0.12); },
      unlock: function(t){ tone(700, t, 0.06, 'sine', 0.08); tone(1000, t + 0.05, 0.08, 'sine', 0.06); },
      wrong: function(t){ tone(220, t, 0.18, 'square', 0.05); tone(180, t + 0.12, 0.25, 'square', 0.05); },
      ok: function(t){ tone(523, t, 0.2, 'sine', 0.12); tone(659, t + 0.1, 0.2, 'sine', 0.12); tone(784, t + 0.2, 0.35, 'sine', 0.12); },
      thud: function(t){ tone(60, t, 0.5, 'sine', 0.6); burst(t, 0.3, 120, 1, 0.4, 'lowpass'); },
      scratch: function(t){ for(var i = 0; i < 6; i++) burst(t + i * 0.09 + Math.random() * 0.03, 0.06, 3000 + Math.random() * 2000, 4, 0.12); },
      drip: function(t){ tone(1200, t, 0.08, 'sine', 0.1); tone(700, t + 0.02, 0.15, 'sine', 0.06); },
      buzz: function(t){ var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = 100; g.gain.setValueAtTime(0.03, t); g.gain.linearRampToValueAtTime(0, t + 1.2); o.connect(g); g.connect(out || ui); o.start(t); o.stop(t + 1.3); },
      vibe: function(t){ for(var i = 0; i < 2; i++){ var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 160; o.type = 'square'; g.gain.setValueAtTime(0.04, t + i * 0.6); g.gain.setValueAtTime(0, t + i * 0.6 + 0.35); o.connect(g); g.connect(out || ui); o.start(t + i * 0.6); o.stop(t + i * 0.6 + 0.4); } }
    };
    // 恐怖类声音（走“恐怖音效”总线）；突发类声音额外受“突发音效”开关控制
    var HORROR = { knock: 1, thud: 1, scratch: 1, drip: 1, buzz: 1, steps: 1, breath: 1, drag: 1, handle: 1, whisper: 1, underwater: 1, static: 1, sting: 1, ring: 0 };
    var SUDDEN = { thud: 1, scratch: 1, sting: 1 };
    S.steps = function(t){ for(var i = 0; i < 6; i++){ var tt = t + i * 0.55 + Math.random() * 0.05, g = 0.25 + i * 0.05; burst(tt, 0.09, 220, 2, g, 'lowpass'); tone(70, tt, 0.08, 'sine', g * 0.6); } };
    S.drag = function(t){ var s = ctx.createBufferSource(); s.buffer = noiseBuf(2.2); var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 180; f.Q.value = 2; var g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.9, t + 0.4); g.gain.linearRampToValueAtTime(0.5, t + 1.4); g.gain.linearRampToValueAtTime(0, t + 2.1); s.connect(f); f.connect(g); g.connect(out || ui); s.start(t); s.stop(t + 2.2); };
    S.breath = function(t){ for(var i = 0; i < 3; i++){ var s = ctx.createBufferSource(); s.buffer = whiteBuf(1.2); var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700 + i * 60; f.Q.value = 0.7; var g = ctx.createGain(), t0 = t + i * 1.5; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.16, t0 + 0.5); g.gain.linearRampToValueAtTime(0, t0 + 1.1); s.connect(f); f.connect(g); g.connect(out || ui); s.start(t0); s.stop(t0 + 1.2); } };
    S.handle = function(t){ burst(t, 0.25, 2400, 6, 0.25); burst(t + 0.28, 0.12, 900, 4, 0.4); tone(160, t + 0.28, 0.1, 'square', 0.05); };
    S.whisper = function(t){ for(var i = 0; i < 5; i++) burst(t + i * 0.18 + Math.random() * 0.05, 0.16, 3500 + Math.random() * 1500, 3, 0.1); };
    S.underwater = function(t){ for(var i = 0; i < 4; i++){ tone(90 + Math.random() * 40, t + i * 0.4, 0.5, 'sine', 0.18); burst(t + i * 0.4, 0.4, 300, 1, 0.12, 'lowpass'); } };
    S.static = function(t){ burst(t, 0.9, 4000, 0.3, 0.18, 'highpass'); tone(60, t, 0.9, 'sawtooth', 0.02); };
    S.sting = function(t){ burst(t, 0.35, 600, 0.8, 0.5); tone(98, t, 0.6, 'sawtooth', 0.12); tone(103, t, 0.6, 'sawtooth', 0.1); };
    // ---------- 录音类音效（js/sfxdata.js 内嵌的 mp3：人声、敲门、木鱼……） ----------
    var BUF = {}, decoding = {};
    var CLIP_HORROR = { k_door: 1, k_table: 1, muyu: 1, creak: 1, door_mom: 1, bed_call: 1, chant: 1, mx1: 1, mx2: 1, mx3: 1, mx4: 1, mx5: 1 };
    function decode(name, cb){
      if(BUF[name]){ if(cb) cb(BUF[name]); return; }
      var d = L.SFXDATA && L.SFXDATA[name]; if(!d || !ensure()) return;
      if(decoding[name]){ if(cb) decoding[name].push(cb); return; }
      decoding[name] = cb ? [cb] : [];
      try{
        var bin = atob(d.split(',')[1]), u8 = new Uint8Array(bin.length);
        for(var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        var done = function(b){ BUF[name] = b; var q = decoding[name] || []; decoding[name] = null; q.forEach(function(f){ try{ f(b); }catch(e){} }); };
        var p = ctx.decodeAudioData(u8.buffer, done, function(){ decoding[name] = null; });
        if(p && p.catch) p.catch(function(){});
      }catch(e){ decoding[name] = null; }
    }
    var playing = [];
    // 播放一段录音；o: { gain, rate, delay, lp（低通，模拟隔墙/远处）, onEnd }
    function clip(name, o){
      o = o || {};
      if(L.paused || !L.settings.masterVol) return null;
      if(CLIP_HORROR[name] && !L.settings.horrorSfxEnabled) return null;
      if(!L.SFXDATA || !L.SFXDATA[name] || !ensure()) return null;
      if(ctx.state === 'suspended') ctx.resume();
      var h = { stop: function(){ h.dead = true; if(h.src) try{ h.src.stop(); }catch(e){} } };
      decode(name, function(b){
        if(h.dead || L.paused) return;
        var s = ctx.createBufferSource(); s.buffer = b; if(o.rate) s.playbackRate.value = o.rate;
        var g = ctx.createGain(); g.gain.value = o.gain == null ? 1 : o.gain; var node = s;
        if(o.lp){ var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; s.connect(f); node = f; }
        node.connect(g); g.connect(CLIP_HORROR[name] ? hor : ui);
        s.onended = function(){ playing = playing.filter(function(x){ return x !== h; }); if(o.onEnd && !h.dead) o.onEnd(); };
        h.src = s; playing.push(h); s.start(ctx.currentTime + (o.delay || 0) + 0.02);
      });
      return h;
    }
    function clipDur(name){ return BUF[name] ? BUF[name].duration : 0; }
    function stopClips(){ playing.slice().forEach(function(h){ h.stop(); }); playing = []; }
    function preload(){ if(!L.SFXDATA) return; Object.keys(L.SFXDATA).forEach(function(k){ decode(k); }); }
    // 按台词找录音（电话、语音条）
    function voice(text, o){ var k = L.VOICE_TEXT && L.VOICE_TEXT[text]; return k ? clip(k, o) : null; }
    // 程序化音效里，有录音版本的直接用录音（手机/笔记本扬声器放不出纯低频，原来的“咚咚”声几乎听不见）
    var REC = { knock: 'k_door' };

    // ---------- 环境里的零星声音：不只是“呼呼”的底噪 ----------
    var RAND = {
      night: [['creak', 0.16, 1100], ['drip', 0], ['k_door', 0.09, 700, '远处，好像有人在敲另一户的门'], ['steps', 0]],
      hall:  [['k_door', 0.12, 900, '楼道另一头，有人在敲门'], ['creak', 0.2, 1500], ['drip', 0], ['steps', 0]],
      room:  [['creak', 0.14, 1300], ['drip', 0], ['k_table', 0.12, 1200]],
      deep:  [['muyu', 0.10, 900, '很远的地方，有很规律的木鱼声'], ['drip', 0], ['creak', 0.14, 700]],
      water: [['drip', 0], ['flip', 0]]
    };
    var randT = null;
    function randLoop(){
      clearTimeout(randT);
      randT = setTimeout(function(){
        randLoop();
        var list = RAND[ambName]; if(!list || L.paused || !L.settings.horrorSfxEnabled) return;
        if(document.getElementById('intro') || document.getElementById('pause')) return;
        var ch = L.S && L.S.ch; if(ch === 'prologue' || ch === 'epilogue' || (L.flag && L.flag('calm'))) return;
        var e = list[Math.floor(Math.random() * list.length)];
        if(e[1]) { clip(e[0], { gain: e[1], lp: e[2] }); if(e[3] && Math.random() < 0.6) L.cue(e[3], 2600); }
        else sfx(e[0]);
      }, 22000 + Math.random() * 30000);
    }
    function sfx(name){
      if(L.paused || !L.settings.masterVol) return;
      if(REC[name] && L.SFXDATA && L.SFXDATA[REC[name]] && L.settings.horrorSfxEnabled){ clip(REC[name]); return; }
      if(HORROR[name] && !L.settings.horrorSfxEnabled) return;
      if(SUDDEN[name] && !L.settings.suddenSoundEnabled) return;
      if(!ensure()) return;
      if(ctx.state === 'suspended') ctx.resume();
      out = HORROR[name] ? hor : ui;
      try{ S[name] && S[name](ctx.currentTime + 0.02); }catch(e){}
      out = null;
    }
    // 暂停：立即静音并让正在播放的声音淡出
    function hush(){ if(master && ctx){ master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0, ctx.currentTime); } }
    function ambient(name){
      if(ambName === name) return;
      stopAmb(); ambName = name;
      if(!name || !L.settings.masterVol) return;
      if(!ensure()) return;
      var src = ctx.createBufferSource(); src.buffer = noiseBuf(4); src.loop = true;
      var f = ctx.createBiquadFilter(); f.type = 'lowpass';
      var g = ctx.createGain(); g.gain.value = 0;
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.08; lg.gain.value = 0.04; lfo.connect(lg); lg.connect(g.gain);
      var hum = null;
      if(name === 'wind'){ f.frequency.value = 500; g.gain.value = 0.07; }
      else if(name === 'night'){ f.frequency.value = 300; g.gain.value = 0.05; }
      else if(name === 'hall'){ f.frequency.value = 250; g.gain.value = 0.04; hum = ctx.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 50; var hg = ctx.createGain(); hg.gain.value = 0.008; hum.connect(hg); hg.connect(envBus); hum.start(); }
      else if(name === 'water'){ f.frequency.value = 900; g.gain.value = 0.035; }
      else if(name === 'deep'){ f.frequency.value = 120; g.gain.value = 0.12; }
      else if(name === 'room'){ f.frequency.value = 180; g.gain.value = 0.025; }
      src.connect(f); f.connect(g); g.connect(envBus); src.start(); lfo.start();
      amb = { stop: function(){ try{ src.stop(); lfo.stop(); if(hum) hum.stop(); }catch(e){} } };
    }
    function stopAmb(){ if(amb) amb.stop(); amb = null; ambName = null; }
    return { sfx: sfx, clip: clip, voice: voice, clipDur: clipDur, stopClips: stopClips, ambient: ambient, stop: stopAmb, setVol: setVol, hush: function(){ hush(); stopClips(); }, current: function(){ return ambName; },
      unlock: function(){ ensure(); if(ctx && ctx.state === 'suspended') ctx.resume(); if(ctx && !L.Audio._pre){ L.Audio._pre = 1; preload(); randLoop(); } } };
  })();
})();
