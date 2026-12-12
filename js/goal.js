/* 开场钩子与目标（试玩反馈：解谜多，玩家一开始不知道自己要干什么、为什么要玩下去）
   一、冷开场：开新游戏先看七天后的那一夜（门外的“妈妈”），再切回“七天前”；
   二、目标卡：活过 10月24日（周六）的午夜 + 贯穿全剧的四个疑问（逐章解答）；
   三、状态栏常驻「◎目标」：主线目标 / 下一步（可直接前往）/ 本章进度 / 四个疑问；下一步变化时弹出“目标更新”；
   四、第一章前段的现实恐怖：《莲》里的门牌号和你家一样；游戏里刚入夜，现实里的智能猫眼报警。 */
(function(){
  'use strict';
  var UI = L.UI, D = L.DATA, esc = L.esc, HOST = 'lian-game.renmin.site';
  function br(p){ return 'br:' + HOST + p; }
  function $(id){ return document.getElementById(id); }
  function pst(){ return (L.S.flags && L.S.flags.peepAlert) || 0; }

  // ---------- 疑问：开场只问两件，另外两件到了那一步才会想到要问（试玩反馈：别太早把核心问题问出来，藏一半留一半） ----------
  var CHS = ['prologue', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'epilogue'];
  function past(ch){ return CHS.indexOf(L.S.ch) >= CHS.indexOf(ch); }
  var Q = L.QUESTIONS = [
    { q: '七天后，站在门外的会是谁？', show: function(){ return true; }, ok: function(){ return L.fired('E_MOMCALL'); },
      a: '不是妈妈。那天晚上，真正的妈妈一直在小区的保安室里。' },
    { q: '沈槐发来的那个游戏，到底是什么？', show: function(){ return true; }, ok: function(){ return L.solved('P10'); },
      a: '《莲》里的仁民小区，就是你住的西塘新村——2003年以前的旧名。D栋东侧的墙里，砌着一座旧祠：莲下旧祠。' },
    { q: '那些规则，究竟在防着什么？', show: function(){ return past('ch3') || L.fired('E_MOMCALL'); }, ok: function(){ return L.fired('E_VISION'); },
      a: '塘底的泥、莲的根、水面的一根蛛丝。被人借了名义、写下规则的野佛——祂分不清保护和留下。' },
    { q: '沈槐为什么偏偏发给你？', show: function(){ return past('ch5'); }, ok: function(){ return L.fired('E_CH6_TALK'); },
      a: '网站要他“邀请一位好友，才可继续游玩”。他怕自己只是把祂，从他那里递到了你那里。' }
  ];

  // ---------- 主线目标（按章节） ----------
  function main(){
    var ch = L.S.ch;
    if(ch === 'prologue' || ch === 'ch1' || ch === 'ch2') return '活过 10月24日（周六）的午夜。线索在沈槐发来的游戏《莲》里——先读懂它的规则。';
    if(ch === 'ch3') return L.fired('E_DOOR_NO') ? '撑过今夜。屋里也有声音——先确认声音的来源。' : '就是今晚。别被门外的“妈妈”骗开门。';
    if(ch === 'ch4') return '查清西塘新村以前是什么地方：游戏里的规则，为什么在现实里也成立。';
    if(ch === 'ch5') return '读完旧祠的手稿，弄清祂到底是什么。';
    if(ch === 'ch6') return '弄清沈槐为什么把游戏发给你，然后决定怎么处理祂的事。';
    return '那一夜过去了。浏览器里，还开着一个网页。';
  }

  // ---------- 下一步 ----------
  var PT = {
    P01: '去健身器材区：两份规定写的时间对不上（谜题01）。',
    P04: '去环卫处：公告第三条里被涂黑的电话号码，要拼回来（谜题04）。',
    P05: '去莲花池：池塘里有“鲤鱼和莲花”以外的东西（谜题05）。',
    P03: '莲花池边来了两个自称保安的人。哪个是真的？（谜题03）',
    P06: '去D栋入口：三份告示里，有一份被人改过（谜题06）。'
  };
  function avail(id){ var p = D.PUZ[id]; return !p.avail || p.avail(); }
  function next(){
    var ch = L.S.ch;
    if(ch === 'ch1' && pst() === 1) return { id: 'peep', t: '智能猫眼报警了：有东西在你家门口站了很久。打开桌面上的「智能猫眼」看看。', act: 'open:peep' };
    if(ch === 'prologue') return L.fired('E_LINK') ? { id: 'start', t: '在《莲》的首页点“开始游戏”。', act: br('/') } : { id: 'link', t: '打开「聊聊」，点开沈槐发来的链接。', act: 'open:chat:sh' };
    if(ch === 'ch1'){
      if(!L.fired('E_NOTICE_READ')) return { id: 'notice', t: '在《莲》里读完社区公告——规则就在里面。文中可疑的地方点一下，会记进笔记。', act: br('/notice') };
      if(!L.solved('P02')) return { id: 'P02', t: '周六 19:40，小区大门已经关了。照公告第四条，决定怎么进去（谜题02）。', act: br('/s/gate') };
      if(!L.fired('E_MORNING')) return { id: 'morning', t: '在保安室熬到天亮。墙上贴的东西都看看，再点“等到天亮”。', act: br('/s/guard') };
      if(!L.fired('E_REGISTER')) return { id: 'register', t: '去物业办公室完成新居民登记，领门禁卡。', act: br('/map') };
      var ps = ['P01', 'P04', 'P05', 'P03'];
      for(var i = 0; i < ps.length; i++) if(!L.solved(ps[i]) && avail(ps[i])) return { id: ps[i], t: PT[ps[i]], act: br('/map') };
      if(L.solved('P03') && !L.fired('E_CLINIC')) return { id: 'clinic', t: '去社区卫生室，找陈医生。', act: br('/map') };
      if(!L.solved('P06') && avail('P06')) return { id: 'P06', t: PT.P06, act: br('/map') };
      if(!L.fired('E_CH2')) return { id: 'iron', t: '进D栋，去地下的铁门。门边贴着半张公告——揭下它。', act: br('/map') };
    }
    var h = UI._sticky ? UI._sticky() : '';
    if(h){ var m = h.match(/data-act="([^"]+)"/); return { t: UI.stickyText(), act: m ? m[1] : '' }; }
    return { t: '（暂时没有明确的下一步。翻翻备忘录里的「调查记录」，或者等等消息。）', act: 'open:notes' };
  }
  L.goal = { main: main, next: next };

  // 桌面引导条：序章和第一章也给出具体的下一步（原来只有一句“回到游戏”）
  var stk = UI._sticky;
  UI._sticky = function(){
    var ch = L.S.ch;
    if(ch === 'ch1' && pst() === 1) return '<div class="sticky" data-act="open:peep" style="background:rgba(40,20,18,.88)">智能猫眼：门口有人停留了 47 秒。<br><b>看看猫眼 →</b></div>';
    if(ch === 'ch1' && !L.fired('E_CH2')){ var n = next(); return '<div class="sticky" data-act="' + n.act + '">《莲》第一章 · ' + n.t + '<br><b>回到游戏 →</b></div>'; }
    return stk();
  };

  // ---------- 状态栏上的「◎目标」 ----------
  var sb = UI.sb;
  UI.sb = function(tone){
    var h = sb(tone);
    if(!L.S || (L.S.ch === 'prologue' && !L.fired('E_BOOT'))) return h;
    var chip = '<button class="gchip' + (L.S.goalNew ? ' new' : '') + '" data-act="goal" title="当前目标">◎目标</button>';
    return h.replace('<span class="r">', chip + '<span class="r">');
  };

  // 本章进度
  function steps(){
    if(L.S.ch === 'prologue' || L.S.ch === 'ch1'){
      var pz = function(id){ return [function(){ return L.solved(id); }, '谜题' + id.slice(1) + ' · ' + D.PUZ[id].n]; };
      return [[function(){ return L.fired('E_LINK'); }, '点开沈槐发来的链接'], [function(){ return L.fired('E_NOTICE_READ'); }, '读完《莲》的社区公告'], pz('P02'),
        [function(){ return L.fired('E_MORNING'); }, '在保安室熬到天亮'], [function(){ return L.fired('E_REGISTER'); }, '新居民登记'],
        pz('P01'), pz('P04'), pz('P05'), pz('P03'), [function(){ return L.fired('E_CLINIC'); }, '去社区卫生室'], pz('P06'), [function(){ return L.fired('E_CH2'); }, '揭下铁门旁的半张公告']];
    }
    return null;
  }
  function sheet(){
    if($('gsheet')) return;
    var scr = $('screen'); if(!scr) return;
    L.S.goalNew = 0; L.save();
    var n = next(), hints = L.settings.hintsEnabled || L.S.showGuide, st = steps();
    var prog = st ? '<ul class="gs-l">' + st.map(function(s){ var ok = s[0](); return '<li class="' + (ok ? 'ok' : '') + '"><i>' + (ok ? '✓' : '○') + '</i>' + esc(s[1]) + '</li>'; }).join('') + '</ul>'
      : '<p class="gs-p">已解开谜题 ' + D.PUZ_ORDER.filter(L.solved).length + ' / ' + D.PUZ_ORDER.length + '　·　线索 ' + Object.keys(L.S.evid).length + ' 条' + (L.S.rec ? '　·　<span style="color:#ff6a5a">识别度 ' + L.S.rec + '%</span>' : '') + '</p>';
    var o = document.createElement('div'); o.id = 'gsheet'; o.className = 'gsheet';
    o.innerHTML = '<div class="gs-in"><div class="gs-h"><span>当前目标</span><button data-gs="x">关闭</button></div>' +
      '<div class="gs-k">主线</div><div class="gs-main">' + esc(main()) + '</div>' +
      '<div class="gs-k">下一步</div>' + (hints ? '<div class="gs-next">' + esc(n.t) + (n.act ? '<button class="go" data-act="' + n.act + '" data-gs="go">前往 ›</button>' : '') + '</div>'
        : '<div class="gs-next"><span style="color:#8a8274">游戏提示已关闭。</span><button class="go" data-gs="show">显示下一步</button></div>') +
      '<div class="gs-k">' + (st ? '第一章进度' : '进度') + '</div>' + prog +
      '<div class="gs-k">你要弄清楚的事</div><ol class="gs-q">' + Q.filter(function(q){ return q.show() || q.ok(); }).map(function(q){ var ok = q.ok(); return '<li class="' + (ok ? 'ok' : '') + '"><b>' + esc(q.q) + '</b>' + (ok ? '<span>' + esc(q.a) + '</span>' : '<span class="un">还不知道。</span>') + '</li>'; }).join('') + (Q.some(function(q){ return !q.show() && !q.ok(); }) ? '<li class="hid"><b>……</b><span class="un">还有一些事，你现在还想不到要问。</span></li>' : '') + '</ol></div>';
    scr.appendChild(o);
    o.addEventListener('click', function(e){
      var b = e.target.closest('[data-gs]');
      if(!b){ if(e.target === o) close(); return; }
      var k = b.getAttribute('data-gs');
      if(k === 'show'){ L.S.showGuide = true; L.save(); close(); sheet(); return; }
      close();
    });
    function close(){ if(o.parentNode) o.parentNode.removeChild(o); if(UI.render) UI.render(); }
    L.Audio.sfx('tap');
  }
  L.ACT_EXTRA = L.ACT_EXTRA || {};
  L.ACT_EXTRA.goal = function(){ sheet(); };

  // ---------- “目标更新”提示 ----------
  function blocked(){
    if($('intro') || $('cold') || $('wake') || $('cbox') || $('gsheet') || $('pause') || document.querySelector('.recdeath, .modal-bg, #banner.show')) return true;
    var c = UI.cur && UI.cur(); return !c || c.v === 'inter' || c.v === 'call' || c.v === 'lock';
  }
  function gtoast(k, text, act, ms){
    var scr = $('screen'); if(!scr) return;
    var t = $('gtoast'); if(!t){ t = document.createElement('div'); t.id = 'gtoast'; t.className = 'gtoast'; scr.appendChild(t); }
    t.innerHTML = '<div class="gk">' + esc(k) + '</div><div class="gx">' + esc(text) + '</div>';
    if(act) t.setAttribute('data-act', act); else t.removeAttribute('data-act');
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove('show'); }, ms || 5200);
  }
  L.thought = function(text, ms){ gtoast('你注意到', text, '', ms || 6500); };
  var pending = null;
  // 下一步变了：只在「◎目标」上点一个小红点，不打断玩家；只有主线（章节目标）变了，才在屏幕上方安静地提示一次
  function check(){
    if(!L.S || (L.S.ch === 'prologue' && !L.fired('E_BOOT'))) return;
    var t = next().t, m = main();
    if(t !== L.S.goalLast){ L.S.goalLast = t; L.S.goalNew = 1; L.save(); [].forEach.call(document.querySelectorAll('.gchip'), function(c){ c.classList.add('new'); }); }
    if(m !== L.S.goalMain){ var first = L.S.goalMain == null; L.S.goalMain = m; L.save(); if(!first) pending = m; }   // 第一次的主线就是开场目标卡，不重复
  }
  function flush(){
    if(!pending || blocked()) return;
    gtoast('主线目标', pending, 'goal', 6000);
    pending = null;
  }
  L.goalCheck = check;
  L._goalUI = { blocked: blocked, gtoast: gtoast, pst: pst };

  // ---------- 第一章：游戏里刚入夜，现实里的智能猫眼报警 ----------
  D.NOTES.n_door47 = { t: '门口的四十七秒', b: function(){
    return (L.S.peepAlertAt || '10-17 21:52') + '，智能猫眼报警：有东西在我家门口停了 47 秒。\n录像里一直没有人。门口的地上湿了一小片。今天没有下雨。\n\n' +
      '那时候我正在玩《莲》。游戏里，我刚被关在小区门外，在保安室过夜。\n《莲》的社区公告第四条：周六日晚上六点到早上十点大门关闭；这期间家人或者同住的人回家，请不要开门。\n\n' +
      '我们小区的物业，今天傍晚也发了一条一模一样的短信。';
  } };
  var tick = 0;
  function peepAlert(){
    L.S.flags.peepAlert = 1; L.S.peepAlertAt = L.S.clock.d + ' ' + L.S.clock.t; L.save();
    L.Audio.sfx('vibe');
    setTimeout(function(){ UI.notify({ app: 'eye', title: '智能猫眼', text: '移动侦测：有人在你家门口停留了 47 秒', go: ['peep'] }); }, 500);
    if(UI.render) UI.render();
    check();
  }
  var V = UI.V, pv = V.peep, pa = V.peep.after;
  V.peep = function(c){
    if(!c.alert && !(L.S.ch === 'ch1' && pst() === 1)) return pv(c);
    c.alert = 1;
    var t = (L.S.peepAlertAt || '10-17 21:52').split(' ')[1];
    return '<div class="view peep">' + UI.sb('light') + '<div class="lens"><div class="cap">移动侦测录像 · ' + esc(t) + ':07—' + esc(t) + ':54</div><div class="fish"><img src="assets/scene/peep_wet.jpg" alt="猫眼录像"></div></div>' +
      '<div style="padding:0 20px 8px;font-size:calc(14px*var(--fs));line-height:1.75;color:#ccc;text-align:center">录像里，一直没有人。<br>可移动侦测说，有什么东西在你家门口站了<b style="color:#e0715f">四十七秒</b>。<br>门口的地上湿了一小片。今天没有下雨。<br><span style="color:#8f877a">物业的短信说，周六晚上六点大门就关了。这个点，楼道里不该有人。</span></div>' +
      '<div class="pacts"><button data-act="back">返回</button></div>' + UI.homeBar(true) + '</div>';
  };
  for(var k in pv) if(pv.hasOwnProperty(k)) V.peep[k] = pv[k];
  V.peep.after = function(c){
    if(!c.alert) return pa(c);
    if(c._alerted) return; c._alerted = 1;
    L.S.flags.peepAlert = 2; L.addNote('n_door47'); L.save();
    setTimeout(function(){ L.thought('游戏里的公告说：周末夜里，家人回家也不要开门。\n……我妈不会这个点来的。', 7000); }, 2500);
    check();
  };

  // ---------- 事件钩子 ----------
  var prev = L.onFire;
  L.onFire = function(id){
    if(prev) prev(id);
    setTimeout(check, 900);
  };
  setInterval(function(){
    if(!L.S) return;
    flush();
    if(L.S.ch === 'ch1' && L.solved('P02') && !pst()){ if(!blocked() && ++tick >= 7) peepAlert(); }   // 被通知/弹窗挡住时只是暂停计时
    else tick = 0;
  }, 4000);

  // ---------- 冷开场 ----------
  L.coldOpen = function(done){
    var scr = $('screen'); if(!scr){ if(done) done(); return; }
    var o = document.createElement('div'); o.id = 'cold'; o.className = 'cold';
    scr.appendChild(o);
    var T = [], over = false;
    function at(ms, f){ T.push(setTimeout(function(){ if(!over) f(); }, ms)); }
    function frame(h, cls){ var f = o.querySelector('.co-f'); if(f) f.parentNode.removeChild(f); var d = document.createElement('div'); d.className = 'co-f' + (cls ? ' ' + cls : ''); d.innerHTML = h; o.appendChild(d); return d; }
    function cap(t){ var c = o.querySelector('.co-cap'); if(!c){ c = document.createElement('div'); c.className = 'co-cap'; o.appendChild(c); } c.innerHTML = t; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; }
    function note(top, ic, title, tm, x){
      var box = o.querySelector('.co-ns'); if(!box){ box = document.createElement('div'); box.className = 'co-ns'; o.appendChild(box); o.classList.add('dim'); }
      var d = document.createElement('div'); d.className = 'co-n'; d.innerHTML = '<div class="ic" style="background:' + ic[0] + '">' + L.ART.icon(ic[1]) + '</div><div><div class="t">' + esc(title) + '<span>' + esc(tm) + '</span></div><div class="x">' + esc(x) + '</div></div>'; box.appendChild(d); }
    function clearN(){ o.classList.remove('dim'); [].slice.call(o.querySelectorAll('.co-ns, .co-cap')).forEach(function(n){ n.parentNode.removeChild(n); }); }
    o.innerHTML = '<button class="skip" data-co="skip">跳过 ›</button>';
    frame('<div class="co-d">10月24日 星期六</div><div class="co-t">23:58</div>');
    at(1600, function(){ L.Audio.sfx('knock'); cap('咚、咚、咚。'); });
    at(3600, function(){ note(150, ['#07c160', 'chat'], '妈妈', '23:12', '我到楼下了，钥匙忘带，给我开下门'); L.Audio.sfx('notify'); });
    at(6000, function(){ note(236, ['#34c759', 'mail'], '106 9821 0014', '18:00', '【仁民物业】周六日晚上六点至早上10点大门关闭。如家人在此期间回家，请不要开门。'); L.Audio.sfx('notify'); });
    at(9200, function(){ L.Audio.sfx('knock'); L.Audio.clip('door_mom', { delay: 1.1 }); cap('咚、咚、咚。<br>“舟舟，开门，妈冷。”'); });
    at(14200, function(){ clearN(); o.classList.add('red'); frame('<div class="co-fish"><img src="assets/scene/peep_door.jpg" alt=""></div><div class="co-d" style="margin-top:14px">智能猫眼 · 实时画面 · 23:59</div>'); cap('猫眼里没有人。<br>可是敲门声，还在响。'); L.Audio.sfx('static'); });
    at(19200, function(){ cap('门把手，轻轻转了半圈。'); L.Audio.sfx('handle'); });
    at(22200, function(){ clearN(); o.classList.remove('red'); frame('<div class="co-say">那天晚上之前，<br>我还有七天。</div>'); });
    at(26200, function(){ frame('<div class="co-big">七天前</div><div class="co-d" style="margin-top:12px">10月17日 星期六 21:36</div>'); });
    at(29400, goal);
    function goal(){
      if(over) return; over = true; T.forEach(clearTimeout); clearN(); o.classList.remove('red');
      var sk = o.querySelector('.skip'); if(sk) sk.parentNode.removeChild(sk);
      frame('<div class="wake in" style="z-index:5"><div class="wk-in"><div class="wk-k">目　标</div><h3>活过 10月24日（周六）的午夜。</h3>' +
        '<div class="wk-x">七天后的那个晚上，会有人站在你家门外，用妈妈的声音叫你开门。<br>你现在只知道一件事：<b style="color:#f3e7c6">线索在沈槐今晚发来的那个网页游戏里。</b></div>' +
        '<div class="wk-q" style="margin-top:16px"><p style="text-decoration:none;color:#bfa978">你要弄清楚的事</p>' + Q.filter(function(q){ return q.show(); }).map(function(q, i){ return '<p style="text-decoration:none">' + (i + 1) + '. ' + esc(q.q) + '</p>'; }).join('') + '<p style="text-decoration:none;color:#8d8472">……还有一些事，现在的你还想不到要问。</p></div>' +
        '<div class="co-tip">违反规则，你会更快被认出来。<br>屏幕顶部的「◎目标」随时告诉你下一步该做什么。</div>' +
        '<button data-co="go">回到七天前</button></div></div>');
    }
    o.addEventListener('click', function(e){
      var b = e.target.closest('[data-co]'); if(!b) return;
      if(b.getAttribute('data-co') === 'skip'){ L.Audio.stopClips && L.Audio.stopClips(); goal(); return; }
      if(o.parentNode) o.parentNode.removeChild(o);
      check(); if(done) done();
    });
  };
})();
/* 推着玩家往前走，但不打扰（试玩反馈：要流畅自然、发自内心的恐惧；目标清晰就好，不要频繁地吓人，而是营造环境）
   一、《莲》的载入画面：安安静静地核对你的名字和门牌号——什么也不解释；
   二、在同一步停了很久，才安静地提示一次“下一步”：不响、不震，只是告诉你该往哪走；
   三、猫眼报警之后，回到游戏里的保安室，夜班保安会说一句话。 */
