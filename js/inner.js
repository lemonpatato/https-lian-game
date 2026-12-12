/* 《莲》第二层：主人公正在游玩的网页游戏 lian-game.renmin.site */
(function(){
  'use strict';
  var D = L.DATA, A = L.ART, esc = L.esc, UI = L.UI, BR = L.BR;
  var HOST = 'lian-game.renmin.site';
  var IN = L.INNER = { msg: null };
  IN.go = function(route){ IN.msg = null; BR.go(HOST + route); };
  // 规则、存档、章节选择、介绍、游玩记录、单份文件——这些“工具页”不算剧情进度，不记为“继续游戏”的位置
  IN.isTool = function(path){ return path === '/' || /^\/(save|load|chapters|about|rules)$/.test(path) || /^\/doc\//.test(path); };
  IN.resume = function(){ return HOST + (I().route && !IN.isTool(I().route) ? I().route : (L.fired('E_MORNING') ? '/map' : '/notice')); };
  function I(){ return L.S.inner; }
  function day(){ return /^SUN/.test(I().time) && I().time >= 'SUN 08' && I().time < 'SUN 17'; }

  // ---------- 框架 ----------
  function frame(title, body, opt){
    opt = opt || {};
    var nav = opt.nonav ? '' : '<div class="lgnav">' +
      '<button data-act="sheet:evid"><i>▤</i>线索册</button><button data-act="inner:route:/rules"><i>☰</i>规则</button>' +
      (L.fired('E_MORNING') || L.S.ch !== 'ch1' ? '<button data-act="inner:route:/map"><i>⌖</i>地图</button>' : '') +
      '<button data-act="inner:route:/load"><i>⎙</i>存档</button><button data-act="sheet:hint"><i>?</i>提示</button></div>';
    var hdr = opt.nohead ? '' : '<div class="lghead"><button class="bk" data-act="' + (opt.back || 'brb') + '">‹ 返回</button><span class="t">' + esc(title) + '</span><span class="tm">' + esc(I().time) + '</span></div>' + IN.cdBar();
    return '<div class="lg vhs" style="min-height:100%;display:flex;flex-direction:column">' + hdr + '<div style="flex:1">' + body + '</div>' + nav + '</div>';
  }
  IN.frame = frame;
  // 《莲》给玩家的目标与威胁：每个周六午夜之前读懂规则。倒计时走的是你手机上的时间
  IN.cdOn = function(){ return L.S.ch !== 'prologue' && L.S.ch !== 'epilogue' && !L.S.choice.end; };
  IN.cdBar = function(){
    if(!IN.cdOn()) return '';
    var c = L.toSatMidnight(), urgent = c.min <= 180;
    return '<div class="lgcd' + (urgent ? ' urgent' : '') + '"><span>距周六午夜</span><b>' + esc(c.text) + '</b><span class="g">' + esc(L.S.ch === 'ch1' ? '在那之前读懂这里的规则' : L.S.ch === 'ch6' ? '这是最后一个周六' : '上一位402住户没能做到') + '</span></div>';
  };
  function say(text, spk){ return '<div class="say">' + (spk ? '<span class="spk">' + esc(spk) + '</span>' : '') + text + '</div>'; }

  // ---------- 场景 ----------
  var SAY = {
    gate_sign: '小区的招牌。“仁民小区”四个字是新漆的，红得发亮。',
    gate_road: '栏杆后面是小区的主路。路面是湿的，倒映着路灯。',
    guard_monitor: 'CAM-02 · 莲花池。水面很平。有那么一瞬间，画面里的莲花好像朝镜头转了一下。',
    guard_glass: '桌上摆着一盒备用墨镜，标签写着“夜班也戴”。',
    board_cat: '寻猫启事：橘猫，名叫“团团”，9月27日夜里在池塘附近走失。照片上的猫眼睛很亮。',
    gym_equip: '单杠、漫步机、扭腰器。漫步机的踏板轻轻晃着，周围没有人，也没有风。',
    gym_path: '一条碎石小路通向莲花池。路边的砖缝里长着青苔。',
    green_sign: '“爱护绿植”。牌子下面的草地上，有一小块草是黑的，像被烧过。',
    green_pile: '剪下的枝叶堆在墙角，等着送回池塘边。',
    pond_koi: '鲤鱼慢慢游着。它们的眼睛不聚焦——公告是这么说的。可有一条，一直停在你脚边。',
    pond_lotus: '莲花开得很好。十月了，还开着。',
    pond_moss: '石头上全是青苔，很滑。',
    pond_ref: '水面倒映着D栋。四楼有一扇窗亮着。',
    office_pc: '电脑屏幕上开着一份文档：《2003年公告修订说明》。\n“一、删去第五条，以免引起新业主恐慌。\n二、健身区开放时间由早六时提前至早五时，配合二期楼盘“晨练小区”宣传。”\n修订人：周建民（物业经理）。',
    office_cab: '档案柜上了锁。最下面一层贴着标签：“1980—2003 管理处旧档（已移交地方志）”。',
    clinic_cab: '一排蓝色药瓶。标签：复合维生素B＋安神成分，卫生室自配。',
    clinic_bed: '病床拉着帘子。帘子后面没有人，床单上有一片潮湿的印子。',
    sani_door: '门锁着。门上贴着：“池塘异常请拨内线。”',
    sani_cart: '垃圾车边上放着几个黑色袋子，扎得很紧。',
    d_light: '声控灯闪了一下，两下，三下。你想起D栋的告示，站着没动。灯亮了。',
    d_door: '402。你在游戏里的新家。门上用透明胶贴着一张纸条。',
    under_locked: '铁门锁着。门缝里有水声，很慢，像有人在下面舀水。',
    abc: '这不是你住的楼。窗户都拉着帘子。',
    shrine_niche: '木龛前挂着一道帘子，绛色，旧得发黑。\n帘子后面好像有东西。你听见很轻的、木头受潮时那种咯吱声。',
    shrine_burner: '香灰是新的。有人最近来过。',
    shrine_plate: '供桌上的木牌，字被人用刀刮掉了，只剩一个“下”字的半边。'
  };
  var SC = {};
  SC.gate = { t: '小区入口', amb: 'wind',
    bg: function(){ var f = I().time.indexOf('SAT') === 0 ? 'f-dusk' : 'f-day'; return '<img class="bg ' + f + '" src="assets/img/gate.jpg">'; },
    hs: function(){ return [
      { x: 0, y: 48, w: 6, h: 18, l: '公告栏', a: 'inner:go:board' },
      { x: 10, y: 49, w: 14, h: 12, l: '招牌', a: 'inner:say:gate_sign' },
      { x: 32, y: 44, w: 18, h: 22, l: '保安亭', a: L.solved('P02') ? 'inner:go:guard' : 'inner:route:/p/P02' },
      { x: 68, y: 55, w: 8, h: 14, l: '临时通告', a: 'inner:doc:R06' },
      { x: 50, y: 56, w: 14, h: 14, l: '进入小区', a: L.solved('P02') ? (L.fired('E_MORNING') ? 'inner:route:/map' : 'inner:go:guard') : 'inner:route:/p/P02' }
    ]; },
    text: function(){ return L.solved('P02') ? (L.fired('E_MORNING') ? '大门开着。保安亭里的人朝你点了点头。他戴着墨镜。' : '保安让你在亭子里等到早上。') : '周六 19:40。你拖着行李箱站在小区门口。\n栏杆放下了，保安亭亮着灯。今天是你搬进仁民小区的日子。'; } };
  function ph(n){ return '<img class="bg" src="assets/scene/' + n + '.jpg" alt="">'; }
  SC.guard = { t: '保安室', amb: 'room', bg: function(){ return ph(L.fired('E_MORNING') ? 'pl_guard' : 'pl_guard_n'); },
    hs: function(){ return [
      { x: 39, y: 42, w: 10, h: 14, l: '值班表', a: 'inner:doc:T02' },
      { x: 66, y: 51, w: 9, h: 12, l: '工作守则', a: 'inner:doc:R02' },
      { x: 85, y: 43, w: 10, h: 14, l: '留宿登记表', a: 'inner:doc:T03' },
      { x: 69, y: 15, w: 6, h: 8, l: '监控', a: 'inner:say:guard_monitor' },
      { x: 43, y: 58, w: 11, h: 8, l: '墨镜', a: 'inner:say:guard_glass' },
      { x: 50, y: 42, w: 7, h: 15, l: '保安', a: 'inner:fn:guardTalk' }
    ]; },
    text: function(){ return L.fired('E_MORNING') ? '白天的保安室。07号马立坐在窗边，墨镜反着光。' : '夜班保安（墨镜，03号）给你倒了杯热水：“新来的？登记了就行。今晚在这凑合一宿，明早十点开门。”\n墙上贴着明天的值班表。桌上摊着留宿登记本。'; },
    extra: function(){ return L.fired('E_MORNING') ? '' : '<div class="lgacts"><button class="pri" data-act="inner:fn:morning">在保安室等到早上十点</button></div>'; } };
  SC.board = { t: '社区公告栏', amb: 'wind', bg: function(){ return ph('pl_board'); },
    hs: function(){ return [{ x: 16, y: 19, w: 18, h: 45, l: '社区公告', a: 'inner:route:/notice' }, { x: 1, y: 21, w: 12, h: 24, l: '临时通告', a: 'inner:doc:R06' }, { x: 63, y: 20, w: 8, h: 15, l: '寻猫启事', a: 'inner:say:board_cat' }]; },
    text: function(){ return '公告栏的玻璃上有一层水汽。最大的那张，是社区公告。'; } };
  SC.gym = { t: '健身器材区', amb: 'wind', bg: function(){ return ph('pl_gym'); },
    hs: function(){ return [
      { x: 0, y: 25, w: 5, h: 22, l: '居民公告', a: 'inner:route:/notice' },
      { x: 87, y: 23, w: 7, h: 12, l: '检修告示', a: 'inner:doc:T01' },
      { x: 0, y: 48, w: 6, h: 13, l: '维修查询终端', a: 'inner:route:/p/P01' },
      { x: 24, y: 52, w: 48, h: 40, l: '器材', a: 'inner:say:gym_equip' },
      { x: 52, y: 14, w: 24, h: 16, l: '通往池塘', a: 'inner:go:pond' }
    ]; }, text: function(){ return '健身器材刷着新漆。器材区边上立着两块牌子，一块是居民公告，一块是检修告示。角落里有一台维修查询终端。'; } };
  SC.green = { t: '绿化带', amb: 'wind', bg: function(){ return ph(L.S.choice.p02c ? 'pl_green_n' : 'pl_green'); },
    hs: function(){ return [{ x: 53, y: 65, w: 9, h: 8, l: '爱护绿植', a: 'inner:say:green_sign' }, { x: 64, y: 72, w: 22, h: 12, l: '枝叶堆', a: 'inner:say:green_pile' }]; },
    text: function(){ return L.S.choice.p02c ? '你昨晚踩过的那片草，已经完全黑了。周围的草叶朝那一块微微弯着，像在看。' : '一排树，一片草。很安静。'; } };
  SC.pond = { t: '莲花池', amb: 'water', bg: function(){
      var wound = L.solved('P05') ? '<div class="ov" style="background:radial-gradient(ellipse 2.2% 1.2% at 48% 80%,rgba(70,8,6,.75),rgba(70,8,6,0));mix-blend-mode:multiply"></div>' : '';
      var v = (I().visits && I().visits.pond) || 1, src = day() ? 'assets/img/pond.jpg' : 'assets/scene/' + (v >= 2 && !L.solved('P05') ? 'pond_2' : 'pond_1') + '.jpg';
      return '<img class="bg ' + (day() ? 'f-pondday' : '') + '" src="' + src + '">' + wound; },
    hs: function(){ var h = [
      { x: 42, y: 74, w: 10, h: 20, l: '鲤鱼', a: 'inner:fn:koi' },
      { x: 12, y: 47, w: 18, h: 18, l: '莲花', a: 'inner:say:pond_lotus' },
      { x: 0, y: 84, w: 25, h: 16, l: '青苔', a: 'inner:say:pond_moss' },
      { x: 60, y: 62, w: 26, h: 20, l: '倒影', a: 'inner:say:pond_ref' }];
      if(!L.solved('P05')) h.push({ x: 30, y: 52, w: 26, h: 20, l: '水下……', a: 'inner:route:/p/P05' });
      if(((I().visits && I().visits.pond) || 1) >= 2) h.push({ x: 56, y: 44, w: 14, h: 12, l: '水下的暗影', a: 'inner:fn:pondZoom' });
      // 谜题03 的入口不能被“水下的暗影”顶掉：第二次来池塘时也要在（否则存档会卡死在这里）
      if(!L.solved('P03')) h.push({ x: 70, y: 20, w: 28, h: 30, l: '有人走过来', a: 'inner:route:/p/P03' });
      return h; },
    text: function(){ return L.solved('P05') ? (L.solved('P03') ? '池塘恢复了平静。那条红鲤背上的伤口，在水下一闪一闪。' : '你站在池边。你觉得鲤鱼和莲花，都在看着你。\n小路那头，有人朝你走过来。') : '池塘里只有鲤鱼和莲花。\n可是水面下，好像有什么东西的影子。'; } };
  SC.office = { t: '物业管理办公室', amb: 'room', bg: function(){ return ph('pl_office'); },
    hs: function(){ var h = [{ x: 46, y: 44, w: 22, h: 20, l: '前台', a: 'inner:fn:register' }, { x: 38, y: 44, w: 7, h: 7, l: '电脑', a: 'inner:fn:officePc' }, { x: 89, y: 50, w: 11, h: 21, l: '档案柜', a: 'inner:say:office_cab' }];
      if(L.fired('E_REGISTER')){ h.push({ x: 0, y: 5, w: 13, h: 44, l: '物业通讯录', a: 'inner:doc:L01' }); h.push({ x: 17, y: 33, w: 6, h: 11, l: '内部文件', a: 'inner:doc:T05' }); }
      return h; },
    text: function(){ return L.fired('E_REGISTER') ? '前台的姑娘把门禁卡递给你：“登记好了。门口展板上是内线通讯录，门上贴的是我们的内部文件，你要看就看。”' : '服务大厅里一个人也没有，灯开着，地砖亮得能照出人影。你在前台按了一下铃。\n里屋的门开了，出来一个年轻姑娘：“新居民？先登记吧。”'; } };
  SC.clinic = { t: '社区卫生室', amb: 'room', bg: function(){ return ph('pl_clinic'); },
    hs: function(){ var h = [{ x: 70, y: 63, w: 11, h: 32, l: '药柜', a: 'inner:say:clinic_cab' }, { x: 2, y: 57, w: 28, h: 38, l: '病床', a: 'inner:say:clinic_bed' }, { x: 49, y: 75, w: 8, h: 20, l: '陈医生', a: 'inner:fn:doctor' }];
      if(L.solved('P03')) h.push({ x: 61, y: 37, w: 9, h: 15, l: '内部规定', a: 'inner:doc:R04' });
      return h; },
    text: function(){ return L.solved('P03') ? (L.S.choice.pill ? '陈医生在写病历。' : '马立把你送到门口就走了。陈医生抬起头，从抽屉里拿出血压计：“坐。先量个血压。”') : '一个七十出头的老医生在写东西，头发全白了，手很稳。她头也不抬：“没事别往这儿跑。”'; } };
  SC.sanitation = { t: '环卫处', amb: 'wind', bg: function(){ return ph('pl_sanitation'); },
    hs: function(){ return [{ x: 42, y: 51, w: 7, h: 14, l: '宣传单', a: 'inner:doc:L02' }, { x: 37, y: 63, w: 6, h: 8, l: '内线电话', a: 'inner:route:/p/P04' }, { x: 27, y: 62, w: 10, h: 26, l: '门', a: L.solved('P04') ? 'inner:route:/hw' : 'inner:say:sani_door' }, { x: 70, y: 53, w: 22, h: 36, l: '垃圾车', a: 'inner:say:sani_cart' }]; },
    text: function(){ return L.solved('P04') ? '门开了一条缝。里面的电脑亮着，屏幕上是环卫处的内部网页。' : '环卫处的门锁着。门边墙上有一部内线电话，旁边插着几张旧宣传单。'; } };
  SC.dgate = { t: 'D栋入口', amb: 'wind', bg: function(){ return ph('pl_dgate'); },
    hs: function(){ return L.solved('P06') ? [{ x: 44, y: 52, w: 14, h: 15, l: '进入D栋', a: 'inner:go:d' }, { x: 29, y: 40, w: 8, h: 10, l: '入口告示', a: 'inner:route:/doc/I04' }, { x: 42, y: 40, w: 7, h: 10, l: '维修记录', a: 'inner:doc:T04' }, { x: 53, y: 40, w: 8, h: 10, l: '内部文件', a: 'inner:doc:T05' }] : [{ x: 28, y: 39, w: 34, h: 12, l: '三份告示', a: 'inner:route:/p/P06' }, { x: 44, y: 52, w: 14, h: 15, l: '入口', a: 'inner:route:/p/P06' }]; },
    text: function(){ return L.solved('P06') ? '你把被改过的告示拍了下来。入口开着。' : 'D栋门口贴着三份告示，说的都是同一件事：入口什么时候开放。'; } };
  SC.d = { t: 'D栋楼道', amb: 'hall', bg: function(){ return '<img class="bg" src="assets/scene/stair_1.jpg">'; },
    hs: function(){ return [{ x: 30, y: 33, w: 6, h: 14, l: '楼梯拐角', a: 'inner:fn:stair' }, { x: 41, y: 8, w: 5, h: 52, l: '402', a: 'inner:fn:door402' }, { x: 2, y: 30, w: 11, h: 30, l: '信箱', a: 'inner:doc:R11' }, { x: 58, y: 26, w: 12, h: 18, l: '告示', a: 'inner:doc:R05' }, { x: 34, y: 12, w: 6, h: 9, l: '声控灯', a: 'inner:fn:light' }, { x: 14.5, y: 6, w: 6, h: 60, l: '楼梯间北侧（铁栅门）', a: 'inner:go:under' }]; },
    text: function(){ return '绿色墙裙，水泥地，尽头有一扇门。声控灯一盏一盏亮过去。\n这条走廊，和你现实里住的那栋楼，很像。'; } };
  SC.under = { t: '地下区域', amb: 'deep', bg: function(){ return ph(L.flag('underOpen') ? 'pl_under_open' : 'pl_under'); },
    hs: function(){ return [{ x: 55, y: 44, w: 11, h: 20, l: '铁门', a: 'inner:fn:ironDoor' }, { x: 24, y: 47, w: 10, h: 14, l: '半张公告', a: 'inner:doc:R09' }, { x: 70, y: 8, w: 22, h: 22, l: '墙角', a: 'inner:fn:silk' }]; },
    text: function(){ return L.flag('underOpen') ? '铁门开着。台阶往下延伸，有很淡的香火味。' : '楼梯间北侧的铁门。门上贴着半张旧公告，下半张被撕掉了。'; } };
  ['a', 'b', 'c'].forEach(function(k){ SC[k] = { t: k.toUpperCase() + '栋', amb: 'wind', bg: function(){ return ph('pl_' + k); }, hs: function(){ return []; }, text: function(){ return SAY.abc; } }; });
  SC.shrine = { t: '莲下旧祠', amb: 'deep', bg: function(){
      return '<img class="bg" src="assets/scene/' + (L.solved('P11') ? 'shrine_2' : 'shrine_1') + '.jpg">'; },
    hs: function(){ return [{ x: 40, y: 8, w: 19, h: 28, l: '神龛', a: 'inner:say:shrine_niche' }, { x: 64, y: 54, w: 14, h: 12, l: '香炉', a: 'inner:say:shrine_burner' }, { x: 33, y: 84, w: 33, h: 10, l: '木牌', a: 'inner:say:shrine_plate' }, { x: 2, y: 22, w: 14, h: 30, l: '墙上的旧照片', a: 'inner:fn:oldPhoto' }, { x: 20, y: 65, w: 60, h: 18, l: '供桌', a: L.solved('P11') ? 'inner:route:/vision' : 'inner:route:/p/P11' }]; },
    text: function(){ return L.solved('P11') ? '木龛的帘子拉开了一半。里面是黑的。\n你不敢往里看。可你知道，祂在看你。' : '这不是游戏的美术。这是一间真的、被砌在墙里的旧祠。\n供桌上空着三个位置，像在等你把什么放上去。'; } };

  // ---------- 场景渲染 ----------
  function sceneHTML(id){
    var s = SC[id]; if(!s) return null;
    if(!I().seen[id]) I().seen[id] = L.now();
    var hs = s.hs().map(function(h){ return '<div class="hs" style="left:' + h.x + '%;top:' + h.y + '%;width:' + h.w + '%;height:' + h.h + '%" data-act="' + h.a + '"><span class="lb">' + esc(h.l) + '</span></div>'; }).join('');
    var exits = '';
    if(L.fired('E_MORNING') && id !== 'guard' || (id === 'guard' && L.fired('E_MORNING'))) exits = '<div class="exits"><button data-act="inner:route:/map">小区地图</button>' + (id === 'gym' ? '<button data-act="inner:go:pond">莲花池</button>' : '') + (id === 'd' ? '<button data-act="inner:go:under">楼梯间北侧</button>' : '') + (id === 'under' || id === 'shrine' ? '<button data-act="inner:go:d">回D栋楼道</button>' : '') + '</div>';
    if(id === 'shrine') exits = '<div class="exits"><button data-act="inner:go:under">回到台阶上</button></div>';
    var txt = IN.msg || s.text();
    return frame(s.t, '<div class="scene" id="scene"><div class="tag">' + esc(I().time) + '</div>' + s.bg() + hs + '</div>' +
      '<div style="display:flex;justify-content:space-between;padding:6px 14px 0;font-size:calc(11.5px*var(--fs));color:#6e6658;font-family:var(--sans)"><span>点击画面中的可疑之处调查</span><span data-act="inner:showhs" style="cursor:pointer;color:#a59c8c">［显示可调查点］</span></div>' +
      '<div style="padding-top:8px">' + say(esc(txt)) + '</div>' + (s.extra ? s.extra() : '') + exits);
  }

  // ---------- 谜题页 ----------
  var PG = {};
  PG.P02 = function(){
    var c = IN.p02;
    var out = { a: '你掏出手机刷了刷门禁码，栏杆纹丝不动。\n身后有人说：“新来的？”你回头，身后没有人。\n栏杆上贴着一张纸：周六日18:00后封闭。',
      c: '你拎着箱子跨进绿化带。脚下的草发出细碎的声音。\n你低头——被你踩过的那一片，正在卷曲、发黑。\n保安亭的灯，朝你这边转了过来。你退了回去。',
      d: '一个男人走过来，说他就住在里面，可以带你进去。他刷了卡，栏杆抬起来。\n他走在前面，一直没有回头。你注意到他的鞋是湿的，每一步都在地上留下水印。\n走到莲花池边，他停下了。\n——你眼前一黑。再睁眼，你仍然站在大门外。时间是19:40。' };
    var body = say('周六，19:40。你要从小区外进入小区。\n栏杆放下了，保安亭亮着灯。一个陌生男人站在不远处，看着你。', '小区入口') +
      '<div class="choices" style="margin-top:10px"><button data-act="p02:a"><b>A</b>从正门直接进入</button><button data-act="p02:b"><b>B</b>联系门口保安，进行登记</button><button data-act="p02:c"><b>C</b>尝试从绿化带绕进去</button><button data-act="p02:d"><b>D</b>跟着一个自称住在这里的人进去</button></div>' +
      (c ? '<div class="fb no" style="white-space:pre-line">' + esc(out[c]) + '</div><div class="lgnote" style="padding:0 14px">（你回到了大门外。可以重新选择，也可以先去公告栏看看规则。）</div>' : '') + L.hintBar('P02');
    return frame('第一章 · 周末门禁', '<div class="scene"><img class="bg f-dusk" src="assets/img/gate.jpg"></div>' + body);
  };
  PG.P01 = function(){
    var P = L.puz('P01'), haveA = L.hasEvid('R00'), haveB = L.hasEvid('T01');
    var cards = '<div class="clues"><div class="clue a"><div class="l">线索 · 居民公告 第一条</div><div class="d">居民禁止使用健身器材</div><div class="v">' + (haveA ? '21:00 — 05:00' : '？') + '</div></div><div class="clue b"><div class="l">线索 · 工作人员检修告示</div><div class="d">不定时检查维修器材</div><div class="v">' + (haveB ? '21:00 — 06:00' : '？') + '</div></div></div>';
    if(!haveB) cards += '<div class="lgnote" style="padding:0 14px">（你还没看过器材区的检修告示。）</div>';
    var box = P.ok ? '<div class="fb ok">查询成功：05:00—06:00 时段维修记录（共5条）。居民以为可以开始晨练的那一小时，工作人员还在“检修”。</div>' + L.renderDoc('R07') + '<div style="margin:0 12px"><div class="lgnote" style="margin:6px 0">附件：健身区监控截图</div>' + A.ph.monitor() + '</div>' + L.renderDoc('L03') :
      '<div class="qbox"><h3>仁民物业 · 器材维修记录查询</h3><p>按起始时间查询（四位数字，如 2100）</p><p style="font-size:calc(12px*var(--fs));color:#8f877a;margin-top:6px">你看着这两张告示。也许某一段时间里，存在本不该存在的维修记录？</p><div class="qin"><input id="pin" maxlength="5" inputmode="numeric" placeholder="－－－－"><button data-act="pcheck:P01">查询</button></div></div>' + fb('P01') + L.hintBar('P01');
    return frame('健身器材区 · 维修查询', cards + box);
  };
  PG.P03 = function(){
    var sel = IN.p03sel;
    var info = ['自称保安，穿制服，<b>没戴墨镜</b>。笑着说：“跟我来，我带你去卫生室。”', '穿制服，<b>戴墨镜</b>，胸前编号<b>07</b>。站在原地，没有说话。', '<b>戴墨镜</b>，胸前编号<b>19</b>。说：“你看到了吧？跟我走。”'];
    var body = say('你觉得鲤鱼和莲花在看着你。公告说：立刻寻找附近巡逻的保安。\n小路上，同时走来了三个自称保安的人。') +
      '<div class="cards3">' + [1, 2, 3].map(function(n){ return '<div class="cd' + (sel === n ? ' sel' : '') + '" data-act="p03sel:' + n + '">' + '<img src="assets/scene/p03_' + n + '.jpg" alt="" style="width:100%;display:block">' + '<b>第' + ['一', '二', '三'][n - 1] + '名</b><div style="padding:0 4px;text-align:left">' + info[n - 1] + '</div></div>'; }).join('') + '</div>' +
      (L.hasEvid('T02') ? '<div class="lgnote" style="padding:4px 14px">你记得保安室墙上的值班表。<a data-act="inner:doc:T02" style="color:#d8bf86;text-decoration:underline;cursor:pointer">（再看一眼）</a></div>' : '<div class="lgnote" style="padding:4px 14px">保安室墙上应该有一份值班表……你没仔细看过。</div>') +
      (sel ? '<div class="lgacts"><button class="pri" data-act="p03go">跟第' + ['一', '二', '三'][sel - 1] + '名走</button></div>' : '') + fb('P03') + L.hintBar('P03');
    return frame('莲花池 · 谁是真正的保安', body);
  };
  PG.P04 = function(){
    var P = L.puz('P04'), num = IN.p04 || '';
    if(P.ok) return frame('环卫处 · 内线电话', say('电话接通了。听筒里先是一阵水声，然后一个沙哑的声音说：“环卫处。……门给你开了，自己看吧。”') + '<div class="lgacts"><button class="pri" data-act="inner:route:/hw">进入环卫处内部网页</button></div>');
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    return frame('环卫处 · 内线电话', '<div class="qbox"><h3>内线电话</h3><p>公告上的号码被涂黑：014-████5。<br>号码格式：区号（3位）—内线（4位）—校验位（1位）。</p><div style="font-family:var(--mono);font-size:calc(30px*var(--fs));text-align:center;letter-spacing:4px;color:#f0e7d3;min-height:40px">' + esc(num.replace(/^(\d{3})(\d{0,4})(\d?)$/, function(m, a, b, c){ return a + (b ? '-' + b : '') + (c ? '-' + c : ''); })) + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">' + keys.map(function(k){ return '<button class="lgbtn sm" style="margin:0;letter-spacing:0" data-act="p04k:' + k + '">' + k + '</button>'; }).join('') + '</div><div class="lgacts" style="padding:10px 0 0"><button data-act="p04k:del">删除</button><button class="pri" data-act="p04call">拨打</button></div></div>' + fb('P04') + L.hintBar('P04') + '<div style="font-size:calc(10.5px*var(--fs));color:#4d473e;text-align:center;padding:4px 0 10px">注：游戏中出现的电话号码均为虚构</div>');
  };
  PG.P05 = function(){
    var sel = IN.p05sel, P = L.puz('P05');
    var items = { spider: '水下的轮廓', koi: '鲤鱼', lotus: '莲花', moss: '青苔', stone: '石头', ref: '倒影' };
    var spider = '';
    var ring = sel ? '<div style="position:absolute;border:1.5px dashed #e8dcc0;border-radius:50%;' + ({ spider: 'left:28%;top:52%;width:26%;height:26%', koi: 'left:40%;top:74%;width:14%;height:20%', lotus: 'left:12%;top:47%;width:18%;height:18%', moss: 'left:0;top:82%;width:22%;height:18%', stone: 'left:70%;top:40%;width:22%;height:22%', ref: 'left:58%;top:62%;width:28%;height:20%' }[sel]) + '"><span style="position:absolute;right:-6px;top:-22px;background:#000;color:#e8dcc0;font-size:calc(11px*var(--fs));padding:1px 6px;white-space:nowrap;font-family:var(--sans)">已选中：' + items[sel] + '</span></div>' : '';
    var hs = [['spider', 28, 52, 26, 26], ['koi', 40, 74, 14, 20], ['lotus', 12, 47, 18, 18], ['moss', 0, 82, 22, 18], ['stone', 70, 40, 22, 22], ['ref', 58, 62, 28, 20]].map(function(h){ return '<div class="hs" style="left:' + h[1] + '%;top:' + h[2] + '%;width:' + h[3] + '%;height:' + h[4] + '%" data-act="p05sel:' + h[0] + '"></div>'; }).join('');
    var txt = IN.msg || (sel === 'spider' ? '池塘里只有鲤鱼和莲花。可是水面下，有什么东西的腿，慢慢张开了。' : sel ? { koi: '鲤鱼。它们游得很慢，像在等什么。', lotus: '莲花。没有眼睛。', moss: '青苔。很滑，别靠太近。', stone: '覆满青苔的石头。', ref: '水面倒映着D栋。' }[sel] : '仔细看看池塘。哪一样东西，不属于“鲤鱼和莲花”？');
    return frame('莲花池', '<div class="scene" id="scene"><div class="tag">PLAY ▶</div><img class="bg" src="assets/scene/' + (IN.p05closer ? 'pond_p05b' : 'pond_p05a') + '.jpg">' + spider + ring + hs + '</div>' +
      '<div style="padding-top:8px">' + say(esc(txt)) + '</div><div class="lgcue" style="padding:4px 16px">【文字提示】水下传来细碎的、像指甲刮过石头的声音。</div>' +
      '<div class="lgacts"><button class="pri" data-act="p05eyes">闭眼</button><button data-act="p05look">再看一眼</button><button data-act="p05leave">离开</button></div>' + fb('P05') + L.hintBar('P05'));
  };
  PG.P06 = function(){
    if(!L.hasEvid('T04')) setTimeout(function(){ L.addEvid('T04'); }, 300);
    var haveT5 = L.hasEvid('T05');
    var notes = [
      ['a', '入口告示', '本楼入口 上午 <b>09:30</b> 恢复开放', '贴在门上，打印的'],
      ['b', '楼道维修记录', '10-18 楼道声控灯线路检修 <b>09:20—09:40</b>', '贴在门边，维修班'],
      ['c', '物业内部文件', haveT5 ? '入口<b>仅在维修全部结束后</b>恢复开放，不得提前' : '（你还没有拿到这份文件——在物业办公室）', '物业，2003年']
    ];
    return frame('D栋入口 · 三份告示', say('三份告示，说的都是同一件事。\n其中一份，有问题。') + '<div class="choices">' + notes.map(function(n){ return '<button data-act="p06:' + n[0] + '"' + (n[0] === 'c' && !haveT5 ? ' style="opacity:.6"' : '') + '><b>' + n[1] + '</b><br>' + n[2] + '<br><span style="font-size:calc(12px*var(--fs));color:#8f877a">' + n[3] + '</span></button>'; }).join('') + '</div><div class="lgnote" style="padding:4px 14px">选择存在异常的那一份。</div>' + fb('P06') + L.hintBar('P06'));
  };
  PG.P11 = function(){
    var pool = ['H01', 'H02', 'H03', 'H04', 'H05', 'R08', 'R12', 'I05', 'L04'].filter(L.hasEvid);
    var sel = IN.p11 || [];
    var concl = ['所有参与者都出于贪婪，背叛了祂', '至少一部分人借神灵的名义谋取私利，但并非所有参与者都出于恶意', '神灵确实主动要求改变供奉方式，人们只是照做'];
    var conclHTML = '<div class="lgnote" style="padding:6px 14px 4px">先想清楚：你认为是谁背叛了祂？</div><div class="choices">' + concl.map(function(t, i){ return '<button data-act="p11c:' + i + '" style="' + (IN.p11c === i ? 'border-color:#d8bf86;background:#2a241b' : '') + '">' + (IN.p11c === i ? '● ' : '○ ') + t + '</button>'; }).join('') + '</div>';
    var body = say('供桌上空着三个位置。\n你听见一个很轻的声音，像是从水底传上来的：“是……谁？”') + conclHTML +
      '<div class="lgnote" style="padding:10px 14px 6px">再选三份能支撑这个结论的证据，放到供桌上：</div><div class="choices">' + pool.map(function(id){ var on = sel.indexOf(id) >= 0; return '<button data-act="p11t:' + id + '" style="' + (on ? 'border-color:#d8bf86;background:#2a241b' : '') + '">' + (on ? '☑ ' : '☐ ') + esc(D.EVID[id].t) + '</button>'; }).join('') + '</div>' +
      (function(){ var need = { H01: ['甲-017 供奉登记', 'rmdfz-archive.net/old/view.asp?id=A-017'], H04: ['陈素琴日记', 'rmdfz-archive.net/old/admin.asp?v=diary'], H05: ['土地使用变更记录', 'rmdfz-archive.net/old/admin.asp?v=H05'] }, miss = Object.keys(need).filter(function(k){ return !L.hasEvid(k); });
        return miss.length ? '<div class="lgnote" style="padding:0 14px">（你掌握的历史证据还不够。还没看过：' + miss.map(function(k){ return '<a data-act="brgo:' + need[k][1] + '" style="color:#d8bf86;text-decoration:underline">' + need[k][0] + '</a>'; }).join('、') + '。点名字直接去看，看完按“返回”回来。）</div>' : ''; })() +
      '<div class="lgacts"><button class="pri" data-act="p11go">放上供桌</button></div>' + fb('P11') + L.hintBar('P11');
    return frame('莲下旧祠 · 供桌', body);
  };
  PG.P12 = function(){
    var ev = D.TIMELINE_EVENTS, sel = IN.p12 || [], order = [3, 0, 5, 2, 4, 1];
    if(L.solved('P12')) return choicePage();
    return frame('最后一份档案', say('最后一份档案是空的。只有六张卡片，散在纸上。\n“把祂的事，从头说一遍。”') +
      '<div class="order"><div class="slots">' + [0, 1, 2, 3, 4, 5].map(function(i){ return '<div class="slot2" data-act="p12un:' + i + '"><i>' + (i + 1) + '</i>' + (sel[i] != null ? esc(ev[sel[i]]) : '<span style="color:#555">（空）</span>') + '</div>'; }).join('') + '</div><div class="pool">' +
      order.map(function(i){ return '<button data-act="p12pick:' + i + '"' + (sel.indexOf(i) >= 0 ? ' disabled' : '') + '>' + esc(ev[i]) + '</button>'; }).join('') + '</div></div>' +
      (sel.length ? '<div class="lgacts">' + (sel.length === 6 ? '<button class="pri" data-act="p12go">确认顺序</button>' : '') + '<button data-act="p12clr">清空</button></div>' : '') + fb('P12') + L.hintBar('P12'));
  };
  function choicePage(){
    return frame('最后一份档案', say('档案补全了。\n纸的最下面，留着一行空白，像在等你写下怎么处理这些资料。') +
      '<div class="choices"><button data-act="ending:A"><b>A</b>公开真实历史<br><span style="font-size:calc(12.5px*var(--fs));color:#a59c8c">把全部资料整理发到西塘论坛和地方志留言板，让所有人都知道林巧莲、旧祠和1978年。</span></button>' +
      '<button data-act="ending:B"><b>B</b>保留原始记录，阻止错误传播<br><span style="font-size:calc(12.5px*var(--fs));color:#a59c8c">把被改过的档案恢复原样，更正林巧莲的户籍，把1980年的公告还给公告栏。不公开日记。</span></button>' +
      '<button data-act="ending:C"><b>C</b>结束你与这个游戏之间的关联<br><span style="font-size:calc(12.5px*var(--fs));color:#a59c8c">只在自己的备忘录里写下她的名字。然后删除存档，关掉这个网页。</span></button></div>' +
      '');
  }

  function fb(id){ var f = IN.fb && IN.fb[id]; return f ? '<div class="fb ' + (f.ok ? 'ok' : 'no') + '" style="white-space:pre-line">' + esc(f.t) + '</div>' : ''; }
  IN.setFb = function(id, t, ok){ IN.fb = IN.fb || {}; IN.fb[id] = { t: t, ok: ok }; };

  // ---------- 页面路由 ----------
  var ROUTES = {};
  ROUTES['/'] = function(){
    var started = L.S.ch !== 'prologue';
    var b = '<div class="lg-title"><div class="rec"><span>PLAY ▶</span><span class="r">REC</span></div><div class="lotus">' + A.lotusLogo() + '</div><h1>莲</h1><div class="sub">仁民小区 · 新居民入住指南</div>' +
      '<button class="lgbtn hi" data-act="inner:start">' + (started ? '继续游戏' : '开始游戏') + '</button><button class="lgbtn" data-act="inner:route:/chapters">章节选择</button><button class="lgbtn" data-act="inner:route:/load">读取存档</button><button class="lgbtn" data-act="inner:route:/about">游戏介绍</button>' +
      '<div class="lgcd" style="margin:14px 0 0;justify-content:center"><span>每个周六的午夜之前，读懂这里的规则。</span></div>' + (IN.cdOn() ? '<div class="lgcd urgent" style="margin:6px 0 0;justify-content:center"><span>距周六午夜</span><b>' + esc(L.toSatMidnight().text) + '</b></div>' : '') +
      '<div class="foot">首章免费体验 · 后续章节陆续开放<br>建议佩戴耳机 · 无音频时将显示文字提示</div>' +
      '<div class="tc"><span>00:00:' + L.pad(Object.keys(L.S.evid).length % 60) + ':08</span><span>SP 1980.10.17</span></div></div>';
    return { html: '<div class="lg vhs" style="min-height:100%">' + b + '</div>' };
  };
  ROUTES['/intro'] = function(){
    var c = L.toSatMidnight();
    return { html: frame('新居民须知 · 附页', '<div class="lgbody"><div class="paper white" style="margin:4px 0 14px;color:#222"><p class="ni">欢迎入住仁民小区 <b>D栋402</b>。</p><p class="ni">上一位402的住户，入住第九天就搬走了。退房时，他在这页须知的背面写了一行字：</p><p class="ni hw" style="font-size:calc(17px*var(--fs));color:#22305c;margin:10px 0">“周六晚上，有人用我妈的声音叫我开门。”</p><p class="ni" style="font-size:calc(12.5px*var(--fs));color:#8a7f68">（字迹到最后越写越歪，像是写的时候，有人在旁边看着。）</p></div>' +
      '<p class="lgp">这个游戏只有一个目标：</p><p class="lgp" style="color:#e9dfc8;font-size:calc(18px*var(--fs));letter-spacing:1px">在每个周六的午夜之前，读懂这里的规则。</p>' +
      '<p class="lgp">右上角的倒计时，用的是你现在的时间。<br>距离这个周六的午夜，还有 <b style="color:#e0715f">' + esc(c.text) + '</b>。</p>' +
      '<button class="lgbtn hi" style="width:100%" data-act="inner:route:/notice">阅读社区公告</button></div>', { nonav: true }) };
  };
  ROUTES['/about'] = function(){
    return { html: frame('游戏介绍', '<div class="lgbody"><p class="lgp">你是刚刚搬进仁民小区D栋402的新居民。</p><p class="lgp">请在每个周六的午夜之前，读懂这里的规则。规则会保护你——如果你读懂了它们。</p><p class="lgp">上一位402的住户，没能做到。</p><p>· 点击场景中的可疑之处进行调查；获得的线索会进入「线索册」。<br>· 每道谜题都有三级免费提示，使用提示不影响剧情。<br>· 游戏会自动存档。<br>· 本游戏所有地点、人物、信仰均为虚构，请勿在现实中模仿任何规则。</p><p style="color:#6e6658;font-size:calc(12px*var(--fs))">莲_开发组 · v0.9（首章体验版）</p></div>', { nonav: true }) };
  };
  ROUTES['/chapters'] = function(){
    // 试玩反馈：未开放的章节一律只显示“第N章 · 尚未开放”，开放后才显示标题。
    // 第五章开放后，第二到四章会“自己”变成已完成——那是许一舟在现实里过完的那几个晚上。
    var o = L.flag('ch5Open');
    var lived = function(n, t, d){ return o ? ['第' + n + '章 · ' + t, false, '已完成 · ' + d, null, true] : ['第' + n + '章 · 尚未开放', false, '敬请期待', null]; };
    var rows = [
      ['第一章 · 仁民小区', true, L.S.ch === 'ch1' ? '进行中' : (L.fired('E_CH2') ? '已完成' : '未开始'), '/' ],
      lived('二', '敲门之前', '10月17日 23:47'), lived('三', '请勿开门', '10月24日 23:14'), lived('四', '被遗忘的地方', '10月25日 23:40'),
      [o ? '第五章 · 野佛' : '第五章 · 尚未开放', o, o ? (L.solved('P11') ? '已完成' : '可游玩（未发布？）') : '敬请期待', '/s/under'],
      [L.flag('finalOpen') ? '第六章 · 莲生' : '第六章 · 尚未开放', L.flag('finalOpen'), L.flag('finalOpen') ? (L.solved('P12') ? '已完成' : '可游玩') : '敬请期待', '/final']
    ];
    return { html: frame('章节选择', '<div style="padding:10px 14px">' + rows.map(function(r){ return '<div class="svc" ' + (r[1] ? 'data-act="inner:chap:' + r[3] + '"' : 'style="' + (r[4] ? 'opacity:.75;cursor:default;border-color:#4a1d18' : 'opacity:.4;cursor:default') + '"') + '><div class="ic" style="background:' + (r[1] ? '#3b1d1a' : r[4] ? '#2a0f0c' : '#222') + '">' + (r[1] ? '▶' : r[4] ? '✓' : '🔒') + '</div><div><b>' + esc(r[0]) + '</b><div' + (r[4] ? ' style="color:#c0675b"' : '') + '>' + esc(r[2]) + '</div></div></div>'; }).join('') + (o ? '<p class="lgnote" style="margin-top:10px">第二、三、四章，你一次也没有在这个网页里点开过。<br>可它们显示“已完成”，时间和你手机里那几个晚上一分不差。</p>' : '') + '</div>') };
  };
  ROUTES['/load'] = function(){
    var ch = { prologue: '尚未开始', ch1: '第一章 · ' + I().time, ch2: '第一章 · 已完成', ch3: '第一章 · 已完成', ch4: '第一章 · 已完成' }[L.S.ch] || '第五章 · 野佛';
    return { html: frame('存档', '<div style="padding:12px 14px"><div class="lgnote">本游戏自动存档。（真实玩家的手动存档请使用页面右上角「存档」。）</div>' +
      '<div class="svc" data-act="inner:start"><div class="ic" style="background:#3b1d1a">⎙</div><div><b>自动存档</b><div>' + esc(ch) + ' · 已收集线索 ' + Object.keys(L.S.evid).length + '</div></div></div>' +
      '<div class="svc" style="opacity:.4"><div class="ic" style="background:#222">⎙</div><div><b>存档 2</b><div>空</div></div></div>' +
      '<div class="svc" data-act="inner:route:/save"><div class="ic" style="background:#222">◷</div><div><b>游玩记录</b><div>查看进度</div></div></div></div>') };
  };
  ROUTES['/notice'] = function(){
    var read = L.fired('E_NOTICE_READ');
    return { html: frame('第一章 · 仁民小区', L.renderDoc('R00') + '<div class="lgnote" style="padding:6px 16px">' + (read ? '社区公告（原版）可在「线索册」中随时查看。点击文中可疑之处可加入调查笔记。' : '点击文中被涂黑处、空白编号等可疑之处，可加入调查笔记。') + '</div>' +
      (read ? '' : '<button class="lgbtn" style="width:auto;margin:10px 14px 20px;display:block" data-act="inner:fn:noticeDone">我已阅读，进入小区</button>')) };
  };
  ROUTES['/map'] = function(){
    var t = I().tasks;
    var places = ['gym', 'green', 'pond', 'd', 'clinic', 'sanitation'], seen = places.filter(function(p){ return I().seen[p] || (p === 'd' && I().seen.dgate); }).length;
    var task = L.S.ch !== 'ch1' ? '<div class="task"><span class="tg">任务</span>第一章已完成。</div>' :
      '<div class="task"><span class="tg">任务</span>' + (!t.t2 ? '领取门禁卡：找到物业管理办公室，完成新居民登记。' : '熟悉小区环境，弄清这里的规则。') + '<div class="sub">' + (t.t1 ? '<b>✓ 阅读社区公告</b>' : '阅读社区公告') + ' · ' + (t.t2 ? '<b>✓ 新居民登记</b>' : '新居民登记') + ' · 熟悉环境 ' + seen + '/6 · 谜题 ' + ['P01', 'P02', 'P03', 'P04', 'P05', 'P06'].filter(L.solved).length + '/6</div></div>';
    var here = { gate: 'gate', guard: 'guard', board: 'board', gym: 'gym', green: 'green', pond: 'pond', office: 'office', clinic: 'clinic', sanitation: 'sanitation', d: 'd', dgate: 'd', under: 'under' }[I().last] || 'gate';
    return { html: frame('第一章 · 仁民小区', task + '<div class="map">' + A.map({ here: here, locked: { under: !(L.fired('E_P06')) && !L.flag('underOpen') }, seen: I().seen }) + '</div><div class="lgnote" style="padding:8px 14px">点击地图上的地点前往。</div>', { back: 'inner:route:/' }) };
  };
  ROUTES['/hw'] = function(){
    if(!L.solved('P04')) return { html: frame('环卫处', say('门锁着。')) };
    return { html: frame('环卫处内部网页', '<div style="background:#c8d3d6;color:#222;margin:10px 12px;padding:8px 10px;font-family:SimSun,serif;font-size:calc(13px*var(--fs));border:2px outset #ddd"><b>仁民物业 · 环卫处内网</b>　<span style="font-size:calc(11px*var(--fs))">（仅限内部）</span></div>' + L.renderDoc('R03') + L.renderDoc('L04') + '<div class="lgnote" style="padding:4px 16px 16px">“不属于池塘的东西”：一只旧布鞋。蛛丝。多出来的一条鲤鱼。</div>') };
  };
  ROUTES['/end1'] = function(){
    return { html: '<div class="lg" style="min-height:100%;padding:0 18px 30px"><div class="rec" style="padding:14px 0"><span>STOP ■</span><span></span></div>' +
      '<div style="text-align:center;margin-top:60px"><div style="font-size:calc(24px*var(--fs));letter-spacing:4px;color:#ece3cf;font-weight:700">本章节体验已结束。</div><div class="lgp" style="text-align:center;margin-top:16px">后续内容正在开发中。</div><div class="lgnote" style="margin-top:12px;font-size:calc(13.5px*var(--fs))">关注《莲》官方账号，获取后续更新。</div>' + (IN.cdOn() ? '<div class="lgcd urgent" style="margin:22px auto 0;justify-content:center;max-width:260px"><span>距周六午夜</span><b>' + esc(L.toSatMidnight().text) + '</b></div><div class="lgnote" style="font-size:calc(12px*var(--fs));margin-top:6px">游戏已经结束了。倒计时没有停。</div>' : '') + '</div>' +
      '<div class="prog" style="margin-top:40px"><div class="row"><span>第一章 · 仁民小区</span><span>100%</span></div><div class="bar"><i style="width:100%"></i></div><div class="row"><span>第二章 · 尚未开放</span><span>敬请期待</span></div><div class="bar"><i style="width:0"></i></div></div>' +
      '<div class="svc" data-act="open:chat:sub"><div class="ic" style="background:#07c160">▤</div><div><b>公众号 · 莲规则怪谈</b><div>开发日志 | 关于规则，以及我们的原则</div></div></div>' +
      '<div class="svc" data-act="open:post:y2"><div class="ic" style="background:#ef4b6b">▣</div><div><b>薯页 · @莲_开发组</b><div>无剧透线索预告：你注意到公告里的空白了吗？</div></div></div>' +
      '<button class="lgbtn" style="width:100%;margin-top:30px" data-act="home">返 回 手 机 桌 面</button></div>' };
  };
  ROUTES['/rules'] = function(){
    var ids = ['R00', 'R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10', 'R11', 'R12'];
    var re = L.solved('P11');
    var list = ids.map(function(id){ var e = D.EVID[id]; var h = L.hasEvid(id); return '<div class="evi' + (h ? '' : ' locked') + '" ' + (h ? 'data-act="inner:doc:' + id + '"' : '') + '><span class="cat">' + id + '</span><div><div class="t">' + (h ? esc(e.t) : '？？？') + '</div>' + (h && re && REREAD[id] ? '<div class="s" style="color:#bfa978">重读：' + esc(REREAD[id]) + '</div>' : '') + '</div></div>'; }).join('');
    var links = re ? '<div class="lgnote" style="padding:12px 14px 4px;color:#bfa978">规则之间是咬在一起的。单读一条，都会被骗：</div><div style="padding:0 14px 16px;font-size:calc(13.5px*var(--fs));line-height:1.8;color:#cfc6b4">' + LINKS.map(function(x){ return '<p style="margin:6px 0">· ' + esc(x) + '</p>'; }).join('') + '</div>' : '';
    return { html: frame('规则 · ' + ids.filter(L.hasEvid).length + ' / 13', (re ? '<div class="lgnote" style="padding:8px 14px;color:#bfa978">你现在知道了这些规则是谁写的、为什么写。再读一遍。</div>' : '') + list + links) };
  };
  // 规则之间的联动（试玩反馈：规则太表面、联动不足）
  var LINKS = [
    '公告第一条（器材禁用到早5点）× 检修告示（检修到早6点）× 1980年原版第一条（“违者如受伤，请参照第五条”）——中间那一小时去晨练的人，会在夜里听见有人叫他的名字。',
    '公告第四条（家人归来请勿开门）× 402门上的纸条（“你妈也一样”）× 保安室留宿登记（家属到了会登记，保安会打电话告诉你）——三条合起来才是答案：不开门，打电话确认。',
    '公告开头（“隔音很好”）× 第五条（先确认声音的来源）——如果熟悉的声音来自屋里，它要么是真的家人（语音、电话），要么是祂在学。',
    '保安工作守则（必须戴墨镜）× 当日值班表（19号已离职）× 出入口临时通告（自称住在里面的人）——墨镜只能证明“像保安”，值班表才能证明“是今天的保安”。',
    '卫生室规定（先量血压，再开蓝药）× 居民生存指南（“能吃，别多吃，吃多了会忘事”）× 第三条（看见形似蜘蛛者）——蓝药让祂认不出你，也让你忘了规则。',
    '电视收看须知（画面外有人回答你没问的问题）× 看护须知（相信画面，不要相信识别）× 第五条——祂在电话线和电视线里学人说话。从线里传来的声音，都要先确认来源。',
    '新入住须知第7条（夜里有人敲门，致电保安室）× 保安守则第四条（家属一律在保安室留宿，电话告知住户）——敲门的不管是谁，先打保安室。保安室的监控看得见你家门口；祂只在线里。',
    '环卫守则第五条（看到蛛丝不要扯断）× 维修登记表10-11（东墙弱电竖井，线缆上缠着蛛丝）——蛛丝是祂的线。扯断了，祂就知道是谁扯的。',
    '保安守则第二条（不得注视水面超过五秒）× 新入住须知第5条（不要镜子）× 收看须知第6条（不要盯着残影）——倒影、镜子、黑掉的屏幕，都是祂的眼睛。',
    'D栋告示第3条（请勿把鞋放在门口）× 陈素琴日记（塘边只有一只鞋）——第三章你家门口那只湿布鞋，是1978年没有回来的那个人的。',
    '居民生存指南第4条（别数鲤鱼）× 环卫守则第六条（数目多了不要上报）——多出来的那一条，不是鱼。',
    '居民生存指南第5条（公告是会变的，旧的那张更准）——祂越认得你，社区公告的第五条就越会替祂说话。'
  ];
  var REREAD = {
    R00: '每一条都是真的，也每一条都在隐瞒。2003年改成“早五点”、删掉第五条的，是周建民——为了把二期楼盘卖成“晨练小区”。他不信祂。五点到六点，正是祂沿着旧参道回池塘的那一小时。',
    R01: '“阳台请勿悬挂镜子”——祂通过倒影看人。',
    R02: '戴墨镜不是怕祂，是怕祂认错人：被祂看清的人，会被当成新的“守夜人”。',
    R03: '枝叶送回池塘、伤口自己长好、多出来的鲤鱼——草木和鱼，都是祂的一部分。',
    R04: '蓝药让人忘记看见过祂。祂只找看得见祂的人。保护，也是隐瞒。',
    R05: '隔音很好，所以熟悉的声音只会来自屋里——要么是真的家人，要么是祂在学。',
    R06: '“自称住在里面的人”：祂学会了人的说法。',
    R07: '05:00—06:00，祂从器材区那条旧参道回到池塘。那条路，原来通向旧祠。',
    R08: '1980年的原版。第五条原本就在：不要回应呼唤。',
    R09: '“祂不是坏的。祂只是在学着找你。祂学不会停下。”——林巧莲之后，再没人陪祂说话。',
    R10: '贴条的人，是2011年的何姨。',
    R11: '“是鱼，不是人，这是好事。”——以鲤代守，是1978年那一页伪造的旨意，也是唯一真的保护了人的一句话。',
    R12: '人如何呼之，祂便如何应之。人们求祂慈悲，祂学会慈悲；人们骗祂，祂学会等。'
  };
  ROUTES['/vision'] = function(){
    var st = IN.vis || 0;
    var cards = [
      [1, '最初，祂没有名字，也没有脸。\n祂是塘底的泥、莲的根、水面上的一根蛛丝。\n祂看着岸上的人，看了很多年。'],
      [2, '民国二十年大水，祂把三个孩子托上了莲叶。\n人们说，那得有一千只手。祂就长出了很多手。\n人们给祂盖了祠，给祂起名字。塘婆，莲下菩萨，野佛。人们说祂慈悲。祂就学着慈悲。'],
      [3, '后来，有人用祂的名义，写下祂从没说过的话。\n守祠的人最后一次来陪祂，没有回去。\n祂被砌进了墙里。墙里有电话线，有电视线。祂用丝缠住它们，听了四十年。\n祂不明白“背叛”是什么。祂只是开始学着等——学着敲门，学着用电话里听来的声音，叫人的名字。'],
      [4, '祂仍然记得自己想做一个保护人的神。\n祂分不清保护和留下，陪伴和占有。\n祂在水面的倒影里看着你。祂的脸很平静。']
    ];
    var c = cards[st];
    if(st >= 3) L.fire('E_VISION');
    return { html: '<div class="lg" style="min-height:100%;padding:20px 16px 30px;text-align:center"><div class="rec" style="padding:0 0 10px"><span>PLAY ▶</span><span class="r">' + (st + 1) + '/4</span></div><div style="max-width:300px;margin:0 auto;' + '"><img src="assets/scene/' + ['pond_2', 'shrine_old', 'shrine_1', 'pond_zoom'][Math.min(3, Math.max(0, c[0] - 1))] + '.jpg" style="width:100%;display:block;border:1px solid #2a2620" alt=""></div>' + (st === 3 ? '<div class="lgnote">（水面倒影）</div>' : '') +
      '<div class="lgp" style="white-space:pre-line;text-align:left">' + esc(c[1]) + '</div>' +
      (st < 3 ? '<button class="lgbtn" data-act="inner:vis:' + (st + 1) + '">继 续</button>' : '<button class="lgbtn hi" data-act="inner:fn:visionEnd">退 出 游 戏</button>') + '</div>' };
  };
  ROUTES['/final'] = function(){
    if(!L.flag('finalOpen')) return { html: frame('第六章 · 莲生', say('这一章还没有开放。')) };
    if(L.S.choice.end) return ROUTES['/ending']();
    return { html: PG.P12() };
  };
  ROUTES['/ending'] = function(){
    var k = L.S.choice.end;
    var t = { A: '你把所有资料整理成一篇长帖，发在西塘论坛，又在地方志留言板留了言。\n第二天早上，帖子下面有一百多条回复。何姨说，她认识莲姑。\n地方志管理员回复：“已更正。谢谢你读完了它。”',
      B: '你把B-112的原文、1980年的公告、林巧莲的户籍更正申请，一起交给了周建民。\n他沉默了很久，说：“我爸到死都没去过那个祠。”\n第二天，公告栏换回了1980年的版本，第五条也在。林巧莲那一栏，改成了“1978年9月2日夜于西塘失踪”。日记没有公开。',
      C: '你在备忘录里写下：林巧莲，1932—1978。西塘守祠人。\n然后你点了“删除存档”。页面暗了下去，又亮起来。\n存档已删除。可是右下角的小字写着：您的游玩记录已保存。' }[k];
    L.S.inner.time = 'SAT 23:41';
    return { html: frame('第六章 · 莲生', '<div class="lgbody"><div class="lgp" style="white-space:pre-line">' + esc(t) + '</div><div class="lgp">林巧莲，莲姑。她不是“迁居外地”。\n她最后一次去陪祂说话，然后留在了那里。\n现在，有人知道她的名字了。</div><div class="lgnote" style="margin-top:20px">已经很晚了。</div></div><button class="lgbtn" data-act="home">退 出 游 戏</button>', { nonav: true }) };
  };
  ROUTES['/save'] = function(){
    var total = Object.keys(D.EVID).length, got = Object.keys(L.S.evid).length;
    if(L.S.ch !== 'epilogue'){
      return { html: frame('游玩记录', '<div class="end" style="padding-top:20px"><div class="kv"><div>玩家<b>许一舟</b></div><div>首次进入<b class="m">' + esc(fmtFirst()) + '</b></div><div>已收集档案<b class="m">' + got + ' / ' + total + '</b></div><div>已解谜题<b class="m">' + D.PUZ_ORDER.filter(L.solved).length + ' / 12</b></div><div>使用提示<b class="m">' + L.S.hints + '</b></div></div></div>') };
    }
    var detail = { A: '公开档案：已发布（西塘论坛）', B: '原始记录：已恢复（2026-10-31）', C: '存档状态：已删除' }[L.S.choice.end || 'C'];
    return { html: '<div class="end"><div class="lotus">' + A.lotusMini('#d8bf86') + '</div><div style="width:40px;height:1px;background:#3a3530;margin:14px auto"></div><h2>全部章节已完成。</h2><div class="p">游戏进度：<b>100%</b>。</div><div class="p">您的游玩记录已保存。</div>' +
      '<div class="kv"><div>玩家<b>许一舟</b></div><div>首次进入<b class="m">' + esc(fmtFirst()) + '</b></div><div>已收集档案<b class="m">' + got + ' / ' + total + '</b></div><div>' + esc(detail.split('：')[0]) + '<b>' + esc(detail.split('：')[1]) + '</b></div>' + (L.S.choice.pill ? '<div>卫生室用药记录<b>1 次</b></div>' : '') + '<div>最终完成时间<b class="m">' + esc(L.S.done || '11月01日 06:52') + '</b></div></div>' +
      '<button class="lgbtn" style="width:100%" data-act="inner:route:/">回 到 首 页</button><button class="lgbtn" style="width:100%" data-act="credits">关 闭 网 页</button></div>' };
  };
  function fmtFirst(){ var f = L.S.first || '10-17 21:41'; var p = f.split(' '); var d = p[0].split('-'); return +d[0] + '月' + d[1] + '日 ' + p[1]; }
  ROUTES['/p'] = function(id){ var f = PG[id]; return f ? { html: f() } : null; };
  ROUTES['/s'] = function(id){ var h = sceneHTML(id); if(h){ I().last = id; } return h ? { html: h } : null; };
  ROUTES['/doc'] = function(id){
    var e = D.EVID[id];
    if(e && !L.hasEvid(id) && (D.DOCS[id] || e.html)) L.addEvid(id);
    return { html: frame(e ? e.t : '文件', (D.DOCS[id] ? L.renderDoc(id) : e && e.html ? e.html : '') + '<div style="height:20px"></div>') };
  };

  L.SITES[HOST] = function(path){
    var parts = path.split('/').filter(Boolean), r;
    if(parts.length >= 2 && ROUTES['/' + parts[0]] && ['p', 's', 'doc'].indexOf(parts[0]) >= 0) r = ROUTES['/' + parts[0]](parts[1]);
    else r = (ROUTES[path] || ROUTES['/' + parts[0]] || ROUTES['/'])();
    if(!r) return null;
    if(!IN.isTool(path)) I().route = path;
    L.log('inner', path);
    return { title: '莲 · ' + (path === '/' ? '游戏首页' : path), html: r.html, dark: true };
  };
  IN.amb = function(path){
    var parts = path.split('/').filter(Boolean);
    if(parts[0] === 's' && SC[parts[1]]) return SC[parts[1]].amb;
    if(parts[0] === 'p') return parts[1] === 'P05' ? 'water' : 'night';
    if(path === '/vision' || path === '/final') return 'deep';
    return path === '/' ? 'wind' : 'night';
  };

  // ---------- 动作 ----------
  var X = L.ACT_EXTRA;
  X.inner = function(a){
    var k = a[0];
    if(k === 'route') IN.go(a.slice(1).join(':'));
    else if(k === 'go'){
      var dest = a[1];
      if(dest === 'd' && !L.solved('P06')) dest = 'dgate';
      if(dest === 'under' && !L.solved('P06')){ L.toast('要先进入D栋'); return; }
      if(dest === 'under' && L.flag('underOpen') && a[2] !== 'x'){ }
      if(!L.fired('E_MORNING') && dest !== 'gate' && dest !== 'guard' && dest !== 'board'){ L.toast('天黑了，大门已关。先去保安室登记。'); return; }
      I().visits = I().visits || {}; I().visits[dest] = (I().visits[dest] || 0) + 1;
      if(dest === 'pond' && I().visits.pond === 2) setTimeout(function(){ L.hzMark('H_POND_SHADOW'); }, 300);
      if(dest === 'shrine' && L.solved('P11') && !L.hzSeen('H_SHRINE_OPEN')) setTimeout(function(){ L.hz('H_SHRINE_OPEN', { text: '木龛里的帘子，自己拉开了一半。\n帘子后面不是木板。是一片很深的黑。\n帘子边上搭着几根手指，从里面把帘子拨开的。\n黑里有什么东西，正在慢慢地、学着坐直。' }); }, 600);
      IN.go('/s/' + dest);
    }
    else if(k === 'say'){ IN.msg = SAY[a[1]]; BR.keepScroll = true; UI.render(); }
    else if(k === 'doc') IN.go('/doc/' + a[1]);
    else if(k === 'fn') FN[a[1]]();
    else if(k === 'start'){
      if(L.S.ch === 'prologue'){ L.fire('E_CH1'); IN.go('/intro'); }
      else IN.go(I().route || '/notice');
    }
    else if(k === 'chap'){ var r = a.slice(1).join(':'); IN.go(r === '/' ? (L.S.ch === 'ch1' ? (I().route || '/notice') : '/map') : r); }
    else if(k === 'showhs'){ var s = L.$('#scene'); if(s) s.classList.toggle('showhs'); }
    else if(k === 'vis'){ IN.vis = +a[1]; BR.go(HOST + '/vision', true); }
  };
  var FN = {
    noticeDone: function(){ L.fire('E_NOTICE_READ'); IN.go('/s/gate'); },
    morning: function(){ L.fire('E_MORNING'); UI.interlude([['SUN 10:00', '保安室的长椅很硬。\n你迷迷糊糊睡了一夜，梦里一直有水声。\n十点，大门开了。']], function(){ UI.open('browser'); IN.go('/map'); }); },
    register: function(){ if(!L.fired('E_REGISTER')){ L.fire('E_REGISTER'); IN.msg = '你填了表。填到“原住址”那一栏，笔停住了——那里已经有人替你写好了：D栋402。\n是你的笔迹。\n前台姑娘把门禁卡和一份《新入住居民须知》递给你。\n“须知收好。墙上那些，你要看就看。”'; L.toast('获得：门禁卡'); } else IN.msg = '“还有事吗？内线通讯录在墙上。”'; BR.keepScroll = true; UI.render(); },
    guardTalk: function(){ IN.msg = L.fired('E_MORNING') ? '马立（07号）：“熟悉环境呢？池塘那边别待太久。……看水面别超过五秒。”' : '夜班保安：“睡不着？那就看看墙上的东西。别出去就行。”'; BR.keepScroll = true; UI.render(); },
    doctor: function(){
      if(!L.solved('P03')){ IN.msg = '陈医生：“没事别往这儿跑。登记了就行。”'; BR.keepScroll = true; UI.render(); return; }
      L.fire('E_CLINIC');
      if(L.S.choice.pill === undefined){ IN.go('/p/pill'); return; }
      IN.msg = '陈医生：“空气不好，会有幻觉。回去吧。”她顿了一下，“……也别全当幻觉。”'; BR.keepScroll = true; UI.render();
    },
    door402: function(){
      var again = L.hasEvid('R10'); L.addEvid('R10');
      if(again && !L.S.hid || again && !L.S.hid.h_note_back){ L.hid('h_note_back'); IN.msg = '你把纸条翻过来。背面还有一行字，笔迹和正面一样：\n“我也是新来的。我在这住了四十年。”\n——402'; }
      else IN.msg = SAY.d_door + '\n纸条上写着：“新来的：周六晚上谁敲门都别开。你妈也一样。”' + (again ? '' : '\n（纸条背面好像也有字。）');
      BR.keepScroll = true; UI.render();
    },
    stair: function(){
      I().stairN = (I().stairN || 0) + 1; var n = I().stairN;
      if(L.hasEvid('R10') && n >= 2 && !L.hzSeen('H_STAIR_NEAR') && L.hzSeen('H_STAIR_FIGURE')){
        L.hz('H_STAIR_NEAR', { text: '你转过楼梯拐角。\n那座木龛就摆在你脚边，离你不到一步。\n帘子后面伸出来一只手，扣住了龛框。泡得发白，皱成一层一层的，指甲缝里全是黑泥。\n你数了一下。手指多了一根。\n下面渗出一小摊水，正慢慢流向402。' }); return;
      }
      if(n === 1){ L.viewer('stair_1', '楼梯拐角。\n水泥地，绿色墙裙，尽头的灯有一盏坏了。什么也没有。'); }
      else if(!L.hzSeen('H_STAIR_FIGURE')){ L.hzMark('H_STAIR_FIGURE'); L.hid('h_stair'); L.viewer('stair_2', '走廊最远的那一头，地上摆着一个方方正正的东西。\n像是一座木龛。前面挂着帘子。\nD栋告示写过：楼道里不许堆放杂物。'); }
      else { L.viewer('stair_3', '尽头什么都没有了。\n只是那一头的灯，又灭了一盏。'); }
      L.save();
    },
    pondZoom: function(){
      L.hzMark('H_POND_ZOOM'); L.hid('h_pond_ref');
      var v = L.viewer('pond_zoom', '你蹲下来，盯着那片暗影看。\n那不是影子，是倒影。水面倒映着一座木龛，前面挂着帘子。\n龛底下伸出几条细长的东西，搭在水面上，一节一节的。像腿，又多了一节。\n可是岸上，什么都没有。', { cls: L.settings.strongVisualEnabled ? '' : 'soft' });
      // 保安守则第二条：不得注视水面超过五秒
      setTimeout(function(){
        if(!v || !v.parentNode || L.violated('stare')) return;
        var p = v.querySelector('.vw-cap p'); if(p) p.innerHTML = '你盯着倒影看了太久。<br>倒影里的帘子，被从里面掀开了一角。<br>帘子后面，有一张很平静的脸，正对着你。';
        L.Audio.sfx('drip'); L.violate('stare', 200);
      }, 5200);
    },
    officePc: function(){ IN.msg = SAY.office_pc; BR.keepScroll = true; UI.render(); setTimeout(function(){ L.wakeSoon(['five']); }, 1200); },
    oldPhoto: function(){ L.hid('h_shrine_old'); L.viewer('shrine_old', '墙上钉着一张发黄的照片。背面写着：1956年 莲下祠内景。\n照片里的木龛，帘子是拉开的。里面什么都没有。\n现在这道帘子，一直拉着。'); },
    light: function(){
      var s = L.$('#scene'); L.scare(s, 'flick'); L.Audio.sfx('buzz');
      if(L.S.choice.light){ IN.msg = SAY.d_light; setTimeout(function(){ BR.keepScroll = true; UI.render(); }, 900); return; }
      setTimeout(function(){
        L.viewer('stair_1', '声控灯闪了一下，两下，三下。\n灭了。\n楼梯上面，有人慢慢走下来的声音。一级，一级。', {
          btns: '<button data-vw="stay">站在原地，等灯亮</button><button data-vw="go" class="bad">摸黑继续往上走</button>',
          on: function(k, v){
            v.parentNode.removeChild(v); L.S.choice.light = k;
            if(k === 'stay'){ IN.msg = '你站着没动。脚步声停在你上面那一级台阶。\n很久以后，灯亮了。台阶上什么都没有，只有一小摊水。\n（D栋告示第2条：灯连续闪烁三次，请原地停留。）'; }
            else { L.Audio.sfx('scratch'); L.scare(L.$('#frame')); L.violate('light', 600); IN.msg = '你摸着扶手往上走。\n第三级台阶上，你的手按到了另一只手。湿的，凉的，手指很长。\n灯亮了。扶手上什么都没有。你的手心里有一根细细的蛛丝。'; }
            L.save(); BR.keepScroll = true; UI.render();
          } });
      }, 900);
    },
    silk: function(){
      if(L.S.choice.silk){ IN.msg = L.S.choice.silk === 'pull' ? '墙角那张网又织好了。比上一次的大。' : '那张网还在。中间那根丝，一直通进墙缝里。'; BR.keepScroll = true; UI.render(); return; }
      L.viewer('pl_under', '铁门旁边的墙角，结着一张很大的蛛网。\n网的中间那根丝很粗，一直通进墙缝里——东墙那边，是走线的竖井。\n它挡在你要伸手的地方。', {
        btns: '<button data-vw="leave">绕开它</button><button data-vw="pull" class="bad">用手扯掉</button>',
        on: function(k, v){
          v.parentNode.removeChild(v); L.S.choice.silk = k;
          if(k === 'leave') IN.msg = '你侧身绕了过去。\n（环卫守则第五条：看到蛛丝，不要用手扯断。）';
          else { L.violate('silk', 600); L.Audio.sfx('vibe'); IN.msg = '丝很韧，你扯了两下才断。\n断的那一刻，你口袋里的手机震了一下。\n屏幕上没有通知。只是信号格，少了一格。'; }
          L.save(); BR.keepScroll = true; UI.render();
        } });
    },
    koi: function(){
      if(L.S.choice.koi){ IN.msg = SAY.pond_koi; BR.keepScroll = true; UI.render(); return; }
      IN.msg = SAY.pond_koi + '\n你忍不住想数一数，池子里到底有几条。';
      BR.keepScroll = true; UI.render();
      setTimeout(function(){
        L.viewer(L.solved('P05') ? 'pond_1' : 'pond_2', '池子里的红鲤，一条挨着一条。', {
          btns: '<button data-vw="no">不数了，走开</button><button data-vw="count" class="bad">一条一条数清楚</button>',
          on: function(k, v){
            v.parentNode.removeChild(v); L.S.choice.koi = k;
            if(k === 'no') IN.msg = '你移开了视线。\n（居民生存指南第4条：别数池子里的鲤鱼。）';
            else { L.violate('koi', 600); L.Audio.sfx('fish'); IN.msg = '十二条。\n你又数了一遍：十三条。\n多出来的那一条一直停在你脚边，没有动。你数它的时候，它也在数你。'; }
            L.save(); BR.keepScroll = true; UI.render();
          } });
      }, 600);
    },
    ironDoor: function(){
      if(L.flag('underOpen')){ IN.go('/s/shrine'); return; }
      var need = ['P01', 'P02', 'P03', 'P04', 'P05', 'P06'].filter(function(p){ return !L.solved(p); });
      if(L.S.ch === 'ch1' && !need.length && L.fired('E_CLINIC')){
        L.Audio.sfx('metaltap'); L.scare(L.$('#scene'));
        IN.msg = '你伸手去揭那半张公告。\n铁门后面，有人轻轻叫了一声你的名字——';
        BR.keepScroll = true; UI.render();
        setTimeout(function(){ L.fire('E_CH2'); IN.go('/end1'); }, 2600);
        return;
      }
      if(L.S.ch === 'ch5' || L.S.ch === 'ch6'){ L.fire('E_UNDER'); L.Audio.sfx('irondoor'); IN.msg = '铁门没有锁。你一推，它就开了。'; BR.keepScroll = true; UI.render(); return; }
      IN.msg = SAY.under_locked + (L.S.ch === 'ch1' ? '\n（你觉得还有事情没弄清楚：' + (need.length ? '还有 ' + need.length + ' 道谜题' : '') + (L.fired('E_CLINIC') ? '' : (need.length ? '，' : '') + '还没去过卫生室') + '。）' : '');
      BR.keepScroll = true; UI.render();
    },
    visionEnd: function(){ UI.interlude([['10月31日 周六 21:02', '你从游戏里退了出来。\n屏幕暗下去的时候，你在黑色的屏幕里，看见了自己的脸。']], function(){ L.wake(['name', 'wire', 'mirror'], function(){ UI.home(); L.toast('手机在震。是沈槐。'); L.fire('E_CH6'); }); }); }
  };
  IN.FN = FN;
  PG.pill = function(){
    if(L.S.choice.pill !== undefined) return sceneHTML('clinic');
    return frame('社区卫生室', say('陈医生把袖带绑在你胳膊上，一边打气一边看表。量完了，她才问：“看到什么了？”\n你说了池塘里的东西。她在本子上记下来，一个字也没有反驳。\n然后她从药柜里拿出一粒蓝色的药丸，放在你手心里：“空气不好，会有幻觉。吃了就好了。”', '陈医生') +
      '<div class="choices"><button data-act="pill:1"><b>A</b>吃下蓝色药丸</button><button data-act="pill:0"><b>B</b>道谢，把药丸收进口袋，没有吃</button></div><div class="lgnote" style="padding:2px 16px">这个选择一旦做出就无法撤回，并会自动存档。</div>', { back: 'inner:route:/map' });
  };
  // 试玩反馈：吃/不吃药丸可以用“返回”反悔。现在选择后清掉这段浏览历史（返回只会回到地图），选择被锁定并立即存档
  X.pill = function(a){
    if(L.S.choice.pill !== undefined){ IN.go('/s/clinic'); return; }
    L.S.choice.pill = a[0] === '1'; L.log('choice', 'pill:' + a[0]); L.save();
    IN.msg = L.S.choice.pill ? '药丸是甜的。你觉得脑子里有什么东西，慢慢沉了下去。' : '陈医生看了你一眼，没说什么。';
    if(L.S.choice.pill && L.pillRec) L.pillRec();
    BR.hist = [HOST + '/map']; BR.idx = 0; IN.go('/s/clinic');
    L.toast('选择已记录（已自动存档）');
  };

  X.p02 = function(a){
    var c = a[0], P = L.puz('P02');
    if(c === 'b'){ L.Audio.sfx('ok'); L.solve('P02'); IN.msg = '你走到保安亭，敲了敲窗户。\n戴墨镜的保安看了看表：“周六，过六点了，进不去。登记一下，今晚在保安室凑合，明早十点放你进去。”\n他把一本登记表推到你面前。你在最后一行写下自己的名字。'; IN.go('/s/guard'); return; }
    P.tries++; IN.p02 = c; if(c === 'c') L.S.choice.p02c = true; L.violate('p02' + c, 900);
    if(c === 'd'){ L.Audio.sfx('splash'); L.scare(L.$('#view')); } else L.Audio.sfx('wrong');
    L.save(); BR.keepScroll = false; UI.render();
  };
  X.pcheck = function(a){
    var id = a[0], v = (L.$('#pin') || {}).value || '', P = L.puz(id);
    if(!v.trim()) return; P.tries++;
    if(D.PUZ[id].ok(v)){ L.Audio.sfx('ok'); L.solve(id); IN.setFb(id, '', true); UI.render(); return; }
    L.Audio.sfx('wrong');
    var n = L.norm(v), t = '查询无结果：该时段没有记录。';
    if(id === 'P01'){ if(n === '2100') t = '21:00 起的记录都是正常检修——那时候居民本来就不许用器材。不该存在的记录，会在哪一段？'; else if(n === '0600' || n === '600') t = '06:00是工作人员检查结束的时间。未重合的那一段，从哪里开始？'; else if(!/^\d{3,4}$/.test(n)) t = '请输入四位数字。'; }
    IN.setFb(id, t, false); L.save(); BR.keepScroll = true; UI.render();
  };
  X.p03sel = function(a){ IN.p03sel = +a[0]; BR.keepScroll = true; UI.render(); };
  X.p03go = function(){
    var s = IN.p03sel, P = L.puz('P03'); P.tries++;
    if(s === 2){ L.Audio.sfx('ok'); L.solve('P03'); IN.p03sel = null; IN.msg = '07号保安点了点头，什么也没问，领着你往卫生室走。\n他一路上都没有看池塘。'; IN.go('/s/clinic'); return; }
    L.Audio.sfx('wrong'); L.scare(L.$('#view'));
    IN.setFb('P03', s === 1 ? '你跟着他走了几步。他一直在笑。\n你忽然想起来：公告说，没戴墨镜还自称保安的，是冒充的。\n你回头——池边只剩下另外两个人。他们戴着墨镜，看不见眼睛。' : '你跟着19号走。他带你绕到池塘后面，越走越近水边。\n“19号已于9月离职。”你想起值班表上这句话的时候，他的鞋已经踩进了水里。\n你转身跑回了小路上。', false);
    L.save(); BR.keepScroll = true; UI.render();
  };
  X.p04k = function(a){ var k = a[0]; IN.p04 = IN.p04 || ''; if(k === 'del') IN.p04 = IN.p04.slice(0, -1); else if(/\d/.test(k) && IN.p04.length < 8) IN.p04 += k; L.Audio.sfx('tap'); BR.keepScroll = true; UI.render(); };
  X.p04call = function(){
    var n = IN.p04 || '', P = L.puz('P04'); if(!n) return; P.tries++;
    if(D.PUZ.P04.ok(n)){ L.Audio.sfx('ring'); setTimeout(function(){ L.solve('P04'); L.Audio.sfx('underwater'); L.cue('听筒里一阵水声'); IN.p04 = ''; UI.render(); }, 1200); return; }
    L.Audio.sfx('busy');
    var t = n.length !== 8 ? '号码格式：3位区号—4位内线—1位校验位，一共8位。' : /^014270[19]/.test(n) ? '电话通了：“这里是' + (n[6] === '1' ? '物业前台' : '保安室') + '。环卫处的号码？你看看物业通讯录。”' : n.slice(0, 3) !== '014' ? '“您拨打的区号有误。”' : '“您拨打的号码是空号。”';
    IN.setFb('P04', t, false); L.save(); BR.keepScroll = true; UI.render();
  };
  X.p05sel = function(a){ IN.p05sel = a[0]; IN.msg = null; L.Audio.sfx('tap'); BR.keepScroll = true; UI.render(); };
  X.p05look = function(){ if(IN.p05sel !== 'spider'){ IN.msg = '你又看了一眼。水面下的影子，好像比刚才近了一点。'; } else { IN.p05closer = true; L.violate('p05look', 1200); IN.msg = '你又看了一眼。祂比刚才大了。不，是离你更近了。\n八条细长的腿撑在水下的石头上，正在慢慢朝岸边移动。'; L.Audio.sfx('scratch'); L.scare(L.$('#scene')); } BR.keepScroll = true; UI.render(); };
  X.p05leave = function(){ IN.msg = '你转身想走。可是后背发凉——你觉得，你一转身，祂就会上来。\n公告上写着该怎么做。'; L.puz('P05').tries++; BR.keepScroll = true; UI.render(); };
  X.p05eyes = function(){
    var P = L.puz('P05');
    if(IN.p05sel !== 'spider'){ P.tries++; IN.setFb('P05', IN.p05sel ? '你闭上眼睛数了三十秒，什么都没有发生。\n睁开眼，水下的影子还在。你是不是没看清楚，异常的是哪一样？' : '先找出不属于“鲤鱼和莲花”的东西。', false); L.save(); BR.keepScroll = true; UI.render(); return; }
    var total = L.settings.fast ? 10 : 30, left = total;
    var lines = { 26: '水声。很近。', 19: '有什么东西从水里出来了。石头上传来细碎的、像指甲刮过的声音。', 12: '那声音，停在你面前。', 6: '你闻到莲花的味道。', 2: '……' };
    if(L.settings.fast) lines = { 8: '水声。很近。', 5: '有什么东西停在你面前。', 2: '……' };
    var ov = document.createElement('div'); ov.className = 'eyes';
    ov.innerHTML = '<div>你闭上了眼睛。</div><div class="cnt" id="ecnt">' + left + '</div><div class="cl" id="ecl"></div><button id="eopen">睁开眼睛</button>';
    L.$('#screen').appendChild(ov); L.Audio.ambient('water');
    var opened = false, t = null;
    function run(){ clearInterval(t); t = setInterval(tick, 1000); }
    L.$('#eopen', ov).onclick = function(){
      if(opened) return;   // 正在“重新闭眼”的那 2.6 秒里，再按无效（以前连按会多出一个停不下来的计时器，“啪”声一直响）
      if(left > 0){ opened = true; clearInterval(t); L.Audio.sfx('scratch'); L.scare(L.$('#frame')); L.violate('p05peek', 300);
        L.hz('H_POND_PEEK', { text: '你睁开了眼睛。\n水面下有个东西正贴着岸往上浮。\n几根细长的影子先伸了上来，碰到水面，荡开一圈一圈的纹。\n再往下，浑水里有一块发白的东西。像额头，像一只闭着的眼睛。\n\n（规则：闭眼，在原地数三十秒。）', btn: '闭上眼睛' });
        L.$('#ecl', ov).innerHTML = '你睁开眼。<br>祂就在你面前。很多条腿，一张很平静的、像人的脸。<br>你立刻又闭上了眼睛。'; P.tries++;
        setTimeout(function(){ if(!ov.parentNode) return; left = total; opened = false; L.$('#ecl', ov).textContent = '重新数。'; run(); }, 2600);
      } else { clearInterval(t); if(ov.parentNode) ov.parentNode.removeChild(ov); L.solve('P05'); IN.p05sel = null; IN.p05closer = false; IN.msg = '你睁开眼。水面很平。\n那东西不见了。一条红鲤背上，多了三道平行的新伤口。\n“那只是鲤鱼在捕食”——公告是这么说的。'; IN.go('/s/pond'); }
    };
    function tick(){
      if(!ov.parentNode || left <= 0){ clearInterval(t); return; }
      if(opened) return;
      left--; var c = L.$('#ecnt', ov); if(!c){ clearInterval(t); return; }
      c.textContent = left;
      if(lines[left]){ L.$('#ecl', ov).textContent = lines[left]; if(left === 19 || left === 5) { L.Audio.sfx('scratch'); L.cue('像指甲刮过石头的声音'); } else L.Audio.sfx('drip'); }
      if(left <= 0){ clearInterval(t); L.Audio.sfx('fish'); L.cue('“啪”——鲤鱼打挺的声音', 5000); L.$('#ecl', ov).innerHTML = '“啪——”<br>是鲤鱼打挺的声音。'; L.$('#eopen', ov).textContent = '睁开眼睛'; L.$('#eopen', ov).style.color = '#e8dcc0'; L.$('#eopen', ov).style.borderColor = '#8a7650'; }
    }
    run();
  };
  X.p06 = function(a){
    var c = a[0], P = L.puz('P06'); P.tries++;
    if(c === 'a'){ L.Audio.sfx('ok'); L.solve('P06'); IN.msg = '入口告示写着09:30，可维修要到09:40才结束。按物业规定，入口应在09:40开放。\n你凑近看：“30”是用修正带盖住后重写的。底下透出来的，是“40”。\n有人改过这张告示。'; IN.go('/s/dgate'); return; }
    L.Audio.sfx('wrong');
    IN.setFb('P06', c === 'b' ? '维修记录是维修班当天填的，时间和工单一致。再对照一下，哪一份和它冲突？' : (L.hasEvid('T05') ? '内部文件只规定了原则：维修结束后才能开放。它本身没有写具体时间。' : '你还没有这份文件的内容。去物业办公室看看。'), false);
    L.save(); BR.keepScroll = true; UI.render();
  };
  X.p11t = function(a){ IN.p11 = IN.p11 || []; var i = IN.p11.indexOf(a[0]); if(i >= 0) IN.p11.splice(i, 1); else if(IN.p11.length < 3) IN.p11.push(a[0]); else L.toast('供桌上只有三个位置'); BR.keepScroll = true; UI.render(); };
  X.p11c = function(a){ IN.p11c = +a[0]; BR.keepScroll = true; UI.render(); };
  X.p11go = function(){
    var s = (IN.p11 || []).slice().sort().join(','), P = L.puz('P11');
    if(IN.p11c == null || (IN.p11 || []).length < 3){ IN.setFb('P11', IN.p11c == null ? '先选一个结论。' : '再选三份证据。', false); BR.keepScroll = true; UI.render(); return; }
    P.tries++;
    var okSet = s === 'H01,H04,H05';
    if(okSet && IN.p11c === 1){ L.Audio.sfx('ok'); L.solve('P11'); IN.msg = '你把三份证据放上供桌。\n供登记上那句“莲下示”，是周国良写的；日记说，“根本没有示”；土地，后来归了他。\n可马广福是为了儿子，陈素琴以为自己在救人。\n神像的脸没有变。裂缝里，有什么东西轻轻动了一下。'; IN.go('/s/shrine'); return; }
    L.Audio.sfx('wrong');
    var t = !okSet ? '供桌没有反应。你需要的是：祂“说了什么”（谁记录的）、这句话是不是真的、谁因此得了好处。' : IN.p11c === 0 ? '证据没错。可是日记里，马广福在发抖，陈素琴以为自己在救人——所有人都出于贪婪吗？' : '供登记第5页的笔迹和前几页不同。日记说“根本没有示”。神灵真的要求过吗？';
    IN.setFb('P11', t, false); L.save(); BR.keepScroll = true; UI.render();
  };
  X.p12pick = function(a){ IN.p12 = IN.p12 || []; if(IN.p12.length < 6) IN.p12.push(+a[0]); BR.keepScroll = true; UI.render(); };
  X.p12un = function(a){ IN.p12 = IN.p12 || []; IN.p12.splice(+a[0], 1); BR.keepScroll = true; UI.render(); };
  X.p12clr = function(){ IN.p12 = []; BR.keepScroll = true; UI.render(); };
  X.p12go = function(){
    var P = L.puz('P12'); P.tries++;
    if(IN.p12.join('') === '012345'){ L.Audio.sfx('ok'); L.solve('P12'); BR.keepScroll = false; UI.render(); return; }
    L.Audio.sfx('wrong');
    var s = IN.p12, t = '顺序不对。';
    if(s.indexOf(5) !== 5) t = '仁民小区是1980年才建的——它应该在最后。';
    else if(s.indexOf(0) !== 0) t = '先有祂，才有人的祈求和供奉。';
    else if(s.indexOf(3) > s.indexOf(4)) t = '先有人篡改了旨意，祂才遭到背叛。';
    else if(s.indexOf(2) > s.indexOf(3)) t = '要先有供奉，才谈得上“篡改供奉的旨意”。';
    IN.setFb('P12', t, false); L.save(); BR.keepScroll = true; UI.render();
  };
  X.ending = function(a){ L.fire('E_END_' + a[0]); IN.go('/ending'); };
})();
