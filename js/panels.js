/* 《莲》面板：文档渲染、提示条、线索册（证据栏/时间线/关系图/提示）、真实玩家层的设置与存档、片尾 */
(function(){
  'use strict';
  var D = L.DATA, A = L.ART, esc = L.esc, UI = L.UI;

  // ---------- 文档 ----------
  L.renderDoc = function(id){
    var d = D.DOCS[id]; if(!d) return '';
    var h = typeof d.html === 'function' ? d.html() : d.html;
    h = h.replace(/class="inv" data-act="inv:(\w+)"/g, function(m, k){ return 'class="inv' + (L.S.inner.notes[k] ? ' seen' : '') + '" data-act="inv:' + k + '"'; });
    return '<div class="' + d.cls + '">' + h + '</div>';
  };

  // ---------- 三级免费提示 ----------
  L.hintBar = function(id, light){
    var d = D.PUZ[id]; if(!d) return '';
    var P = L.puz(id);
    if(P.ok && !P.hint) return '';
    var names = ['提示一', '提示二', '答案'];
    return '<div class="hintbar' + (light ? ' light' : '') + '"><div class="h"><span>免费提示 · 不影响剧情</span><span>已用 ' + P.hint + ' / 3</span></div><div class="bs">' +
      [1, 2, 3].map(function(n){ return '<button class="' + (P.hint >= n ? 'used' : '') + '" data-act="hint:' + id + ':' + n + '">' + names[n - 1] + '</button>'; }).join('') + '</div>' +
      (P.hint ? '<div class="ht">' + d.h.slice(0, P.hint).map(function(h, i){ return '<div>' + (i === 2 ? '答案：' : (i + 1) + '. ') + esc(h) + '</div>'; }).join('') + '</div>' : '') + '</div>';
  };
  L.useHint = function(id, n){
    var P = L.puz(id);
    if(n > P.hint){ L.S.hints += n - P.hint; P.hint = n; L.log('hint', id + ':' + n); L.save(); }
    else if(n === P.hint){ P.hint = n - 1; }
  };

  // ---------- 线索册 ----------
  var SH = L.SH = { st: null };
  var CATS = ['全部', '规则', '时间', '地点', '异常', '图片', '人物', '历史'];
  SH.open = function(type, opt){
    SH.st = { type: type || 'evid', tab: (opt && opt.tab) || (type === 'hint' ? 'hint' : 'list'), cat: '全部', sel: null, gsel: null, link: false };
    SH.render(); L.Audio.sfx('flip');
  };
  SH.close = function(){ SH.st = null; var b = L.$('#sheet'); if(b) b.innerHTML = ''; };
  SH.render = function(){
    var box = L.$('#sheet'); if(!box) return;
    if(!SH.st){ box.innerHTML = ''; return; }
    if(SH.custom && SH.custom[SH.st.type]){ box.innerHTML = SH.custom[SH.st.type](); return; }
    var st = SH.st, body = '', sc = L.$('.sb2', box), keep = sc ? sc.scrollTop : 0, same = SH._lt === st.tab + st.sel + st.cat;
    var tabs = [['list', '线索'], ['tl', '时间线'], ['graph', '关系'], ['hint', '提示']];
    var n = Object.keys(L.S.evid).length, total = Object.keys(D.EVID).length;
    if(st.tab === 'list') body = st.sel ? detail(st.sel) : list();
    else if(st.tab === 'tl') body = timeline();
    else if(st.tab === 'graph') body = graph();
    else body = hints();
    box.innerHTML = '<div class="sheet-bg" data-act="shclose"><div class="sheet" data-act="noop"><div class="sh"><b>线索册 <span style="font-size:12px;color:#8f877a;letter-spacing:0;font-family:var(--sans)">' + n + ' / ' + total + '</span></b><button data-act="shclose">×</button></div>' +
      '<div class="tabs">' + tabs.map(function(t){ return '<button class="' + (st.tab === t[0] ? 'on' : '') + '" data-act="shtab:' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div class="sb2">' + body + '</div></div></div>';
    SH._lt = st.tab + st.sel + st.cat;
    if(same){ var s2 = L.$('.sb2', box); if(s2) s2.scrollTop = keep; }
  };
  function list(){
    var st = SH.st;
    var ids = Object.keys(D.EVID).filter(function(id){ return st.cat === '全部' || D.EVID[id].cat === st.cat; });
    var got = ids.filter(L.hasEvid).sort(function(a, b){ return (L.S.evid[b].at || '').localeCompare(L.S.evid[a].at || ''); });
    var miss = ids.length - got.length;
    return '<div class="tabs" style="padding-top:2px">' + CATS.map(function(c){ return '<button class="' + (st.cat === c ? 'on' : '') + '" data-act="shcat:' + c + '" style="font-size:12px;padding:3px 9px">' + c + '</button>'; }).join('') + '</div>' +
      (got.length ? got.map(function(id){ var e = D.EVID[id]; return '<div class="evi" data-act="shsel:' + id + '"><span class="cat">' + esc(e.cat) + '</span><div><div class="t">' + esc(e.t) + '</div><div class="s">' + esc(e.src) + ' · ' + esc(UI.fmtTs(L.S.evid[id].at)) + '</div></div></div>'; }).join('') : '<div style="padding:30px;text-align:center;color:#666;font-size:13px">还没有这一类的线索。</div>') +
      (miss ? '<div class="evi locked"><span class="cat">？</span><div><div class="t">还有 ' + miss + ' 条线索未发现</div></div></div>' : '');
  }
  function evidBody(id){
    var e = D.EVID[id];
    if(e.doc) return L.renderDoc(e.doc);
    if(e.html) return e.html;
    if(e.ph){
      var svg = /^p_/.test(e.ph) ? UI.photoHTML(e.ph) : e.ph === 'neg' ? A.ph.p1978(true) : e.ph === 'peephole' ? A.ph.peephole('figure') : A.ph[e.ph] ? A.ph[e.ph]() : '';
      return '<div style="margin:12px;border-radius:6px;overflow:hidden;background:#000">' + svg + '</div>';
    }
    return '';
  }
  function detail(id){
    var e = D.EVID[id];
    return '<div style="padding:10px 14px 0;display:flex;justify-content:space-between;align-items:center"><button data-act="shsel:" style="color:#bfa978;font-size:14px">‹ 全部线索</button><span style="font-size:12px;color:#857d70">' + esc(e.cat) + (e.y ? ' · ' + esc(e.y) : '') + '</span></div>' +
      '<div style="padding:8px 14px 0;font-family:var(--serif);font-size:17px;color:#eae2cf">' + esc(e.t) + '</div><div style="padding:2px 14px;font-size:12px;color:#857d70">来源：' + esc(e.src) + '</div>' +
      evidBody(id) + (e.go ? '<div style="padding:4px 14px 10px"><button class="lgbtn sm" style="width:100%;margin:0" data-act="shgo:' + id + '">查 看 来 源 ›</button></div>' : '');
  }
  function timeline(){
    var have = D.TIMELINE.filter(function(e){ return L.hasEvid(e.need); });
    var miss = D.TIMELINE.length - have.length;
    return '<div style="padding:10px 14px 0;font-size:12.5px;color:#857d70">根据已获得的线索自动整理。红点表示存在矛盾。</div><div class="tl">' +
      have.map(function(e){ return '<div class="te' + (e.cf ? ' cf' : '') + '"><b>' + esc(e.y) + '</b>' + esc(e.x) + '<br><span>依据：' + esc(D.EVID[e.need].t) + '</span></div>'; }).join('') +
      (miss ? '<div class="te" style="opacity:.4"><b>……</b>还有 ' + miss + ' 个时间点没有线索。</div>' : '') + '</div>';
  }
  function known(n){ return !n.need || L.hasEvid(n.need); }
  function graph(){
    var st = SH.st;
    var nodes = D.NODES.map(function(n){ return { id: n.id, short: n.short, known: known(n) }; });
    var byId = {}; D.NODES.forEach(function(n){ byId[n.id] = n; });
    var edges = D.EDGES.filter(function(e){ return known(byId[e[0]]) && known(byId[e[1]]) && L.hasEvid(e[3]) && (!e[4] || L.flag(e[4])); })
      .map(function(e){ return [e[0], e[1], e[2], e[4] ? '#c0392b' : null]; });
    var sel = st.gsel ? byId[st.gsel] : null;
    var info = sel ? (known(sel) ? '<b style="color:#eae2cf">' + esc(sel.n) + '</b><br>' + esc(sel.info) : '这个人是谁？你还没有足够的线索。') : '点击人物查看。你也可以用“推理连线”把你认为有关系的两个人连起来。';
    if(st.link) info = '<span style="color:#f0d890">推理连线：' + (st.linkA ? '已选「' + esc(byId[st.linkA].n) + '」，再选择另一个人。' : '选择第一个人。') + '</span>';
    if(st.msg){ info = st.msg; st.msg = null; }
    var found = D.LINKS.filter(function(l){ return L.flag(l.flag); }).length;
    return '<div class="graph">' + A.ring(nodes, edges, st.linkA || st.gsel) + '</div><div class="info">' + info + '</div>' +
      '<div style="display:flex;gap:8px;padding:6px 14px"><button class="lgbtn sm" style="flex:1;margin:0;' + (st.link ? 'background:#3b2f1d' : '') + '" data-act="glink">' + (st.link ? '取消连线' : '推理连线') + '</button></div>' +
      '<div style="padding:4px 14px;font-size:12px;color:#857d70">已推理出的隐藏关系：' + found + ' / ' + D.LINKS.length + '　（红线为你自己推理出的关系）</div>';
  }
  function hints(){
    var ids = D.PUZ_ORDER.filter(function(id){ var p = D.PUZ[id]; return L.solved(id) || (p.avail && p.avail()); });
    if(!ids.length) return '<div style="padding:30px;text-align:center;color:#666;font-size:13px">还没有遇到谜题。先打开沈槐发来的链接。</div>';
    var open = SH.st.hsel;
    return '<div style="padding:10px 14px 0;font-size:12.5px;color:#857d70">每道谜题都有三级免费提示。使用提示不会影响剧情和结局。</div>' + ids.map(function(id){
      var p = D.PUZ[id], ok = L.solved(id);
      return '<div class="evi" data-act="shhint:' + id + '"><span class="cat">' + id.slice(1) + '</span><div style="flex:1"><div class="t">' + esc(p.n) + (ok ? '　<span style="color:#7fb07f;font-size:12px">✓ 已解开</span>' : '') + '</div><div class="s">' + esc(p.where) + '</div></div></div>' +
        (open === id ? '<div style="background:#111316">' + (ok ? '<div style="padding:8px 14px;font-size:13px;color:#a59c8c">答案：' + esc(p.answer) + '</div>' : L.hintBar(id)) + '</div>' : '');
    }).join('');
  }
  SH.go = function(id){
    var g = D.EVID[id].go; SH.close();
    if(g[0] === 'inner') L.BR.go('lian-game.renmin.site' + g[1]);
    else if(g[0] === 'br') L.BR.go(g[1]);
    else if(g[0] === 'album') UI.open('photo', { id: g[1] });
    else if(g[0] === 'chat') UI.open('chat', { th: g[1] });
    else if(g[0] === 'app') UI.open(g[1]);
  };
  SH.pick = function(id){
    var st = SH.st;
    if(!st.link){ st.gsel = id; SH.render(); return; }
    var n = D.NODES.filter(function(x){ return x.id === id; })[0];
    if(!known(n)){ st.msg = '你还不知道这个人是谁。'; SH.render(); return; }
    if(!st.linkA){ st.linkA = id; SH.render(); return; }
    if(st.linkA === id){ st.linkA = null; SH.render(); return; }
    var a = st.linkA, b = id, hit = D.LINKS.filter(function(l){ return (l.a === a && l.b === b) || (l.a === b && l.b === a); })[0];
    st.link = false; st.linkA = null;
    if(hit && hit.need.every(L.hasEvid)){
      if(!L.flag(hit.flag)){ L.flag(hit.flag, true); L.Audio.sfx('ok'); }
      st.msg = '<span style="color:#f0d890">推理成立：</span>' + esc(hit.t);
    } else {
      L.Audio.sfx('wrong');
      var existing = D.EDGES.filter(function(e){ return ((e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)) && !e[4]; })[0];
      st.msg = existing ? '这两个人的关系已经在图上了（或者等你找到对应的线索）。' : hit ? '方向是对的，但你还缺少能证明它的线索。' : '你找不到能把这两个人联系起来的证据。';
    }
    SH.render();
  };

  // ---------- 真实玩家层：设置 / 存档 ----------
  function modal(html){
    var m = document.createElement('div'); m.className = 'modal-bg'; m.id = 'modal';
    m.innerHTML = '<div class="modal">' + html + '</div>';
    m.addEventListener('click', function(e){ if(e.target === m) closeModal(); });
    closeModal(); document.body.appendChild(m); return m;
  }
  function closeModal(){ var o = document.getElementById('modal'); if(o) o.parentNode.removeChild(o); }
  L.closeModal = closeModal;
  // 页面内确认框（不使用浏览器 confirm，兼容所有环境）
  L.ask = function(text, ok){
    var m = modal('<h3>请确认</h3><p style="margin-bottom:6px">' + esc(text) + '</p><div class="btns"><button data-ask="no">取消</button><button class="pri" data-ask="yes">确定</button></div>');
    m.addEventListener('click', function(e){ var t = e.target.closest('[data-ask]'); if(!t) return; closeModal(); if(t.getAttribute('data-ask') === 'yes') ok(); });
  };
  function sw(k, on){ return '<label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" data-set="' + k + '"' + (on ? ' checked' : '') + '>' + (on ? '开' : '关') + '</label>'; }
  L.openSettings = function(){
    var s = L.settings;
    var m = modal('<h3>游戏设置</h3>' +
      '<div class="row"><div>音量<small>所有音效都在浏览器里实时合成</small></div><input type="range" min="0" max="1" step="0.05" value="' + s.vol + '" data-set="vol" style="width:140px"></div>' +
      '<div class="row"><div>声音</div>' + sw('sound', s.sound) + '</div>' +
      '<div class="row"><div>声音文字提示<small>无声或静音时，以文字显示关键声音</small></div>' + sw('cues', s.cues) + '</div>' +
      '<div class="row"><div>文字大小</div><select data-set="fs">' + [[0.9, '小'], [1, '标准'], [1.12, '大'], [1.25, '特大']].map(function(o){ return '<option value="' + o[0] + '"' + (+s.fs === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="row"><div>关闭突然惊吓<small>关闭画面抖动、闪烁等效果</small></div>' + sw('noScare', s.noScare) + '</div>' +
      '<div class="row"><div>时间加速<small>缩短消息等待、闭眼倒计时（30秒→10秒）</small></div>' + sw('fast', s.fast) + '</div>' +
      '<div class="btns"><button class="pri" data-mact="close">完成</button></div>' +
      '<p style="font-size:12px;color:#888;margin-top:10px">本游戏为纯虚构作品，不会读取你的真实通讯录、账号、位置，也不会拨打任何电话或发送任何消息。</p>');
    L.$$('[data-set]', m).forEach(function(el){
      el.addEventListener(el.type === 'range' ? 'input' : 'change', function(){
        var k = el.getAttribute('data-set');
        L.settings[k] = el.type === 'checkbox' ? el.checked : (k === 'fs' || k === 'vol' ? +el.value : el.value);
        if(el.type === 'checkbox') el.parentNode.lastChild.textContent = el.checked ? '开' : '关';
        L.saveSettings();
        if(k === 'vol' || k === 'sound') L.Audio.sfx('tap');
      });
    });
    bindM(m);
  };
  function chName(ch){ return { prologue: '序章 · 重逢', ch1: '第一章 · 仁民小区', ch2: '第二章 · 尚未开放', ch3: '第三章 · 请勿开门', ch4: '第四章 · 被遗忘的地方', ch5: '第五章 · 野佛', ch6: '第六章 · 莲生', epilogue: '终章 · 已完成' }[ch] || ch; }
  L.chName = chName;
  L.openSaves = function(){
    var rows = [1, 2, 3].map(function(n){
      var i = L.slotInfo(n);
      return '<div class="row"><div>存档 ' + n + '<small>' + (i ? esc(chName(i.ch)) + ' · 游戏内 ' + esc(i.clock.d + ' ' + i.clock.t) + ' · 保存于 ' + esc(i.at) : '空') + '</small></div><div style="display:flex;gap:6px"><button data-mact="save:' + n + '">保存</button>' + (i ? '<button data-mact="load:' + n + '">读取</button>' : '') + '</div></div>';
    }).join('');
    var m = modal('<h3>存档与读档</h3><div class="row"><div>自动存档<small>当前进度：' + esc(chName(L.S.ch)) + ' · 线索 ' + Object.keys(L.S.evid).length + ' / ' + Object.keys(D.EVID).length + '</small></div><span style="color:#5a8a5a;font-size:13px">已开启</span></div>' + rows +
      '<div class="row" style="display:block"><div>导出 / 导入进度码<small>可以把进度带到另一台电脑或另一个浏览器</small></div><textarea id="scode" style="width:100%;height:60px;margin-top:6px;font-size:11px;font-family:monospace" placeholder="粘贴进度码后点“导入”"></textarea><div class="btns" style="margin-top:6px"><button data-mact="export">导出</button><button data-mact="import">导入</button></div></div>' +
      '<div class="btns"><button data-mact="restart" style="color:#a33">重新开始</button><button class="pri" data-mact="close">关闭</button></div>');
    bindM(m);
  };
  function bindM(m){
    m.addEventListener('click', function(e){
      var t = e.target.closest('[data-mact]'); if(!t) return;
      var a = t.getAttribute('data-mact').split(':');
      if(a[0] === 'close') closeModal();
      else if(a[0] === 'save'){ L.saveSlot(+a[1]); L.toast('已保存到存档 ' + a[1]); L.openSaves(); }
      else if(a[0] === 'load'){ var n = +a[1]; L.ask('读取存档 ' + n + '？当前未保存的进度会被覆盖。', function(){ L.loadSlot(n); L.afterLoad(); L.toast('已读取存档 ' + n); }); }
      else if(a[0] === 'export'){ var ta = L.$('#scode'); ta.value = L.exportCode(); ta.select(); try{ document.execCommand('copy'); L.toast('进度码已复制'); }catch(err){} }
      else if(a[0] === 'import'){ var v = L.$('#scode').value.trim(); if(!v) return; if(L.importCode(v)){ closeModal(); L.afterLoad(); L.toast('进度已导入'); } else L.toast('进度码无效'); }
      else if(a[0] === 'restart'){ L.ask('确定要从头开始吗？自动存档会被清除（手动存档会保留）。', function(){ L.newGame(); }); }
    });
  }

  // ---------- 片尾 ----------
  L.credits = function(){
    var k = L.S.choice.end || 'C';
    var line = { A: '你公开了她的名字。', B: '你把原来的记录还了回去。', C: '你删除了存档。' }[k];
    var el = document.createElement('div'); el.className = 'credits'; el.id = 'credits';
    el.innerHTML = '<h1>莲</h1><div class="s">' + line + '</div>' +
      '<div style="font-size:14px;line-height:2.1;max-width:300px">也许那只是一个月里反复做的梦——<br>你借的那本《民俗卷》，第七章写的正是“莲下”。<br><br>也许一切都发生过，只是你吃下的那粒蓝药，<br>让你忘了一部分。<br><br>也许你只是又一个“外人”。<br>它被从头读了一遍。<br>进度：100%。</div>' +
      '<div style="margin-top:26px;font-size:12px;color:#5d574d;line-height:1.9">本作品纯属虚构。所有人物、地点、机构、信仰、电话号码与网站均为虚构，<br>与现实无关。请勿在现实中模仿任何规则。</div>' +
      '<div class="bs"><button data-cact="back">回到手机</button><button data-cact="saves">存档 / 重新开始</button></div>';
    L.$('#screen').appendChild(el);
    L.Audio.ambient(null); L.Audio.sfx('drip');
    el.addEventListener('click', function(e){
      var t = e.target.closest('[data-cact]'); if(!t) return;
      el.parentNode.removeChild(el);
      if(t.getAttribute('data-cact') === 'saves') L.openSaves(); else UI.home();
    });
  };
})();
