/* 《莲》手机浏览器 + 游戏内虚构网站（第三层：历史档案） */
(function(){
  'use strict';
  var D = L.DATA, A = L.ART, esc = L.esc, UI = L.UI;
  var BR = L.BR = { hist: [], idx: -1 };
  var SITES = L.SITES = {};

  function parse(u){
    u = String(u || '').trim().replace(/^https?:\/\//, '');
    var q = {}, qi = u.indexOf('?'), path = u;
    if(qi >= 0){ u.slice(qi + 1).split('&').forEach(function(kv){ var p = kv.split('='); q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); }); path = u.slice(0, qi); }
    var si = path.indexOf('/'); var host = si >= 0 ? path.slice(0, si) : path; var p = si >= 0 ? path.slice(si) : '/';
    return { host: host.toLowerCase(), path: p, q: q, full: u };
  }
  BR.parse = parse;
  BR.go = function(url, noPush){
    url = String(url).trim();
    if(!/[.\/]/.test(url) || /\s/.test(url)) url = 'sousou.com/s?q=' + encodeURIComponent(url);
    if(!noPush){ BR.hist = BR.hist.slice(0, BR.idx + 1); BR.hist.push(url); BR.idx = BR.hist.length - 1; }
    L.S.br.last = url;
    if(UI.cur().v !== 'browser') UI.open('browser'); else { BR.loading = true; UI.render(); setTimeout(function(){ BR.loading = false; var p = L.$('.bprog'); if(p) p.style.width = '100%'; setTimeout(function(){ if(p) p.style.opacity = 0; }, 200); }, 50); }
  };
  BR.back = function(){
    if(BR.idx > 0){ BR.idx--; L.S.br.last = BR.hist[BR.idx]; UI.render(); return; }
    // 读档后浏览器历史是空的：如果停在《莲》的工具页（规则/存档/章节……），“返回”回到剧情所在的位置，而不是直接退出浏览器
    var u = parse(BR.url());
    if(u.host === 'lian-game.renmin.site' && L.INNER && u.path !== '/' && L.INNER.isTool(u.path)){ var r = L.INNER.resume(); BR.hist = [r]; BR.idx = 0; L.S.br.last = r; UI.render(); return; }
    UI.back();
  };
  BR.fwd = function(){ if(BR.idx < BR.hist.length - 1){ BR.idx++; L.S.br.last = BR.hist[BR.idx]; UI.render(); } };
  BR.url = function(){ return BR.hist[BR.idx] || L.S.br.last || 'sousou.com'; };

  UI.V.browser = function(){
    if(BR.idx < 0){ var start = L.S.br.last || 'sousou.com'; BR.hist = [start]; BR.idx = 0; }
    var url = BR.url(), u = parse(url);
    var site = SITES[u.host], page;
    try{ page = site ? site(u.path, u.q, u) : null; }catch(e){ console.error(e); page = null; }
    if(!page) page = { title: '无法访问', html: '<div class="err"><div class="big">⊘</div>无法访问此网站<br><span style="font-size:calc(13px*var(--fs));color:#999">找不到 ' + esc(u.host) + ' 的服务器 IP 地址。</span></div>' };
    BR.page = page;
    var hk = u.host + u.path;
    if(!L.S.br.hist.length || L.S.br.hist[L.S.br.hist.length - 1].u !== url){ L.S.br.hist.push({ u: url, t: page.title, at: L.now() }); if(L.S.br.hist.length > 200) L.S.br.hist.shift(); }
    L.S.visited['web:' + hk] = L.S.visited['web:' + hk] || L.now();
    var dark = page.dark ? ' bpage-dark' : '';
    return '<div class="view browser' + dark + '">' + UI.sb(page.dark ? 'light' : 'dark').replace('class="sb', 'style="background:' + (page.dark ? '#15171a' : '#f1f1f3') + '" class="sb') +
      '<div class="bbar"><div class="addr"><span class="lk">' + (/^(rmdfz|rmwb|bbs)/.test(u.host) ? '⚠' : '🔒') + '</span><input id="addr" value="' + esc(url) + '" spellcheck="false" autocomplete="off"><button data-act="brr" title="刷新">⟳</button></div></div><div class="bprog" style="width:' + (BR.loading ? '30%' : '0') + '"></div>' +
      '<div class="bview" id="bview">' + page.html + '</div>' +
      '<div class="bnav"><button data-act="brb"' + (BR.idx <= 0 ? '' : '') + '>‹</button><button data-act="brf"' + (BR.idx >= BR.hist.length - 1 ? ' disabled' : '') + '>›</button><button data-act="brgo:about:bookmarks" title="书签">☆</button><button data-act="brgo:about:history" title="历史记录">◷</button><button data-act="brgo:sousou.com"><span class="tabs">1</span></button></div>' + UI.homeBar(page.dark) + '</div>';
  };
  UI.V.browser.after = function(c, el){
    var a = L.$('#addr', el);
    a.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); BR.go(a.value); } });
    a.addEventListener('focus', function(){ a.select(); });
    if(BR.page && BR.page.after) BR.page.after(el);
    var bv = L.$('#bview', el); if(bv && !BR.keepScroll) bv.scrollTop = 0; BR.keepScroll = false;
  };
  UI.V.browser.amb = function(){ var u = parse(BR.url()); return u.host === 'lian-game.renmin.site' && L.INNER ? L.INNER.amb(u.path) : null; };

  // ---------- about: ----------
  SITES['about:bookmarks'] = SITES['about'] = function(path){
    if(path === '/history' || path === 'history'){ }
    return null;
  };
  // 兼容 about:history / about:bookmarks 的解析
  var _parse = parse;
  BR.parse = parse = function(u){ if(/^about:/.test(u)) return { host: u, path: '/', q: {}, full: u }; return _parse(u); };
  SITES['about:history'] = function(){
    var h = L.S.br.hist.slice().reverse();
    return { title: '历史记录', html: '<div class="blist"><h4>历史记录（' + h.length + '）</h4>' + h.map(function(x){ return '<div class="it" data-act="brgo:' + esc(x.u) + '"><div class="t">' + esc(x.t || x.u) + '</div><div class="u">' + esc(x.u) + '　<span style="color:#999">' + UI.fmtTs(x.at) + '</span></div></div>'; }).join('') + '</div>' };
  };
  SITES['about:bookmarks'] = function(){
    var b = [{ t: '搜搜', u: 'sousou.com' }, { t: '莲 —— 规则怪谈网页游戏', u: 'lian-game.renmin.site' }].concat(L.S.br.bm);
    if(UI.chAtLeast('ch3')) b.push({ t: '仁民物业 · 业主服务', u: 'wy.renmin-life.com' });
    return { title: '书签', html: '<div class="blist"><h4>书签</h4>' + b.map(function(x){ return '<div class="it" data-act="brgo:' + esc(x.u) + '"><div class="t">' + esc(x.t) + '</div><div class="u">' + esc(x.u) + '</div></div>'; }).join('') + '</div>' };
  };

  // ---------- 搜搜 ----------
  var INDEX = [
    { k: ['莲', '游戏', '规则怪谈', '解谜', 'lian'], t: '莲 —— 一款规则怪谈网页解谜游戏', u: 'lian-game.renmin.site', d: '欢迎入住仁民小区。请仔细阅读社区公告。首章免费体验。' },
    { k: ['西塘', '西塘新村', '仁民小区', '小区', '论坛', '门禁'], t: '西塘论坛 —— 西塘新村业主交流', u: 'bbs.xitang.net', d: '西塘新村（原仁民小区）业主自发交流论坛。始于2009年。' },
    { k: ['地方志', '档案', '仁民小区', '西塘', '旧祠', '历史', '1980'], t: '仁民市地方志资料库（旧版）', u: 'rmdfz-archive.net/old/', d: '收录民国至二〇〇三年地方档案。本站资料仅供研究参考。', need: function(){ return L.solved('P07'); }, dead: '仁民市地方志资料库 —— 本站已停止更新（旧版入口未公开）' },
    { k: ['晚报', '旧闻', '林巧莲', '1978', '1979', '填塘', '新闻'], t: '仁民晚报 · 旧闻库', u: 'rmwb-old.net', d: '仁民晚报1975—2005年版面文字存档。', need: function(){ return UI.chAtLeast('ch4'); } },
    { k: ['物业', '仁民物业', '留宿', '登记', '缴费'], t: '仁民物业 · 业主服务', u: 'wy.renmin-life.com', d: '仁民物业管理有限公司业主服务平台。', need: function(){ return UI.chAtLeast('ch3'); } },
    { k: ['野佛', '莲下', '塘婆', '民俗', '守夜'], t: '《仁民市地方志·民俗卷》（1993）· 馆藏信息', u: 'sousou.com/book', d: '第七章 西塘旧俗。仁民市图书馆馆藏，可外借。' }
  ];
  SITES['sousou.com'] = function(path, q){
    if(path === '/book') return { title: '馆藏信息', html: '<div class="blist"><h4>仁民市图书馆 · 馆藏信息</h4><div class="it"><div class="t">《仁民市地方志·民俗卷》</div><div class="d">仁民市地方志办公室编，1993年。第七章“西塘旧俗”收录“莲下”“陪莲（守夜）”等条目。<br>借阅状态：<b>在馆</b>（最近一次归还：2026-10-18）</div></div></div>' };
    if(path === '/s'){
      var qq = L.norm(q.q || ''), res = [];
      INDEX.forEach(function(e){ if(!qq) return; var hit = e.k.some(function(k){ return qq.indexOf(L.norm(k)) >= 0 || L.norm(k).indexOf(qq) >= 0; }); if(!hit) return; if(e.need && !e.need()){ if(e.dead) res.push({ t: e.dead, u: '', d: '该网站已无法通过搜索访问。' }); return; } res.push(e); });
      L.log('search', q.q);
      return { title: (q.q || '') + ' - 搜搜', html: '<div style="padding:10px 12px"><div class="search-box"><input id="sq" value="' + esc(q.q || '') + '"><button data-act="search">搜索</button></div></div><div class="blist"><h4>找到约 ' + res.length + ' 条结果</h4>' +
        (res.length ? res.map(function(e){ return '<div class="it"' + (e.u ? ' data-act="brgo:' + e.u + '"' : '') + '><div class="t">' + esc(e.t) + '</div>' + (e.u ? '<div class="u">' + esc(e.u) + '</div>' : '') + '<div class="d">' + esc(e.d) + '</div></div>'; }).join('') : '<div class="it"><div class="d">没有找到相关结果。试试“西塘”“莲”“物业”。</div></div>') + '</div>', after: bindSearch };
    }
    return { title: '搜搜', html: '<div class="search-home"><div class="logo">搜<span>搜</span></div><div class="search-box"><input id="sq" placeholder="搜索或输入网址"><button data-act="search">搜索</button></div><div class="quick"><button data-act="brgo:lian-game.renmin.site">莲</button><button data-act="brgo:sousou.com/s?q=西塘新村">西塘新村</button>' + (L.solved('P07') ? '<button data-act="brgo:rmdfz-archive.net/old/">地方志资料库</button>' : '') + '</div></div>', after: bindSearch };
  };
  function bindSearch(el){ var i = L.$('#sq', el); if(i) i.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); BR.go('sousou.com/s?q=' + encodeURIComponent(i.value)); } }); }
  L.ACT_EXTRA = L.ACT_EXTRA || {};
  L.ACT_EXTRA.search = function(){ var i = L.$('#sq'); if(i) BR.go('sousou.com/s?q=' + encodeURIComponent(i.value)); };

  // ---------- 仁民市地方志资料库（旧版） ----------
  var REC = {
    'A-017': { t: '【民俗档案 甲-017】仁民镇西塘旧祠供奉登记（残）', sn: '0233', edge: '旧', ev: 'H01', doc: 'H01', meta: '原件6页 · 现存4页 · <span class="red">缺第3、4页</span>', kw: '西塘 旧祠 供奉 莲 祠 民国 1976 1977 1978 林巧莲 周国良' },
    '1978-042': { t: '【照片 1978-042】西塘远景', sn: '0108', edge: '莲', ev: 'I05', meta: '拍摄年份：1978 · 底片编号缺失 · 捐赠者：沈××（2025年）', kw: '西塘 照片 老照片 1978 远景 塘 莲 旧祠' },
    'B-112': { t: '【建设档案 B-112】仁民小区一期建设用地说明', sn: '0391', edge: '祠', ev: 'H02', doc: 'H02', meta: '1980年 · <span class="red">本页最后修改：2003-07-17 · 修改人：物业</span>', kw: '仁民小区 建设 1979 1980 西塘新村 用地 D栋 周国良' },
    'G-001': { t: '【管理处档案 G-001】仁民小区管理处公告（第一号）', sn: '0150', edge: '下', ev: 'R08', doc: 'R08', meta: '1980年6月 · 原件扫描', kw: '公告 管理处 1980 仁民小区 规则 第五条 门禁 健身' },
    'X': { t: '【手稿 · 未编号】某参与者私人日记（扫描件）', sn: '——', meta: '需管理员权限 · 请输入档案索引名', admin: true, kw: '日记 手稿 莲 西塘 1978' }
  };
  L.REC = REC;
  function arcFrame(inner, title){
    return { title: title || '仁民市地方志资料库', html: '<div class="arc"><div class="hd"><h1>仁民市地方志资料库</h1><small>（试运行）· 收录民国至二〇〇三年地方档案 · 本站资料仅供研究参考</small></div>' +
      '<div class="nav"><a data-act="brgo:rmdfz-archive.net/old/">首页</a><a data-act="brgo:rmdfz-archive.net/old/search.asp">档案检索</a><a data-act="brgo:rmdfz-archive.net/old/search.asp?q=照片">老照片</a><a data-act="brgo:rmdfz-archive.net/old/board.asp">留言板</a><a data-act="brgo:rmdfz-archive.net/old/admin.asp">管理</a></div>' +
      inner + '<div class="ft">您是本站第 <span class="ctr">000' + (417 + Object.keys(L.S.evid).length) + '</span> 位访问者<br>建议使用 1024×768 分辨率浏览 · 站长信箱已停用</div></div>' };
  }
  function sbox(q){ return '<div class="sbx">关键字：<input id="aq" value="' + esc(q || '') + '"><button data-act="arcsearch">检 索</button></div>'; }
  L.ACT_EXTRA.arcsearch = function(){ var i = L.$('#aq'); BR.go('rmdfz-archive.net/old/search.asp?q=' + encodeURIComponent(i ? i.value : '')); };
  function bindArc(el){ var i = L.$('#aq', el); if(i) i.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); L.ACT_EXTRA.arcsearch(); } }); }
  function resRow(id){
    var r = REC[id];
    if(r.admin) return '<div class="r" style="color:#777">' + esc(r.t) + '<div class="m">' + r.meta + '　<a data-act="brgo:rmdfz-archive.net/old/admin.asp">输入索引名</a></div></div>';
    var thumb = id === '1978-042' ? '<div style="float:left;width:76px;margin-right:8px" class="photo">' + A.ph.p1978() + '</div>' : '';
    return '<div class="r" style="overflow:hidden">' + thumb + '<a data-act="brgo:rmdfz-archive.net/old/view.asp?id=' + id + '">' + esc(r.t) + '</a><div class="m">' + r.meta + '</div></div>';
  }
  SITES['rmdfz-archive.net'] = function(path, q){
    if(!L.solved('P07') && !L.QUIET) return { title: '403', html: '<div class="err"><div class="big">403</div>Forbidden<br><span style="font-size:calc(13px*var(--fs))">您没有权限访问此目录。</span></div>' };
    if(path === '/old/' || path === '/old' || path === '/' || path === '/old/index.asp'){
      return arcFrame(sbox('') + '<div class="box"><b>本站公告</b><br>1. 本站为仁民市地方志编撰期间的资料整理站，二〇〇三年后停止更新。<br>2. 部分档案涉及个人隐私，需管理员权限查看。<br>3. 欢迎市民捐赠老照片、旧文件（请见留言板）。</div>' +
        '<div class="box" style="background:#fffdf5"><b>热门检索</b>：<a data-act="brgo:rmdfz-archive.net/old/search.asp?q=西塘">西塘</a>　<a data-act="brgo:rmdfz-archive.net/old/search.asp?q=仁民小区">仁民小区</a>　<a data-act="brgo:rmdfz-archive.net/old/search.asp?q=公告">公告</a>　<a data-act="brgo:rmdfz-archive.net/old/search.asp?q=照片">老照片</a></div>' +
        '<div class="box" style="background:#fffdf5">相关链接：<a data-act="brgo:rmwb-old.net">仁民晚报旧闻库</a>　<a data-act="brgo:bbs.xitang.net">西塘论坛</a></div>');
    }
    if(path === '/old/search.asp'){
      var qq = L.norm(q.q || ''), ids = Object.keys(REC).filter(function(id){ if(!qq) return true; return L.norm(REC[id].t + REC[id].kw).indexOf(qq) >= 0 || (qq === '莲下旧祠'); });
      if(qq === L.norm('莲下旧祠')) ids = Object.keys(REC);
      var nAdmin = ids.filter(function(i){ return REC[i].admin; }).length;
      var note = '';
      if(L.hasEvid('I05') && !L.solved('P09')) note = '<div class="box"><b>调查笔记</b>　照片标注1978年，但背景里有一栋写着“D”的楼。D栋是哪一年建成的？<a data-act="brgo:rmdfz-archive.net/old/view.asp?id=1978-042">［去标记矛盾］</a></div>';
      return Object.assign(arcFrame(sbox(q.q) + '<div style="padding:0 12px 8px;font-size:calc(13px*var(--fs))">共找到 <b style="color:#c00">' + ids.length + '</b> 条记录' + (nAdmin ? '（其中 ' + nAdmin + ' 条需管理员权限）' : '') + '</div><div class="res">' + (ids.map(resRow).join('') || '<div class="r">无匹配记录。</div>') + '</div>' + note, '档案检索'), { after: bindArc });
    }
    if(path === '/old/view.asp'){
      var id = q.id, r = REC[id]; if(!r || r.admin) return arcFrame('<div class="box">档案不存在或需要权限。</div>');
      setTimeout(function(){ if(r.ev) L.addEvid(r.ev); }, 200);
      var edge = '<div class="edge" title="边缘残字">' + r.edge + '</div>';
      var body = '';
      if(id === '1978-042'){
        body = '<div class="photo">' + A.ph.p1978() + '</div><p style="font-size:calc(13px*var(--fs));line-height:1.7">照片背面铅笔字：<span class="hand">一九七八年 西塘</span></p><p style="font-size:calc(13px*var(--fs));line-height:1.7;color:#555">画面：半填的塘，塘边一栋三层红砖楼。楼的山墙上，用白漆刷着一个大大的“D”，下面是一个“栋”字。</p>' + p09Tool();
        if(L.solved('P09')) body += '<div class="pg"><b>捐赠者附件：原始底片翻拍</b><div class="photo">' + A.ph.p1978(true) + '</div><p style="font-size:calc(13px*var(--fs))">底片边缘印着拍摄日期：<b>81 6 3</b>——1981年6月3日。那时D栋已经建成一年了。<br>照片正对着的那面山墙，是D栋的东墙。建设档案里写过：旧祠“于D栋东侧砌墙封存”——祂就在那面墙里面。</p></div>';
      } else body = L.renderDoc(r.doc);
      return arcFrame('<div class="doc">' + edge + '<h2>' + esc(r.t) + '</h2><div class="meta">流水号：<b>' + r.sn + '</b><br>' + r.meta + '</div><div style="clear:both"></div>' + body + '</div><div style="padding:0 12px"><a data-act="brb">« 返回检索结果</a></div>', r.t);
    }
    if(path === '/old/admin.asp') return adminPage(q);
    if(path === '/old/board.asp') return arcFrame('<div class="doc"><h2>留言板</h2>' + board() + '</div>', '留言板');
    return null;
  };
  function p09Tool(){
    if(L.solved('P09')) return '<div class="box" style="background:#eef7e8">✔ 已标记矛盾：照片标注“1978年”，但背景中的D栋1980年才建成。</div>';
    var A1 = ['照片标注年份：1978', '捐赠者：沈××', '底片编号缺失', '照片为黑白'];
    var B1 = ['D栋建成年份：1980（建设档案B-112）', '仁民小区“从1980年开始”（社区公告）', '旧祠“自愿迁祠”于1978年8月', '照片捐赠于2025年'];
    return '<div class="box"><b>调查笔记</b>　这张照片和其他资料之间，是否存在矛盾？<br>资料一：<select id="p9a"><option value="">—请选择—</option>' + A1.map(function(x, i){ return '<option value="' + i + '">' + x + '</option>'; }).join('') + '</select><br>资料二：<select id="p9b"><option value="">—请选择—</option>' + B1.map(function(x, i){ return '<option value="' + i + '">' + x + '</option>'; }).join('') + '</select><br><a data-act="p09">［标记为矛盾］</a><div id="p9fb" style="color:#c00;font-size:calc(13px*var(--fs))"></div></div>' + L.hintBar('P09', true);
  }
  L.ACT_EXTRA.p09 = function(){
    var a = L.$('#p9a').value, b = L.$('#p9b').value, fb = L.$('#p9fb'), P = L.puz('P09');
    if(a === '' || b === ''){ fb.textContent = '请选择两份资料。'; return; }
    P.tries++;
    if(a === '0' && (b === '0' || b === '1')){ L.Audio.sfx('ok'); L.solve('P09'); L.toast('发现矛盾：照片年份与建筑年份'); BR.keepScroll = true; UI.render(); return; }
    L.Audio.sfx('wrong');
    fb.textContent = a !== '0' ? '这一项本身没有和别的资料冲突。看看照片里画了什么。' : b === '2' ? '迁祠的时间和照片年份并不冲突。照片背景里有一栋楼。' : '捐赠时间晚于拍摄时间，这很正常。照片背景里的楼，是哪年建的？';
    L.save();
  };
  function adminPage(q){
    if(!L.solved('P10')){
      var hint = L.flag('zjHint') ? '<div class="box">（你想起周经理的话：每份档案的边角留一个字，按流水号排起来就是索引。）</div>' : '';
      return Object.assign(arcFrame('<div class="doc"><h2>管理员权限验证</h2><p style="font-size:calc(13px*var(--fs))">请输入<b>档案索引名</b>（四字）：</p><div class="sbx" style="padding:6px 0"><input id="adm" maxlength="8"><button data-act="p10">确 认</button></div><div id="p10fb" style="color:#c00;font-size:calc(13px*var(--fs))"></div></div>' + hint + L.hintBar('P10', true), '管理员'), { after: function(el){ var i = L.$('#adm', el); if(i) i.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); L.ACT_EXTRA.p10(); } }); } });
    }
    var sec = q.v || '';
    if(sec === 'diary'){
      if(L.fired('E_DIARY')) setTimeout(function(){ L.addEvid('H04'); }, 200);
      return arcFrame('<div class="doc"><h2>【手稿 · 未编号】私人日记（扫描件）</h2><div class="meta">捐赠者：未登记 · 扫描于2009年（续页补扫于2015年） · 作者据笔迹比对为<b>陈素琴</b></div>' + L.renderDoc('H04') + '<p style="text-align:center"><a data-act="diaryclose">［合上日记］</a></p></div>', '私人日记');
    }
    if(sec === 'R12' || sec === 'H05' || sec === 'lin'){
      var html = sec === 'lin' ? linRecord() : L.renderDoc(sec);
      setTimeout(function(){ if(sec !== 'lin') L.addEvid(sec); }, 200);
      return arcFrame('<div class="doc">' + html + '<p><a data-act="brgo:rmdfz-archive.net/old/admin.asp">« 返回管理员档案</a></p></div>');
    }
    return arcFrame('<div class="doc"><h2>管理员档案 · 莲下旧祠</h2><p style="font-size:calc(13px*var(--fs))">索引名验证通过。以下档案未公开。</p><div class="res" style="margin:8px 0">' +
      '<div class="r"><a data-act="brgo:rmdfz-archive.net/old/admin.asp?v=diary">【手稿】某参与者私人日记（扫描件）</a><div class="m">1977—2015 · 作者：陈素琴</div></div>' +
      '<div class="r"><a data-act="brgo:rmdfz-archive.net/old/admin.asp?v=R12">【抄本】莲下旧祠供奉记录</a><div class="m">民国二十年起 · <span class="red">此物自始无正名</span></div></div>' +
      '<div class="r"><a data-act="brgo:rmdfz-archive.net/old/admin.asp?v=H05">【土地】西塘地块土地使用变更记录</a><div class="m">1977—1980</div></div>' +
      '<div class="r"><a data-act="brgo:rmdfz-archive.net/old/admin.asp?v=lin">【户籍】林巧莲 户口迁出登记</a><div class="m">1978</div></div></div>' +
      '<p style="font-size:calc(12.5px*var(--fs));color:#666">按：此四字非神名，乃旧档索引。所供之物，人如何呼之，祂便如何应之。</p></div>', '管理员档案');
  }
  function linRecord(){
    var fixed = L.S.choice.end === 'A' || L.S.choice.end === 'B';
    return '<h2>林巧莲 户口登记</h2><table style="width:100%;font-size:calc(13px*var(--fs));border-collapse:collapse" border="1" cellpadding="4"><tr><td>姓名</td><td>林巧莲（莲姑）</td></tr><tr><td>出生</td><td>1932年</td></tr><tr><td>住址</td><td>西塘村 塘边</td></tr><tr><td>变更</td><td>' + (fixed ? '<s>1978年9月 迁居外地</s><br><b style="color:#060">1978年9月2日夜于西塘失踪。2026年10月31日更正。</b>' : '1978年9月 迁居外地（经办人：周国良）') + '</td></tr></table>' + (fixed ? '' : '<p style="font-size:calc(12.5px*var(--fs));color:#666">迁往何地：未填。</p>');
  }
  L.ACT_EXTRA.p10 = function(){
    var v = L.$('#adm').value, fb = L.$('#p10fb'), P = L.puz('P10');
    if(!v.trim()) return; P.tries++;
    if(D.PUZ.P10.ok(v)){ L.Audio.sfx('ok'); L.solve('P10'); UI.render(); return; }
    L.Audio.sfx('wrong');
    var n = L.norm(v);
    fb.textContent = /旧祠莲下|下莲祠旧|祠旧下莲/.test(n) || (n.length === 4 && ['莲', '下', '旧', '祠'].every(function(c){ return n.indexOf(c) >= 0; })) ? '索引名不正确。四个字对了，顺序不对——按流水号从小到大。' : n.length !== 4 ? '索引名为四个字。' : '索引名不正确。';
    L.save();
  };
  L.ACT_EXTRA.diaryclose = function(){
    if(L.fired('E_DIARY')){ BR.back(); return; }
    L.wake(['seen'], function(){ UI.interlude([
      ['10月26日 凌晨', '你合上日记的时候，电量只剩9%。\n窗外很安静。池塘那边，有什么东西翻了个身。'],
      ['10月26日—27日', '你请了两天假。\n沈槐没有回消息。外婆住院了，他说。'],
      ['10月28日 凌晨两点', '你被手机震醒。\n锁屏上有一条推送。']
    ], function(){ L.fire('E_DIARY'); UI.lock(); }); });
  };
  function board(){
    var posts = [
      ['2003-07-16', '物业', '请删除B-112中有关旧祠的描述，涉及小区楼盘销售。', '管理员：已按要求处理。'],
      ['2009-03-02', '匿名', '捐赠手稿一份（日记），请勿公开。', '管理员：已收入管理员档案，索引名按旧例。'],
      ['2015-04-02', '匿名', '补交日记续页一张。还有一个网址，请帮忙查查是谁做的：lian-game.renmin.site', '管理员：续页已补扫。该网址的注册信息为空，服务器地址无法解析。'],
      ['2011-04-12', '何（D-301）', '请问仁民小区管理处1980年的公告原件在哪里能看到？现在贴的那张跟我家里的不一样。', '管理员：原件已扫描，见G-001。'],
      ['2025-12-20', '沈××', '捐赠了几张外婆的旧照片。其中一张背面写着“七八年”，是外婆的字。', '管理员：已收入，编号1978-042。'],
      ['2025-12-21', '沈××', '请问管理员档案怎么申请权限？我想看外婆当年的东西。', '（无回复）']
    ];
    if(L.S.choice.end === 'A') posts.push(['2026-10-31', '许一舟', '关于西塘旧祠与林巧莲（莲姑）：整理了现有档案，见西塘论坛。请更正林巧莲的户籍记录。', '管理员：已更正。谢谢你读完了它。']);
    return posts.map(function(p){ return '<div class="pg"><div class="no">' + p[0] + '　' + esc(p[1]) + '</div><div>' + esc(p[2]) + '</div><div style="font-size:calc(12.5px*var(--fs));color:#7b2016;margin-top:3px">' + esc(p[3]) + '</div></div>'; }).join('');
  }

  // ---------- 仁民晚报旧闻库 ----------
  SITES['rmwb-old.net'] = function(path){
    var hd = '<div class="news"><div class="hd"><b>仁民晚报</b><div>旧闻库 · 1975—2005 · 版面文字存档</div></div>';
    if(path === '/1979' || path === '/1978'){
      setTimeout(function(){ L.addEvid('H03'); }, 200);
      return { title: '仁民晚报旧闻 1978—1979', html: hd + '<div class="it"><div class="d">1978年10月3日 第二版</div><h3>西塘填塘工程启动</h3>为解决机械厂职工住房问题，西塘地块将建设新式住宅小区。筹建处负责人周国良表示，原有塘边旧仓库将“妥善处理”，填塘工程预计明年春完成。</div>' +
        '<div class="it"><div class="d">1979年1月12日 第四版（豆腐块）</div><h3>村民林巧莲迁居外地</h3>原西塘村民林巧莲（女，四十六岁）已于去年九月迁居外地投亲，其户口已办理迁出。<div style="font-size:calc(12px*var(--fs));color:#999;margin-top:4px">（本条无记者署名）</div></div>' +
        '<div class="it"><div class="d">1980年6月20日 第一版</div><h3>仁民小区首批住户入住</h3>四栋新楼落成，景观池内放养锦鲤二十七尾。管理处主任周国良说：“这里会是全市环境最好的小区。”</div><div class="it"><a data-act="brgo:rmwb-old.net" style="color:#555">« 返回</a></div></div>' };
    }
    return { title: '仁民晚报旧闻库', html: hd + '<div class="it"><h3><a data-act="brgo:rmwb-old.net/1979" style="color:#222">1978—1980 西塘相关报道（3篇）</a></h3><div class="d">西塘填塘 · 林巧莲 · 仁民小区入住</div></div><div class="it"><h3 style="color:#999">2003 西塘新村更名（暂缺）</h3></div></div>' };
  };

  // ---------- 西塘论坛 ----------
  var THREADS = [
    { id: 1, t: '【求助】西塘新村的门禁到底几点？', u: '新来的小李', d: '2024-03-02', fl: [['新来的小李', '周末下午六点就关门？外卖都进不来。'], ['住了二十年', '老规定了。周末关得早，别问为什么，照做就行。'], ['新来的小李', '那家里人周末晚上来看我怎么办'], ['住了二十年', '让他们在保安室待一晚。别给他们开门。我是说，晚上别开门。']] },
    { id: 2, t: '【转】西塘活下去指南（别外传）', u: '匿名', d: '2012-08-09', ev: 'R11', fl: [['匿名', '1. 戴墨镜的保安是真的。不戴的不一定是假的，但最好当成假的。<br>2. 卫生室的蓝药能吃，别多吃。吃多了会忘事。<br>3. 鲤鱼身上有新伤，说明昨晚有东西被喂过了。是鱼，不是人，这是好事。<br>4. 别数池子里的鲤鱼。<br>5. 公告是会变的。旧的那张更准。'], ['路人甲', '吓人'], ['何玉珍', '第五条是对的。']] },
    { id: 3, t: '昨晚有人冒充我老伴敲门', u: '何玉珍', d: '2011-04-10', fl: [['何玉珍', '昨天周六，夜里十二点，老王敲门，说钥匙丢了。声音一模一样。我没开。'], ['何玉珍', '后来他一直叫我的名字。不是从门外。是从我家里面，卫生间那边。'], ['何玉珍', '早上保安说，老王在保安室睡了一夜，七点多给我家打过电话，我在看电视没听见。'], ['热心邻居', '何姨您别吓自己，可能是做梦'], ['何玉珍', '我写了张条子，贴楼道里了。大家晚上听见家里有人叫，先看看是哪里来的声音。']] },
    { id: 4, t: '有人记得以前塘边的小庙吗', u: '老西塘', d: '2019-06-01', fl: [['老西塘', '小时候外婆带我去过。里面没有像，就一个木龛盖着红布。外婆说那位不喜欢被人看见。'], ['老西塘', '后来被墙围起来了，就在D栋旁边。现在那块是“地下区域”，一直锁着。'], ['C栋小刘', '我家老人说那叫“莲下”'], ['老西塘', '对，还有人叫野佛。']] },
    { id: 5, t: '池子里的鱼是不是多了一条', u: '晨练的', d: '2024-12-01', fl: [['晨练的', '我每天早上数，昨天27条，今天28条。'], ['住了二十年', '别数。'], ['晨练的', '为什么'], ['住了二十年', '……别数就是了。']] }
  ];
  SITES['bbs.xitang.net'] = function(path, q){
    var hd = '<div class="bbs"><div class="hd"><b>西塘论坛</b><small>西塘新村（原仁民小区）业主交流 · 始于2009</small></div>';
    var list = THREADS.slice();
    if(L.S.choice.end === 'A') list.unshift({ id: 9, t: '关于西塘旧祠与林巧莲（莲姑）的资料整理', u: '许一舟（D-402）', d: '2026-10-31', fl: [['许一舟', '我把这段时间查到的档案整理在这里：甲-017、B-112、照片1978-042的底片、陈素琴医生的日记、土地变更记录。<br>1978年9月2日夜里，守祠人林巧莲最后一次去塘边守夜，没有回来。她不是“迁居外地”。<br>那一年有人借“莲下”的名义写下了不存在的旨意。也有人只是害怕，有人以为自己在救人。<br>我不知道塘里的东西是什么。我只想让大家知道，祂曾经被人好好供奉过，也被人背叛过。'], ['何玉珍', '我认识莲姑。我小时候吃过她给的莲子。谢谢你。'], ['老西塘', '顶。'], ['住了二十年', '……那今晚还要不要关门？'], ['物业周建民', '门禁照旧。公告栏会换回八〇年的版本。'], ['C栋小刘', '今天早上池子里的莲花又开了一朵。十一月了。']] });
    if(path === '/t'){
      var t = list.filter(function(x){ return x.id === +q.id; })[0]; if(!t) return null;
      if(t.ev) setTimeout(function(){ L.addEvid(t.ev); }, 200);
      return { title: t.t, html: hd + '<div class="th"><div class="tt">' + esc(t.t) + '</div>' + t.fl.map(function(f, i){ return '<div class="floor"><div class="u">' + esc(f[0]) + '<span>' + (i + 1) + '楼 · ' + t.d + '</span></div>' + f[1] + '</div>'; }).join('') + '</div><div style="padding:8px 10px"><textarea placeholder="游客无法回复，请登录" disabled></textarea><p style="font-size:calc(12px*var(--fs));color:#999">本论坛不收集任何个人信息。</p><a data-act="brb" style="color:#3d6aa5">« 返回列表</a></div></div>' };
    }
    return { title: '西塘论坛', html: hd + '<div class="list">' + list.map(function(t){ return '<div class="it" data-act="brgo:bbs.xitang.net/t?id=' + t.id + '"><b>' + esc(t.t) + '</b><div>' + esc(t.u) + ' · ' + t.d + ' · ' + t.fl.length + '回复</div></div>'; }).join('') + '</div></div>' };
  };

  // ---------- 仁民物业 · 业主服务 ----------
  SITES['wy.renmin-life.com'] = function(path){
    var hd = '<div class="wy"><div class="hd"><b>仁民物业 · 业主服务</b><div>西塘新村（原仁民小区）· 服务热线 0141-2701</div></div>';
    if(path === '/stay'){
      L.flag('wyChecked', true);
      var rows = [['10-24', 'B-203', '快递员 张某', '18:40', '是'], ['10-24', '<b>D-402</b>', '<b>家属 许女士</b>', '<b>19:22</b>', '<b style="color:#c00">未接通（19:23）</b>'], ['10-24', 'A-101', '业主 刘某', '21:05', '是']];
      return { title: '留宿登记查询', html: hd + '<div class="card"><h4>今日保安室留宿登记</h4><p style="font-size:calc(12.5px*var(--fs));color:#888">门禁期间到达的业主及家属，一律在保安室登记留宿，次日开门后方可入内。</p><table><tr><th>日期</th><th>楼栋</th><th>姓名</th><th>登记</th><th>已告知住户</th></tr>' + rows.map(function(r){ return '<tr class="' + (/D-402/.test(r[1]) ? 'hl' : '') + '"><td>' + r.join('</td><td>') + '</td></tr>'; }).join('') + '</table></div><div class="card" data-act="brb" style="color:#2f7d64;cursor:pointer">« 返回</div></div>' };
    }
    if(path === '/notice'){
      var b = L.S.choice.end === 'B';
      return { title: '社区公告', html: hd + '<div class="card"><h4>' + (b ? '社区公告（已恢复1980年原版）' : '社区公告') + '</h4><p style="font-size:calc(12.5px*var(--fs));color:#888">最近更新：' + (b ? '2026-10-31' : '2003-07-17') + '</p></div>' + L.renderDoc(b ? 'R08' : 'R00') + '</div>' };
    }
    if(path === '/chat'){
      if(UI.chAtLeast('ch4')){ setTimeout(function(){ L.fire('E_WY_OPEN'); UI.open('chat', { th: 'wy' }); }, 50); return { title: '在线咨询', html: hd + '<div class="card">正在接入……</div></div>' }; }
      return { title: '在线咨询', html: hd + '<div class="card">夜间咨询暂停。紧急情况请致电保安室 0141-2709。</div></div>' };
    }
    return { title: '仁民物业 · 业主服务', html: hd + '<div class="menu"><button data-act="brgo:wy.renmin-life.com/notice"><i>📋</i>社区公告</button><button data-act="brgo:wy.renmin-life.com/stay"><i>🛏</i>留宿登记查询</button><button data-act="brgo:wy.renmin-life.com/chat"><i>💬</i>在线咨询</button><button data-act="toast:本平台不收集任何支付信息"><i>💳</i>物业缴费</button><button data-act="toast:报修请于工作时间致电0141-2701"><i>🔧</i>报修</button><button data-act="call:01412709"><i>☎</i>保安室</button></div>' +
      '<div class="card"><h4>温馨提示</h4>周六日18:00—次日10:00大门关闭。如家人在此期间回家，请不要开门，可在“留宿登记查询”中确认其是否已在保安室登记。</div></div>' };
  };
})();
