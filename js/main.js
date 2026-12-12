/* 《莲》启动与全局点击分发 */
(function(){
  'use strict';
  var D = L.DATA, UI = L.UI, BR = L.BR, SH = L.SH, esc = L.esc;
  var HOST = 'lian-game.renmin.site';
  function cur(){ return UI.cur(); }
  function rest(a){ return a.join(':'); }

  // ---------- 动作表 ----------
  var ACT = L.ACT = {};
  ACT.noop = function(){};
  ACT.back = function(){ UI.back(); };
  ACT.home = function(){ UI.home(); };
  ACT.unlock = function(){ UI.unlock(); };
  ACT.open = function(a){
    var v = a[0], p = a.slice(1).join(':'), o = {};
    if(p){ if(v === 'chat' || v === 'profile') o.th = p; else o.id = p; }
    if(v === 'browser' && p){ BR.go(p); return; }
    UI.open(v, o);
  };
  ACT.photo = function(a){ UI.open('photo', { id: a[0] }); };
  ACT.link = function(a){ L.fire('E_LINK'); BR.go(rest(a)); };
  ACT.br = function(a){ BR.go(rest(a)); };
  ACT.brgo = function(a){ BR.go(rest(a)); };
  ACT.brb = function(){ BR.back(); };
  ACT.brf = function(){ BR.fwd(); };
  ACT.brr = function(){ BR.keepScroll = true; UI.render(); };
  ACT.toast = function(a){ L.toast(rest(a)); };
  ACT.cue = function(a){ if(a[0] === 'knock'){ L.Audio.sfx('knock'); L.cue('咚、咚、咚——有人在敲门'); } };
  ACT.outer = function(a){ if(a[0] === 'settings') L.openSettings(); else L.openSaves(); };
  ACT.credits = function(){ L.credits(); };

  // 聊天
  ACT.reply = function(a){ L.reply(a[0], +a[1]); };
  ACT.send = function(a){ UI.sendText(a[0] || UI.viewingThread()); };
  ACT.voice = function(a){
    var m = L.thread(a[0]).msgs[+a[1]]; if(!m) return;
    m.open = !m.open; L.Audio.sfx(m.open ? 'pop' : 'tap');
    if(m.open){ if(UI._vh) UI._vh.stop(); UI._vh = L.Audio.voice(m.x); }
    L.save(); UI.render();
  };
  ACT.failmsg = function(a){
    var m = L.thread(a[0]).msgs[+a[1]]; if(!m) return;
    if(m.draft){ if(!L.fired('E_MORNING3')){ L.toast('消息未送达。何姨想说什么？——现在顾不上，门外还有人。天亮再说。'); return; } openP07(); return; }
    L.toast('消息未送达');
  };

  // 相册
  ACT.spot = function(a){
    var c = cur(), p = D.PHOTOS[a[0]], s = p && p.spots && p.spots[+a[1]]; if(!s) return;
    c.note = +a[1]; L.Audio.sfx('tap');
    if(s.ev) L.addEvid(s.ev);
    if(s.flag && !L.flag(s.flag)){
      L.flag(s.flag, true);
      var msg = { fragA: '获得碎片A：“如果您听见……”', fragB: '获得碎片B', fragC: '获得碎片C：“……请先确认声音的来源。”', fragSig: '纸条右下角有手写的署名', groupSh: '沈槐在看窗外', groupPhone: '桌上的手机屏幕上，是一朵莲', samePond: '和游戏里的池塘一模一样' }[s.flag];
      if(msg) L.toast(msg);
    }
    UI.render();
  };
  ACT.pnav = function(a){ var list = L.S.album.slice().reverse(), id = list[+a[0]]; if(id) UI.replace('photo', { id: id }); };
  ACT.pinv = function(){ var c = cur(); c.inv = !c.inv; c.note = null; UI.render(); };
  ACT.ptr = function(){ var c = cur(); c.tr = !c.tr; UI.render(); };
  ACT.pinfo = function(){ var c = cur(); c.info = !c.info; UI.render(); };

  // 日历 / 电话
  ACT.calday = function(a){ cur().day = a[0]; UI.render(); };
  ACT.calm = function(a){ var c = cur(); c.m = +a[0]; c.day = null; UI.render(); };
  ACT.key = function(a){ var c = cur(); c.num = c.num || ''; if(a[0] === 'del') c.num = c.num.slice(0, -1); else if(c.num.length < 14) c.num += a[0]; L.Audio.sfx('tap'); UI.render(); };
  ACT.dialgo = function(){ var c = cur(); if(c.num) UI.call(c.num); };
  ACT.dtab = function(a){ cur().tab = a[0]; UI.render(); };
  ACT.call = function(a){ UI.call(rest(a)); };
  ACT.camflip = function(){
    var c = cur(); c.front = !c.front; L.Audio.sfx('tap'); UI.render();
    var night = L.S.ch !== 'prologue' && L.S.ch !== 'ch1' && L.S.ch !== 'epilogue' && (L.S.clock.t >= '21' || L.S.clock.t < '06');
    if(c.front && night){ L.Audio.sfx('swell'); L.violate('mirror', 1600); }
  };
  ACT.callyes = function(){ var c = cur(); c.accepted = true; L.Audio.sfx('tap'); UI.render(); UI.runCall(); };
  ACT.callno = function(){
    var c = cur(); UI.back();
    if(c.who === 'sh6'){ setTimeout(function(){ L.toast('沈槐又打来了'); UI.incoming('sh6'); }, 3500); }
    if(c.who === 'momx' && L.callFx) L.callFx('H_CALL_END', true);
  };
  ACT.hangup = function(){
    var c = cur(); clearTimeout(UI._callT);
    if(c.sc && c.sc.fx && !c.fxDone && (!c.incoming || c.accepted)){ c.fxDone = 1; L.fire(c.sc.fx); }
    L.Audio.sfx('tap'); UI.back();
  };

  // 第三章：猫眼 / 门 / 第五条
  ACT.fragb = function(){ L.fire('E_FRAG_B'); L.Audio.sfx('paper'); L.toast('门缝下面塞着半张纸条。你把它拍了下来（相册）'); UI.render(); };
  ACT.door = function(a){
    var c = cur(), k = a[0];
    if(k === 'open'){
      L.fire('E_DOOR_OPEN', true); L.Audio.sfx('handle'); L.Audio.clip('r_hinge', { delay: 0.75, gain: 0.8 }); L.scare(L.$('#frame')); L.violate('door_open', 1400);
      c.msg = '你拧开门锁，拉开一条缝——<br>门外没有人。地上只有一滩水，水里漂着一片莲花瓣。<br>可是你身后，卫生间的门轻轻地关上了。<br><br><span style="color:#8f877a">……你猛地回过神。你的手还放在门锁上，没有拧开。' + L.S.clock.t + '。<br>（这是一个错误的选择。再想想，门外的人真的是妈妈吗？）</span><br><span style="color:#c96">你的手心里，攥着一片湿透的莲花瓣。</span>';
    } else if(k === 'talk'){
      L.violate('door_talk', 4200);
      L.Audio.clip('door_mom', { delay: 2.6 }); setTimeout(function(){ L.cue('门外：“舟舟，开门，妈冷。”——和刚才一模一样', 3600); }, 2600);
      c.msg = '你隔着门问：“妈，你怎么上来的？你不是没有钥匙吗？”<br>门外安静了很久。<br>然后那个声音说：“舟舟，开门，妈冷。”<br>——一模一样的语气，一模一样的停顿。' + (L.fired('E_MOMCALL') ? '' : '<br><span style="color:#8f877a">（也许该先给妈妈打个电话。）</span>');
    } else {
      L.Audio.ambient(null);
      var t0 = L.S.clock.t; L.fire('E_DOOR_NO');
      UI.interlude([[t0, '你没有回应。\n你关掉了灯，坐在黑暗里。\n敲门声又响了十一分钟。'], [L.S.clock.t, '声音停了。\n猫眼里，只剩下一串湿脚印，一直延伸到楼梯口。']], function(){
        L.fire('E_VOICE'); UI.home();
        setTimeout(function(){ L.Audio.clip('bed_call'); L.cue('卧室里传来一声：“舟舟——”', 5000); L.scare(L.$('#frame')); }, 900);
        // 第五条：声音来自屋里。限时选择——什么都不做，就是不回应
        setTimeout(function(){
          if(L.S.choice.bed) return;
          L.choiceBox('卧室里，有人叫你：“舟舟——”\n是妈妈的声音。\n可是妈妈在保安室。卧室里，只有你自己的床。', [['zai', '应一声：“哎，我在。”', true], ['mute', '捂住嘴，不出声']], function(k){
            L.S.choice.bed = k; L.save();
            if(k === 'zai'){ L.violate('bed', 600); L.Audio.clip('mom_v1', { rate: 0.9, lp: 1400, gain: 0.7 }); L.scare(L.$('#frame')); L.toast('卧室里的声音笑了一下。是你自己的笑声。'); }
            else L.toast('你没有出声。过了很久，那个声音小声问：“……舟舟，你在不在？”');
          }, 10, 'mute');
        }, 3600);
      });
      return;
    }
    UI.render();
  };
  ACT.p08pick = function(a){ var c = cur(); c.sel = (c.sel || []).concat(a[0]); c.fb = null; UI.render(); };
  ACT.p08un = function(a){ var c = cur(); (c.sel || []).splice(+a[0], 1); UI.render(); };
  ACT.p08clear = function(){ var c = cur(); c.sel = []; c.fb = null; UI.render(); };
  ACT.p08check = function(){
    var c = cur(), P = L.puz('P08'); P.tries++;
    if((c.sel || []).join('') === 'ABC'){ L.Audio.sfx('ok'); L.solve('P08'); c.st = 1; c.fb = null; }
    else { L.Audio.sfx('wrong'); c.fb = c.sel[0] !== 'A' ? '读起来不通顺。“如果您听见”像是一句话的开头。' : '“请先确认声音的来源”是这句话的结论，应该放在最后。'; }
    L.save(); UI.render();
  };
  ACT.p08src = function(a){
    var c = cur();
    if(a[0] === 'res'){ L.Audio.sfx('ok'); c.st = 2; c.fb = null; }
    else { L.Audio.sfx('wrong'); c.fb = a[0] === 'wy' ? '物业2003年的版本，恰恰把第五条删掉了。' : '1980年原版的第五条说的是“不要回应”，和这句不一样。看看纸条的右下角。'; }
    UI.render();
  };
  ACT.p08voice = function(a){
    var c = cur();
    if(a[0] === 'tablet'){ L.Audio.sfx('pop'); L.Audio.clip('mom_v2', { delay: 0.4 }); L.fire('E_VOICE_SRC'); c.st = 3; c.fb = null; L.cue('平板里传来妈妈的语音', 4000); }
    else { L.Audio.sfx('wrong'); c.fb = a[0] === 'wardrobe' ? '你拉开衣柜。只有衣服。声音不是从这里来的。' : '窗外是院子。池塘里的莲，在路灯下一动不动。声音不在外面——隔音很好。'; }
    UI.render();
  };

  // 过场
  ACT.internext = function(){
    var c = cur(); c.i = (c.i || 0) + 1; L.Audio.sfx('tap');
    if(c.i >= c.cards.length){ var d = c.done; c.done = null; if(d) d(); else UI.lock(); }
    else UI.render();
  };
  ACT.week = function(){
    UI.interlude([['10月18日 00:00', '你刚锁上屏幕，手机就亮了一下。\n智能猫眼：检测到门外有人停留（3秒）。\n你没有去看。'],
      ['10月18日 周日', '你去图书馆还了书。\n《莲》的首页，一直停在“本章节体验已结束”。\n首页上那个倒计时却还在走：距周六午夜 6天。'],
      ['10月21日 周三', '《莲》推送：距周六午夜，还有 3 天。\n你没有打开过这个网页。推送是怎么来的？'],
      ['10月22日 周四', '下班回家，楼道里新贴了一张告示，下半张被撕掉了。\n你随手拍了下来。'],
      ['10月23日 周五', '院子里的池塘，不知道什么时候长出了莲。\n十月底了。'],
      ['10月24日 周六 23:14', L.S.choice.pill ? '距周六午夜：00:46。\n你睡得很沉。敲门声响了很久，才把你吵醒。\n嘴里有一点甜味——像游戏里那粒蓝色的药丸。' : '距周六午夜：00:46。\n咚、咚、咚。\n敲门声把你吵醒。']], function(){
      L.fire('E_WEEK'); UI.lock(); L.Audio.sfx('knock'); L.cue('咚、咚、咚——有人在敲门');
    });
  };
  ACT.morning3 = function(){
    UI.interlude([['10月25日 00:00', '手机屏幕亮了一下。\n《莲》：本周已结束。距周六午夜：7天 00:00。\n你把手机扣在床上，一直睁着眼睛等到天亮。'], ['10月25日 周日 10:20', '天亮了。\n妈妈拎着一袋橘子上楼，说保安室的小伙子人挺好，还送了她一副墨镜。\n门口的地上，什么也没有。']], function(){ L.fire('E_MORNING3'); UI.lock(); });
  };
  ACT.epi = function(){
    UI.interlude([['10月31日 23:52', '你关掉了手机。\n这一夜，没有人敲门，也没有人叫你的名字。'], ['11月1日 周日 06:58', '你醒了。\n窗外是晴天。']], function(){ L.fire('E_EPI'); UI.lock(); });
  };

  // 线索册 / 提示
  ACT.sheet = function(a){ SH.open(a[0]); };
  ACT.shclose = function(){ SH.close(); };
  ACT.shtab = function(a){ SH.st.tab = a[0]; SH.st.sel = null; SH.render(); };
  ACT.shcat = function(a){ SH.st.cat = a[0]; SH.render(); };
  ACT.shsel = function(a){ SH.st.sel = a[0] || null; SH.render(); var s = L.$('#sheet .sb2'); if(s) s.scrollTop = 0; };
  ACT.shgo = function(a){ SH.go(a[0]); };
  ACT.shhint = function(a){ SH.st.hsel = SH.st.hsel === a[0] ? null : a[0]; SH.render(); };
  ACT.graph = function(a){ if(a[0] === 'sel') SH.pick(a[1]); };
  ACT.glink = function(){ SH.st.link = !SH.st.link; SH.st.linkA = null; SH.render(); };
  ACT.hint = function(a){
    L.useHint(a[0], +a[1]); L.Audio.sfx('page');
    if(SH.st) SH.render(); else { BR.keepScroll = true; UI.render(); }
  };
  ACT.inv = function(a, el){
    var id = a[0]; if(!D.INV[id]) return;
    var first = !L.S.inner.notes[id];
    L.S.inner.notes[id] = L.now(); L.save();
    if(el) el.classList.add('seen');
    L.Audio.sfx('page');
    L.toast((first ? '已记入调查笔记：' : '') + D.INV[id]);
  };

  // ---------- 谜题07：未发出的群消息 ----------
  function openP07(){ SH.st = { type: 'p07' }; SH.render(); }
  SH.custom = SH.custom || {};
  SH.custom.p07 = function(){
    var ok = L.solved('P07'), f = SH.st.fb;
    return '<div class="sheet-bg" data-act="shclose"><div class="sheet light p07" data-act="noop"><div class="sh"><b>未发出的消息</b><button data-act="shclose">×</button></div><div class="sb2">' +
      '<div style="padding:10px 14px 0;font-size:calc(13px*var(--fs));color:#666;line-height:1.7">何姨 · 10月24日 21:50 · <span style="color:#fa5151">消息未送达</span><br>她发出去的只有半句。草稿箱里还留着完整的句子，最后几个字没打完：</div>' +
      '<div class="draft">不要相信最新的公告，去找原来的<u>' + (ok ? '档案' : '　　') + '</u></div>' +
      (ok ? '<div class="fb ok" style="color:#2d5a2b;background:#eef6ec">“去找原来的档案。”<br>何姨说过：管理处的老档案，地方志网站上也挂过。<br>浏览器书签里多了一个网址。</div><div style="padding:6px 14px"><button class="lgbtn sm" style="width:100%;margin:0;color:#222;border-color:#999" data-act="brgo:rmdfz-archive.net/old/">打开 仁民市地方志资料库（旧版）›</button></div>' :
        '<div style="padding:0 14px;font-size:calc(12.5px*var(--fs));color:#888">补全这句话（看看群里前后的消息）：</div><div class="qin" style="margin:8px 14px"><input id="p07in" maxlength="10" placeholder="原来的____" style="background:#fff;color:#222;border:1px solid #ccc"><button data-act="p07go">补全</button></div>' +
        (f ? '<div class="fb no" style="color:#8e2a22;background:#fbeeee">' + esc(f) + '</div>' : '') + L.hintBar('P07', true)) + '</div></div></div>';
  };
  ACT.p07go = function(){
    var v = (L.$('#p07in') || {}).value || ''; if(!v.trim()) return;
    var P = L.puz('P07'); P.tries++;
    var full = /档案/.test(v) ? v : '原来的' + v;
    if(D.PUZ.P07.ok(full) || D.PUZ.P07.ok(v)){ L.Audio.sfx('ok'); L.solve('P07'); SH.st.fb = null; }
    else { L.Audio.sfx('wrong'); SH.st.fb = /公告|告示|规则/.test(v) ? '“不要相信最新的公告，去找原来的公告”？——可原来的公告在哪里？何姨在群里提到过一个地方。' : '好像不对。往上翻翻，何姨回答小刘的那句话。'; }
    L.save(); SH.render();
  };

  // ---------- 点击分发 ----------
  document.addEventListener('click', function(e){
    L.Audio.unlock();
    if(e.target.closest('.modal-bg, #intro, #credits')) return;
    var el = e.target.closest('[data-act]'); if(!el) return;
    var raw = el.getAttribute('data-act'); if(!raw) return;
    var a = raw.split(':'), cmd = a.shift();
    var f = ACT[cmd] || (L.ACT_EXTRA && L.ACT_EXTRA[cmd]);
    if(!f){ console.warn('未定义动作', raw); return; }
    e.preventDefault();
    if(SH.st && el.closest('#sheet') && !/^(sh|graph|glink|hint|noop|p07go)/.test(cmd)) SH.close();
    try{ f(a, el); }catch(err){ console.error('动作出错', raw, err); }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){ if(document.getElementById('modal')) L.closeModal(); else if(SH.st) SH.close(); }
    if(e.key === 'Enter' && e.target && e.target.id === 'chatInput'){ e.preventDefault(); UI.sendText(UI.viewingThread()); }
    if(e.key === 'Enter' && e.target && e.target.id === 'pin'){ e.preventDefault(); L.ACT_EXTRA.pcheck(['P01']); }
    if(e.key === 'Enter' && e.target && e.target.id === 'p07in'){ e.preventDefault(); ACT.p07go(); }
  });

  // ---------- 外框缩放 ----------
  // 是不是手机：能触摸、且屏幕短边不超过 600（平板仍用带外框的样子）。
  // 以前只看窗口宽度，手机一横过来或开了“桌面版网站”，宽度超过 520 就被当成电脑，显示一个缩小的手机框。
  function isPhone(){
    var touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || (window.matchMedia && matchMedia('(pointer:coarse)').matches);
    var sw = Math.min(screen.width || 9999, screen.height || 9999);
    return touch && sw <= 600;
  }
  L.isPhone = isPhone;
  function rotTip(show){
    var r = document.getElementById('rottip');
    if(!show || L.rotOk){ if(r) r.parentNode.removeChild(r); return; }
    if(r) return;
    r = document.createElement('div'); r.id = 'rottip';
    r.innerHTML = '<div class="rt-ph"></div><p>《莲》是一部竖屏的手机游戏。<br>请把手机竖过来。</p><button>横屏继续</button>';
    r.querySelector('button').onclick = function(){ L.rotOk = true; rotTip(false); };
    document.body.appendChild(r);
  }
  function fit(){
    var f = L.$('#frame'); if(!f) return;
    var phone = isPhone(); document.body.classList.toggle('mob', phone);
    rotTip(phone && window.innerWidth > window.innerHeight * 1.1);
    ['width', 'height', 'transform'].forEach(function(k){ f.style.removeProperty(k); }); document.body.classList.remove('mobz');
    if(phone || window.innerWidth <= 520){
      document.body.classList.remove('wideph');
      // 手机浏览器开了“桌面版网站”：窗口被撑到 980 宽，字会变得很小。按手机真实宽度排版，再整体放大铺满。
      var base = Math.min(screen.width, screen.height);
      if(phone && window.innerWidth < window.innerHeight && window.innerWidth > base * 1.3){
        var z = window.innerWidth / base; document.body.classList.add('mobz');
        f.style.setProperty('width', base + 'px', 'important'); f.style.setProperty('height', (window.innerHeight / z) + 'px', 'important');
        f.style.setProperty('transform', 'scale(' + z.toFixed(4) + ')', 'important');
        document.body.style.setProperty('--mz', z.toFixed(4));   // 手机画面外面的弹窗、菜单一起放大（css: body.mobz > *）
      }
      return; }
    // 电脑横屏：默认把手机加宽成“折叠屏”，并按屏幕高度放大（试玩反馈：全屏时手机只占不到三分之一）
    var wide = L.settings.wide !== 0 && window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.15;
    var W = wide ? 640 : 390;
    f.style.width = W + 'px'; document.body.classList.toggle('wideph', wide);
    // 右侧竖排的网站按钮（线索册/提示/存档……）约占 120px：手机两边各留出这么宽，免得按钮压住手机画面（以前压住了片尾的“退出”）
    var s = Math.min((window.innerHeight - 30) / 844, (window.innerWidth - 30 - 2 * 124) / W, 2.4);
    f.style.transform = 'scale(' + s.toFixed(3) + ')';
  }
  L.fit = fit;
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function(){ setTimeout(fit, 300); });

  // ---------- 开始 / 读档 ----------
  L.newGame = function(){
    L.reset(); BR.hist = []; BR.idx = -1; SH.close(); resetInner();
    L.fire('E_BOOT'); UI.lock();
    setTimeout(function(){ L.Audio.sfx('vibe'); }, 1200);
  };
  function resetInner(){ if(L.INNER){ L.INNER.msg = null; L.INNER.fb = {}; L.INNER.p11 = []; L.INNER.p12 = []; L.INNER.vis = 0; } }
  L.afterLoad = function(){
    BR.hist = []; BR.idx = -1; SH.close(); resetInner();
    // 试玩反馈：在线索册/规则/存档等工具页时被自动存档，读档后会卡在工具页。读档时一律回到剧情所在的页面
    var lu = BR.parse(L.S.br.last || '');
    if(lu.host === 'lian-game.renmin.site' && L.INNER && L.INNER.isTool(lu.path) && lu.path !== '/') L.S.br.last = L.INNER.resume();
    L.applySettings();
    var d = L.S.devJump;
    if(d){
      delete L.S.devJump; L.save();
      if(d.route){ UI.home(); BR.go(HOST + d.route); return; }
      if(d.br){ UI.home(); BR.go(d.br); return; }
    }
    if(L.S.ch === 'prologue' && !L.fired('E_BOOT')) L.fire('E_BOOT');
    UI.lock();
  };

  // 达成过的结局另外记在本机（重新开始也不丢），只用来在标题画面显示“已通关”
  function clearedAll(){ try { return (localStorage.getItem('lian_cleared') || '').split('').sort().join(''); } catch(e){ return ''; } }
  L.markCleared = function(k){ try { var s = localStorage.getItem('lian_cleared') || ''; if(s.indexOf(k) < 0) localStorage.setItem('lian_cleared', s + k); } catch(e){} };
  var END_NAME = { A: '结局 A · 你公开了她的名字', B: '结局 B · 你把原来的记录还了回去', C: '结局 C · 你删除了存档' };
  function intro(o){
    o = o || {};
    var old = document.getElementById('intro'); if(old) old.parentNode.removeChild(old);
    var has = L.load();
    var box = document.createElement('div'); box.id = 'intro';
    var dev = has && L.S.devJump;
    if(o.end && has){
      // 全剧终
      var D = L.DATA, got = Object.keys(L.S.evid || {}).length, tot = Object.keys(D.EVID).length;
      box.className = 'theend';
      box.innerHTML = '<div class="lo">' + L.ART.lotusLogo() + '</div><h1>莲</h1><div class="fin">— 完 —</div>' +
        '<div class="s">' + esc(END_NAME[L.S.cleared] || END_NAME.C) + '</div>' +
        '<div class="te-kv"><div>收集线索<b>' + got + ' / ' + tot + '</b></div><div>已解谜题<b>' + D.PUZ_ORDER.filter(L.solved).length + ' / 12</b></div><div>最终识别度<b>' + Math.round(L.rec()) + '%</b></div><div>使用提示<b>' + (L.S.hints || 0) + ' 次</b></div></div>' +
        '<div class="te-t">你已经走完了《莲》。<br>谢谢你陪许一舟熬过这七天。</div>' +
        '<button data-i="title">回到标题画面</button><button data-i="new">重新开始</button>' +
        '<button data-i="cont" class="te-sub">留在许一舟的手机里看看</button>' +
        '<div class="w">' + (got < tot ? '还有 ' + (tot - got) + ' 条线索没有找到；另外两个结局，在最后的选择里。<br>' : '你找到了全部线索。另外两个结局，在最后的选择里。<br>') + '<a href="完整解谜攻略.html" target="_blank" rel="noopener">完整解谜攻略</a></div>';
    } else
    box.innerHTML = '<div class="lo">' + L.ART.lotusLogo() + '</div><h1>莲</h1><div class="s">一部发生在手机里的规则怪谈</div><div class="s2">七天后的周六午夜，有人会用妈妈的声音，叫你开门。</div>' +
      (clearedAll() ? '<div class="te-clr">已通关 · 达成结局 ' + clearedAll().split('').join('、') + '</div>' : '') +
      (has ? '<button data-i="cont">继续游戏</button><div style="font-size:calc(12px*var(--fs));color:#6f685c;margin:-2px 0 6px">' + esc(dev ? '开发者跳转：' + (L.chName(L.S.ch)) : L.chName(L.S.ch)) + '</div><button data-i="new">重新开始</button>' : '<button data-i="new">开始游戏</button>') +
      '<button data-i="set" style="font-size:calc(13px*var(--fs));letter-spacing:3px;padding:8px 0;border-color:#33302b;color:#8a8274">游戏体验设置</button>' +
      '<div class="w">建议佩戴耳机，在安静的夜晚游玩（约 2—3 小时）。<br>包含写实恐怖画面与可选的突然惊吓，可在“游戏体验设置”中调整。<br>本作品纯属虚构：所有人物、地点、信仰、网站与电话号码均为虚构，<br>不会读取你的任何真实信息。请勿在现实中模仿任何规则。</div>';
    document.body.appendChild(box);
    box.addEventListener('click', function(e){
      var t = e.target.closest('[data-i]'); if(!t) return;
      var k = t.getAttribute('data-i');
      L.Audio.unlock();
      if(k === 'set'){ L.openSettings(); return; }
      if(k === 'title'){ intro(); return; }
      function go0(){ if(box.parentNode) box.parentNode.removeChild(box); if(k === 'new'){ L.newGame(); if(L.coldOpen) L.coldOpen(); } else L.afterLoad(); }
      // 第一次进入：先显示《莲》游戏体验设置，点“保存设置并开始游戏”后再进入
      function go(){ if(!L.settings.configured) L.openSettings({ first: true, onDone: go0 }); else go0(); }
      if(k === 'new' && has){ L.ask('重新开始会清除自动存档（手动存档会保留）。确定吗？', go); return; }
      go();
    });
    if(!L.settings.configured) L.openSettings({ first: true, onDone: function(){ L.Audio.unlock(); if(box.parentNode) box.parentNode.removeChild(box); if(has) L.afterLoad(); else { L.newGame(); if(L.coldOpen) L.coldOpen(); } } });
  }

  L.intro = intro;

  // ---------- 启动 ----------
  function boot(){
    var scr = L.$('#screen');
    scr.innerHTML = '<div id="view"></div><div id="banner"></div><div id="toast"></div><div id="cue"></div><div id="sheet"></div>';
    L.$('#banner').addEventListener('click', function(){
      var b = L.$('#banner'), g = b._go; b.classList.remove('show'); if(!g) return;
      if(g[0] === 'chat') UI.open('chat', { th: g[1] }); else if(g[0] === 'browser') BR.go(g[1]); else UI.open(g[0], g[1] ? { id: g[1] } : null);
    });
    var power = L.$('#frame .btn-power'); if(power) power.addEventListener('click', function(){ if(cur().v !== 'inter' && cur().v !== 'call'){ SH.close(); UI.lock(); L.Audio.sfx('tap'); } });
    var om = L.$('#outer-menu');
    if(om) om.addEventListener('click', function(e){
      var t = e.target.closest('[data-o]'); if(!t || document.getElementById('intro')) return;
      var k = t.getAttribute('data-o');
      if(k === 'menu'){ om.classList.toggle('open'); return; }
      om.classList.remove('open');
      if(k === 'set') L.openSettings(); else if(k === 'pause') L.pause(); else if(k === 'save') L.openSaves(); else SH.open(k === 'hint' ? 'hint' : 'evid');
    });
    L.applySettings(); fit();
    L.$('#view').innerHTML = '<div class="view lock" style="background:#000"></div>';
    setInterval(L.pump, 200);
    setInterval(function(){
      if(document.getElementById('intro')) return;
      var v = cur().v; if(v === 'inter' || v === 'call') return;
      if(L.S.ch === 'ch3' || L.S.ch === 'prologue' && !L.fired('E_LINK')) return;
      L.tickMinute(); L.save(); UI.refresh(true);
    }, 60000);
    window.addEventListener('beforeunload', function(){ L.save(); });
    // 第三章：在决定怎么做之前，敲门声不会停（每隔二三十秒一次，隔一次还会叫你的名字）
    var knockAt = 0, knockN = 0;
    setInterval(function(){
      if(document.getElementById('intro') || L.paused) return;
      if(L.S.ch !== 'ch3' || L.fired('E_DOOR_NO') || !L.fired('E_CH3')){ knockAt = 0; return; }
      var v = cur().v; if(v === 'inter' || v === 'call' || v === 'door') return;
      var now = Date.now(); if(!knockAt){ knockAt = now + 20000 + Math.random() * 10000; return; }
      if(now < knockAt) return;
      knockAt = now + 22000 + Math.random() * 14000; knockN++;
      L.Audio.sfx('knock');
      if(knockN % 2 === 0){ L.Audio.clip('door_mom', { delay: 1.9, lp: 520, gain: 0.8 }); L.cue('咚、咚、咚。“舟舟，开门，妈冷。”', 4200); }
      else if(knockN === 3) L.cue('咚、咚。一个男人的声音：“物业的。楼下说你家漏水，开下门看看。”（新入住须知第7条：物业不会在夜间上门。）', 5600);
      else if(knockN === 5) L.cue('咚、咚、咚。“许一舟。”——这一次，是你自己的声音。', 4600);
      else L.cue('咚、咚、咚——敲门声还在响', 3000);
      if(v === 'home' || v === 'lock') L.scare(L.$('#frame'));
    }, 1000);
    intro();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
