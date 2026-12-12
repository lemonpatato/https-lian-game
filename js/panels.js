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
  // 分层提示：第一层是场景本身（公告边缘、通知、声音）；玩家主动点开后依次是 一点思路 → 线索在哪 → 答案
  // 三层提示各管一件事（试玩反馈：原来的“方向”和“去哪里找”内容重复）：
  //   ① 一点思路：只说该想什么，不提地点；② 线索在哪：只列需要对照的线索和它们的位置；③ 答案：结论＋推理
  L.hintText = function(id, n){
    var d = D.PUZ[id]; if(!d) return '';
    if(n === 1) return '【一点思路】' + d.h[0];
    if(n === 2) return '【线索在哪】需要对照：\n' + d.clues.split('；').map(function(x){ return '· ' + x; }).join('\n') + '\n谜题位置：' + d.where;
    return '【答案】' + d.h[2] + '\n【推理】' + d.h[0] + d.h[1];
  };
  L.hintBar = function(id, light){
    var d = D.PUZ[id]; if(!d) return '';
    var P = L.puz(id);
    if(P.ok && !P.hint) return '';
    var names = ['① 一点思路', '② 线索在哪', '③ 直接看答案'];
    var folded = !L.settings.hintsEnabled && !P.hint && !(L.INNER && L.INNER.showHint === id);
    if(folded) return '<div class="hintbar' + (light ? ' light' : '') + '"><div class="h"><span>游戏提示已关闭</span><button class="hopen" data-act="hintopen:' + id + '">手动查看提示</button></div></div>';
    return '<div class="hintbar' + (light ? ' light' : '') + '"><div class="h"><span>免费提示 · 不影响剧情与结局</span><span>已用 ' + P.hint + ' / 3</span></div><div class="bs">' +
      [1, 2, 3].map(function(n){ return '<button class="' + (P.hint >= n ? 'used' : '') + '" data-act="hint:' + id + ':' + n + '">' + names[n - 1] + '</button>'; }).join('') + '</div>' +
      (P.hint ? '<div class="ht" style="white-space:pre-line">' + [1, 2, 3].slice(0, P.hint).map(function(n){ return '<div>' + esc(L.hintText(id, n)) + '</div>'; }).join('') + '</div>' : '') + '</div>';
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
    SH.render(); L.Audio.sfx('page');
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
    box.innerHTML = '<div class="sheet-bg" data-act="shclose"><div class="sheet" data-act="noop"><div class="sh"><b>线索册 <span style="font-size:calc(12px*var(--fs));color:#8f877a;letter-spacing:0;font-family:var(--sans)">' + n + ' / ' + total + '</span></b><button data-act="shclose">×</button></div>' +
      '<div class="tabs">' + tabs.map(function(t){ return '<button class="' + (st.tab === t[0] ? 'on' : '') + '" data-act="shtab:' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div class="sb2">' + body + '</div></div></div>';
    SH._lt = st.tab + st.sel + st.cat;
    if(same){ var s2 = L.$('.sb2', box); if(s2) s2.scrollTop = keep; }
  };
  function list(){
    var st = SH.st;
    var ids = Object.keys(D.EVID).filter(function(id){ return st.cat === '全部' || D.EVID[id].cat === st.cat; });
    var got = ids.filter(L.hasEvid).sort(function(a, b){ return (L.S.evid[b].at || '').localeCompare(L.S.evid[a].at || ''); });
    var miss = ids.length - got.length;
    return '<div class="tabs" style="padding-top:2px">' + CATS.map(function(c){ return '<button class="' + (st.cat === c ? 'on' : '') + '" data-act="shcat:' + c + '" style="font-size:calc(12px*var(--fs));padding:3px 9px">' + c + '</button>'; }).join('') + '</div>' +
      (got.length ? got.map(function(id){ var e = D.EVID[id]; return '<div class="evi" data-act="shsel:' + id + '"><span class="cat">' + esc(e.cat) + '</span><div><div class="t">' + esc(e.t) + '</div><div class="s">' + esc(e.src) + ' · ' + esc(UI.fmtTs(L.S.evid[id].at)) + '</div></div></div>'; }).join('') : '<div style="padding:30px;text-align:center;color:#666;font-size:calc(13px*var(--fs))">还没有这一类的线索。</div>') +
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
    return '<div style="padding:10px 14px 0;display:flex;justify-content:space-between;align-items:center"><button data-act="shsel:" style="color:#bfa978;font-size:calc(14px*var(--fs))">‹ 全部线索</button><span style="font-size:calc(12px*var(--fs));color:#857d70">' + esc(e.cat) + (e.y ? ' · ' + esc(e.y) : '') + '</span></div>' +
      '<div style="padding:8px 14px 0;font-family:var(--serif);font-size:calc(17px*var(--fs));color:#eae2cf">' + esc(e.t) + '</div><div style="padding:2px 14px;font-size:calc(12px*var(--fs));color:#857d70">来源：' + esc(e.src) + '</div>' +
      evidBody(id) + (e.go ? '<div style="padding:4px 14px 10px"><button class="lgbtn sm" style="width:100%;margin:0" data-act="shgo:' + id + '">查 看 来 源 ›</button></div>' : '');
  }
  function timeline(){
    var have = D.TIMELINE.filter(function(e){ return L.hasEvid(e.need); });
    var miss = D.TIMELINE.length - have.length;
    return '<div style="padding:10px 14px 0;font-size:calc(12.5px*var(--fs));color:#857d70">根据已获得的线索自动整理。红点表示存在矛盾。</div><div class="tl">' +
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
      '<div style="padding:4px 14px;font-size:calc(12px*var(--fs));color:#857d70">已推理出的隐藏关系：' + found + ' / ' + D.LINKS.length + '　（红线为你自己推理出的关系）</div>';
  }
  function hints(){
    var ids = D.PUZ_ORDER.filter(function(id){ var p = D.PUZ[id]; return L.solved(id) || (p.avail && p.avail()); });
    if(!ids.length) return '<div style="padding:30px;text-align:center;color:#666;font-size:calc(13px*var(--fs))">还没有遇到谜题。先打开沈槐发来的链接。</div>';
    var open = SH.st.hsel;
    return '<div style="padding:10px 14px 0;font-size:calc(12.5px*var(--fs));color:#857d70">每道谜题都有三级免费提示。使用提示不会影响剧情和结局。</div>' + ids.map(function(id){
      var p = D.PUZ[id], ok = L.solved(id);
      return '<div class="evi" data-act="shhint:' + id + '"><span class="cat">' + id.slice(1) + '</span><div style="flex:1"><div class="t">' + esc(p.n) + (ok ? '　<span style="color:#7fb07f;font-size:calc(12px*var(--fs))">✓ 已解开</span>' : '') + '</div><div class="s">' + esc(p.where) + '</div></div></div>' +
        (open === id ? '<div style="background:#111316">' + (ok ? '<div style="padding:8px 14px;font-size:calc(13px*var(--fs));color:#a59c8c">答案：' + esc(p.answer) + '</div>' : L.hintBar(id)) + '</div>' : '');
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
    m.addEventListener('click', function(e){ if(e.target === m && !m.classList.contains('setbg')) closeModal(); });
    closeModal(); document.body.appendChild(m); return m;
  }
  function closeModal(){ var o = document.getElementById('modal'); if(o) o.parentNode.removeChild(o); }
  L.closeModal = closeModal;
  // 页面内确认框（不使用浏览器 confirm，兼容所有环境）
  L.ask = function(text, ok){
    var m = modal('<h3>请确认</h3><p style="margin-bottom:6px">' + esc(text) + '</p><div class="btns"><button data-ask="no">取消</button><button class="pri" data-ask="yes">确定</button></div>');
    m.addEventListener('click', function(e){ var t = e.target.closest('[data-ask]'); if(!t) return; closeModal(); if(t.getAttribute('data-ask') === 'yes') ok(); });
  };
  // ---------- 游戏体验设置：正向名称 + 明确的“开启/关闭”文字 + 滑块位置 + 颜色 ----------
  var TOGGLES = [
    ['jumpScareEnabled', '突然惊吓', '允许出现突然逼近镜头的异常画面（如佛龛、香炉出现在不该出现的地方）。', '不出现突然跳脸或突发惊吓，相关剧情改为缓慢展示。'],
    ['screenShakeEnabled', '画面震动', '允许在异常事件中出现短暂画面抖动。', '游戏画面保持稳定，不出现程序控制的震动效果。'],
    ['horrorSfxEnabled', '恐怖音效', '播放恐怖环境声音及异常声音。', '不播放恐怖类音效，必要线索通过字幕展示。'],
    ['strongVisualEnabled', '强烈视觉恐怖画面', '清晰显示监控回放、猫眼、水面倒影中的异常细节。', '使用阴影、模糊轮廓、间接描述等替代方式。'],
    ['suddenSoundEnabled', '突发音效', '允许出现与惊吓事件对应的短暂突发声音（已限制最大音量）。', '不会播放突然提高音量的惊吓音效。'],
    ['flickerEnabled', '画面闪烁', '允许有限的低频故障闪烁及灯光变化（不会出现高频或持续闪烁）。', '不使用快速亮暗变化和闪烁特效。'],
    ['hintsEnabled', '游戏提示', '允许显示调查方向（桌面引导条）及轻度提示。', '不主动显示游戏提示，但仍可在“提示”和备忘录“调查记录”里手动查看。'],
    ['subtitlesEnabled', '字幕', '显示重要语音及环境声音的文字描述。', '隐藏普通字幕；必要的解谜信息仍可在备忘录“调查记录 · 声音记录”里查看。']
  ];
  L.SETTING_TOGGLES = TOGGLES;
  function tg(k, on){ return '<button type="button" class="tg' + (on ? ' on' : '') + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" data-tg="' + k + '"><span class="tx">' + (on ? '开启' : '关闭') + '</span><span class="trk"><span class="knob"></span></span></button>'; }
  function vol(k, label, sub){ var v = Math.round(L.settings[k] * 100); return '<div class="row vrow"><div>' + label + '<small>' + sub + '</small></div><div class="vv"><input type="range" min="0" max="100" step="5" value="' + v + '" data-vol="' + k + '" aria-label="' + label + '"><b data-volv="' + k + '">' + v + '%</b></div></div>'; }
  L.openSettings = function(opt){
    opt = opt || {}; var s = L.settings, first = !!opt.first;
    var presets = ['gentle', 'immersive', 'intense', 'custom'].map(function(id){ return '<button type="button" class="seg" data-pre="' + id + '">' + { gentle: '温和', immersive: '沉浸', intense: '高强度', custom: '自定义' }[id] + '</button>'; }).join('');
    var rows = TOGGLES.map(function(t){ return '<div class="row trow" data-row="' + t[0] + '"><div>' + t[1] + '<small data-desc="' + t[0] + '"></small></div>' + tg(t[0], s[t[0]]) + '</div>'; }).join('');
    var m = modal('<div class="setp">' +
      '<div class="sp-head"><div class="k">LIAN · 仁民小区</div><div class="t">莲</div><div class="s">' + (first ? '《莲》游戏体验设置' : '游戏体验设置') + '</div></div>' +
      '<div class="sp-warn"><b>⚠ 游玩前须知</b><p>本游戏包含写实纪实风格的画面、中式民俗与伪佛题材、突然惊吓及紧张音效。请根据个人喜好调整以下设置。所有设置均可在游戏过程中重新修改；关闭相关效果不会影响完整剧情及结局。</p></div>' +
      '<div class="grp-t">恐怖体验模式</div><div class="segs">' + presets + '</div><div class="pdesc" id="pdesc"></div><div class="pmode">当前：<b id="pmode"></b></div>' +
      '<div class="grp-t">恐怖效果与辅助</div>' + rows +
      '<div class="grp-t">音量</div>' + vol('masterVol', '主音量', '0% 即完全静音；所有线索都有字幕或记录') + vol('ambientVol', '环境音量', '风声、水声、楼道电流声') + vol('horrorVol', '恐怖音效音量', '敲门、脚步、呼吸等（需开启“恐怖音效”）') +
      '<div class="grp-t">其他</div>' +
      '<div class="row"><div>文字大小</div><select data-set="fs">' + [[0.9, '小'], [1, '标准'], [1.12, '大'], [1.25, '特大'], [1.4, '超大'], [1.6, '巨大']].map(function(o){ return '<option value="' + o[0] + '"' + (+s.fs === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="row"><div>电脑上的手机宽度<small style="display:block;color:#8a8274;font-size:calc(11px*var(--fs))">加宽后像折叠屏，文字和图片都更大</small></div><select data-set="wide"><option value="1"' + (s.wide !== 0 ? ' selected' : '') + '>加宽（折叠屏）</option><option value="0"' + (s.wide === 0 ? ' selected' : '') + '>普通手机</option></select></div>' +
      '<div class="row trow" data-row="fast"><div>时间加速<small data-desc="fast"></small></div>' + tg('fast', s.fast) + '</div>' +
      '<div class="btns sbtns"><button type="button" data-mact="defaults">恢复默认设置</button><button type="button" data-mact="testvol">测试普通音量</button>' +
      (first ? '<button type="button" class="pri" data-mact="start">保存设置并开始游戏</button>' : '<button type="button" class="pri" data-mact="close">保存并返回游戏</button>') + '<button type="button" data-mact="copy">复制当前体验配置</button></div>' +
      '<p class="fine">设置会保存在本机浏览器里（刷新、重新打开、读取旧存档都会保留）。设置页面和声音测试中不会出现任何惊吓。<br>本游戏为纯虚构作品，不会读取你的真实通讯录、麦克风、相册、账号或位置，也不会拨打任何电话或发送任何消息。</p></div>');
    m.classList.add('setbg');
    function sync(){
      var st = L.settings;
      TOGGLES.concat([['fast', '时间加速', '缩短消息等待、闭眼倒计时（30秒→10秒）。', '按正常节奏进行。']]).forEach(function(t){
        var b = m.querySelector('[data-tg="' + t[0] + '"]'), on = !!st[t[0]];
        if(b){ b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.querySelector('.tx').textContent = on ? '开启' : '关闭'; }
        var d = m.querySelector('[data-desc="' + t[0] + '"]'); if(d) d.textContent = on ? t[2] : t[3];
      });
      ['masterVol', 'ambientVol', 'horrorVol'].forEach(function(k){ var r = m.querySelector('[data-vol="' + k + '"]'), v = Math.round(st[k] * 100); if(r) r.value = v; var o = m.querySelector('[data-volv="' + k + '"]'); if(o) o.textContent = v + '%'; });
      var pid = L.detectPreset(); m.querySelector('#pmode').textContent = L.presetName(pid);
      m.querySelector('#pdesc').textContent = pid === 'custom' ? '你手动调整过开关。所有模式的剧情、线索、谜题和结局完全相同。' : { gentle: '保留故事与解谜，减少强烈恐怖刺激。', immersive: '推荐。允许跳脸和画面震动，但没有突发巨响和闪烁。', intense: '完整恐怖表现，包括突发音效。游戏提示与闪烁可自行调整。' }[pid];
      L.$$('[data-pre]', m).forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-pre') === pid); });
    }
    sync();
    m.addEventListener('click', function(e){
      var t = e.target.closest('[data-tg]');
      if(t){ var k = t.getAttribute('data-tg'); L.settings[k] = !L.settings[k]; L.saveSettings(); sync(); L.Audio.sfx('tap'); return; }
      var p = e.target.closest('[data-pre]');
      if(p){ if(p.getAttribute('data-pre') === 'custom'){ L.toast('直接调整下面任意一个开关，就会进入自定义模式'); return; } L.applyPreset(p.getAttribute('data-pre')); sync(); L.Audio.sfx('tap'); return; }
      var a = e.target.closest('[data-mact]'); if(!a) return;
      var c = a.getAttribute('data-mact');
      if(c === 'defaults'){ var keepC = L.settings.configured; L.settings = L.defaultSettings(); L.settings.configured = keepC; L.saveSettings(); sync(); L.toast('已恢复默认设置（温和模式）'); }
      else if(c === 'testvol'){ L.Audio.unlock(); L.Audio.sfx('notify'); setTimeout(function(){ L.Audio.sfx('pop'); }, 500); L.toast('这是普通提示音的音量'); }
      else if(c === 'copy'){ var txt = '《莲》体验配置：' + L.presetName(L.detectPreset()) + '\n' + TOGGLES.map(function(t){ return t[1] + '：' + (L.settings[t[0]] ? '开启' : '关闭'); }).join('\n') + '\n主音量 ' + Math.round(L.settings.masterVol * 100) + '% · 环境音量 ' + Math.round(L.settings.ambientVol * 100) + '% · 恐怖音效音量 ' + Math.round(L.settings.horrorVol * 100) + '%'; try{ navigator.clipboard.writeText(txt).then(function(){ L.toast('已复制当前体验配置'); }, function(){ L.toast('复制失败'); }); }catch(e){ L.toast('当前浏览器不支持复制'); } }
      else if(c === 'start'){ L.settings.configured = true; L.saveSettings(); closeModal(); if(opt.onDone) opt.onDone(); }
      else if(c === 'close'){ L.settings.configured = true; L.saveSettings(); closeModal(); if(opt.onDone) opt.onDone(); }
    });
    L.$$('[data-vol]', m).forEach(function(r){ r.addEventListener('input', function(){ L.settings[r.getAttribute('data-vol')] = +r.value / 100; L.saveSettings(); sync(); }); r.addEventListener('change', function(){ if(r.getAttribute('data-vol') !== 'horrorVol') L.Audio.sfx('tap'); }); });
    var fsSel = m.querySelector('[data-set="fs"]'); fsSel.addEventListener('change', function(){ L.settings.fs = +fsSel.value; L.saveSettings(); });
    var wdSel = m.querySelector('[data-set="wide"]'); if(wdSel) wdSel.addEventListener('change', function(){ L.settings.wide = +wdSel.value; L.saveSettings(); });
    if(first){ m.addEventListener('click', function(e){ if(e.target === m) e.stopPropagation(); }, true); }
    return m;
  };
  function chName(ch){ return { prologue: '序章 · 重逢', ch1: '第一章 · 仁民小区', ch2: '第二章 · 尚未开放', ch3: '第三章 · 请勿开门', ch4: '第四章 · 被遗忘的地方', ch5: '第五章 · 野佛', ch6: '第六章 · 莲生', epilogue: '终章 · 已完成' }[ch] || ch; }
  L.chName = chName;
  L.openSaves = function(){
    var rows = [1, 2, 3].map(function(n){
      var i = L.slotInfo(n);
      return '<div class="row"><div>存档 ' + n + '<small>' + (i ? esc(chName(i.ch)) + ' · 游戏内 ' + esc(i.clock.d + ' ' + i.clock.t) + ' · 保存于 ' + esc(i.at) : '空') + '</small></div><div style="display:flex;gap:6px"><button data-mact="save:' + n + '">保存</button>' + (i ? '<button data-mact="load:' + n + '">读取</button>' : '') + '</div></div>';
    }).join('');
    var m = modal('<h3>存档与读档</h3><div class="row"><div>自动存档<small>当前进度：' + esc(chName(L.S.ch)) + ' · 线索 ' + Object.keys(L.S.evid).length + ' / ' + Object.keys(D.EVID).length + '</small></div><span style="color:#5a8a5a;font-size:calc(13px*var(--fs))">已开启</span></div>' + rows +
      '<div class="row" style="display:block"><div>导出 / 导入进度码<small>可以把进度带到另一台电脑或另一个浏览器</small></div><textarea id="scode" style="width:100%;height:60px;margin-top:6px;font-size:calc(11px*var(--fs));font-family:monospace" placeholder="粘贴进度码后点“导入”"></textarea><div class="btns" style="margin-top:6px"><button data-mact="export">导出</button><button data-mact="import">导入</button></div></div>' +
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
    el.innerHTML = '<button class="cx" data-cact="end">退出 ✕</button><h1>莲</h1><div class="s">' + line + '</div>' +
      '<div style="font-size:calc(14px*var(--fs));line-height:2.1;max-width:300px">也许那只是一个月里反复做的梦——<br>你借的那本《民俗卷》，第七章写的正是“莲下”。<br><br>' + (L.S.choice.pill ? '也许一切都发生过，只是你吃下的那粒蓝药，<br>让你忘了一部分。' : '也许一切都发生过。<br>你没有吃那粒蓝药，所以你全都记得。') + '<br><br>也许你只是又一个“外人”。<br>祂被从头读了一遍。<br>进度：100%。</div>' +
      '<div style="margin-top:26px;font-size:calc(12px*var(--fs));color:#5d574d;line-height:1.9">本作品纯属虚构。所有人物、地点、机构、信仰、电话号码与网站均为虚构，<br>与现实无关。请勿在现实中模仿任何规则。</div>' +
      '<div style="margin-top:14px;font-size:calc(11px*var(--fs));color:#5d574d;line-height:1.8;max-width:320px">部分场景照片来自 Wikimedia Commons 的自由许可作品（CC0 / CC BY / CC BY-SA），已去除真实机构名称、电话与人物，并改成虚构的仁民小区；手机壁纸、两张聊天头像、“祂”那只手的底图与部分音效（敲门、水花、翻纸）也来自 Wikimedia Commons（公有领域 / CC0 / CC BY / CC BY-SA），其余音效为本作品原创合成。门外、卧室和半夜电话里“妈妈”叫你开门的声音，以及妈妈的第一条语音，由作者本人录制后变调；其余配音为离线 TTS 合成。作者与许可见 docs/11_图片来源与许可.md。</div>' +
      '<div class="bs"><button data-cact="end" class="pri">结束游戏</button><button data-cact="back">留在手机里看看</button><button data-cact="saves">存档</button></div>';
    L.$('#screen').appendChild(el);
    L.Audio.ambient(null); L.Audio.sfx('drip');
    el.addEventListener('click', function(e){
      var t = e.target.closest('[data-cact]'); if(!t) return;
      var c = t.getAttribute('data-cact');
      if(c === 'saves'){ L.openSaves(); return; }   // 存档窗口盖在片尾上面，关掉后还在片尾
      el.parentNode.removeChild(el);
      if(c === 'end') L.theEnd(); else UI.home();
    });
  };

  // ---------- 全剧终：退出整个游戏（手机外面的全屏画面），而不只是关掉内层网页 ----------
  L.theEnd = function(){
    var k = L.S.choice.end || 'C';
    L.S.cleared = k; L.save(); if(L.markCleared) L.markCleared(k);
    var c = L.$('#credits'); if(c) c.parentNode.removeChild(c);
    if(L.closeModal) L.closeModal();
    L.Audio.ambient(null);
    L.intro({ end: true });
  };
})();
