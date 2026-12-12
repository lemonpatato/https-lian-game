/* 《莲》识别度与醒悟
 *  · 识别度：每违反一条规则，祂就多认得你一点。识别框和“看家”监控里的一模一样。
 *    违规会：显示识别框（并写明违反了哪条规则）→ 可能失去一段时间（手机时钟往后跳，倒计时变短）
 *    → 越过 25 / 50 / 75 时手机被侵蚀 → 到 100% 被祂认出：失败，回到上一个存档点。
 *  · 醒悟：揭示祂的能力或某个人的目的时，把相关的规则重新摊开，告诉玩家“原来是这个意思”。
 * 全部在游戏内模拟，不读取任何真实信息。 */
(function(){
  'use strict';
  var UI = L.UI, esc = L.esc, D = L.DATA, X = L.ACT_EXTRA = L.ACT_EXTRA || {};
  var NAME = '许一舟', CK = 'lian_ckpt_v1';

  // ---------- 违规登记：id -> [识别度, 违反的规则, 失去的分钟] ----------
  var VIO = L.VIO = {
    p02a: [10, '社区公告第四条：周六、周日晚六点后大门关闭，不得进出。', 0],
    p02c: [10, '社区公告第二条：请勿践踏绿化。', 0],
    p02d: [15, '出入口临时通告：自称“住在里面”的人，请勿帮其进入。', 0],
    p05look: [5, '1980年公告第三条：如见形似蜘蛛者，闭目静待。', 0],
    p05peek: [15, '1980年公告第三条：闭目静待，闻鱼跃声后离开。', 0],
    light: [10, 'D栋告示第2条：声控灯连续闪烁三次，请原地停留。', 0],
    stare: [10, '保安守则第二条：不得注视水面超过五秒。', 0],
    silk: [10, '环卫守则第五条：看到蛛丝，不要用手扯断。', 0],
    koi: [10, '居民生存指南第4条：别数池子里的鲤鱼。', 0],
    tv_late: [15, '深夜收看须知第1条：01:00之后如仍有节目，请立即关闭电视。', 20],
    tv_zoom: [15, '深夜收看须知第4条：不要暂停，不要放大。', 10],
    tv_chant: [20, '深夜收看须知第2条：不要跟着念。', 20],
    tv_answer: [10, '深夜收看须知第5条：画面外有人回答了你没问出口的问题，请换台。', 10],
    tv_stare: [10, '深夜收看须知第6条：不要盯着残影找祂的轮廓。', 10],
    cam_talk: [15, '看护须知第2条：堂屋的“对讲”不要开。', 10],
    cam_seek: [5, '看护须知第4条：如果龛空了，不要去找祂在哪。', 0],
    cam_last: [15, '看护须知第5条：凌晨两点的回放，不要看到最后。', 10],
    cam_gran: [10, '看护须知第6条：看到什么都不要打电话问外婆。', 5],
    door_talk: [10, '社区公告第五条：夜里有人叫你的名字，不要回应。', 0],
    door_open: [25, '社区公告第四条：门禁期间家人归来，请勿开门。', 15],
    bed: [25, '社区公告第五条：声音来自屋里时，先确认来源，不要应。', 20],
    mirror: [15, '新入住居民须知第5条：请勿使用镜子或反光物品。', 5],
    zai: [15, '社区公告第五条：不要回应。', 10]
  };
  L.rec = function(){ return L.S.rec || 0; };
  L.violated = function(id){ return !!(L.S.viol && L.S.viol[id]); };

  // 违规：同一条规则只计一次（回到存档点后会重新计）
  L.violate = function(id, delay){
    var v = VIO[id]; if(!v || L._dying) return false;
    L.S.viol = L.S.viol || {}; if(L.S.viol[id]) return false;
    var old = L.rec(), nw = Math.min(100, old + v[0]);
    L.S.viol[id] = L.now(); L.S.rec = nw; L.log('violate', id); L.save();
    setTimeout(function(){
      flash(old, nw, v[1]);
      if(v[2] && L.S.ch !== 'ch1' && L.S.ch !== 'prologue') setTimeout(function(){ lose(v[2]); }, 3400);
      setTimeout(function(){ stage(old, nw); }, 3600);
    }, delay == null ? 500 : delay);
    return true;
  };

  // 识别框：和“看家”的家人识别同一种样子
  function flash(a, b, rule){
    var scr = L.$('#screen'); if(!scr) return;
    var old = L.$('#recflash'); if(old) old.parentNode.removeChild(old);
    var f = document.createElement('div'); f.id = 'recflash'; f.className = 'recflash' + (b >= 75 ? ' hi' : '');
    f.innerHTML = '<i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><div class="rf-l"><b>人形识别</b><span>' + NAME + ' <em id="rfn">' + a + '</em>%</span></div><div class="rf-r">你违反了：' + esc(rule) + '</div>';
    scr.appendChild(f);
    L.Audio.sfx('glitch');
    L.cue('手机里传来一阵电流声。像监控在对焦。', 3000);
    var n = a, t = setInterval(function(){ n = Math.min(b, n + 1); var e = L.$('#rfn', f); if(e) e.textContent = n; if(n >= b) clearInterval(t); }, 40);
    setTimeout(function(){ f.classList.add('out'); }, 3000);
    setTimeout(function(){ clearInterval(t); if(f.parentNode) f.parentNode.removeChild(f); if(b >= 100) death(); }, 3600);
    applyRec();
  }

  // 失去时间：手机时钟往后跳，倒计时随之变短
  function lose(m){
    var t0 = L.S.clock.t; L.addMin(m); var t1 = L.S.clock.t; if(t0 === t1) return;
    L.S.lost = (L.S.lost || 0) + m; L.save();
    L.toast('你回过神来。已经 ' + t1 + ' 了。');
    L.cue('中间的 ' + m + ' 分钟，你什么也想不起来。', 4200);
    if(UI.refresh) UI.refresh();
  }

  // 手机被侵蚀：越过 25 / 50 / 75
  D.NOTES.n_zai = { t: '（无标题）', b: function(){ return '我在\n我在\n我在\n\n（创建于 ' + (L.S.zaiAt || '') + '。你不记得写过这一条。）'; } };
  function stage(a, b){
    if(a < 25 && b >= 25 && b < 100){
      L.S.zaiAt = L.now(); L.addNote('n_zai'); L.save();
      setTimeout(function(){ UI.notify({ app: 'chat', title: '备忘录', text: '已自动保存：我在 我在 我在', go: ['notes'] }); }, 600);
    }
    if(a < 50 && b >= 50 && b < 100){
      L.flag('noticeChanged', true);
      setTimeout(function(){ UI.notify({ app: 'lian', title: '莲', text: '识别进度 ' + b + '%。谢谢你看得这么仔细。', go: ['browser', 'lian-game.renmin.site/'] }); }, 900);
    }
    if(a < 75 && b >= 75 && b < 100){
      setTimeout(function(){
        L.Audio.clip('k_door', { gain: 0.9 }); setTimeout(function(){ L.Audio.clip('door_mom', { lp: 1600 }); }, 1900);
        L.cue('敲门声。“舟舟。”——可是你不在门边。你在哪儿，那个声音就在哪儿的门外。', 5200);
        L.scare(L.$('#frame'));
      }, 1200);
    }
  }

  // 视觉：状态栏的识别度，以及屏幕边缘越来越多的蛛丝
  function applyRec(){
    var r = L.S ? L.rec() : 0, b = document.body; if(!b) return;
    b.classList.toggle('rec1', r >= 25); b.classList.toggle('rec2', r >= 50); b.classList.toggle('rec3', r >= 75);
    if(r >= 25) silk();
  }
  L.applyRec = applyRec;
  setInterval(applyRec, 1500);
  function silk(){
    var s = L.$('#screen'); if(!s || L.$('#silk', s)) return;
    var d = document.createElement('div'); d.id = 'silk';
    d.innerHTML = '<svg viewBox="0 0 390 844" preserveAspectRatio="none"><g fill="none" stroke="rgba(235,235,230,.55)" stroke-width=".7">' +
      '<path class="s1" d="M0 120 Q40 90 70 0 M0 70 Q30 60 40 0 M0 120 L40 40 M10 98 Q26 76 46 60"/>' +
      '<path class="s1" d="M390 700 Q350 740 330 844 M390 760 Q360 780 355 844 M390 700 L350 800 M372 734 Q360 760 362 790"/>' +
      '<path class="s2" d="M390 0 Q340 60 300 0 M390 60 Q330 70 330 0 M390 150 L300 0 M360 50 L340 18 M390 100 Q350 120 320 40"/>' +
      '<path class="s2" d="M0 844 Q50 790 0 700 M0 780 Q60 800 90 844 M0 640 L110 844 M30 760 L62 800"/>' +
      '<path class="s3" d="M0 300 Q60 320 70 420 Q74 500 0 560 M70 420 L0 380 M70 420 L0 470 M390 300 Q330 360 340 460 Q350 520 390 560 M340 460 L390 420 M340 460 L390 500"/>' +
      '</g></svg>';
    s.appendChild(d);
  }

  // ---------- 被认出：失败，回到上一个存档点 ----------
  function death(){
    if(L._dying) return; L._dying = true;
    try{ L.hzStop && L.hzStop(); L.closeViewer && L.closeViewer(); }catch(e){}
    L.Audio.ambient && L.Audio.ambient(null);
    var scr = L.$('#screen'); if(!scr){ L._dying = false; return; }
    var list = Object.keys(L.S.viol || {}).filter(function(k){ return VIO[k]; }).map(function(k){ return '· ' + VIO[k][1]; });
    var o = document.createElement('div'); o.id = 'recdeath'; o.className = 'recdeath';
    o.innerHTML = '<div class="rd-frame"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i><span>家人：' + NAME + ' 100%</span></div><div class="rd-t" id="rdt">识别完成。</div>';
    scr.appendChild(o);
    L.Audio.clip('chant', { gain: 0.5, lp: 1800 }); L.Audio.sfx('static');
    var deaths = (L.S.deaths || 0) + 1;
    setTimeout(function(){
      var t = L.$('#rdt', o); if(!t) return;
      t.innerHTML = esc('祂认得你了。\n\n从今晚起，每个周六你都会醒着，走到池塘边，坐到天亮。\n就像1978年的莲姑。\n就像上一个住在402的人。').replace(/\n/g, '<br>');
      L.Audio.clip('bed_call', { gain: 0.7, lp: 2000, delay: 1.2 });
    }, 2600);
    setTimeout(function(){
      var t = L.$('#rdt', o); if(!t) return;
      t.innerHTML = '<div class="rd-h">失败 · 守夜人</div><div class="rd-s">（第 ' + deaths + ' 次）</div><div class="rd-l">你违反过的规则：<br>' + list.map(esc).join('<br>') + '</div><button data-rd="back">回到上一个存档点</button>';
      L.$('[data-rd]', o).onclick = function(){ restore(deaths); };
    }, 7600);
  }
  function restore(deaths){
    var raw = null; try{ raw = L.store.get(CK); }catch(e){}
    var s = null; try{ s = raw ? JSON.parse(raw) : null; }catch(e){}
    if(s && s.v === 1){ L.S = s; }
    L.S.rec = Math.max(20, Math.min(L.rec(), 60)); L.S.deaths = deaths; L.S.viol = L.S.viol || {};
    if(L.S.flags && L.S.flags.momxQueued && !L.S.flags.momxDone){ delete L.S.flags.momxQueued; setTimeout(function(){ L.onFire('E_CH4'); }, 500); }
    L.save();
    var o = L.$('#recdeath'); if(o) o.parentNode.removeChild(o);
    L._dying = false;
    L.afterLoad(); applyRec();
    setTimeout(function(){ L.toast('已回到上一个存档点。祂还记得你一点。（识别度 ' + L.rec() + '%）'); }, 600);
  }
  L.recDeath = death;

  // 存档点：开新游戏、每章开始、每解开一道题
  var prevFire = L.onFire;
  L.onFire = function(id){
    if(prevFire) prevFire(id);
    if(/^E_(BOOT|CH[1-6]|P\d\d)$/.test(id) && !L._dying){ try{ L.store.set(CK, JSON.stringify(L.S)); }catch(e){} }
  };

  // ---------- 蓝药：睡着的人，祂认不出来 ----------
  L.pillRec = function(){
    if(L.rec() <= 0) return;
    var a = L.rec(); L.S.rec = Math.max(0, a - 20); L.save(); applyRec();
    setTimeout(function(){ L.toast('你睡得很沉。识别度 ' + a + '% → ' + L.S.rec + '%'); }, 1200);
  };

  // ---------- 50% 以后：手机开始替你回应 ----------
  L.zaiFill = function(){
    if(L.rec() < 50) return;
    var i = L.$('#chatInput'); if(!i || i.value) return;
    var t = L.S.clock.t; if(!(t >= '21' || t < '06')) return;
    setTimeout(function(){ if(i && !i.value){ i.value = '我在'; L.cue('输入框里自己打出了两个字。', 3000); } }, 900);
  };
  L.zaiCheck = function(text){ if(/我在/.test(text || '')) L.violate('zai', 800); };

  // ---------- 醒悟：先摆出线索、提问，让玩家自己推出来，再揭晓结论（试玩反馈：顿悟要是推出来的，不是看到的） ----------
  //  ask：标题处的问题；q：线索原文；steps：一两道“关联”题（答错只给提示，不扣分）；h / x：推出来之后的结论
  var WAKE = L.WAKE = {
    seen: { ask: '这几条规则，看起来毫不相干。它们真的毫不相干吗？', h: '原来，所有规则都在做同一件事',
      q: ['1980年公告第三条：“如见形似蜘蛛者，闭目静待。”', '保安守则第一条：“必须佩戴墨镜……不得以任何理由摘下。”', '卫生室规定：“蓝色药丸每次一粒。”', '居民生存指南：“蓝药能吃，别多吃。吃多了会忘事。”'],
      steps: [
        { a: '闭眼、戴墨镜、吃药睡着——这三件事，有什么共同点？', o: ['都是为了让人更清醒', '都让人“看不见”，或者“不被看清”', '都是物业为了省事随便定的'], k: 1,
          hint: '闭着眼的人、戴墨镜的人、睡着的人——他们和外面的东西之间，少了什么？', then: '闭着眼的人看不见；戴墨镜的人，眼睛被挡住了；睡着的人，什么也不知道。' },
        { a: '陈素琴在日记里写过：祂只找醒着的、看得见祂的人。那这些规则，到底在防什么？', o: ['防祂伤人', '防祂“看清”一个人、认得一个人', '防住户晚上乱跑'], k: 1,
          hint: '日记里说祂会“找”人。祂靠什么找到一个人？', then: '祂得先看清你，才能找到你。' }],
      x: function(){ return '闭眼，是不和祂对上眼。墨镜，是不让祂看清保安的脸——可马广福为什么偏偏怕祂看清保安？他怕的不是祂，是祂认错人，把保安当成下一个守夜人。蓝药让人睡死，睡着的人，祂认不出来。\n\n每一条规则，都在做同一件事：别让祂看清你。\n\n那么，祂已经把你看清了多少？你手机状态栏上那个数字，就是祂认得你的程度。' + (L.rec() ? '\n现在是 ' + L.rec() + '%。' : '\n你一直守着规则。它一直是 0%。'); } },
    five: { ask: '“早五点”，真的只是写错了吗？', h: '原来，“早五点”不是疏忽',
      q: ['社区公告第一条：“请在除晚上21点–早上5点以外的时间使用。”', '健身区检修告示：“晚21点至早6点……检查维修。”', '1980年原版第一条：“晚九时至次日早六时禁止使用。违者如受伤，请参照第五条。”'],
      steps: [
        { a: '把三份告示的时间摆在一起：哪一段时间，在不同的版本里对不上？', o: ['晚上九点前后', '早上五点到六点', '中午十二点前后'], k: 1,
          hint: '公告写“到早上5点”，检修告示写“到早6点”，原版写“至次日早六时”。差在哪儿？', then: '五点到六点。原版里禁止的这一小时，被新公告悄悄放开了。' },
        { a: '原版第一条还有半句：“违者如受伤，请参照第五条。”那么，现在公告上的第五条是什么样子？', o: ['和原版一模一样', '只剩一个“五、”，后面是空白', '换成了别的内容'], k: 1,
          hint: '翻回社区公告，找到第五条看一眼。', then: '改了时间，又把写给受伤者的那一条抹成了空白。是谁？为了什么？' }],
      x: function(){ return '2003年，周建民把六点改成了五点，又把第五条抹成了空白——为了把二期楼盘卖成“晨练小区”。他不信祂。\n\n可是，五点到六点，祂在做什么？维修登记表上那些“未登记”，为什么全都发生在这一小时里？——那是祂沿着器材区那条旧参道，回池塘的一小时。\n\n被删掉的第五条，原本就是写给这一小时里受伤的人的。'; } },
    name: { ask: '门外的那个东西，为什么一定要叫你的名字？', h: '原来，祂要的不是你开门',
      q: ['社区公告第五条：“夜间如听见有人呼唤您的名字，请不要回应。”', '402门上的纸条：“周六晚上谁敲门都别开。你妈也一样。”', '祠会抄本：“此物自始无正名。人如何呼之，祂便如何应之。”'],
      steps: [
        { a: '公告、纸条、抄本——三条都绕着同一个动作。是哪一个？', o: ['开门', '应声：被叫名字的时候答应', '看猫眼'], k: 1,
          hint: '公告说“不要回应”，抄本说“人如何呼之，祂便如何应之”。重点在“门”，还是在“叫”和“应”？', then: '叫，和应。' },
        { a: '抄本说“此物自始无正名”。一个没有名字的东西，最先学会的会是什么？', o: ['怎么开锁', '叫别人的名字——因为一叫，人就会应', '怎么模仿脚步声'], k: 1,
          hint: '人们怎么叫祂，祂就怎么应。那反过来呢？', then: '祂叫“舟舟”，是因为你会答应。' }],
      x: function(){ return '祂没有名字。人们怎么叫祂，祂就成为什么。所以祂学会的第一件事是：叫一个人的名字，那个人就会应。\n\n那祂为什么偏偏用你妈妈的声音？因为那是你最不会防备的声音。门开不开，其实没那么要紧。\n\n只要你应一声，祂就认得你了。'; } },
    wire: { ask: '电视、对讲、半夜的电话……这些声音，是从哪儿来的？', h: '原来，那些声音都是从墙里来的',
      q: ['深夜收看须知第2条：“不要跟着念。”', '看护须知第2条：“堂屋的‘对讲’不要开。”', '新入住居民须知第7条：“夜间如有人敲门……请勿开门，致电保安室。”', '环卫守则第五条：“看到蛛丝，不要用手扯断。”'],
      steps: [
        { a: '“不要跟着念”“对讲不要开”“请勿开门，致电保安室”——这几条，管的都是你的什么？', o: ['你的眼睛', '你的声音：别让它顺着线传出去', '你的脚步'], k: 1,
          hint: '念、开对讲、打电话，都是在“出声”。声音会顺着什么跑出去？', then: '电视线、电话线、对讲线。' },
        { a: '这些线，都从D栋的哪里穿过？那里面，砌着什么？', o: ['东墙——里面砌着旧祠', '楼顶的水箱', '地下车库'], k: 0,
          hint: '回想第十题：莲下旧祠，后来在哪里？', then: '祂被砌在东墙里。线，全从那面墙里过。' }],
      x: function(){ return '祂被砌进了D栋的东墙，用丝缠住穿墙而过的电话线、电视线，听了四十年。\n\n电视里念经的、对讲里的、凌晨电话里的“妈妈”，是不是都是顺着那些线过来的？须知不让你跟着念、不让你开对讲，是不让你的声音顺着线回到祂那里。那为什么偏偏可以打给保安室？——因为只有那条线，是从门卫室那头接的。\n\n至于蛛丝：那是祂的线。扯断了，祂就知道是谁扯的。'; } },
    mirror: { ask: '你刚刚，在黑下去的屏幕里看见了什么？', h: '原来，能照出人的东西，都是祂的眼睛',
      q: ['新入住居民须知第5条：“阳台请勿悬挂镜子或反光物品。”', '保安守则第二条：“不得注视水面超过五秒。”', '深夜收看须知第6条：“请不要盯着残影找祂的轮廓。”'],
      steps: [
        { a: '镜子、盯久了的水面、关掉的电视里的残影——这三样东西有什么共同点？', o: ['都很容易碎', '都能照出人', '都只在晚上出现'], k: 1,
          hint: '站在它们面前，你会在里面看见谁？', then: '它们都能照出人。' },
        { a: '如果你在里面看见了自己——那这个时候，还有谁在看？', o: ['没有别人', '祂', '保安室的监控'], k: 1,
          hint: '保安守则为什么不许盯着水面超过五秒？祂在哪里看人？', then: '祂在倒影里。' }],
      x: function(){ return '祂在水面的倒影里看着人。那镜子呢？关掉的电视呢？黑下去的手机屏幕呢？——所有能照出人的东西，都是祂的眼睛。\n\n你刚刚在黑色的屏幕里看见了自己的脸。\n你看见自己的时候，祂也看见了你。'; } }
  };
  L.wake = function(ids, done){
    ids = (ids || []).filter(function(k){ return WAKE[k] && !(L.S.wake && L.S.wake[k]); });
    if(!ids.length){ if(done) done(); return; }
    var scr = L.$('#screen'); if(!scr){ if(done) done(); return; }
    var i = 0, st = 0, o = document.createElement('div'); o.id = 'wake'; o.className = 'wake';
    scr.appendChild(o);
    function mark(k){ L.S.wake = L.S.wake || {}; L.S.wake[k] = L.now(); L.save(); }
    function head(w, solved){
      return '<div class="wk-k">' + (solved ? '醒 悟' : '想 一 想') + (ids.length > 1 ? '　' + (i + 1) + ' / ' + ids.length : '') + '</div><h3>' + esc(solved ? w.h : w.ask) + '</h3>' +
        '<div class="wk-q">' + w.q.map(function(q){ return '<p>' + esc(q) + '</p>'; }).join('') + '</div>';
    }
    function done1(w){ return w.steps.slice(0, st).map(function(s){ return '<div class="wk-got"><span>' + esc(s.a) + '</span><b>' + esc(s.o[s.k]) + '</b><i>' + esc(s.then) + '</i></div>'; }).join(''); }
    function page(anim){
      var w = WAKE[ids[i]];
      if(st < w.steps.length){
        var s = w.steps[st];
        o.innerHTML = '<div class="wk-in">' + head(w, false) + done1(w) +
          '<div class="wk-ask"><div class="wk-a">' + esc(s.a) + '</div>' + s.o.map(function(t, j){ return '<button class="wk-o" data-wo="' + j + '">' + esc(t) + '</button>'; }).join('') +
          '<div class="wk-h" id="wkh"></div><a class="wk-skip" data-wo="give">我想不出来</a></div></div>';
      } else {
        mark(ids[i]);
        o.innerHTML = '<div class="wk-in">' + head(w, true) + done1(w) + '<div class="wk-x">' + esc(w.x()).replace(/\n/g, '<br>') + '</div><button data-wk="1">' + (i < ids.length - 1 ? '还有一件事 ›' : '原来如此') + '</button></div>';
        L.Audio.clip('muyu', { gain: 0.35, lp: 1800 });
      }
      if(anim){ o.scrollTop = 0; o.classList.remove('in'); void o.offsetWidth; o.classList.add('in'); }
      else { var last = o.querySelector('.wk-ask,.wk-x'); if(last && last.scrollIntoView) last.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    }
    o.addEventListener('click', function(e){
      var w = WAKE[ids[i]], b = e.target.closest('[data-wo]');
      if(b){
        var s = w.steps[st], v = b.getAttribute('data-wo');
        if(v === 'give' || +v === s.k){ L.Audio.sfx(v === 'give' ? 'page' : 'ok'); st++; page(false); return; }
        b.classList.add('no'); b.disabled = true; L.Audio.sfx('tap');
        var h = L.$('#wkh', o); if(h){ h.textContent = '再想想。' + s.hint; h.classList.add('on'); }
        return;
      }
      if(!e.target.closest('[data-wk]')) return;
      i++; st = 0; if(i < ids.length){ page(true); return; }
      o.parentNode.removeChild(o); if(done) done();
    });
    page(true);
  };
  // 不立刻弹出：屏幕下方先浮出一行“你觉得哪里不对”，玩家看完眼前的内容，自己点开再想（试玩反馈：跳出来太快，没看清原来的画面）
  L.wakeSoon = function(ids, done){
    ids = (ids || []).filter(function(k){ return WAKE[k] && !(L.S.wake && L.S.wake[k]); });
    if(!ids.length){ if(done) done(); return; }
    L.S.wakeP = ids; L.save();
    var scr = L.$('#screen'); if(!scr || L.$('#wakebar')) return;
    var b = document.createElement('div'); b.id = 'wakebar'; b.className = 'wakebar';
    b.innerHTML = '<span>你盯着屏幕，总觉得哪里不对……</span><b>想一想 ›</b>';
    scr.appendChild(b);
    setTimeout(function(){ b.classList.add('on'); }, 900);
    b.addEventListener('click', function(){ if(b.parentNode) b.parentNode.removeChild(b); var p = L.S.wakeP || ids; L.S.wakeP = null; L.wake(p, done); });
  };
  // 读档或刷新后，没点开的“想一想”还在
  setTimeout(function(){ if(L.S && L.S.wakeP && L.S.wakeP.length && !L.$('#intro')) L.wakeSoon(L.S.wakeP); }, 2500);
  D.NOTES.n_wake = { t: '我想明白的事', b: function(){ var w = L.S.wake || {}; var ks = Object.keys(WAKE).filter(function(k){ return w[k]; }); return ks.length ? ks.map(function(k){ return '【' + WAKE[k].h + '】\n' + WAKE[k].x(); }).join('\n\n') : '（还没有）'; } };
  var prevWake = L.wake;
  L.wake = function(ids, done){ prevWake(ids, function(){ L.addNote('n_wake'); if(done) done(); }); };
})();
/* 限时选择：什么都不选，也是一种选择 */
(function(){
  'use strict';
  L.choiceBox = function(text, btns, onPick, sec, def){
    var scr = L.$('#screen'); if(!scr) return;
    var o = document.createElement('div'); o.className = 'cbox'; o.id = 'cbox';
    o.innerHTML = '<div class="in"><p>' + L.esc(text).replace(/\n/g, '<br>') + '</p>' + (sec ? '<div class="tm"><i></i></div>' : '') + btns.map(function(b){ return '<button data-cb="' + b[0] + '"' + (b[2] ? ' class="bad"' : '') + '>' + L.esc(b[1]) + '</button>'; }).join('') + '</div>';
    scr.appendChild(o);
    var done = false, t = null;
    function pick(k){ if(done) return; done = true; clearTimeout(t); if(o.parentNode) o.parentNode.removeChild(o); onPick(k); }
    o.addEventListener('click', function(e){ var b = e.target.closest('[data-cb]'); if(b) pick(b.getAttribute('data-cb')); });
    if(sec){ var bar = o.querySelector('.tm i'); setTimeout(function(){ bar.style.transitionDuration = sec + 's'; bar.style.width = '0%'; }, 30); t = setTimeout(function(){ pick(def); }, sec * 1000); }
  };
})();
/* 调查记录里加上识别度和违反过的规则 */
(function(){
  var inv = L.investigation;
  if(!inv) return;
  L.investigation = function(){
    var s = inv(), r = L.rec(), v = Object.keys(L.S.viol || {}).filter(function(k){ return L.VIO[k]; });
    var head = '【识别度】' + r + '%' + (L.S.deaths ? '　（被认出过 ' + L.S.deaths + ' 次）' : '') + (L.S.lost ? '　失去的时间：' + L.S.lost + ' 分钟' : '') + '\n' + (v.length ? v.map(function(k){ return '· 违反：' + L.VIO[k][1]; }).join('\n') : '（还没有违反过规则）');
    return head + '\n\n' + s;
  };
})();
