/* 《莲》手机里的“小游戏”：老式液晶屏风格的四个简单小游戏
   鲤鱼游（吃莲子）、弹珠打瓦、五子棋（和电脑下）、翻牌配对。
   操作：屏幕下方的数字键 2/4/6/8 是方向，5 是确定，* 返回，# 重来；
   也可以在屏幕上滑动、点按，电脑上可用方向键 / 空格 / 回车。 */
(function(){
  'use strict';
  var UI = L.UI, V = UI.V, X = L.ACT_EXTRA, esc = L.esc;
  var W = 240, H = 180;                         // 液晶屏的逻辑分辨率
  var BG = '#a9b48c', INK = '#27301d', MID = '#77825c', GHOST = 'rgba(39,48,29,.07)';
  function P(){ return L.S.phone; }
  function rec(){ var p = P(); return p.games || (p.games = { koi: 0, brick: 0, pair: 0, gw: 0, gl: 0 }); }
  function snd(n){ L.Audio.sfx(n); }
  function later(){ return (L.S.ch === 'ch5' || L.S.ch === 'ch6') && !L.flag('calm'); }
  function rnd(n){ return Math.floor(Math.random() * n); }

  var LIST = [
    ['koi', '鲤鱼游', '吃莲子，别咬到自己的尾巴'],
    ['brick', '弹珠打瓦', '接住弹珠，把瓦片都打掉'],
    ['gomoku', '五子棋', '和电脑下，先连成五颗的赢'],
    ['pair', '翻牌配对', '记住位置，两两翻成一对']
  ];
  var NAME = {}; LIST.forEach(function(g){ NAME[g[0]] = g[1]; });
  var sel = 0;                                   // 菜单里选中的那一项
  var G = {};                                    // 各个游戏的状态，离开页面也保留
  var held = {};                                 // 按住不放的方向键

  // =====================================================================
  // 鲤鱼游
  // =====================================================================
  var KOI = {
    C: 20, R: 15, S: 12, pausable: true,
    init: function(){
      return { st: 'ready', body: [{ x: 8, y: 7 }, { x: 7, y: 7 }, { x: 6, y: 7 }], dir: [1, 0], q: [], acc: 0, score: 0, n: 0, seed: null, gold: null, shadow: null, blink: 0 };
    },
    free: function(g){
      for(var t = 0; t < 400; t++){
        var p = { x: rnd(this.C), y: rnd(this.R) }, hit = g.body.some(function(b){ return b.x === p.x && b.y === p.y; });
        if(!hit && !(g.seed && g.seed.x === p.x && g.seed.y === p.y)) return p;
      }
      return { x: 0, y: 0 };
    },
    start: function(g){ if(!g.seed) g.seed = this.free(g); g.st = 'play'; },
    key: function(g, k){
      if(k === 'ok'){ if(g.st === 'over'){ G.koi = this.init(); G.koi.seed = this.free(G.koi); G.koi.st = 'play'; } else if(g.st === 'play') g.st = 'pause'; else this.start(g); return; }
      var d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k]; if(!d) return;
      if(g.st === 'ready' || g.st === 'pause') this.start(g);
      if(g.st !== 'play') return;
      var last = g.q.length ? g.q[g.q.length - 1] : g.dir;
      if(d[0] === -last[0] && d[1] === -last[1]) return;
      if(d[0] === last[0] && d[1] === last[1]) return;
      if(g.q.length < 2) g.q.push(d);
    },
    step: function(g, dt){
      g.blink += dt;
      if(g.shadow){ g.shadow.t += dt; if(g.shadow.t > 3200) g.shadow = null; }
      if(g.st !== 'play') return;
      var tick = Math.max(85, 165 - g.n * 3);
      g.acc += dt; if(g.acc < tick) return; g.acc -= tick;
      if(g.q.length) g.dir = g.q.shift();
      var h = g.body[0], nx = { x: (h.x + g.dir[0] + this.C) % this.C, y: (h.y + g.dir[1] + this.R) % this.R };
      var grow = g.seed && nx.x === g.seed.x && nx.y === g.seed.y, gold = g.gold && nx.x === g.gold.x && nx.y === g.gold.y;
      var body = grow ? g.body : g.body.slice(0, -1);
      if(body.some(function(b){ return b.x === nx.x && b.y === nx.y; })){
        g.st = 'over'; snd('gover');
        var r = rec(); if(g.score > r.koi){ r.koi = g.score; g.best = 1; L.save(); }
        return;
      }
      g.body.unshift(nx); if(!grow) g.body.pop();
      if(grow){
        g.score += 10; g.n++; snd('geat'); g.seed = this.free(g);
        if(g.n % 5 === 0 && !g.gold){ g.gold = this.free(g); g.gold.life = 40; }
        // 后几章里，偶尔会有一大片影子从“池底”慢慢游过去（只出现一次）
        if(g.n === 6 && later() && !rec().seen){ rec().seen = 1; L.save(); g.shadow = { t: 0 }; }
      }
      if(gold){ g.score += 50; g.gold = null; snd('gwin'); }
      if(g.gold && --g.gold.life <= 0) g.gold = null;
    },
    draw: function(g, x){
      var S = this.S, i;
      if(g.shadow){
        var k = g.shadow.t / 3200, a = Math.sin(k * Math.PI) * 0.16, cx = W + 60 - k * (W + 160);
        x.save(); x.globalAlpha = a; x.fillStyle = INK; x.beginPath(); x.ellipse(cx, 104, 70, 20, -0.05, 0, Math.PI * 2); x.fill();
        x.beginPath(); x.ellipse(cx + 78, 100, 22, 9, 0.3, 0, Math.PI * 2); x.fill(); x.restore();
      }
      if(g.seed) dia(x, g.seed.x * S + S / 2, g.seed.y * S + S / 2, 4);
      if(g.gold && (g.gold.life > 10 || Math.floor(g.blink / 150) % 2)){ var gx = g.gold.x * S, gy = g.gold.y * S; x.fillStyle = INK; x.fillRect(gx + 1, gy + 4, 10, 4); x.fillRect(gx + 4, gy + 1, 4, 10); x.fillStyle = BG; x.fillRect(gx + 5, gy + 5, 2, 2); }
      for(i = g.body.length - 1; i >= 0; i--){
        var b = g.body[i], px = b.x * S, py = b.y * S;
        x.fillStyle = INK;
        if(i === 0){
          x.fillRect(px, py, S, S); x.fillStyle = BG;
          var ex = g.dir[0] === 1 ? 7 : g.dir[0] === -1 ? 3 : 3, ey = g.dir[1] === 1 ? 7 : g.dir[1] === -1 ? 3 : 3;
          x.fillRect(px + ex, py + ey, 2, 2); if(g.dir[0] === 0) x.fillRect(px + 7, py + ey, 2, 2); else x.fillRect(px + ex, py + 7, 2, 2);
        } else if(i === g.body.length - 1){ x.fillRect(px + 3, py + 3, 6, 6); }
        else { x.fillRect(px + 1, py + 1, S - 2, S - 2); if(i % 2){ x.fillStyle = BG; x.fillRect(px + 5, py + 5, 2, 2); } }
      }
      if(g.st === 'ready') banner(x, '鲤 鱼 游', '按 5 或方向键开始');
      if(g.st === 'pause') banner(x, '暂 停', '按 5 继续');
      if(g.st === 'over') banner(x, '咬到尾巴了', '得分 ' + g.score + (g.best ? '　新纪录！' : '') + '　按 5 再来');
    },
    status: function(g){ return '得分 ' + g.score + '　最高 ' + rec().koi; }
  };

  // =====================================================================
  // 弹珠打瓦
  // =====================================================================
  var BRICK = {
    pausable: true, PW: 40, PY: 166,
    init: function(lv, score, lives){
      var g = { st: 'ready', lv: lv || 1, score: score || 0, lives: lives == null ? 3 : lives, px: 100, b: [], stuck: true, ball: { x: 120, y: 160, vx: 0, vy: 0 }, sp: 105 + (lv || 1) * 12 };
      var rows = Math.min(6, 3 + (lv || 1));
      for(var r = 0; r < rows; r++) for(var c = 0; c < 8; c++){
        if((lv || 1) > 1 && (r + c + lv) % 7 === 0) continue;
        g.b.push({ x: 2 + c * 29.5, y: 16 + r * 11, w: 26, h: 8, hp: (lv || 1) > 2 && r === 0 ? 2 : 1 });
      }
      return g;
    },
    launch: function(g){ if(!g.stuck) return; var a = (Math.random() - 0.5) * 0.8; g.ball.vx = g.sp * Math.sin(a); g.ball.vy = -g.sp * Math.cos(a); g.stuck = false; snd('gbeep'); },
    key: function(g, k){
      if(k !== 'ok') { if(g.st === 'pause' && (k === 'left' || k === 'right')) g.st = 'play'; if(g.st === 'ready') g.st = 'play'; return; }
      if(g.st === 'over'){ G.brick = this.init(); G.brick.st = 'play'; return; }
      if(g.st === 'clear'){ G.brick = this.init(g.lv + 1, g.score, g.lives); G.brick.st = 'play'; return; }
      if(g.st === 'ready' || g.st === 'pause'){ g.st = 'play'; if(g.stuck) this.launch(g); return; }
      if(g.stuck) this.launch(g); else g.st = 'pause';
    },
    drag: function(g, x){ g.px = Math.max(0, Math.min(W - this.PW, x - this.PW / 2)); if(g.st === 'ready' || g.st === 'pause') g.st = 'play'; },
    tap: function(g){ this.key(g, 'ok'); },
    step: function(g, dt){
      if(g.st !== 'play') return;
      var mv = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      if(mv) g.px = Math.max(0, Math.min(W - this.PW, g.px + mv * dt * 0.2));
      var bl = g.ball;
      if(g.stuck){ bl.x = g.px + this.PW / 2; bl.y = this.PY - 4; return; }
      var n = Math.ceil(dt / 4), h = dt / n / 1000;
      for(var s = 0; s < n; s++){
        bl.x += bl.vx * h; bl.y += bl.vy * h;
        if(bl.x < 2){ bl.x = 2; bl.vx = Math.abs(bl.vx); snd('gbeep'); }
        if(bl.x > W - 2){ bl.x = W - 2; bl.vx = -Math.abs(bl.vx); snd('gbeep'); }
        if(bl.y < 2){ bl.y = 2; bl.vy = Math.abs(bl.vy); snd('gbeep'); }
        if(bl.vy > 0 && bl.y + 2 >= this.PY && bl.y - 2 <= this.PY + 4 && bl.x >= g.px - 3 && bl.x <= g.px + this.PW + 3){
          var rel = Math.max(-1, Math.min(1, (bl.x - (g.px + this.PW / 2)) / (this.PW / 2))), a = rel * 1.0;
          bl.vx = g.sp * Math.sin(a); bl.vy = -g.sp * Math.cos(a); bl.y = this.PY - 2; snd('tap');
        }
        for(var i = 0; i < g.b.length; i++){
          var b = g.b[i];
          if(bl.x + 2 < b.x || bl.x - 2 > b.x + b.w || bl.y + 2 < b.y || bl.y - 2 > b.y + b.h) continue;
          var ox = Math.min(b.x + b.w - (bl.x - 2), bl.x + 2 - b.x), oy = Math.min(b.y + b.h - (bl.y - 2), bl.y + 2 - b.y);
          if(ox < oy) bl.vx = -bl.vx; else bl.vy = -bl.vy;
          if(--b.hp <= 0){ g.b.splice(i, 1); g.score += 10; g.sp = Math.min(200, g.sp + 1.2); } snd('geat');
          break;
        }
        if(!g.b.length){ g.st = 'clear'; snd('gwin'); this.save(g); return; }
        if(bl.y > H + 4){
          g.lives--; g.stuck = true; snd('gover');
          if(g.lives <= 0){ g.st = 'over'; this.save(g); }
          return;
        }
      }
    },
    save: function(g){ var r = rec(); if(g.score > r.brick){ r.brick = g.score; g.best = 1; L.save(); } },
    draw: function(g, x){
      x.fillStyle = INK;
      g.b.forEach(function(b){ x.fillRect(b.x, b.y, b.w, b.h); if(b.hp > 1){ x.fillStyle = BG; x.fillRect(b.x + 3, b.y + 3, b.w - 6, 2); x.fillStyle = INK; } });
      x.fillRect(g.px, this.PY, this.PW, 4); x.fillRect(g.px + 2, this.PY + 4, this.PW - 4, 1);
      x.fillRect(Math.round(g.ball.x) - 2, Math.round(g.ball.y) - 2, 4, 4);
      for(var i = 0; i < g.lives; i++) x.fillRect(W - 8 - i * 7, 4, 4, 4);
      if(g.st === 'ready') banner(x, '弹 珠 打 瓦', '4 6 左右移动，5 发球');
      if(g.st === 'pause') banner(x, '暂 停', '按 5 继续');
      if(g.st === 'clear') banner(x, '第 ' + g.lv + ' 关 过 了', '按 5 进下一关');
      if(g.st === 'over') banner(x, '没 接 住', '得分 ' + g.score + (g.best ? '　新纪录！' : '') + '　按 5 再来');
    },
    status: function(g){ return '第' + g.lv + '关　得分 ' + g.score + '　最高 ' + rec().brick; }
  };

  // =====================================================================
  // 五子棋（简单电脑：只看眼前一步，不难）
  // =====================================================================
  var GO = {
    N: 11, S: 16, X0: 40, Y0: 10,
    init: function(){ var b = []; for(var i = 0; i < 11; i++){ b.push([]); for(var j = 0; j < 11; j++) b[i].push(0); } return { st: 'play', b: b, cx: 5, cy: 5, turn: 1, wait: 0, last: null, win: null, blink: 0, n: 0 }; },
    key: function(g, k){
      if(g.st === 'over'){ if(k === 'ok') G.gomoku = this.init(); return; }
      var d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k];
      if(d){ g.cx = (g.cx + d[0] + this.N) % this.N; g.cy = (g.cy + d[1] + this.N) % this.N; g.blink = 0; return; }
      if(k === 'ok') this.put(g, g.cx, g.cy);
    },
    tap: function(g, px, py){
      if(g.st === 'over'){ G.gomoku = this.init(); return; }
      var cx = Math.round((px - this.X0) / this.S), cy = Math.round((py - this.Y0) / this.S);
      if(cx < 0 || cy < 0 || cx >= this.N || cy >= this.N) return;
      g.cx = cx; g.cy = cy; this.put(g, cx, cy);
    },
    put: function(g, x, y){
      if(g.turn !== 1 || g.b[y][x]){ if(g.turn === 1) snd('wrong'); return; }
      g.b[y][x] = 1; g.last = [x, y]; g.n++; snd('gbeep');
      if(this.five(g.b, x, y, 1)){ this.end(g, 1); return; }
      if(g.n >= this.N * this.N){ this.end(g, 0); return; }
      g.turn = 2; g.wait = 450;
    },
    end: function(g, w){ g.st = 'over'; g.win = w; var r = rec(); if(w === 1){ r.gw++; snd('gwin'); } else if(w === 2){ r.gl++; snd('gover'); } L.save(); },
    five: function(b, x, y, who){ return this.lines(b, x, y, who).some(function(l){ return l[0] >= 5; }); },
    lines: function(b, x, y, who){
      var N = this.N, out = [];
      [[1, 0], [0, 1], [1, 1], [1, -1]].forEach(function(d){
        var c = 1, o = 0, i, nx, ny;
        for(i = 1; ; i++){ nx = x + d[0] * i; ny = y + d[1] * i; if(nx < 0 || ny < 0 || nx >= N || ny >= N) break; if(b[ny][nx] === who) c++; else { if(!b[ny][nx]) o++; break; } }
        for(i = 1; ; i++){ nx = x - d[0] * i; ny = y - d[1] * i; if(nx < 0 || ny < 0 || nx >= N || ny >= N) break; if(b[ny][nx] === who) c++; else { if(!b[ny][nx]) o++; break; } }
        out.push([c, o]);
      });
      return out;
    },
    val: function(b, x, y, who){
      var s = 0;
      this.lines(b, x, y, who).forEach(function(l){
        var c = l[0], o = l[1];
        if(c >= 5) s += 100000;
        else if(c === 4) s += o === 2 ? 10000 : o === 1 ? 1200 : 0;
        else if(c === 3) s += o === 2 ? 900 : o === 1 ? 110 : 0;
        else if(c === 2) s += o === 2 ? 90 : o === 1 ? 12 : 0;
        else s += o;
      });
      return s;
    },
    ai: function(g){
      var b = g.b, N = this.N, best = -1, bx = 5, by = 5, x, y;
      for(y = 0; y < N; y++) for(x = 0; x < N; x++){
        if(b[y][x]) continue;
        var near = false;
        for(var dy = -2; dy <= 2 && !near; dy++) for(var dx = -2; dx <= 2; dx++){ var yy = y + dy, xx = x + dx; if(yy >= 0 && xx >= 0 && yy < N && xx < N && b[yy][xx]){ near = true; break; } }
        if(!near) continue;
        b[y][x] = 2; var atk = this.val(b, x, y, 2); b[y][x] = 1; var def = this.val(b, x, y, 1); b[y][x] = 0;
        var s = atk + def * 0.8 + Math.random() * 30;
        if(s > best){ best = s; bx = x; by = y; }
      }
      if(b[by][bx]) return;
      b[by][bx] = 2; g.last = [bx, by]; g.n++; snd('tap');
      if(this.five(b, bx, by, 2)){ this.end(g, 2); return; }
      if(g.n >= N * N){ this.end(g, 0); return; }
      g.turn = 1;
    },
    step: function(g, dt){ g.blink += dt; if(g.st === 'play' && g.turn === 2){ g.wait -= dt; if(g.wait <= 0) this.ai(g); } },
    draw: function(g, x){
      var N = this.N, S = this.S, X0 = this.X0, Y0 = this.Y0, i, j;
      x.fillStyle = MID;
      for(i = 0; i < N; i++){ x.fillRect(X0, Y0 + i * S, (N - 1) * S + 1, 1); x.fillRect(X0 + i * S, Y0, 1, (N - 1) * S + 1); }
      [[2, 2], [8, 2], [5, 5], [2, 8], [8, 8]].forEach(function(p){ x.fillRect(X0 + p[0] * S - 1, Y0 + p[1] * S - 1, 3, 3); });
      for(j = 0; j < N; j++) for(i = 0; i < N; i++){
        var v = g.b[j][i]; if(!v) continue;
        var cx = X0 + i * S + 0.5, cy = Y0 + j * S + 0.5;
        x.beginPath(); x.arc(cx, cy, 6, 0, Math.PI * 2);
        if(v === 1){ x.fillStyle = INK; x.fill(); } else { x.fillStyle = BG; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); }
      }
      if(g.last){ x.fillStyle = g.b[g.last[1]][g.last[0]] === 1 ? BG : INK; x.fillRect(X0 + g.last[0] * S - 1, Y0 + g.last[1] * S - 1, 3, 3); }
      if(g.st === 'play' && Math.floor(g.blink / 300) % 2 === 0){
        x.strokeStyle = INK; x.lineWidth = 1; var qx = X0 + g.cx * S - 7.5, qy = Y0 + g.cy * S - 7.5;
        x.beginPath(); x.moveTo(qx, qy + 4); x.lineTo(qx, qy); x.lineTo(qx + 4, qy); x.moveTo(qx + 11, qy); x.lineTo(qx + 15, qy); x.lineTo(qx + 15, qy + 4);
        x.moveTo(qx + 15, qy + 11); x.lineTo(qx + 15, qy + 15); x.lineTo(qx + 11, qy + 15); x.moveTo(qx + 4, qy + 15); x.lineTo(qx, qy + 15); x.lineTo(qx, qy + 11); x.stroke();
      }
      x.fillStyle = INK; x.font = '10px sans-serif'; x.textAlign = 'center';
      x.fillText('你', 18, 30); x.beginPath(); x.arc(18, 44, 6, 0, Math.PI * 2); x.fill();
      x.fillText('电脑', 222, 30); x.beginPath(); x.arc(222, 44, 6, 0, Math.PI * 2); x.fillStyle = BG; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke();
      x.fillStyle = INK; x.fillText(g.turn === 1 ? '◀' : '▶', g.turn === 1 ? 18 : 222, 64);
      if(g.st === 'over') banner(x, g.win === 1 ? '你 赢 了' : g.win === 2 ? '电 脑 赢 了' : '和 棋', '按 5 再下一盘');
    },
    status: function(g){ var r = rec(); return (g.st === 'over' ? '这盘结束了' : g.turn === 1 ? '轮到你' : '电脑在想……') + '　战绩 ' + r.gw + ' 胜 ' + r.gl + ' 负'; }
  };

  // =====================================================================
  // 翻牌配对
  // =====================================================================
  var ICONS = [
    ['...#...', '.#.#.#.', '.##.##.', '#.###.#', '.#####.', '..###..', '...#...'],
    ['.......', '.###..#', '#.####.', '######.', '.###..#', '.......', '.......'],
    ['..###..', '.##....', '##.....', '##.....', '##.....', '.##....', '..###..'],
    ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '#.....#'],
    ['...#...', '..###..', '.#####.', '.#####.', '.#####.', '#######', '...#...'],
    ['....###', '..#####', '.####.#', '.###.##', '##.####', '#.###..', '#......'],
    ['...#...', '...#...', '..###..', '.#####.', '.##.##.', '.#####.', '..###..'],
    ['...#...', '..#.#..', '.#...#.', '#######', '.#...#.', '.#.#.#.', '.#####.']
  ];
  var PAIR = {
    CW: 44, CH: 36, GX: 6, GY: 6, X0: 23, Y0: 9,
    init: function(){
      var d = [], i; for(i = 0; i < 8; i++) d.push(i, i);
      for(i = d.length - 1; i > 0; i--){ var j = rnd(i + 1), t = d[i]; d[i] = d[j]; d[j] = t; }
      return { st: 'play', d: d, up: [], done: {}, open: [], wait: 0, moves: 0, cur: 0, blink: 0, left: 8 };
    },
    key: function(g, k){
      if(g.st === 'over'){ if(k === 'ok') G.pair = this.init(); return; }
      var c = g.cur % 4, r = Math.floor(g.cur / 4);
      if(k === 'left') c = (c + 3) % 4; if(k === 'right') c = (c + 1) % 4; if(k === 'up') r = (r + 3) % 4; if(k === 'down') r = (r + 1) % 4;
      g.cur = r * 4 + c; g.blink = 0;
      if(k === 'ok') this.flip(g, g.cur);
    },
    tap: function(g, px, py){
      if(g.st === 'over'){ G.pair = this.init(); return; }
      var c = Math.floor((px - this.X0 + this.GX / 2) / (this.CW + this.GX)), r = Math.floor((py - this.Y0 + this.GY / 2) / (this.CH + this.GY));
      if(c < 0 || r < 0 || c > 3 || r > 3) return; g.cur = r * 4 + c; this.flip(g, g.cur);
    },
    flip: function(g, i){
      if(g.wait > 0 || g.done[i] || g.open.indexOf(i) >= 0) return;
      g.open.push(i); snd('gbeep');
      if(g.open.length < 2) return;
      g.moves++;
      var a = g.open[0], b = g.open[1];
      if(g.d[a] === g.d[b]){
        g.done[a] = g.done[b] = 1; g.open = []; g.left--; snd('geat');
        if(!g.left){ g.st = 'over'; var r = rec(); if(!r.pair || g.moves < r.pair){ r.pair = g.moves; g.best = 1; } L.save(); snd('gwin'); }
      } else g.wait = 750;
    },
    step: function(g, dt){ g.blink += dt; if(g.wait > 0){ g.wait -= dt; if(g.wait <= 0){ g.open = []; g.wait = 0; } } },
    draw: function(g, x){
      for(var i = 0; i < 16; i++){
        var c = i % 4, r = Math.floor(i / 4), px = this.X0 + c * (this.CW + this.GX), py = this.Y0 + r * (this.CH + this.GY);
        var face = g.done[i] || g.open.indexOf(i) >= 0;
        if(g.done[i]){ x.fillStyle = MID; x.fillRect(px + 1, py + 1, this.CW - 2, this.CH - 2); }
        x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(px + 1, py + 1, this.CW - 2, this.CH - 2);
        if(face){
          var ic = ICONS[g.d[i]], ox = px + (this.CW - 21) / 2, oy = py + (this.CH - 21) / 2;
          x.fillStyle = INK;
          for(var yy = 0; yy < 7; yy++) for(var xx = 0; xx < 7; xx++) if(ic[yy].charAt(xx) === '#') x.fillRect(ox + xx * 3, oy + yy * 3, 3, 3);
        } else {
          x.fillStyle = INK;
          for(var k = 6; k < this.CW - 4; k += 6) for(var m = 6; m < this.CH - 4; m += 6) x.fillRect(px + k, py + m, 2, 2);
        }
        if(g.st === 'play' && i === g.cur && Math.floor(g.blink / 300) % 2 === 0){ x.strokeStyle = INK; x.lineWidth = 1; x.strokeRect(px - 2.5, py - 2.5, this.CW + 5, this.CH + 5); }
      }
      if(g.st === 'over') banner(x, '全 部 配 上 了', '用了 ' + g.moves + ' 步' + (g.best ? '　新纪录！' : '') + '　按 5 再来');
    },
    status: function(g){ var r = rec(); return '翻了 ' + g.moves + ' 次　还剩 ' + g.left + ' 对' + (r.pair ? '　最少 ' + r.pair + ' 次' : ''); }
  };

  var GAME = { koi: KOI, brick: BRICK, gomoku: GO, pair: PAIR };
  function state(id){
    if(!G[id]) G[id] = GAME[id].init();
    if(id === 'koi' && !G.koi.seed && G.koi.st !== 'ready') G.koi.seed = KOI.free(G.koi);
    return G[id];
  }

  // ---------- 画面小工具 ----------
  function dia(x, cx, cy, r){ x.fillStyle = INK; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r, cy); x.closePath(); x.fill(); }
  function banner(x, t, s){
    x.fillStyle = BG; x.fillRect(24, 62, W - 48, 54); x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(25, 63, W - 50, 52);
    x.fillStyle = INK; x.textAlign = 'center'; x.font = 'bold 15px sans-serif'; x.fillText(t, W / 2, 86); x.font = '10px sans-serif'; x.fillText(s, W / 2, 104);
  }
  function lcd(x){
    x.fillStyle = BG; x.fillRect(0, 0, W, H);
    x.fillStyle = GHOST; for(var yy = 0; yy < H; yy += 3) x.fillRect(0, yy, W, 1);   // 液晶的细横纹
  }

  // ---------- 循环：只有停在小游戏页面时才跑 ----------
  var looping = false, lastT = 0, lastSt = '';
  function frame(t){
    var c = UI.cur(), cv = document.getElementById('gcv');
    if(!c || c.v !== 'games' || !c.id || !GAME[c.id] || !cv){ looping = false; held = {}; pauseAll(); return; }
    var g = state(c.id), dt = lastT ? Math.min(50, t - lastT) : 16; lastT = t;
    if(L.paused){ if(GAME[c.id].pausable && g.st === 'play') g.st = 'pause'; }
    else GAME[c.id].step(g, dt);
    g = state(c.id);
    var x = cv.getContext('2d'); lcd(x); GAME[c.id].draw(g, x);
    var s = GAME[c.id].status(g); if(s !== lastSt){ lastSt = s; var e = document.getElementById('gst'); if(e) e.textContent = s; }
    requestAnimationFrame(frame);
  }
  function pauseAll(){ ['koi', 'brick'].forEach(function(k){ if(G[k] && G[k].st === 'play') G[k].st = 'pause'; }); }
  function run(){ if(looping) return; looping = true; lastT = 0; lastSt = ''; requestAnimationFrame(frame); }

  function press(k){
    var c = UI.cur(); if(!c || c.v !== 'games') return;
    if(k === 'back'){ UI.back(); return; }
    if(!c.id){
      if(k === 'up' || k === 'left'){ sel = (sel + LIST.length - 1) % LIST.length; snd('tap'); UI.render(); }
      else if(k === 'down' || k === 'right'){ sel = (sel + 1) % LIST.length; snd('tap'); UI.render(); }
      else if(k === 'ok') UI.open('games', { id: LIST[sel][0] });
      return;
    }
    if(k === 'reset'){ G[c.id] = GAME[c.id].init(); snd('tap'); return; }
    GAME[c.id].key(state(c.id), k);
  }

  // ---------- 页面 ----------
  var KEYS = [['1', ''], ['2', '▲', 'up'], ['3', ''], ['4', '◀', 'left'], ['5', 'OK', 'ok'], ['6', '▶', 'right'], ['7', ''], ['8', '▼', 'down'], ['9', ''], ['*', '返回', 'back'], ['0', ''], ['#', '重来', 'reset']];
  V.games = function(c){
    var id = c.id && GAME[c.id] ? c.id : null, r = rec(), scr;
    if(id) scr = '<canvas id="gcv" width="' + W + '" height="' + H + '"></canvas>';
    else {
      var best = { koi: '最高 ' + r.koi, brick: '最高 ' + r.brick, gomoku: r.gw + ' 胜 ' + r.gl + ' 负', pair: r.pair ? '最少 ' + r.pair + ' 次' : '' };
      scr = '<div class="gmenu"><div class="gm-t">— 小 游 戏 —</div>' + LIST.map(function(g, i){
        return '<button class="gm-i' + (i === sel ? ' on' : '') + '" data-act="open:games:' + g[0] + '"><b>' + (i + 1) + '. ' + g[1] + '</b><i>' + best[g[0]] + '</i><small>' + g[2] + '</small></button>';
      }).join('') + '</div>';
    }
    return '<div class="view gamesv">' + UI.sb('light') +
      '<div class="g-top"><button data-act="back">‹</button><b>' + (id ? NAME[id] : '小游戏') + '</b><span></span></div>' +
      '<div class="g-dev"><div class="g-bez"><div class="g-scr">' + scr + '</div><div class="g-st" id="gst">' + (id ? '' : '2 8 选择　5 进入') + '</div></div>' +
      '<div class="g-pad">' + KEYS.map(function(k){ return '<button data-gk="' + (k[2] || '') + '"' + (k[2] ? '' : ' class="dim"') + '><b>' + k[0] + '</b>' + (k[1] ? '<i>' + k[1] + '</i>' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="g-help">' + (id === 'gomoku' || id === 'pair' ? '可以直接点屏幕' : id === 'brick' ? '可以在屏幕上左右拖动' : id === 'koi' ? '可以在屏幕上滑动' : '') + '　电脑上可用方向键、空格</div></div>' +
      UI.homeBar(true) + '</div>';
  };
  V.games.after = function(c, el){
    var pad = L.$('.g-pad', el);
    if(pad){
      pad.addEventListener('pointerdown', function(e){
        var b = e.target.closest('[data-gk]'); if(!b) return; var k = b.getAttribute('data-gk'); if(!k) return;
        e.preventDefault(); b.classList.add('dn'); held[k] = 1; press(k);
      });
      var up = function(e){ var b = e.target.closest && e.target.closest('[data-gk]'); if(b){ b.classList.remove('dn'); held[b.getAttribute('data-gk')] = 0; } };
      pad.addEventListener('pointerup', up); pad.addEventListener('pointerleave', function(){ held = {}; [].forEach.call(pad.querySelectorAll('.dn'), function(b){ b.classList.remove('dn'); }); });
      pad.addEventListener('pointercancel', function(){ held = {}; });
    }
    var cv = L.$('#gcv', el);
    if(cv){
      var p0 = null;
      var pos = function(e){ var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H, e.clientX, e.clientY]; };
      cv.addEventListener('pointerdown', function(e){ e.preventDefault(); p0 = pos(e); if(c.id === 'brick') BRICK.drag(state('brick'), p0[0]); });
      cv.addEventListener('pointermove', function(e){ if(p0 && c.id === 'brick') BRICK.drag(state('brick'), pos(e)[0]); });
      cv.addEventListener('pointerup', function(e){
        if(!p0) return; var p = pos(e), dx = p[2] - p0[2], dy = p[3] - p0[3], s = p0; p0 = null;
        var g = state(c.id), G2 = GAME[c.id];
        if(Math.abs(dx) > 18 || Math.abs(dy) > 18){ if(c.id !== 'brick') G2.key(g, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); return; }
        if(G2.tap) G2.tap(g, s[0], s[1]); else G2.key(g, 'ok');
      });
      run();
    }
  };

  // ---------- 键盘 ----------
  var KMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
    '2': 'up', '8': 'down', '4': 'left', '6': 'right', '5': 'ok', ' ': 'ok', Enter: 'ok', '#': 'reset', r: 'reset', R: 'reset', Backspace: 'back' };
  function typing(e){ var t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable); }
  document.addEventListener('keydown', function(e){
    var c = UI.cur && UI.cur(); if(!c || c.v !== 'games' || typing(e) || L.paused || document.getElementById('modal')) return;
    var k = KMAP[e.key]; if(!k) return;
    e.preventDefault(); if(e.repeat && k !== 'up' && k !== 'down' && k !== 'left' && k !== 'right') return;
    held[k] = 1; if(!e.repeat) press(k); else if(!c.id) press(k);
  });
  document.addEventListener('keyup', function(e){ var k = KMAP[e.key]; if(k) held[k] = 0; });

  L.GAMES = { state: function(){ return G; }, rec: rec };   // 测试用
})();
