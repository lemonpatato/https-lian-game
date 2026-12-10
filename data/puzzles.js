/* 《莲》谜题（含标准答案与三级提示）与剧情事件。开发者攻略见 docs/04_莲_完整剧情与解谜标准答案.md */
L.DATA = L.DATA || {};
(function(D){
  'use strict';
  function ui(){ return L.UI && !L.QUIET; }

  // ============ 谜题 ============
  D.PUZ = {
    P01: { ch: 'ch1', n: '被忽略的一小时', where: '内层游戏 → 健身器材区 → 维修查询终端', answer: '0500',
      clues: '社区公告第一条（居民禁用21:00—05:00，内层公告栏）；健身区检修告示（21:00—06:00）',
      avail: function(){ return L.fired('E_MORNING'); },
      h: ['两份规定的结束时间并不相同。', '居民可以开始使用器材的时候，工作人员是否已经结束检查？', '早上5点。输入 0500。'],
      ok: function(v){ var n = L.norm(v); return n === '0500' || n === '500' || n === '05:00'.replace(':', ''); } },
    P02: { ch: 'ch1', n: '周末门禁', where: '内层游戏 → 小区入口（周六19:40）', answer: 'B 联系门口保安，在游戏内进行登记',
      clues: '社区公告第四条：周六日晚六点至早上10点大门关闭；出入口临时通告',
      avail: function(){ return L.fired('E_NOTICE_READ'); },
      h: ['先确认现在是星期几、几点。', '周末的封闭时间和工作日不一样，从晚上六点开始。', '选B：联系门口保安登记，在保安室留宿。'] },
    P03: { ch: 'ch1', n: '谁是真正的保安', where: '内层游戏 → 莲花池（完成谜题05后）', answer: '第二名：佩戴墨镜、编号07与当日值班表一致',
      clues: '社区公告第三条（保安戴墨镜）；保安室当日值班表（07马立当白班，19号已离职）',
      avail: function(){ return L.solved('P05'); },
      h: ['不要只根据人物的自我介绍判断。', '除了墨镜，还有一份值班记录——它贴在保安室墙上。', '选佩戴墨镜、且编号与当日值班表一致的人：第二名（07号）。'] },
    P04: { ch: 'ch1', n: '消失的电话号码', where: '内层游戏 → 环卫处 → 门边内线电话', answer: '014-2703-5（可输入01427035）',
      clues: '旧版环卫宣传单（区号014，环卫处门口）；物业通讯录（环卫处2703，物业办公室）；损坏的维修登记卡（校验位5，谜题01奖励）',
      avail: function(){ return L.fired('E_MORNING'); },
      h: ['号码由三部分组成：3位区号、4位内线、1位校验位。', '区号在环卫宣传单上，内线在物业通讯录里，校验位在维修登记卡上。', '014-2703-5，输入 01427035。'],
      ok: function(v){ return L.norm(v) === '01427035'; } },
    P05: { ch: 'ch1', n: '池塘里的东西', where: '内层游戏 → 莲花池', answer: '选中水下的蜘蛛状轮廓 → 闭眼 → 等待30秒直到鲤鱼打挺',
      clues: '社区公告第三条', avail: function(){ return L.fired('E_MORNING'); },
      h: ['公告第三条对池塘里出现的东西有专门的处理方法。', '先找出不属于“鲤鱼和莲花”的东西，再照公告做。', '点选水下的蜘蛛状轮廓，按“闭眼”，等满30秒、听见鲤鱼打挺再睁眼。'] },
    P06: { ch: 'ch1', n: 'D栋的时间告示', where: '内层游戏 → D栋入口', answer: '写着09:30开放的入口告示（正确应为09:40）',
      clues: 'D栋入口告示（09:30开放）；D栋楼道维修记录（09:20—09:40）；物业内部文件（维修全部结束后才开放）',
      avail: function(){ return L.fired('E_MORNING'); },
      h: ['三份文件说的是同一件事：D栋入口什么时候开放。', '维修几点结束？入口应该在维修结束之前还是之后开放？', '入口告示写09:30，但维修09:40才结束。异常的是入口告示，正确时间是09:40。'] },
    P07: { ch: 'ch3', n: '无法发送的群消息', where: '手机 → 聊聊 → 西塘新村业主群 → 点击未发出的消息', answer: '原来的档案（接受：旧档案、原始档案、原档案）',
      clues: '何姨21:46的回复“管理处的老档案里有”；附件照片；消息草稿', avail: function(){ return L.fired('E_MORNING3'); },
      h: ['看看这条消息发出前后，群里其他人在说什么。', '小刘问“原来的”是哪个，何姨回答了。', '何姨说“管理处的老档案里有”。答案：原来的档案。'],
      ok: function(v){ var n = L.norm(v); return /(原来的|原始|旧的|旧|原|老)档案/.test(n) || n === '档案'; } },
    P08: { ch: 'ch3', n: '第五条规则', where: '手机 → 备忘录 →“第五条？”', answer: '顺序A—B—C；来源：居民自行添加（D栋 何 2011.4）；声音来源：床头的平板',
      clues: '碎片A：相册10/22楼道照片；碎片B：猫眼界面“看看门缝下面”；碎片C：沈槐发来的外婆的本子', avail: function(){ return L.fired('E_VOICE'); },
      h: ['三块碎片分别在：自己拍的楼道照片、门缝下、沈槐发来的照片。', '一句完整的规则从“如果您听见”开始，到“请先确认声音的来源”结束。拼好后看看纸条的署名。', '顺序A—B—C。署名是手写的“D栋 何 2011.4”，没有公章——是居民自行添加的。声音来自床头的平板。'] },
    P09: { ch: 'ch4', n: '旧照片的时间矛盾', where: '浏览器 → 地方志资料库 → 照片1978-042', answer: '照片标注年份“1978”与背景中D栋（1980年建成）矛盾',
      clues: '照片1978-042（背景有“D”字楼）；B-112建设用地说明或社区公告（1980年建成）', avail: function(){ return L.fired('E_CH4'); },
      h: ['仔细看照片背景里有什么。', '背景里的楼侧面写着“D”。D栋是哪一年建成的？', '选择“照片标注年份：1978”与“D栋建成：1980年”，标记为矛盾。'] },
    P10: { ch: 'ch4', n: '被抹去的神名', where: '浏览器 → 地方志资料库 → 管理员权限（档案索引名）', answer: '莲下旧祠',
      clues: '四份档案边缘残字与流水号：1978-042(0108)莲、G-001(0150)下、A-017(0233)旧、B-112(0391)祠', avail: function(){ return L.fired('E_CH4'); },
      h: ['每份档案的边角都残留着一个字。', '按“流水号”从小到大排列这四个字。', '0108莲、0150下、0233旧、0391祠：莲下旧祠。'],
      ok: function(v){ return L.norm(v) === '莲下旧祠'; } },
    P11: { ch: 'ch5', n: '究竟是谁背叛了祂', where: '内层游戏 → 第五章 → 旧祠神龛前', answer: '先选结论：至少一部分人借神灵之名谋私，但并非所有参与者都出于恶意；再放证据：甲-017供奉登记（异常指令）＋陈素琴日记（伪造）＋土地变更记录（获利）',
      clues: 'H01、H04、H05（地方志资料库）', avail: function(){ return L.flag('underOpen'); },
      h: ['需要三类证据：神灵“说了什么”、谁写的、谁得了好处。', '供奉登记第5页的“莲下示”是谁记录的？日记怎么说？土地后来归了谁？', '结论选“至少一部分人借神灵之名谋取私利，但并非所有人都出于恶意”；证据选甲-017供奉登记、陈素琴日记、土地使用变更记录。'] },
    P12: { ch: 'ch6', n: '游戏真正的结束条件', where: '内层游戏 → 最后一份档案', answer: '1—2—3—4—5—6（精怪诞生→庇佑→供奉→篡改旨意→背叛与变化→小区建立）',
      clues: '全部历史证据', avail: function(){ return L.fired('E_FINAL_OPEN'); },
      h: ['先有祂，后有人的供奉。', '“篡改旨意”必须发生在“供奉形成”之后、“背叛”之前；小区是最后建的。', '顺序：未知精怪诞生 → 居民获得庇佑 → 地方供奉形成 → 部分人篡改旨意 → 神灵遭背叛并变化 → 仁民小区建立。'] }
  };
  D.PUZ_ORDER = ['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08', 'P09', 'P10', 'P11', 'P12'];
  D.TIMELINE_EVENTS = ['未知精怪诞生', '居民获得庇佑', '地方供奉形成', '部分人篡改神灵的旨意', '神灵遭遇背叛并逐渐发生变化', '仁民小区建立并延续异常管理体系'];

  L.solve = function(id){
    var p = L.puz(id); if(p.ok) return false;
    p.ok = true; p.at = L.now();
    L.log('solve', id);
    L.fire('E_' + id);
    return true;
  };

  // ============ 剧情事件 ============
  var E = L.EV;
  E.E_BOOT = function(){
    L.setClock('10-17', '21:36', 62);
    D.ALBUM_START.forEach(function(p){ L.addPhoto(p, true); });
    L.S.newPh = {};
    ['xt_h', 'w_xt', 'mom_h', 'cls_h', 'food_h', 'sub_h', 'sh_h1', 'sh_h2', 'sh_invite'].forEach(function(n){ L.chatNow(n); });
    L.thread('sh').unread = 3; L.thread('food').unread = 1;
    L.S.sms = [{ from: '106 9821 0014', at: '10-17 18:00', x: '【仁民物业】温馨提示：本周末起执行门禁时间：周六日18:00—次日10:00，请业主相互转告。' },
               { from: '10690', at: '10-16 09:00', x: '【仁民市图书馆】您借阅的《仁民市地方志·民俗卷》将于10月18日到期，请按时归还。' }];
    L.S.calls = [{ n: '妈妈', at: '10-14 19:02', t: 'out', d: '12分钟' }, { n: '公司-陈姐', at: '10-16 10:20', t: 'in', d: '3分钟' }];
    L.S.locknotes = ['sh', 'food', 'cal'];
  };
  E.E_LINK = function(){ if(!L.S.first) L.S.first = L.now(); };
  E.E_CH1 = function(){ L.S.ch = 'ch1'; L.S.inner.time = 'SAT 19:40'; if(!L.S.first) L.S.first = L.now(); };
  E.E_NOTICE_READ = function(){ L.S.inner.tasks.t1 = 1; L.addEvid('R00'); };
  E.E_P02 = function(){
    L.S.inner.time = 'SAT 19:52'; L.addEvid('T03');
    if(ui()) setTimeout(function(){ L.chat('sh_c1a', 2500); }, 4000); else L.chat('sh_c1a');
  };
  E.E_MORNING = function(){ L.S.inner.time = 'SUN 10:00'; L.addNote('n_task'); };
  E.E_REGISTER = function(){ L.S.inner.tasks.t2 = 1; L.addEvid('R01'); };
  E.E_P01 = function(){ L.addEvid('R07'); L.addEvid('X02'); L.addEvid('L03'); };
  E.E_P04 = function(){ L.addEvid('R03'); L.addEvid('L04'); };
  E.E_P05 = function(){ L.addEvid('X01'); L.S.inner.time = 'SUN 17:46'; if(ui()) setTimeout(function(){ L.chat('sh_c1b', 2000); }, 9000); else L.chat('sh_c1b'); };
  E.E_P03 = function(){ L.addEvid('P_ML'); };
  E.E_CLINIC = function(){ L.addEvid('R04'); };
  E.E_P06 = function(){ L.addEvid('I04'); };
  E.E_CH2 = function(){
    L.S.ch = 'ch2'; L.S.inner.time = 'SUN 23:58'; L.S.inner.tasks.t3 = 1;
    L.addEvid('R09');
    L.setClock('10-17', '23:47', 41);
    L.chatNow('sh_c2');
  };
  E.E_CH2_SLEEP = function(){ L.flag('sleepReady', true); };
  E.E_WEEK = function(){
    ['w_mom1', 'w_sub3', 'w_cls', 'w_sh', 'w_mom2'].forEach(function(n){ L.chatNow(n); });
    L.thread('cls').unread += 5; L.thread('sub').unread += 1; L.thread('sh').unread += 4; L.thread('mom').unread += 1;
    L.addPhoto('p_stair', true); L.addPhoto('p_yard', true);
    L.S.sms.push({ from: '106 9821 0014', at: '10-24 18:00', x: '【仁民物业】尊敬的住户：周六日晚上六点至早上10点大门关闭。如家人在此期间回家，请不要开门。留宿登记查询：wy.renmin-life.com' });
    L.S.calls.unshift({ n: '0141-2709（保安室）', at: '10-24 19:23', t: 'miss' });
    L.flag('sleepReady', false);
    L.fire('E_CH3');
  };
  E.E_CH3 = function(){
    L.S.ch = 'ch3'; L.setClock('10-24', '23:14', 18);
    L.chatNow('mom_fake'); L.thread('mom').unread = 1;
    L.chatNow('xt_c3'); L.thread('xt').unread += 10;
    L.chatNow('sh_c3pre');
    L.S.locknotes = ['lianc', 'peep', 'mom', 'sms'];
    L.addEvid('X03', true);
  };
  E.E_PEEP = function(){ L.addEvid('X04'); L.addMin(0, '23:15'); };
  E.E_MOMCALL = function(){ L.addMin(0, '23:16'); L.addEvid('X05'); L.S.calls.unshift({ n: '妈妈', at: L.now(), t: 'out', d: '1分48秒' }); L.addMin(2); };
  E.E_DOOR_OPEN = function(){ L.S.choice.doorOpened = (L.S.choice.doorOpened || 0) + 1; };
  E.E_DOOR_NO = function(){ L.S.choice.door = 'no'; L.addMin(11, '23:29'); };
  E.E_VOICE = function(){ L.chat('sh_c3voice', 3000); L.addNote('n_five'); L.chatNow('mom_voice'); L.thread('mom').unread += 1; };
  E.E_FRAG_C = function(){ L.flag('fragCready', true); };
  E.E_FRAG_B = function(){ L.addMin(1); L.S.phd = L.S.phd || {}; L.S.phd.p_notepaper = L.S.clock.d + ' ' + L.S.clock.t; L.addPhoto('p_notepaper', true); L.flag('fragB', true); };
  E.E_P08 = function(){ L.addEvid('X06'); };
  E.E_VOICE_SRC = function(){ L.addMin(3, '23:52'); };
  E.E_MORNING3 = function(){
    L.setClock('10-25', '10:40', 76);
    L.chatNow('mom_morning'); L.thread('mom').unread += 4;
    if(!L.thread('xt').msgs.some(function(m){ return m.draft; })) L.chatNow('xt_c3');
    L.thread('xt').unread = Math.max(L.thread('xt').unread, 1);
    L.chatNow('sh_c4'); L.thread('sh').unread += 1;
    L.S.locknotes = ['mom', 'xt', 'sh'];
  };
  E.E_P07 = function(){ L.addEvid('P_HE'); L.S.br.bm.push({ t: '仁民市地方志资料库（旧版）', u: 'rmdfz-archive.net/old/' }); L.fire('E_CH4'); };
  E.E_CH4 = function(){ L.S.ch = 'ch4'; L.setClock('10-25', '23:40', 40); L.chat('sh_cam', 6000); };
  E.E_WY_OPEN = function(){ L.chat('wy_1', 800); };
  E.E_ZJ_HINT = function(){ L.flag('zjHint', true); L.addEvid('P_ZJ', true); };
  E.E_ZJ_LIE = function(){ L.flag('zjLie', true); };
  E.E_P09 = function(){ L.addEvid('I06'); };
  E.E_P10 = function(){ L.fire('E_CH5'); };
  E.E_CH5 = function(){ L.S.ch = 'ch5'; L.setClock('10-26', '01:26', 9); L.addEvid('R12'); L.addEvid('H05'); L.addEvid('P_CS'); };
  E.E_DIARY = function(){
    L.addEvid('H04');
    L.setClock('10-28', '02:50', 31);
    L.chatNow('sh_c5'); L.thread('sh').unread += 1;
    L.chat('n07_1', 4000);
    L.S.sms.push({ from: '莲', at: '10-28 02:49', x: '《莲》第五章 · 野佛 已开放。点击继续：lian-game.renmin.site' });
    L.chatNow('sh_c5q');
    L.flag('ch5Open', true);
    L.S.locknotes = ['lian', 'sh'];
    L.thread('sub').msgs.push({ f: 'sub', k: 'art', id: 'a4', ts: '10-28 11:00' }); L.thread('sub').unread += 1;
  };
  E.E_NOREMEMBER = function(){ L.addPhoto('p_noremember'); L.addPhoto('p_1978', true); L.addEvid('X07', true); };
  E.E_UNDER = function(){ L.flag('underOpen', true); };
  E.E_P11 = function(){ L.flag('artChanged', true); };
  E.E_VISION = function(){ L.flag('seenForm4', true); };
  E.E_CH6 = function(){
    L.S.ch = 'ch6'; L.setClock('10-31', '21:02', 54); L.S.locknotes = ['lianc'];
    L.S.q.push({ op: 'call', id: 'sh6' });
  };
  E.E_CH6_TALK = function(){ L.chat('sh_c6', 1500); };
  E.E_FINAL_OPEN = function(){ L.flag('finalOpen', true); };
  E.E_P12 = function(){};
  function ending(k){
    L.S.choice.end = k; L.flag('calm', true);
    L.setClock('10-31', '23:50', 33);
    L.chat('sh_end' + k, 3000);
    L.flag('sleepReady2', true);
  }
  E.E_END_A = function(){ ending('A'); L.S.forumPosted = true; };
  E.E_END_B = function(){ ending('B'); };
  E.E_END_C = function(){ ending('C'); };
  E.E_EPI = function(){
    L.S.ch = 'epilogue'; L.setClock('11-01', '06:58', 100);
    L.flag('sleepReady2', false);
    L.S.done = '11月01日 06:52';
    L.chatNow('mom_epi'); L.thread('mom').unread += 1;
    L.S.br.hist.push({ u: 'lian-game.renmin.site/save', t: '莲 · 游玩记录', at: '11-01 06:52' });
    L.S.locknotes = ['mom', 'weather'];
    L.S.br.last = 'lian-game.renmin.site/save';
    if(L.BR){ L.BR.hist = []; L.BR.idx = -1; }
    L.chat('sh_epi' + (L.S.choice.end || 'C'), 9000);
  };

  // ============ 开发者跳转节点 ============
  D.JUMPS = [
    { id: 'prologue', n: '序章 · 重逢（锁屏）', steps: ['E_BOOT'] },
    { id: 'ch1', n: '第一章 · 进入小区', steps: ['E_BOOT', 'E_CH1', 'E_NOTICE_READ'], route: '/s/gate' },
    { id: 'ch1m', n: '第一章 · 周日上午（可自由探索）', steps: ['E_BOOT', 'E_CH1', 'E_NOTICE_READ', 'P02', 'E_MORNING', 'E_REGISTER'], route: '/map' },
    { id: 'ch2', n: '第二章 · 尚未开放', steps: ['E_BOOT', 'E_CH1', 'E_NOTICE_READ', 'P02', 'E_MORNING', 'E_REGISTER', 'P01', 'P04', 'P05', 'P03', 'E_CLINIC', 'P06', 'E_CH2'], route: '/end1' },
    { id: 'ch3', n: '第三章 · 请勿开门', steps: ['@ch2', 'sh_c2c', 'E_WEEK'] },
    { id: 'ch3b', n: '第三章 · 屋里的声音（第五条）', steps: ['@ch3', 'E_PEEP', 'E_MOMCALL', 'E_DOOR_NO', 'E_VOICE', 'E_FRAG_B', 'E_FRAG_C', '+fragA'] },
    { id: 'ch3c', n: '第三章 · 业主群（谜题07）', steps: ['@ch3b', 'P08', 'E_VOICE_SRC', 'E_MORNING3'] },
    { id: 'ch4', n: '第四章 · 被遗忘的地方', steps: ['@ch3c', 'P07'], br: 'rmdfz-archive.net/old/' },
    { id: 'ch5', n: '第五章 · 野佛', steps: ['@ch4', 'E_ZJ_HINT', '#H01', '#H02', '#I05', '#R08', '#H03', 'P09', 'P10', 'E_DIARY', 'E_NOREMEMBER'], route: '/chapters' },
    { id: 'ch6', n: '第六章 · 莲生', steps: ['@ch5', 'E_UNDER', 'P11', 'E_VISION', 'E_CH6', 'E_FINAL_OPEN'], route: '/final' },
    { id: 'endA', n: '结局A · 公开真实历史 → 终章', steps: ['@ch6', 'P12', 'E_END_A', 'E_EPI'] },
    { id: 'endB', n: '结局B · 保留原始记录 → 终章', steps: ['@ch6', 'P12', 'E_END_B', 'E_EPI'] },
    { id: 'endC', n: '结局C · 结束关联 → 终章', steps: ['@ch6', 'P12', 'E_END_C', 'E_EPI'] }
  ];
  L.runSteps = function(steps){
    steps.forEach(function(s){
      if(s[0] === '@'){ var j = D.JUMPS.filter(function(x){ return x.id === s.slice(1); })[0]; L.runSteps(j.steps); }
      else if(s[0] === '#') L.addEvid(s.slice(1), true);
      else if(s[0] === '+') L.S.flags[s.slice(1)] = true;
      else if(/^P\d\d$/.test(s)) L.solve(s);
      else if(D.CHAT[s]) L.chatNow(s);
      else L.fire(s);
    });
  };
  L.jump = function(id){
    var j = D.JUMPS.filter(function(x){ return x.id === id; })[0]; if(!j) return;
    L.QUIET = true; L.reset();
    L.runSteps(j.steps);
    // 跳转时立即投递全部排队消息
    var guard = 0;
    while(L.S.q.length && guard++ < 500){ var it = L.S.q.shift();
      if(it.op === 'opt') L.setOpt(L.thread(D.CHAT[it.id].th), it.id);
      else if(it.op === 'fx') L.fire(it.id);
      else if(it.op === 'node') L.chatNow(it.id);
      else if(it.op === 'call') {}
      else { it.msg.ts = L.now(); L.thread(it.th).msgs.push(it.msg); }
    }
    if(j.route) L.S.inner.route = j.route;
    L.S.devJump = { route: j.route || null, br: j.br || null };
    L.QUIET = false; L.save();
  };
})(L.DATA);