(function(){
  'use strict';
  var UI = L.UI, G = L._goalUI;
  function $(id){ return document.getElementById(id); }

  // ---------- 一、载入画面（一周目只出现一次，可点击跳过） ----------
  function loading(){
    var scr = $('screen'); if(!scr || $('lload')) return;
    var o = document.createElement('div'); o.id = 'lload'; o.className = 'lload';
    var rows = [['正在载入　仁民小区 · 新居民入住指南', ''], ['核对新居民信息', ''], ['姓名　　许一舟', '✓'], ['住址　　D栋402', '✓'], ['入住　　10月17日　星期六', '✓']];
    o.innerHTML = '<div class="ll-in"></div>';
    scr.appendChild(o);
    var box = o.querySelector('.ll-in'), i = 0, done = false;
    function step(){
      if(done) return;
      if(i >= rows.length){ setTimeout(end, 1800); return; }
      var r = rows[i++], d = document.createElement('div');
      d.className = 'll-r'; d.innerHTML = L.esc(r[0]) + (r[1] ? '<b>' + r[1] + '</b>' : '');
      box.appendChild(d);
      setTimeout(step, i <= 2 ? 900 : 700);
    }
    function end(){
      if(done) return; done = true;
      o.classList.add('out'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); }, 700);
      setTimeout(function(){ if(L.S.ch === 'ch1' && !L.flag('same402')){ L.flag('same402', true); L.thought('我没在这个网站上填过任何东西。\n……我家，也是D栋402。', 7500); } }, 2600);
    }
    o.addEventListener('click', end);
    setTimeout(step, 600);
  }

  // ---------- 二、卡住很久，才安静地提示一次 ----------
  var idle = 0, lastKey = null, shown = false;
  function quiet(){
    if(document.hidden || L.paused || G.blocked()) return true;
    return !!document.querySelector('#lload, #hz');
  }
  setInterval(function(){
    if(!L.S || (L.S.ch === 'prologue' && !L.fired('E_BOOT')) || L.S.choice.end) return;
    var n = L.goal.next(), key = n.id || n.t;
    if(key !== lastKey){ lastKey = key; idle = 0; shown = false; return; }
    if(shown || quiet() || !(L.settings.hintsEnabled || L.S.showGuide)) return;
    idle += 5;
    if(idle >= 150){ shown = true; G.gtoast('下一步', n.t, n.act, 7000); }
  }, 5000);

  var prev = L.onFire;
  L.onFire = function(id){
    if(prev) prev(id);
    if(id === 'E_CH1' && !L.flag('same402')) setTimeout(loading, 60);
  };

  // ---------- 三、猫眼报警之后，回到《莲》的保安室 ----------
  var V = UI.V, pa = V.peep.after;
  V.peep.after = function(c){
    var was = G.pst();
    pa(c);
    if(c.alert && was === 1 && L.INNER && L.S.inner && L.S.inner.last === 'guard' && !L.fired('E_MORNING'))
      L.INNER.msg = '夜班保安没回头，还盯着监控屏。\n“刚才有人打电话到亭子里，问D栋402住的是不是新来的那个。”\n“我说不知道。”\n过了一会儿，他又说：“天亮之前，别出去。”';
  };
})();
