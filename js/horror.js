/* 《莲》恐怖事件系统：事件登记表、受设置控制的触发器、暂停、异常细节、调查记录，以及两个新应用：
 *   · 仁民有线（深夜电视节目与《深夜收看须知》）
 *   · 看家（外婆家 C栋 堂屋的监控，与《老屋看护须知》）
 * 画面全部来自 assets/scene/（实拍照片加工）。不绘制任何人物、鬼怪或佛像：
 * “祂”只通过真实物件——旧祠里那座木龛、那只铜香炉——出现在不该出现的地方。 */
(function(){
  'use strict';
  var UI = L.UI, V = UI.V, esc = L.esc, D = L.DATA, X = L.ACT_EXTRA = L.ACT_EXTRA || {};
  var IMG = 'assets/scene/';

  // =====================================================================
  // 一、恐怖事件登记表（规格第十三节）：每个事件都有明确的用途、触发、结束和替代版本
  // =====================================================================
  L.HZ = {
    H_POND_SHADOW: { ch: 'ch1', scene: '内层游戏 · 莲花池', trigger: '第二次进入莲花池', rule: '社区公告第三条：池塘里只有鲤鱼和莲花',
      img: 'pond_2', sfx: ['underwater'], level: 1, jump: false, shake: false, strong: false, sudden: false, repeat: false, clue: '水下出现一团伸着很多条腿的暗影——为“放大看看”埋下伏笔',
      alt: '同一画面，只用文字提示“水面下有一片暗影”', after: '莲花池热点“水下的暗影”出现' },
    H_POND_ZOOM: { ch: 'ch1', scene: '内层游戏 · 莲花池', trigger: '点击“水下的暗影”', rule: '社区公告第三条',
      img: 'pond_zoom', sfx: ['underwater'], level: 2, jump: false, shake: false, strong: false, sudden: false, repeat: true, clue: '异常细节：倒影里有一座神龛，龛底下伸出细长的腿；岸上什么都没有',
      alt: '画面先模糊，再慢慢清晰', after: '记入异常记录 h_pond_ref' },
    H_POND_PEEK: { ch: 'ch1', scene: '谜题05 · 闭眼30秒', trigger: '倒计时未结束就点“睁开眼睛”', rule: '社区公告第三条：闭眼在原地等30秒',
      img: 'pond_near', sfx: ['underwater', 'sting'], level: 4, jump: true, shake: true, strong: true, sudden: true, repeat: false, clue: '违反规则的后果：“祂”已经到了岸边',
      alt: '不切画面：屏幕慢慢变暗，文字描述水面下有东西浮上来', after: '重新闭眼，倒计时重来（原有逻辑）' },
    H_STAIR_FIGURE: { ch: 'ch2', scene: '内层游戏 · D栋楼道 · 楼梯拐角', trigger: '第二次查看楼梯拐角', rule: 'D栋居民告示：楼道里不应有任何堆放物',
      img: 'stair_2', sfx: ['steps'], level: 2, jump: false, shake: false, strong: false, sudden: false, repeat: false, clue: '异常细节：走廊尽头的地上摆着一座木龛',
      alt: '同一画面（本身不含强烈元素）', after: '第三次查看时它消失（stair_3）' },
    H_STAIR_NEAR: { ch: 'ch2', scene: '内层游戏 · D栋楼道', trigger: '读过402门上的纸条后，再次查看楼梯拐角', rule: '402纸条：周六晚上谁敲门都别开',
      img: 'stair_near', sfx: ['drag', 'sting', 'creak@1500'], level: 4, jump: true, shake: true, strong: true, sudden: true, repeat: false, clue: '祂会移动；祂在靠近402',
      alt: '画面缓慢淡入、保持模糊，文字说明“木龛就在你脚边”', after: '楼梯拐角之后保持空着' },
    H_PEEP_FAR: { ch: 'ch1', scene: '手机 · 智能猫眼', trigger: '第二次打开猫眼', rule: '——', img: 'peep_2', sfx: ['static'], level: 2, jump: false, shake: false, strong: false, sudden: false, repeat: false,
      clue: '异常细节：现实中的楼道尽头也出现了那座木龛', alt: '同一画面', after: '第三次打开时消失' },
    H_PEEP_NEAR: { ch: 'ch2', scene: '手机 · 智能猫眼', trigger: '读过402纸条后，第四次及以后打开猫眼', rule: '402纸条', img: 'peep_near', sfx: ['sting', 'creak@300', 'handle@2400'], level: 5, jump: true, shake: true, strong: true, sudden: true, repeat: false,
      clue: '游戏里的东西出现在了现实的门外', alt: '只显示“猫眼被什么东西挡住了”的暗画面和文字', after: '之后猫眼显示地上的水迹（peep_wet）' },
    H_CAM_MOVE: { ch: 'ch4', scene: '手机 · 看家 · 堂屋', trigger: '看过01:12的回放后，切到楼道镜头再切回堂屋', rule: '老屋看护须知第4条', img: 'cam_3', sfx: ['static'], level: 3, jump: false, shake: false, strong: false, sudden: false, repeat: false,
      clue: '祂离镜头更近了；识别结果仍是“家人：陈素琴”', alt: '同一画面', after: '实时画面保持 cam_3' },
    H_CAM_LOOK: { ch: 'ch4', scene: '手机 · 看家 · 回放', trigger: '把 02:00 的异响回放看到最后', rule: '老屋看护须知第5条：凌晨两点的回放不要看到最后', img: 'cam_4', sfx: ['knock', 'sting'], level: 5, jump: true, shake: true, strong: true, sudden: true, repeat: false,
      clue: '祂就在镜头前；外婆的家人识别把祂认成了外婆', alt: '回放停在倒数第二帧，以文字描述最后一帧', after: '回放列表里这一条变成“文件已损坏”' },
    H_CAM_TALK: { ch: 'ch4', scene: '手机 · 看家', trigger: '打开“对讲”', rule: '老屋看护须知第2条：对讲不要开', img: null, sfx: ['chant'], level: 2, jump: false, shake: false, strong: false, sudden: false, repeat: false,
      clue: '对讲里有念经一样的声音', alt: '字幕', after: '对讲按钮之后显示“已被家庭管理员关闭”' },
    H_CALL: { ch: 'ch4', scene: '手机 · 来电', trigger: '进入第四章约40秒后', rule: '——（熟悉的人来电）', img: null, sfx: [], level: 3, jump: false, shake: false, strong: false, sudden: false, repeat: false,
      clue: '背景里有木鱼声；挂断后相册出现来源不明的照片', alt: '同（只有声音与字幕）', after: '妈妈发来短信说没打过电话；相册多一张照片' },
    H_TV_ZOOM: { ch: 'ch2', scene: '手机 · 仁民有线 · 宣传片', trigger: '在宣传片最后一帧点“暂停”或“放大”', rule: '深夜收看须知第4条', img: 'tv_sutra', sfx: ['static', 'sting'], level: 4, jump: true, shake: true, strong: false, sudden: true, repeat: false,
      clue: '节目单从此多了《莲下讲经》', alt: '不闪切，画面慢慢变成雪花后出现《莲下讲经》', after: '节目单换成版本B' },
    H_TV_LATE: { ch: 'ch2', scene: '手机 · 仁民有线', trigger: '01:00 后选择继续看', rule: '深夜收看须知第1条', img: 'tv_sutra', sfx: ['chant'], level: 3, jump: false, shake: false, strong: false, sudden: false, repeat: true,
      clue: '没有台标的节目', alt: '同', after: '必须关闭电视才能离开这一画面' },
    H_SHRINE_OPEN: { ch: 'ch5', scene: '内层游戏 · 莲下旧祠', trigger: '解开谜题11后回到旧祠', rule: '民俗卷：祠中无像，唯一木龛，覆红布', img: 'shrine_2', sfx: ['drag'], level: 3, jump: false, shake: true, strong: false, sudden: false, repeat: false,
      clue: '帘子自己拉开了一半，里面是黑的', alt: '不震动', after: '旧祠背景换成帘子半开的版本' }
  };

  // =====================================================================
  // 二、异常细节（规格第五节）：12处，可主动发现，每一处都有用途
  // =====================================================================
  L.HID = {
    h_pond_ref:   ['池塘的倒影里有一座神龛', '岸上没有神龛。这是“祂”第一次被看见——祂在水下。'],
    h_stair:      ['D栋楼道尽头摆着一座木龛', 'D栋告示写着楼道不许堆放杂物。木龛不属于这里。'],
    h_peep_far:   ['现实里，门外楼道尽头也有那座木龛', '游戏里的东西，出现在了许一舟真实的楼道里。'],
    h_note_back:  ['402纸条的背面还有一行字', '“我也是新来的。我在这住了四十年。”——写纸条的人不是活人邻居。'],
    h_tv_last:    ['宣传片最后一帧，路中间摆着一座木龛', '规则说大门口的路面上不会有任何物品。宣传片是白天拍的，祂却在。'],
    h_tv_sched:   ['节目单上多出了《莲下讲经》', '规则第3条：本台从未制作过这个节目。你手里的节目单已经不是本台的了。'],
    h_tv_talk:    ['受访者说“祂没有像”', '和地方志民俗卷一致：祠中无像，唯一木龛，覆红布。'],
    h_cam_empty:  ['外婆家供桌上的龛空了', '看护须知说过：龛空了不要去找，祂会自己出现在画面里。'],
    h_cam_family: ['家人识别在空房间里认出了“陈素琴”', '识别只录入了外婆一个人。祂学会了外婆的样子——或者，外婆一直在拜的就是祂。'],
    h_call_bg:    ['妈妈的电话背景里有木鱼声', '妈妈家里没有木鱼。她随后说自己根本没打过电话。'],
    h_photo:      ['相册里多了一张来源不明的照片', '拍摄时间 03:12，地点是你家楼道。那时你在睡觉。'],
    h_shrine_old: ['1956年的照片里，木龛是空的', '帘子拉开着，里面什么都没有。现在帘子却一直拉着。']
  };
  L.hid = function(id, quiet){
    if(!L.HID[id]) return;
    L.S.hid = L.S.hid || {};
    if(L.S.hid[id]) return;
    L.S.hid[id] = L.now(); L.save();
    if(!quiet) L.toast('异常记录 +1（' + Object.keys(L.S.hid).length + ' / 12）：' + L.HID[id][0]);
  };

  // =====================================================================
  // 三、触发器：严格遵守设置。关闭“突然惊吓”后，任何事件都不能绕过它出现跳脸
  // =====================================================================
  function typing(){ var a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
  L.hzMode = function(e){
    var s = L.settings;
    if(e.jump && !s.jumpScareEnabled) return 'alt';
    if(e.strong && !s.strongVisualEnabled) return 'alt';
    return 'full';
  };
  // opts: { text: 事件后的文字, onEnd: 结束回调 }
  L.hz = function(id, opts){
    opts = opts || {}; var e = L.HZ[id]; if(!e) return false;
    L.S.hz = L.S.hz || {};
    if(L.S.hz[id] && !e.repeat){ if(opts.onEnd) opts.onEnd(false); return false; }
    if(L.paused) return false;
    if(typing()){ setTimeout(function(){ L.hz(id, opts); }, 1500); return false; }   // 不打断正在输入的答案
    var mode = L.hzMode(e);
    L.S.hz[id] = { at: L.now(), mode: mode }; L.save();
    if(e.img){ show(id, e, mode, opts); }
    else { playSfx(e, mode); if(opts.onEnd) opts.onEnd(true); }
    return true;
  };
  L.hzSeen = function(id){ return !!(L.S.hz && L.S.hz[id]); };
  L.hzMark = function(id){ L.S.hz = L.S.hz || {}; if(!L.S.hz[id]){ L.S.hz[id] = { at: L.now(), mode: 'scene' }; L.save(); } var e = L.HZ[id]; if(e) playSfx(e, 'full'); };
  function playSfx(e, mode){
    // 'creak@300'：300 毫秒后播放（祂出现时的喉音，要和门把手的机械声错开）
    (e.sfx || []).forEach(function(n0, i){
      var n = n0.split('@')[0], at = n0.indexOf('@') > 0 ? +n0.split('@')[1] : i * 260;
      if(n === 'sting' && mode !== 'full') return;    // 替代版本不播放突发音效；“突发音效”关闭时 L.Audio 也会拦截
      setTimeout(function(){ if(L.paused) return; if(L.SFXDATA && L.SFXDATA[n]) L.Audio.clip(n, n === 'chant' ? { gain: 0.6, lp: 2200 } : null); else L.Audio.sfx(n); }, at);
    });
  }
  var cur = null;
  function show(id, e, mode, opts){
    var scr = L.$('#screen'); if(!scr) return;
    stop();
    var ov = document.createElement('div'); ov.id = 'hz'; ov.className = 'hz ' + (mode === 'full' ? (e.jump ? 'hz-jump' : 'hz-full') : 'hz-alt');
    var txt = opts.text || '';
    ov.innerHTML = '<div class="hz-img"><img src="' + IMG + e.img + '.jpg" alt=""></div><div class="hz-grain"></div>' +
      '<div class="hz-cap">' + (txt ? '<p>' + esc(txt).replace(/\n/g, '<br>') + '</p>' : '') + '<button data-hzend="1">' + (opts.btn || '继续') + '</button></div>';
    scr.appendChild(ov);
    cur = { id: id, ov: ov, opts: opts, t: [] };
    playSfx(e, mode);
    if(mode === 'full' && e.shake) L.scare(L.$('#frame'));
    if(mode === 'full' && e.jump) cur.t.push(setTimeout(function(){ ov.classList.add('settle'); }, 900));
    ov.addEventListener('click', function(ev){ if(ev.target.closest('[data-hzend]')) end(true); });
  }
  function stop(){ if(cur){ cur.t.forEach(clearTimeout); if(cur.ov.parentNode) cur.ov.parentNode.removeChild(cur.ov); cur = null; } }
  function end(done){ var c = cur; stop(); if(c && c.opts.onEnd) c.opts.onEnd(done); }
  L.hzStop = function(){ var c = cur; if(!c) return null; stop(); return c.id; };

  // 普通查看器（非惊吓）：放大照片、回放、旧照片
  L.viewer = function(src, cap, opt){
    opt = opt || {}; var scr = L.$('#screen'); if(!scr) return;
    var old = L.$('#viewer'); if(old) old.parentNode.removeChild(old);
    var v = document.createElement('div'); v.id = 'viewer'; v.className = 'viewer' + (opt.cls ? ' ' + opt.cls : '');
    v.innerHTML = '<div class="vw-img"><img src="' + (src.indexOf('/') < 0 ? IMG + src + '.jpg' : src) + '" alt="">' + (opt.over || '') + '</div><div class="vw-cap">' + (cap ? '<p>' + esc(cap).replace(/\n/g, '<br>') + '</p>' : '') + '<div class="vw-b">' + (opt.btns || '') + '<button data-vw="close">关闭</button></div></div>';
    scr.appendChild(v);
    v.addEventListener('click', function(e){ var b = e.target.closest('[data-vw]'); if(!b) return; var k = b.getAttribute('data-vw'); if(k === 'close'){ v.parentNode.removeChild(v); if(opt.onClose) opt.onClose(); } else if(opt.on) opt.on(k, v); });
    return v;
  };
  L.closeViewer = function(){ var v = L.$('#viewer'); if(v) v.parentNode.removeChild(v); };

  // =====================================================================
  // 四、暂停 + 快速降低恐怖强度（规格第十二节）
  // =====================================================================
  L.paused = false;
  L.pause = function(){
    if(L.paused) return; L.paused = true;
    var stopped = L.hzStop();
    L.Audio.hush(); L.Audio.stop();
    L.$$('.shake,.flick').forEach(function(el){ el.classList.remove('shake'); el.classList.remove('flick'); });
    var ov = document.createElement('div'); ov.id = 'pause'; ov.className = 'pause-bg';
    ov.innerHTML = '<div class="pause"><h3>已暂停</h3><p>惊吓画面与所有声音已停止。' + (stopped ? '<br>刚才的事件已中断，继续游戏时不会重新播放；它的内容已记入备忘录“调查记录”。' : '') + '</p>' +
      '<div class="pmode">当前模式：<b>' + esc(L.presetName(L.detectPreset())) + '</b></div>' +
      '<button class="pri" data-p="resume">继续游戏</button><button data-p="calm">降低恐怖强度（切换到温和模式）</button><button data-p="set">游戏体验设置</button><button data-p="save">存档 / 读档</button></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function(e){
      var b = e.target.closest('[data-p]'); if(!b) return; var k = b.getAttribute('data-p');
      if(k === 'resume') L.resume();
      else if(k === 'calm'){ L.applyPreset('gentle'); L.toast('已切换到温和模式'); L.$('.pmode b', ov).textContent = L.presetName(L.detectPreset()); }
      else if(k === 'set') L.openSettings({ onDone: function(){ var b2 = L.$('.pmode b', ov); if(b2) b2.textContent = L.presetName(L.detectPreset()); } });
      else if(k === 'save') L.openSaves();
    });
  };
  L.resume = function(){
    var ov = L.$('#pause'); if(ov) ov.parentNode.removeChild(ov);
    L.closeModal(); L.paused = false; L.Audio.setVol(); if(UI.render) UI.render();
  };
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Escape' && e.key !== 'p' && e.key !== 'P') return;
    if(typing() || document.getElementById('intro')) return;
    if(e.key === 'Escape' && (document.getElementById('modal') || L.$('#viewer') || (L.SH && L.SH.st))) return;
    if(!L.paused && (e.key === 'p' || e.key === 'P') && false) return;
    if(L.paused) L.resume(); else L.pause();
  });

  // =====================================================================
  // 五、仁民有线电视台（手机应用）
  // =====================================================================
  L.TV_RULES = ['本台每日节目播送至 01:00 结束。01:00 之后如画面仍有节目，请立即关闭电视。',
    '02:00—02:30 为信号测试时段。测试画面中不会出现任何人声。如果你听见有人在念东西，请调低音量，不要跟着念。',
    '本台从未制作过名为《莲下讲经》的节目。节目单上如果出现这个名字，说明你看到的已经不是本台的节目单。',
    '《仁民小区宣传片》全部为白天拍摄，大门口的路面上不会有任何物品。如果你在宣传片里看见路中间摆着东西，请不要暂停，不要放大。',
    '《夜话西塘》的受访者均不出镜。如果画面外有人回答了你没问出口的问题，请换台。',
    '关机后屏幕上如有残影，属正常现象。请不要盯着残影找祂的轮廓。'];
  var TALK = [['主持', '您在西塘住了多少年了？'], ['受访者', '六十多年。塘还没填的时候，我就住这儿。'], ['主持', '听说以前塘边有座小庙？'],
    ['受访者', '不是庙。就一个木龛，前面挂块红布。里面没有像。'], ['受访者', '后来大家给祂起名字。塘婆，莲下菩萨，野佛……名字起得多了，祂就都应了。'],
    ['主持', '那祂到底是什么？'], ['受访者', '……你不该问我这个。'], ['受访者', '你该问问自己，现在是坐在谁家的屋里看电视。'], ['', '（画面外，有人轻轻敲了三下桌子）']];
  function tvState(){ return L.S.tv || (L.S.tv = { p: 'menu', i: 0, b: false }); }
  V.tv = function(){
    var t = tvState(), body = '', btns = '';
    // 节目单日期跟着手机日期走（试玩反馈）
    var SD = ['1017', '1024', '1025', '1026', '1028', '1031', '1101'], dk = L.S.clock.d.replace('-', ''), pick = SD[0];
    SD.forEach(function(x){ if(x <= dk) pick = x; });
    var sched = (t.b ? 'tv_sched_b_' : 'tv_sched_') + pick;
    if(t.p === 'menu'){
      body = '<img src="' + IMG + sched + '.jpg" alt="节目单">';
      btns = [['news', '22:30 仁民新闻'], ['talk', '23:30 夜话西塘'], ['promo', '00:00 仁民小区宣传片'], ['off', '01:00 请关闭电视'], ['bars', '02:00 信号测试']].map(function(x){ return '<button data-act="tv:' + x[0] + '">' + x[1] + '</button>'; }).join('') +
        (t.b ? '<button class="bad" data-act="tv:sutra">02:30 莲下讲经</button>' : '') + '<button data-act="tv:rules">深夜收看须知</button>';
    } else if(t.p === 'news'){ body = '<img src="' + IMG + 'tv_news.jpg">'; btns = '<button data-act="tv:menu">返回节目单</button>'; }
    else if(t.p === 'talk'){
      var shown = TALK.slice(0, t.i + 1);
      body = '<img src="' + IMG + 'tv_talk.jpg"><div class="tv-sub">' + esc((shown[shown.length - 1][0] ? shown[shown.length - 1][0] + '：' : '') + shown[shown.length - 1][1]) + '</div>';
      btns = (t.i < TALK.length - 1 ? '<button class="pri" data-act="tv:next">继续看</button>' : (t.over ? '' : '<button data-act="tv:over">再看一会儿</button>')) + '<button' + (t.i >= TALK.length - 1 ? ' class="pri"' : '') + ' data-act="tv:menu">换台</button>';
    } else if(t.p === 'promo'){
      body = '<img src="' + IMG + 'tv_promo_' + (t.i + 1) + '.jpg">';
      btns = t.i < 3 ? '<button class="pri" data-act="tv:next">继续播放</button><button data-act="tv:menu">换台</button>' : '<button data-act="tv:zoom">⏸ 暂停 / 放大</button><button class="pri" data-act="tv:menu">让它播完，换台</button>';
    } else if(t.p === 'off'){ body = '<img src="' + IMG + 'tv_off.jpg">'; btns = '<button class="pri" data-act="tv:poweroff">关闭电视</button><button data-act="tv:late">再等等，看看还有没有节目</button>'; }
    else if(t.p === 'bars'){ body = '<img src="' + IMG + 'tv_bars.jpg"><div class="tv-sub">【声音】测试音里，夹着很轻的、念东西的声音。</div>'; btns = '<button class="pri" data-act="tv:quiet">调低音量</button><button data-act="tv:chant">跟着念</button>'; }
    else if(t.p === 'sutra'){ body = '<img src="' + IMG + 'tv_sutra.jpg"><div class="tv-sub">没有台标。没有字幕。只有一个声音在念：“……如是我闻……如是你闻……”</div>'; btns = '<button class="pri" data-act="tv:poweroff">关闭电视</button>'; }
    else if(t.p === 'rules'){ body = '<div class="tv-rules"><h4>仁民有线电视台 · 深夜收看须知</h4><div class="sm">（贴在机顶盒背面）</div><ol>' + L.TV_RULES.map(function(r){ return '<li>' + esc(r) + '</li>'; }).join('') + '</ol></div>'; btns = '<button data-act="tv:menu">返回节目单</button>'; }
    else if(t.p === 'dark'){ body = '<div class="tv-dark">' + (t.msg ? esc(t.msg) : '') + '</div>'; btns = (t.off && !L.violated('tv_stare') ? '<button data-act="tv:stare">盯着残影看</button>' : '') + '<button data-act="tv:menu">重新打开电视</button>'; }
    // 《深夜收看须知》整屏显示、字更大（试玩反馈）
    var scr = t.p === 'rules' ? '<div class="scroll tv-rules-full">' + body + '</div>' : '<div class="tv-scr' + (t.p === 'dark' ? ' off' : '') + '">' + body + '<div class="tv-noise"></div></div>';
    return '<div class="view tvapp">' + UI.sb('light') + '<div class="apphead dark"><button class="back" data-act="home">‹</button>仁民有线 · 机顶盒</div>' + scr + '<div class="tv-btns">' + btns + '</div>' + UI.homeBar(true) + '</div>';
  };
  V.tv.amb = function(){ var t = tvState(); return t.p === 'bars' || t.p === 'sutra' ? 'hall' : 'room'; };
  V.tv.after = function(){ var t = tvState(); if(t.p === 'talk' && t.i >= 3) L.hid('h_tv_talk'); if(t.b) L.hid('h_tv_sched'); if(t.p === 'promo' && t.i === 3) setTimeout(function(){ L.hid('h_tv_last', true); }, 10); };
  X.tv = function(a){
    var t = tvState(), k = a[0];
    if(k !== 'stare') t.off = false;
    if(k === 'menu' || k === 'news' || k === 'talk' || k === 'promo' || k === 'off' || k === 'bars' || k === 'rules'){ t.p = k; t.i = 0; t.over = false; if(k === 'bars'){ L.Audio.sfx('static'); L.Audio.clip('chant', { gain: 0.18, lp: 1500, delay: 1.2 }); } }
    else if(k === 'next'){ t.i++; if(t.p === 'talk' && t.i === TALK.length - 1){ L.Audio.clip('k_table', { lp: 2600 }); L.cue('画面外，有人轻轻敲了三下桌子'); } }
    else if(k === 'zoom'){
      L.hid('h_tv_last');
      L.violate('tv_zoom', 400);
      L.hz('H_TV_ZOOM', { text: '你按下了暂停。\n画面没有停。它切到了一个没有台标的节目。\n\n（深夜收看须知第4条：不要暂停，不要放大。）', onEnd: function(){ t.b = true; t.p = 'sutra'; L.save(); UI.render(); } });
      return;
    }
    else if(k === 'late'){ t.p = 'sutra'; L.hz('H_TV_LATE'); t.b = true; L.violate('tv_late', 1500); L.cue('电视里有人在念经。不是本台的声音。'); }
    else if(k === 'sutra'){ t.p = 'sutra'; L.Audio.clip('chant', { gain: 0.7, lp: 2400 }); L.cue('电视里有人在念：“……如是我闻……如是你闻……”'); }
    else if(k === 'quiet'){ t.p = 'dark'; t.msg = '你把音量调到了最低。念东西的声音停了。\n屏幕暗下去之前，你看见测试图的正中间，有一小块颜色不对——像是一块红布。'; }
    else if(k === 'chant'){ t.p = 'dark'; t.msg = '你张了张嘴，没念出声。\n可是你听见了——房间里有另一个声音，替你接着念了下去。\n\n（规则第2条：不要跟着念。）'; L.Audio.clip('chant', { gain: 0.9, rate: 0.94 }); L.scare(L.$('#frame'), 'flick'); L.violate('tv_chant', 1800); }
    else if(k === 'over'){ t.over = true; L.violate('tv_answer', 900); L.Audio.clip('k_table', { lp: 2200, gain: 0.8 }); L.cue('画面外又敲了三下。这一次，敲在你身后的桌子上。', 4200); L.scare(L.$('#frame')); }
    else if(k === 'stare'){ t.msg = '你盯着那块残影。\n它慢慢变清楚了：方方正正，前面挂着帘子。\n帘子后面，有一个和你一样坐着的轮廓。\n你歪了一下头。它也歪了一下头——慢了半拍。'; L.violate('tv_stare', 1200); L.Audio.sfx('static'); }
    else if(k === 'poweroff'){ t.p = 'dark'; t.off = true; t.msg = '电视关了。\n黑色的屏幕上，有一块很淡的残影，像一个方方正正的龛。\n别盯着它看。'; }
    L.save(); UI.render();
  };

  // =====================================================================
  // 六、看家（外婆家 · C栋 堂屋监控）
  // =====================================================================
  L.CAM_RULES = ['外婆每晚九点前睡下。九点以后，堂屋画面里不应该有任何东西在动。',
    '堂屋的“对讲”不要开。外婆耳朵不好，听见手机里有人说话，会以为是外公回来了。',
    '“家人识别”只录入了外婆一个人。如果祂在空房间里认出了外婆，请相信画面，不要相信识别。',
    '供桌上的龛一直挂着帘子，外婆不让人碰。如果龛空了，不要去找祂在哪——祂会自己出现在画面里。',
    '凌晨两点的回放，不要看到最后。',
    '看到什么都不要打电话问外婆。打给沈槐。'];
  function camState(){ return L.S.cam || (L.S.cam = { tab: 'rules', which: 'tw', st: 1, saw112: false, swapped: false, talkOff: false, pb: null }); }
  L.camOpen = function(){ return UI.chAtLeast('ch4'); };
  var BOX = { cam_2: { l: 13, t: 66, w: 10, h: 24 }, cam_3: { l: 73, t: 57, w: 15, h: 34 } };
  function frame(src, ts, box){
    return '<div class="cam-v"><img src="' + IMG + src + '.jpg" alt=""><div class="cam-ts">' + ts + '</div><div class="cam-rec">● 实时</div>' +
      (box ? '<div class="cam-box" style="left:' + box.l + '%;top:' + box.t + '%;width:' + box.w + '%;height:' + box.h + '%"><span>家人：陈素琴 97%</span></div>' : '') + '</div>';
  }
  var EVENTS = [
    { id: 'e0630', t: '06:31', x: '家人：陈素琴 · 起床', img: 'cam_1', day: '昨天' },
    { id: 'e2105', t: '21:05', x: '家人：陈素琴 · 离开画面', img: 'cam_1', day: '昨天' },
    { id: 'e0112', t: '01:12', x: '检测到移动 · 堂屋', img: 'cam_2', day: '今天', hot: 1 },
    { id: 'e0140', t: '01:40', x: '检测到人形 · 家人：陈素琴', img: 'cam_2', day: '今天', hot: 1 },
    { id: 'e0200', t: '02:00', x: '异响提醒 · 时长 00:15', img: 'cam_3', day: '今天', hot: 1 }
  ];
  V.cam = function(){
    var c = camState(), d = L.S.clock.d;
    if(!L.camOpen()) return '<div class="view camapp">' + UI.sb('light') + '<div class="cam-top"><button class="back" data-act="home">‹</button><b>看家</b><span></span></div><div class="cam-empty">还没有设备。<br><small>家人共享给你的摄像头会显示在这里。</small></div>' + UI.homeBar(true) + '</div>';
    var body = '';
    if(c.tab === 'live'){
      var src = c.which === 'ld' ? (c.st >= 2 ? 'cam_hall_2' : 'cam_hall_1') : (c.st >= 3 ? 'cam_3' : 'cam_1');
      var box = c.which === 'tw' && c.st >= 3 ? BOX.cam_3 : null;
      body = frame(src, '2026-' + d + ' ' + L.S.clock.t + ':' + L.pad(new Date().getSeconds()), box) +
        '<div class="cam-sw"><button class="' + (c.which === 'tw' ? 'on' : '') + '" data-act="cam:which:tw">堂屋</button><button class="' + (c.which === 'ld' ? 'on' : '') + '" data-act="cam:which:ld">楼道</button></div>' +
        '<div class="cam-ctl"><button data-act="cam:talk"' + (c.talkOff ? ' class="dis"' : '') + '><i>🎙</i>对讲</button><button data-act="cam:shot"><i>◎</i>截图</button><button data-act="cam:recv"><i>▣</i>录像</button><button data-act="cam:ptz"><i>✥</i>云台</button></div>' +
        '<div class="cam-ai"><div class="h"><b>智能看护</b><span>AI 看护已开启 ›</span></div><div class="g"><div>人形检测<small>已开</small></div><div>家人识别<small>已开</small></div><div>移动追踪<small>已开</small></div><div>异响提醒<small>已开</small></div></div></div>' +
        '<div class="cam-evh">今天 · 堂屋的事件</div>' + EVENTS.slice().reverse().map(function(e){
          var bad = e.id === 'e0200' && L.hzSeen('H_CAM_LOOK');
          return '<div class="cam-ev' + (e.hot ? ' evhot' : '') + '" data-act="cam:pb:' + e.id + '"><div><b>' + esc(bad ? '文件已损坏' : e.x) + '</b><small>' + e.day + ' ' + e.t + (e.id === 'e0140' ? ' · 持续中' : '') + '</small></div><img src="' + IMG + e.img + '.jpg" alt=""></div>';
        }).join('');
    } else if(c.tab === 'rules'){
      body = '<div class="cam-rules"><h4>老屋看护须知</h4><div class="sm">沈槐妈妈写的，置顶在家庭共享的备注里</div><ol>' + L.CAM_RULES.map(function(r){ return '<li>' + esc(r) + '</li>'; }).join('') + '</ol></div>';
    } else if(c.tab === 'msg'){
      body = '<div class="cam-rules"><h4>消息</h4><p>· 沈槐 将设备「外婆家 · 堂屋」「外婆家 · 楼道」共享给了你。</p><p>· 沈槐：“我在医院陪外婆复查，今晚帮我看一眼家里。看护须知在“须知”那一栏，一定先看。”</p>' + (c.talkOff ? '<p>· 家庭管理员关闭了你的“对讲”权限。</p>' : '') + '<p style="margin-top:14px"><button class="cam-call" data-act="cam:gran">☎ 打电话问问外婆</button>　<button class="cam-call" data-act="call:sh">☎ 打给沈槐</button></p>' + (c.granMsg ? '<p>· 沈槐：“你给外婆打电话了？她手机在我这儿，一晚上都没响过啊。”</p>' : '') + '</div>';
    }
    return '<div class="view camapp">' + UI.sb('light') + '<div class="cam-top"><button class="back" data-act="home">‹</button><div><b>' + (c.which === 'ld' ? '楼道' : '堂屋') + '</b><small>在线 · 标清 96KB/s</small></div><span data-act="cam:tab:rules">须知</span></div>' +
      '<div class="scroll">' + body + '</div><div class="cam-tabs"><button class="' + (c.tab === 'live' ? 'on' : '') + '" data-act="cam:tab:live">实时</button><button data-act="cam:pb:e0200">回放</button><button class="' + (c.tab === 'msg' ? 'on' : '') + '" data-act="cam:tab:msg">消息</button><button class="' + (c.tab === 'rules' ? 'on' : '') + '" data-act="cam:tab:rules">须知</button></div>' + UI.homeBar(true) + '</div>';
  };
  V.cam.amb = function(){ return L.camOpen() ? 'room' : null; };
  V.cam.after = function(){ var c = camState(); if(L.camOpen() && !c.readMsg){ c.readMsg = 1; L.save(); } };
  X.cam = function(a){
    var c = camState(), k = a[0];
    if(k === 'tab'){ c.tab = a[1]; }
    else if(k === 'which'){
      var was = c.which; c.which = a[1];
      if(was === 'ld' && a[1] === 'tw' && c.saw112 && c.st < 3){ c.st = 3; L.hzMark('H_CAM_MOVE'); L.hid('h_cam_family'); L.cue('监控里传来一阵电流声', 3000); }
      if(a[1] === 'ld' && c.saw112){ c.st = Math.max(c.st, 2); if(was === 'tw') L.violate('cam_seek', 1200); }
      L.Audio.sfx('glitch');
    }
    else if(k === 'talk'){
      if(c.talkOff){ L.toast('对讲已被家庭管理员关闭'); return; }
      c.talkOff = true; L.hz('H_CAM_TALK'); L.violate('cam_talk', 2500); L.cue('对讲里没有外婆的声音。只有很轻的、念经一样的声音，一句接一句。', 5200);
    }
    else if(k === 'gran'){
      if(c.granMsg){ L.toast('外婆的手机：无人接听'); return; }
      c.granMsg = true; L.violate('cam_gran', 3800);
      L.Audio.clip('muyu', { gain: 0.6, lp: 1600, delay: 1.2 });
      L.viewer('cam_2', '电话通了。没有人说话。\n听筒里只有很轻的、帘子擦过木头的声音——和堂屋监控里的一样近。\n然后有人在那边，慢慢地，学着你的语气说：“喂？外婆？”', {});
    }
    else if(k === 'shot'){ L.toast('截图已保存到相册（看家 · 堂屋）'); }
    else if(k === 'recv'){ L.toast('云录像未开通'); }
    else if(k === 'ptz'){ L.toast('该型号不支持云台转动'); }
    else if(k === 'pb'){ playback(a[1]); return; }
    L.save(); UI.render();
  };
  function playback(id){
    var c = camState(), e = EVENTS.filter(function(x){ return x.id === id; })[0]; if(!e) return;
    if(id === 'e0112'){ c.saw112 = true; L.hid('h_cam_empty'); L.save(); L.viewer(e.img, e.day + ' ' + e.t + ' · 检测到移动\n供桌上的龛空了。帘子垂在地上。\n左边的门洞口，地上多了一个方方正正的东西。', { over: '<div class="cam-box" style="left:13%;top:66%;width:10%;height:24%"><span>未识别</span></div>' }); return; }
    if(id === 'e0140'){ c.saw112 = true; L.hid('h_cam_family'); L.save(); L.viewer(e.img, e.day + ' ' + e.t + ' · 检测到人形 · 家人：陈素琴\n画面里没有人。识别框框住的，是门洞口地上的那个龛。\n（看护须知第3条：相信画面，不要相信识别。）', { over: '<div class="cam-box" style="left:13%;top:66%;width:10%;height:24%"><span>家人：陈素琴 97%</span></div>' }); return; }
    if(id === 'e0200'){
      if(L.hzSeen('H_CAM_LOOK')){ L.viewer('cam_3', '02:00 · 异响提醒\n回放文件已损坏，只剩第一帧。'); return; }
      L.viewer('cam_3', '02:00 · 异响提醒（时长 00:15）\n龛在供桌右边，比刚才近了。龛底离地有一截，像是被几根细细的东西撑着。\n进度条还在往后走。看护须知第5条：凌晨两点的回放，不要看到最后。', {
        btns: '<button data-vw="stop">停止回放</button><button data-vw="last" class="bad">看到最后</button>',
        on: function(k, v){
          if(k === 'stop'){ v.parentNode.removeChild(v); L.toast('你关掉了回放。'); }
          if(k === 'last'){ v.parentNode.removeChild(v); L.violate('cam_last', 2600); L.hz('H_CAM_LOOK', { text: '最后一帧。\n祂就在镜头前面。帘子湿透了，贴在龛门上——贴着的地方微微鼓起来一块，像额头，像鼻梁。\n画面两边有几道发白的拖影，像手指，扒着龛框。\n识别框跳了出来：家人：陈素琴 99%。\n\n（外婆在医院。沈槐说，她今晚不在家。）', onEnd: function(){ L.hid('h_cam_family', true); UI.render(); } }); }
        } });
      return;
    }
    L.viewer(e.img, e.day + ' ' + e.t + ' · ' + e.x + '\n外婆慢慢走过画面。一切正常。');
  }

  // =====================================================================
  // 七、异常来电（第四章）：全部在游戏内模拟，不读取任何真实通讯录、麦克风、相册
  // =====================================================================
  L.momxScript = function(){
    return { name: '妈妈', incoming: true, lines: [
      ['o', '舟舟？睡了没？'], ['me', '还没。妈，这么晚了，怎么了？'], ['o', '没事，妈就是想问问，你那边冷不冷。'],
      ['o', '你那边冷不冷。'], ['n', '（听筒里有很轻的呼吸声。节奏和她说话对不上。）'], ['me', '……妈？'],
      ['o', '舟舟，开门。'], ['o', '舟舟，开门。舟舟，开门。'], ['n', '（两个声音叠在一起，其中一个慢了半拍。）'],
      ['n', '（背景里，有很规律的木鱼声。）'], ['o', '你那边冷不冷。'], ['n', '通话结束 00:47']], fx: 'H_CALL_END' };
  };
  L.callFx = function(fx, missed){
    if(fx !== 'H_CALL_END' || (L.S.flags && L.S.flags.momxDone)) return false;
    L.flag('momxDone', true); if(!missed) L.hid('h_call_bg', true);
    L.S.calls.push(missed ? { n: '妈妈', t: 'miss', at: L.now() } : { n: '妈妈', t: 'in', d: '00:47', at: L.now() });
    setTimeout(function(){
      L.S.sms.push({ from: '妈妈', x: '舟舟，刚才手机在包里，是不是误拨给你了？我九点就睡了，什么都没说啊。早点睡。', at: L.now() });
      UI.notify({ app: 'sms', title: '妈妈', text: '舟舟，刚才手机在包里，是不是误拨给你了？', go: ['sms'] }); L.save();
    }, 2500);
    setTimeout(function(){ L.addPhoto('p_unknown'); L.hid('h_photo', true); L.save(); }, 6500);
    return true;
  };
  L.EV.H_CALL_END = function(){ L.callFx('H_CALL_END'); };
  L.onFire = function(id){
    if(id === 'E_CH4' && !L.flag('momxQueued')){
      L.flag('momxQueued', true);
      var tries = 0;
      var ring = function(){
        if(L.flag('momxDone')) return;
        var c = UI.cur(), busy = L.paused || (c && (c.v === 'call' || c.v === 'inter')) || document.getElementById('modal') || L.$('#viewer') || L.$('#hz') || (L.SH && L.SH.st) || typing();
        if(busy){ if(++tries < 60) setTimeout(ring, 8000); return; }
        L.hz('H_CALL'); UI.incoming('momx');
      };
      setTimeout(ring, L.settings.fast ? 12000 : 40000);
      setTimeout(function(){ UI.notify({ app: 'cam', title: '看家', text: '沈槐 将设备「外婆家 · 堂屋」共享给了你', go: ['cam'] }); }, 4000);
    }
  };

  // =====================================================================
  // 八、调查记录（备忘录）：当前目标 / 线索 / 未看文件 / 矛盾 / 可去的地点 / 异常记录 / 声音记录
  // =====================================================================
  var SCENE_NAME = { gate: '小区入口', guard: '保安室', board: '公告栏', gym: '健身器材区', green: '绿化带', pond: '莲花池', office: '物业办公室', clinic: '卫生室', sanitation: '环卫处', dgate: 'D栋入口', d: 'D栋楼道', under: '楼梯间北侧', shrine: '莲下旧祠' };
  L.investigation = function(){
    var out = [], guide = L.settings.hintsEnabled || L.S.showGuide;
    var goal = (UI.stickyText ? UI.stickyText() : '') || '（暂时没有明确的下一步。可以翻翻线索册，或者等等消息。）';
    out.push('【当前调查目标】' + (guide ? '\n' + goal : '\n（游戏提示已关闭。需要时可点下方“显示调查方向”。）'));
    var ev = Object.keys(L.S.evid);
    out.push('【已获得的线索】' + ev.length + ' / ' + Object.keys(D.EVID).length + '\n' + ev.slice(-6).reverse().map(function(id){ return '· ' + D.EVID[id].t; }).join('\n'));
    var seen = (L.S.inner && L.S.inner.seen) || {}, miss = [];
    Object.keys(D.EVID).forEach(function(id){ var e = D.EVID[id]; if(L.S.evid[id] || !e.go) return; var r = e.go[1] || '', m = r.match(/^\/s\/(\w+)/); if(e.go[0] === 'inner' && m && seen[m[1]]) miss.push('· ' + e.t + '（' + (SCENE_NAME[m[1]] || m[1]) + '）'); });
    out.push('【去过但还没看的重要文件】\n' + (guide ? (miss.slice(0, 6).join('\n') || '（暂无）') : '（游戏提示已关闭）'));
    var inv = Object.keys((L.S.inner && L.S.inner.notes) || {});
    out.push('【已经发现的矛盾】\n' + (inv.map(function(k){ return '· ' + D.INV[k]; }).join('\n') || '（在社区公告里点击可疑的地方，会记在这里）'));
    var places = Object.keys(SCENE_NAME).filter(function(k){ return !seen[k]; }).map(function(k){ return SCENE_NAME[k]; });
    out.push('【还没去过的地点】\n' + (guide ? (places.join('、') || '（都去过了）') : '（游戏提示已关闭）'));
    var h = L.S.hid || {};
    out.push('【异常记录】' + Object.keys(h).length + ' / 12\n' + Object.keys(L.HID).filter(function(k){ return h[k]; }).map(function(k){ return '· ' + L.HID[k][0] + '\n　' + L.HID[k][1]; }).join('\n'));
    var hz = L.S.hz || {};
    var hzl = Object.keys(hz).filter(function(k){ return L.HZ[k]; }).map(function(k){ return '· ' + L.HZ[k].scene + '：' + L.HZ[k].clue; });
    if(hzl.length) out.push('【经历过的异常事件】\n' + hzl.join('\n'));
    out.push('【声音记录】（字幕关闭时也会记在这里）\n' + ((L.S.cues || []).slice(-10).reverse().map(function(x){ return '· ' + x; }).join('\n') || '（暂无）'));
    return out.join('\n\n');
  };
  D.NOTES.n_log = { t: '调查记录', b: function(){ return L.investigation(); } };
  X.hintopen = function(a){ if(L.INNER) L.INNER.showHint = a[0]; L.BR.keepScroll = true; UI.render(); if(L.SH && L.SH.st) L.SH.render(); };
  X.showguide = function(){ L.S.showGuide = !L.S.showGuide; L.save(); UI.render(); };

  // 相册里的来源不明照片
  D.PHOTOS.p_unknown = { t: '来源不明', d: '10-25 03:12', loc: '西塘新村 · 你住的那栋楼的楼道', src: IMG + 'photo_unknown.jpg' };
})();
