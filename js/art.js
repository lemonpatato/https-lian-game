/* 《莲》美术：程序绘制的 SVG 插画（统一风格：暗色平涂 + 金色线描）。
 * 照片类场景使用 assets/img 下的实拍素材（来自用户提供的参考图），关键文字均由程序叠加，避免 AI 生图出错。 */
(function(){
  'use strict';
  var A = {};
  L.ART = A;
  function svg(vb, body, extra){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" ' + (extra || '') + '>' + body + '</svg>'; }
  A.svg = svg;
  var G = '#b89a5e', G2 = '#d8bf86';

  // ---------- 标志 ----------
  A.lotusLogo = function(){
    var ticks = '';
    for(var i = 0; i < 12; i++){
      var a = i * 30 * Math.PI / 180, r1 = 104, r2 = i % 3 === 0 ? 92 : 97;
      ticks += '<line x1="' + (120 + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (120 - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (120 + r2 * Math.sin(a)).toFixed(1) + '" y2="' + (120 - r2 * Math.cos(a)).toFixed(1) + '" stroke="' + G + '" stroke-width="' + (i % 3 === 0 ? 2.2 : 1.2) + '"/>';
    }
    return svg('0 0 240 240',
      '<circle cx="120" cy="120" r="110" fill="none" stroke="' + G + '" stroke-width="1" stroke-dasharray="2 4" opacity=".8"/>' + ticks +
      '<g fill="none" stroke="#e9dcc0" stroke-width="1.6" stroke-linejoin="round">' +
      '<path d="M120 62 C108 84 108 112 120 132 C132 112 132 84 120 62Z"/>' +
      '<path d="M120 132 C100 120 88 100 86 80 C104 88 116 106 120 132Z"/>' +
      '<path d="M120 132 C140 120 152 100 154 80 C136 88 124 106 120 132Z"/>' +
      '<path d="M120 132 C96 130 78 118 66 102 C90 100 108 114 120 132Z"/>' +
      '<path d="M120 132 C144 130 162 118 174 102 C150 100 132 114 120 132Z"/>' +
      '<path d="M120 132 L120 176 M120 160 C112 166 104 168 96 168 M120 160 C128 166 136 168 144 168 M120 176 L110 188 M120 176 L130 188 M120 176 L120 192"/>' +
      '</g><circle cx="120" cy="104" r="2.2" fill="#c0392b"/>' +
      '<path d="M78 70 C70 56 84 46 98 52 C88 54 84 62 86 72Z" fill="none" stroke="#6e8fa8" stroke-width="1.6"/>' +
      '<path d="M162 150 C176 150 182 136 174 126 C176 138 168 146 158 146Z" fill="none" stroke="#6e8fa8" stroke-width="1.6"/>');
  };
  A.lotusMini = function(c){
    c = c || '#e9dcc0';
    return svg('0 0 100 70', '<g fill="none" stroke="' + c + '" stroke-width="2"><path d="M50 8 C42 22 42 40 50 54 C58 40 58 22 50 8Z"/><path d="M50 54 C36 46 28 34 26 20 C40 26 48 38 50 54Z"/><path d="M50 54 C64 46 72 34 74 20 C60 26 52 38 50 54Z"/><path d="M50 54 C32 54 18 46 10 36 C28 34 42 42 50 54Z"/><path d="M50 54 C68 54 82 46 90 36 C72 34 58 42 50 54Z"/><line x1="20" y1="62" x2="80" y2="62" stroke-width="1"/></g>');
  };
  // 头像：有照片（img）就用照片，否则是彩色底上的一个字
  A.avatar = function(ch, bg, img){ return img ? '<div class="avatar ph" style="background:' + bg + '"><img src="' + img + '" alt="' + L.esc(ch) + '"></div>' : '<div class="avatar" style="background:' + bg + '">' + L.esc(ch) + '</div>'; };

  // ---------- 应用图标 ----------
  var I = {
    chat: '<path d="M6 7h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H14l-6 5v-5H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>',
    browser: '<circle cx="16" cy="16" r="11" fill="none" stroke="#2f7cf6" stroke-width="2.2"/><ellipse cx="16" cy="16" rx="5" ry="11" fill="none" stroke="#2f7cf6" stroke-width="2"/><path d="M5 16h22M7 10h18M7 22h18" stroke="#2f7cf6" stroke-width="1.8"/>',
    album: '<circle cx="16" cy="10" r="5" fill="#f5a623"/><circle cx="10" cy="17" r="5" fill="#e74c3c" opacity=".9"/><circle cx="22" cy="17" r="5" fill="#2f7cf6" opacity=".9"/><circle cx="16" cy="22" r="5" fill="#34c759" opacity=".9"/>',
    notes: '<rect x="8" y="5" width="16" height="22" rx="2" fill="none" stroke="#f0a500" stroke-width="2"/><path d="M12 11h8M12 16h8M12 21h5" stroke="#f0a500" stroke-width="2"/>',
    files: '<path d="M4 10a2 2 0 0 1 2-2h7l3 3h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="none" stroke="#fff" stroke-width="2.2"/>',
    shuye: '<rect x="7" y="7" width="18" height="18" rx="3" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M11 13l5 5 5-5" fill="none" stroke="#fff" stroke-width="2.2"/>',
    settings: '<circle cx="16" cy="16" r="4.5" fill="none" stroke="#fff" stroke-width="2.2"/><g stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M7.5 24.5l2.8-2.8M21.7 10.3l2.8-2.8"/></g>',
    phone: '<path d="M10 5l4 6-3 3c1.5 3 4 5.5 7 7l3-3 6 4-2 4c-9 0-18-9-18-18z" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>',
    mail: '<rect x="5" y="8" width="22" height="16" rx="2" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M5 10l11 8 11-8" fill="none" stroke="#fff" stroke-width="2.2"/>',
    camera: '<rect x="4" y="10" width="24" height="15" rx="3" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="16" cy="17.5" r="4.5" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M11 10l2-3h6l2 3" fill="none" stroke="#fff" stroke-width="2.2"/>',
    music: '<path d="M12 22V8l12-3v14" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="9" cy="22" r="3" fill="#fff"/><circle cx="21" cy="19" r="3" fill="#fff"/>',
    eye: '<path d="M3 16c4-6 8-9 13-9s9 3 13 9c-4 6-8 9-13 9s-9-3-13-9z" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="16" cy="16" r="4" fill="#fff"/>',
    tv: '<rect x="4" y="8" width="24" height="16" rx="2" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M11 4l5 4 5-4M11 28h10" fill="none" stroke="#fff" stroke-width="2"/>',
    cam: '<path d="M6 11h14v10H6z" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M20 14l6-3v10l-6-3" fill="none" stroke="#fff" stroke-width="2"/><circle cx="10" cy="14" r="1.6" fill="#ff5a4a"/>',
    lotus: '<g fill="none" stroke="#e9dcc0" stroke-width="1.8"><path d="M16 6c-3 5-3 11 0 16 3-5 3-11 0-16z"/><path d="M16 22c-5-2-8-6-9-11 5 2 8 6 9 11zM16 22c5-2 8-6 9-11-5 2-8 6-9 11z"/></g>'
  };
  A.icon = function(k){ return svg('0 0 32 32', I[k] || ''); };

  // ---------- 壁纸 ----------
  A.lockWall = function(variant){
    var lotus = variant === 'lotus' ? '<g opacity=".55" transform="translate(150 700)"><ellipse cx="45" cy="40" rx="70" ry="10" fill="#2a4a4f"/><path d="M45 6c-6 10-6 22 0 32 6-10 6-22 0-32z M45 38c-10-4-16-12-18-22 10 4 16 12 18 22z M45 38c10-4 16-12 18-22-10 4-16 12-18 22z" fill="#e7b9b4"/></g>' : '';
    var wins = '';
    var bs = [[0,500,90,344],[90,450,80,394],[170,520,100,324],[270,470,120,374]];
    bs.forEach(function(b){
      wins += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" fill="#1a2230"/>';
      for(var y = b[1] + 30; y < 800; y += 46) for(var x = b[0] + 14; x < b[0] + b[2] - 10; x += 26) if(Math.sin(x * 7 + y * 3) > 0.72) wins += '<rect x="' + x + '" y="' + y + '" width="7" height="9" fill="#c9b37a" opacity=".85"/>';
    });
    return svg('0 0 390 844', '<rect width="390" height="844" fill="url(#lg1)"/><defs><linearGradient id="lg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3647"/><stop offset=".6" stop-color="#1b2332"/><stop offset="1" stop-color="#101520"/></linearGradient></defs>' +
      '<circle cx="336" cy="98" r="13" fill="#d8d2bf" opacity=".8"/>' + wins + '<rect x="0" y="620" width="390" height="40" fill="#3c4a5a" opacity=".18"/>' + lotus, 'preserveAspectRatio="xMidYMid slice"');
  };
  A.homeWall = function(variant){
    var extra = variant === 'lotus' ? '<g opacity=".28"><path d="M195 520c-14 24-14 52 0 76 14-24 14-52 0-76z M195 596c-24-10-38-28-42-52 24 10 38 28 42 52z M195 596c24-10 38-28 42-52-24 10-38 28-42 52z" fill="#fff"/></g>' : '';
    return svg('0 0 390 844', '<defs><linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7b6bf"/><stop offset=".5" stop-color="#93a3ab"/><stop offset="1" stop-color="#5f6f78"/></linearGradient></defs><rect width="390" height="844" fill="url(#hw)"/>' +
      '<path d="M0 520 C80 470 160 500 230 470 C300 440 350 460 390 450 L390 844 L0 844Z" fill="#7d8f98" opacity=".7"/>' +
      '<path d="M0 610 C90 570 170 600 250 575 C320 555 360 565 390 560 L390 844 L0 844Z" fill="#6a7b84" opacity=".8"/>' +
      '<path d="M0 700 C100 670 200 700 280 680 C330 668 370 672 390 670 L390 844 L0 844Z" fill="#56666f"/>' + extra, 'preserveAspectRatio="xMidYMid slice"');
  };

  // ---------- 相册照片 ----------
  A.ph = {};
  A.ph.group = function(){
    var ppl = '';
    var cols = ['#3a3530','#2f3a44','#4a3b36','#33302d','#3d4640','#2e2b33','#463c32','#2f3437'];
    for(var i = 0; i < 8; i++){
      var x = 38 + i * 46, y = 150 + (i % 2) * 8, c = cols[i];
      if(i === 6){ // 沈槐：侧脸望向窗外
        ppl += '<g><rect x="' + (x - 16) + '" y="' + (y + 20) + '" width="34" height="90" rx="14" fill="' + c + '"/><ellipse cx="' + (x + 4) + '" cy="' + (y + 4) + '" rx="13" ry="15" fill="#c9a98a"/><path d="M' + (x - 9) + ' ' + (y - 6) + ' q12 -14 26 0 v6 q-14 -6 -26 0z" fill="#1d1a17"/><ellipse cx="' + (x - 6) + '" cy="' + (y + 4) + '" rx="7" ry="12" fill="#1d1a17"/></g>';
      } else {
        ppl += '<g><rect x="' + (x - 17) + '" y="' + (y + 20) + '" width="34" height="90" rx="14" fill="' + c + '"/><circle cx="' + x + '" cy="' + (y + 4) + '" r="14" fill="#c9a98a"/><path d="M' + (x - 14) + ' ' + (y) + ' q14 -18 28 0 v-4 q-14 -14 -28 0z" fill="#1d1a17"/><circle cx="' + (x - 5) + '" cy="' + (y + 5) + '" r="1.3" fill="#222"/><circle cx="' + (x + 5) + '" cy="' + (y + 5) + '" r="1.3" fill="#222"/><path d="M' + (x - 4) + ' ' + (y + 11) + ' q4 3 8 0" stroke="#7a4a3a" fill="none"/></g>';
      }
    }
    return svg('0 0 400 300',
      '<rect width="400" height="300" fill="#b89f86"/>' +
      '<rect x="0" y="0" width="400" height="300" fill="url(#gp)"/><defs><linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7ae93"/><stop offset="1" stop-color="#8d755e"/></linearGradient></defs>' +
      '<rect x="40" y="18" width="62" height="34" fill="#e9dcc4"/><text x="71" y="41" font-size="15" text-anchor="middle" fill="#7a5c3d" font-family="serif">惠民</text>' +
      // 窗户：窗外是西塘新村
      '<rect x="232" y="10" width="160" height="120" fill="#5f6d78" stroke="#4a3b2e" stroke-width="6"/>' +
      '<rect x="235" y="13" width="154" height="114" fill="#7f8e98"/>' +
      '<rect x="240" y="40" width="30" height="60" fill="#8a6f64"/><rect x="274" y="30" width="34" height="70" fill="#957a6c"/><text x="291" y="52" font-size="9" fill="#e8dccb" text-anchor="middle" font-family="sans-serif">D</text>' +
      '<rect x="350" y="46" width="36" height="54" fill="#86695d"/>' +
      '<ellipse cx="330" cy="112" rx="40" ry="10" fill="#3d5752"/><ellipse cx="318" cy="110" rx="6" ry="2" fill="#5b7a5a"/><ellipse cx="342" cy="113" rx="7" ry="2" fill="#5b7a5a"/>' +
      '<rect x="309" y="98" width="2.4" height="8" fill="#1a1a1a" opacity=".85"/><circle cx="310.2" cy="96.8" r="1.6" fill="#1a1a1a" opacity=".85"/>' +
      '<line x1="312" y1="13" x2="312" y2="127" stroke="#4a3b2e" stroke-width="4"/>' +
      '<rect x="0" y="250" width="400" height="50" fill="#6e5a48"/>' + ppl +
      '<rect x="0" y="262" width="400" height="38" fill="#5e4b3b"/><circle cx="120" cy="272" r="9" fill="#e5e0d5"/><circle cx="260" cy="274" r="9" fill="#e5e0d5"/>' +
      '<rect x="296" y="266" width="16" height="9" rx="1.5" fill="#111"/><rect x="298" y="267.5" width="12" height="6" fill="#20232a"/><path d="M302 271 l2 -2.6 2 2.6z" fill="#d8bf86"/>' +
      '<text x="390" y="292" font-size="10" fill="#f5e3c4" text-anchor="end" font-family="monospace">2026.10.10 19:52</text>');
  };
  A.ph.book = function(){
    return svg('0 0 300 300',
      '<rect width="300" height="300" fill="#8b7a66"/><rect x="0" y="0" width="300" height="300" fill="#a08c74" opacity=".5"/>' +
      '<g transform="rotate(-4 150 150)"><rect x="22" y="40" width="256" height="210" fill="#efe6d2"/><line x1="150" y1="40" x2="150" y2="250" stroke="#cfc2a5" stroke-width="2"/>' +
      '<text x="40" y="66" font-size="9" fill="#555" font-family="serif">仁民市地方志·民俗卷</text><text x="230" y="66" font-size="9" fill="#555" font-family="serif">212</text>' +
      '<text x="40" y="86" font-size="12" fill="#222" font-family="serif" font-weight="bold">第七章　西塘旧俗</text>' +
      '<text x="40" y="104" font-size="10.5" fill="#333" font-family="serif">第三节　莲下</text>' +
      '<g font-size="8.4" fill="#444" font-family="serif"><text x="40" y="124">西塘一带旧有“莲下”之说。乡</text><text x="40" y="138">人遇水患、疫病，辄于塘边守</text><text x="40" y="152">夜，谓之“陪莲”。所陪者为何，</text><text x="40" y="166">诸说不一：或曰塘婆，或曰莲</text><text x="40" y="180">下菩萨，外乡人呼为“野佛”。</text><text x="40" y="194">其俗不见经传，亦无定式，至</text><text x="40" y="208">七十年代末渐绝。（采访：西</text><text x="40" y="222">塘新村居民，1991年）</text></g>' +
      '<g font-size="8.4" fill="#444" font-family="serif"><text x="164" y="86">……塘边旧有小祠一座，</text><text x="164" y="100">额曰“莲下”。祠中无像，</text><text x="164" y="114">唯一木龛，以红布覆之。</text><text x="164" y="128">守夜者多在周六晚，</text><text x="164" y="142">携莲子、清水，坐至天明。</text><text x="164" y="156">据称，守夜者不可应答</text><text x="164" y="170">任何呼唤，</text><text x="164" y="196" fill="#999">（下页）</text></g>' +
      '<rect x="190" y="214" width="76" height="30" fill="#fff" stroke="#999"/><text x="228" y="226" font-size="7" text-anchor="middle" fill="#333" font-family="sans-serif">仁民市图书馆</text><text x="228" y="238" font-size="7" text-anchor="middle" fill="#c00" font-family="sans-serif">应还日期 10-18</text></g>' +
      '<text x="290" y="292" font-size="10" fill="#f5e3c4" text-anchor="end" font-family="monospace">10.15 23:02</text>');
  };
  A.ph.food = function(){ return svg('0 0 300 300', '<rect width="300" height="300" fill="#efe4d0"/><circle cx="150" cy="150" r="100" fill="#fff"/><circle cx="150" cy="150" r="82" fill="#d9813a"/><circle cx="120" cy="130" r="14" fill="#f4d27a"/><circle cx="172" cy="168" r="18" fill="#6b8e4e"/><circle cx="160" cy="122" r="10" fill="#b5442d"/><rect x="230" y="40" width="10" height="200" rx="5" fill="#c9b08a" transform="rotate(14 235 140)"/>'); };
  A.ph.campus = function(){ return svg('0 0 300 300', '<rect width="300" height="300" fill="#bcd3df"/><rect y="190" width="300" height="110" fill="#7a9b6a"/><rect x="70" y="90" width="160" height="110" fill="#c9b9a0"/><polygon points="60,92 150,50 240,92" fill="#8a5a46"/><g fill="#5c6b78">' + (function(){ var s = ''; for(var i = 0; i < 5; i++) for(var j = 0; j < 3; j++) s += '<rect x="' + (84 + i * 28) + '" y="' + (104 + j * 28) + '" width="14" height="16"/>'; return s; })() + '</g><text x="150" y="82" font-size="11" text-anchor="middle" fill="#fff" font-family="serif">文学院</text>'); };
  A.ph.sunset = function(){ return svg('0 0 300 300', '<defs><linearGradient id="ss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9a066"/><stop offset="1" stop-color="#d06a4a"/></linearGradient></defs><rect width="300" height="300" fill="url(#ss)"/><circle cx="200" cy="170" r="30" fill="#f7d38a"/><path d="M0 190h40v-60h40v40h30v-90h40v110h30v-50h50v60h70v100H0z" fill="#5a4652"/>'); };
  A.ph.cat = function(){ return svg('0 0 300 300', '<rect width="300" height="300" fill="#9aa39a"/><rect y="200" width="300" height="100" fill="#7d837c"/><ellipse cx="150" cy="200" rx="70" ry="40" fill="#e3a35a"/><circle cx="110" cy="160" r="34" fill="#e3a35a"/><polygon points="86,140 92,108 108,132" fill="#e3a35a"/><polygon points="122,128 136,104 138,138" fill="#e3a35a"/><circle cx="100" cy="158" r="4" fill="#222"/><circle cx="120" cy="158" r="4" fill="#222"/><path d="M210 210 q40 -10 30 -50" stroke="#e3a35a" stroke-width="12" fill="none" stroke-linecap="round"/>'); };
  A.ph.cake = function(){ return svg('0 0 300 300', '<rect width="300" height="300" fill="#ecc3b3"/><rect x="70" y="140" width="160" height="90" fill="#fdf8f0"/><rect x="70" y="140" width="160" height="22" fill="#d9453c"/><rect x="146" y="96" width="8" height="44" fill="#f5c04a"/><ellipse cx="150" cy="90" rx="6" ry="10" fill="#f39c12"/><text x="150" y="200" font-size="14" text-anchor="middle" fill="#c0392b" font-family="sans-serif">小林 生日快乐</text>'); };
  A.ph.doc = function(){ return svg('0 0 300 300', '<rect width="300" height="300" fill="#d8d2c4"/><rect x="80" y="40" width="140" height="210" fill="#fff"/><g stroke="#999" stroke-width="5"><line x1="100" y1="80" x2="200" y2="80"/><line x1="100" y1="104" x2="190" y2="104"/><line x1="100" y1="128" x2="200" y2="128"/><line x1="100" y1="152" x2="170" y2="152"/></g><text x="150" y="232" font-size="11" text-anchor="middle" fill="#777" font-family="sans-serif">房屋租赁合同</text>'); };
  A.ph.duck = function(){ return svg('0 0 300 300', '<rect width="300" height="300" fill="#a9c2cf"/><rect y="180" width="300" height="120" fill="#8aa6b4"/><ellipse cx="150" cy="190" rx="60" ry="32" fill="#f5a623"/><circle cx="196" cy="150" r="26" fill="#f5a623"/><polygon points="220,150 244,156 220,162" fill="#e67e22"/><circle cx="204" cy="144" r="3.5" fill="#222"/>'); };
  A.ph.lotusYard = function(){
    return svg('0 0 300 300', '<rect width="300" height="300" fill="#5d665c"/><rect y="0" width="300" height="120" fill="#8a8f86"/><rect x="20" y="20" width="70" height="100" fill="#9d8676"/><rect x="200" y="10" width="80" height="110" fill="#94806f"/>' +
      '<ellipse cx="150" cy="210" rx="120" ry="60" fill="#6f6a60" stroke="#8c877b" stroke-width="8"/><ellipse cx="150" cy="210" rx="108" ry="50" fill="#2f4141"/>' +
      '<ellipse cx="110" cy="214" rx="26" ry="9" fill="#456b4a"/><ellipse cx="186" cy="200" rx="22" ry="8" fill="#456b4a"/>' +
      '<path d="M150 150c-8 14-8 30 0 44 8-14 8-30 0-44z M150 194c-14-6-22-16-24-30 14 6 22 16 24 30z M150 194c14-6 22-16 24-30-14 6-22 16-24 30z" fill="#ecc1bb"/>' +
      '<text x="290" y="292" font-size="10" fill="#eee" text-anchor="end" font-family="monospace">10.23 07:41</text>');
  };
  A.ph.noRemember = function(){
    return svg('0 0 300 300', '<rect width="300" height="300" fill="#0b0f12"/><rect x="0" y="0" width="300" height="300" fill="#1a2328" opacity=".6"/>' +
      '<rect x="0" y="0" width="16" height="300" fill="#2a2f33"/><rect x="284" y="0" width="16" height="300" fill="#2a2f33"/><rect x="0" y="0" width="300" height="12" fill="#2a2f33"/><line x1="150" y1="0" x2="150" y2="300" stroke="#2a2f33" stroke-width="5"/>' +
      '<ellipse cx="160" cy="210" rx="110" ry="50" fill="#0f1a1c"/><ellipse cx="160" cy="210" rx="100" ry="42" fill="#13262a"/>' +
      '<ellipse cx="120" cy="206" rx="18" ry="6" fill="#203b2e"/><ellipse cx="200" cy="218" rx="20" ry="6" fill="#203b2e"/>' +
      '<g opacity=".95"><rect x="96" y="150" width="10" height="30" fill="#2b2f36"/><circle cx="101" cy="144" r="7" fill="#c9b49a" opacity=".6"/><rect x="95" y="141" width="12" height="3.5" fill="#000"/></g>' +
      '<circle cx="230" cy="120" r="2" fill="#d9c99a"/><text x="290" y="292" font-size="10" fill="#bbb" text-anchor="end" font-family="monospace">10.28 03:12</text>');
  };
  A.ph.oldnotice = function(){ // 何姨收着的1980年原版公告（翻拍，泛黄）
    return svg('0 0 300 300', '<rect width="300" height="300" fill="#5a4a38"/><g transform="rotate(-3 150 150)"><rect x="46" y="22" width="210" height="262" fill="#d9c79c"/><rect x="46" y="22" width="210" height="262" fill="url(#onS)" opacity=".5"/>' +
      '<defs><radialGradient id="onS" cx=".3" cy=".7" r=".7"><stop offset="0" stop-color="#8a6a32"/><stop offset="1" stop-color="#d9c79c" stop-opacity="0"/></radialGradient></defs>' +
      '<text x="151" y="50" font-size="13" text-anchor="middle" font-family="serif" font-weight="bold" fill="#2a2016">仁民小区管理处公告</text><text x="151" y="66" font-size="9" text-anchor="middle" font-family="serif" fill="#3a2e20">第一号</text>' +
      '<g font-size="8.2" font-family="serif" fill="#2a2016"><text x="58" y="88">一、晚九时至早六时，禁止使用健身器材。</text><text x="58" y="104">二、保安一律佩戴墨镜，无墨镜者勿从。</text><text x="58" y="120">三、池中只有鲤鱼与莲花。</text><text x="58" y="136">四、周六日晚六时后，大门关闭。</text>' +
      '<text x="58" y="156" font-weight="bold">五、夜间如听见有人呼唤您的名字，</text><text x="70" y="170" font-weight="bold">请不要回应。</text><text x="58" y="190">……</text></g>' +
      '<circle cx="214" cy="240" r="22" fill="none" stroke="#9b3a2a" stroke-width="1.6" opacity=".7"/><text x="214" y="243" font-size="7" text-anchor="middle" fill="#9b3a2a" opacity=".8">管理处</text>' +
      '<text x="70" y="262" font-size="8" fill="#3a2e20" font-family="serif">一九八〇年六月</text></g><rect x="0" y="0" width="300" height="300" fill="#000" opacity=".08"/>');
  };
  A.ph.doctor = function(){ // 薯页封面：卫生室旧照
    return svg('0 0 300 300', '<rect width="300" height="300" fill="#cfd6d2"/><rect x="0" y="210" width="300" height="90" fill="#9aa39d"/><rect x="24" y="40" width="80" height="150" fill="#e7ece9" stroke="#8a948e"/>' +
      '<g fill="#5b8aa8">' + [0,1,2,3].map(function(r){ return [0,1,2].map(function(c){ return '<rect x="' + (32 + c * 24) + '" y="' + (52 + r * 34) + '" width="14" height="24" rx="3"/>'; }).join(''); }).join('') + '</g>' +
      '<rect x="150" y="120" width="130" height="70" fill="#f2f2ee"/><rect x="150" y="110" width="130" height="14" fill="#e3e3dd"/><path d="M196 40 h32 v20 h20 v32 h-20 v20 h-32 v-20 h-20 v-32 h20z" fill="#c0392b" opacity=".85" transform="scale(.6) translate(200 0)"/>' +
      '<text x="150" y="280" font-size="13" text-anchor="middle" fill="#3b4440" font-family="sans-serif">社区卫生室 · 老物件</text>');
  };
  A.ph.old = function(){ // 薯页封面：老照片
    return svg('0 0 300 300', '<rect width="300" height="300" fill="#b9a27a"/><rect x="20" y="20" width="260" height="260" fill="#8d7752"/><rect x="0" y="170" width="300" height="130" fill="#6d5b3e"/>' +
      '<path d="M40 170 L40 110 L90 80 L140 110 L140 170Z" fill="#4c3f2b"/><rect x="78" y="128" width="24" height="42" fill="#2b2318"/><path d="M180 170 L180 60 L250 60 L250 170Z" fill="#5a4a33"/>' +
      [0,1,2,3].map(function(r){ return '<rect x="190" y="' + (72 + r * 24) + '" width="14" height="12" fill="#3a3022"/><rect x="226" y="' + (72 + r * 24) + '" width="14" height="12" fill="#3a3022"/>'; }).join('') +
      '<ellipse cx="110" cy="230" rx="90" ry="22" fill="#3e3a2c"/><g fill="#7e8a5a"><ellipse cx="80" cy="226" rx="10" ry="3"/><ellipse cx="130" cy="236" rx="9" ry="3"/></g>' +
      '<rect width="300" height="300" fill="#000" opacity=".12"/><text x="262" y="292" font-size="11" text-anchor="end" fill="#e8d9b4" font-family="monospace">78.10</text>');
  };
  A.ph.night = function(){ // 薯页封面：夜里的小区
    return svg('0 0 300 300', '<rect width="300" height="300" fill="#0c1016"/><rect x="0" y="200" width="300" height="100" fill="#11151a"/><path d="M30 200 V80 H130 V200Z M170 200 V60 H280 V200Z" fill="#1b2027"/>' +
      [[50,100],[90,130],[200,80],[240,150],[200,120]].map(function(p){ return '<rect x="' + p[0] + '" y="' + p[1] + '" width="16" height="12" fill="#e9c46a" opacity=".75"/>'; }).join('') +
      '<rect x="252" y="110" width="16" height="12" fill="#c0392b" opacity=".6"/><ellipse cx="150" cy="250" rx="110" ry="24" fill="#0a1a1a"/><circle cx="150" cy="250" r="3" fill="#eae2cf" opacity=".5"/><text x="150" y="290" font-size="11" text-anchor="middle" fill="#5f6a75" font-family="sans-serif">02:14</text>');
  };
  A.ph.stairNotice = function(){ // 楼道公告（碎片A）——叠加在 corridor.jpg 上的告示
    return svg('0 0 300 220', '<rect x="0" y="0" width="300" height="220" fill="#efe8d6"/><rect x="0" y="0" width="300" height="220" fill="none" stroke="#b7a98a" stroke-width="4"/>' +
      '<text x="150" y="30" font-size="17" text-anchor="middle" font-family="serif" font-weight="bold" fill="#222">温馨提示</text>' +
      '<g font-size="12.5" font-family="serif" fill="#222"><text x="18" y="60">各位住户：近期楼道声控灯检修，</text><text x="18" y="82">夜间如灯光闪烁请原地稍候。</text><text x="18" y="112">如果您听见……</text></g>' +
      '<path d="M0 130 L40 124 L80 134 L120 126 L170 136 L210 127 L260 135 L300 128 L300 220 L0 220Z" fill="#5b6a63"/>' +
      '<text x="150" y="190" font-size="10" fill="#d6d6d6" text-anchor="middle" font-family="sans-serif">（下半张被撕掉了）</text>');
  };
  A.ph.p1978 = function(neg){
    var base = '<rect width="400" height="280" fill="#cdbb98"/>' +
      '<rect x="0" y="0" width="400" height="130" fill="#ddd0b4"/>' +
      // 背景：住宅楼（应于1980年建成）
      '<rect x="238" y="30" width="110" height="110" fill="#9a8a6e"/><g fill="#6d604b">' + (function(){ var s = ''; for(var i = 0; i < 6; i++) for(var j = 0; j < 5; j++) s += '<rect x="' + (248 + i * 16) + '" y="' + (40 + j * 19) + '" width="8" height="10"/>'; return s; })() + '</g>' +
      '<text x="340" y="48" font-size="12" fill="#e9dfc6" font-family="sans-serif" font-weight="bold">D</text>' +
      // 旧祠
      '<polygon points="70,112 120,90 170,112" fill="#5c4a36"/><rect x="82" y="112" width="76" height="40" fill="#7a644a"/><rect x="110" y="122" width="20" height="30" fill="#3b2e22"/>' +
      '<rect x="60" y="150" width="120" height="6" fill="#8d7a5c"/>' +
      // 池塘
      '<ellipse cx="200" cy="215" rx="190" ry="48" fill="#6d6a58"/><ellipse cx="150" cy="210" rx="20" ry="6" fill="#857f63"/><ellipse cx="240" cy="226" rx="24" ry="6" fill="#857f63"/><ellipse cx="300" cy="206" rx="16" ry="5" fill="#857f63"/>' +
      '<path d="M0 160 q60 -10 120 0 t140 -4 t140 6 v14 h-400z" fill="#a8977a"/>';
    if(!neg) return svg('0 0 400 280', base + '<rect width="400" height="280" fill="#7a5a2a" opacity=".12"/>', 'style="filter:sepia(.4)"');
    return svg('0 0 400 330', '<rect width="400" height="330" fill="#2a2014"/><g transform="translate(0 25)" style="filter:invert(1) sepia(.6) hue-rotate(160deg)">' + base + '</g>' +
      '<g fill="#d8a04a" font-family="monospace" font-size="13"><text x="10" y="17">◀ 21</text><text x="120" y="17">GB 21°</text><text x="260" y="17">81 6 3</text><text x="10" y="322">22 ▶</text><text x="300" y="322">SHANGHAI</text></g>' +
      '<g fill="#111">' + (function(){ var s = ''; for(var i = 0; i < 20; i++){ s += '<rect x="' + (i * 20 + 4) + '" y="4" width="9" height="0"/>'; } return s; })() + '</g>');
  };
  A.ph.monitor = function(){
    return svg('0 0 400 260', '<rect width="400" height="260" fill="#0d1110"/><g style="filter:grayscale(1)" opacity=".85">' +
      '<rect y="170" width="400" height="90" fill="#2b302d"/><rect x="40" y="120" width="6" height="60" fill="#666"/><rect x="40" y="120" width="70" height="6" fill="#666"/><rect x="104" y="120" width="6" height="60" fill="#666"/>' +
      '<circle cx="180" cy="150" r="26" fill="none" stroke="#777" stroke-width="5"/><rect x="176" y="150" width="6" height="30" fill="#777"/>' +
      '<rect x="270" y="130" width="40" height="8" fill="#777"/><rect x="286" y="138" width="8" height="40" fill="#777"/>' +
      '<g><rect x="70" y="128" width="10" height="34" fill="#9a9a9a"/><circle cx="75" cy="120" r="7" fill="#aaa"/></g>' +
      '<g opacity=".7" stroke="#bbb" stroke-width="2" fill="none"><path d="M350 150 q-20 -30 -40 -10 M350 150 q-10 -40 -30 -46 M350 150 q10 -36 -6 -52 M350 150 q26 -20 16 -48"/><ellipse cx="352" cy="156" rx="12" ry="8" fill="#555"/></g></g>' +
      '<rect width="400" height="260" fill="url(#scan)" opacity=".25"/><defs><pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#fff"/></pattern></defs>' +
      '<g font-family="monospace" font-size="14" fill="#e7e7e7"><text x="10" y="20">CAM-04 健身区</text><text x="390" y="20" text-anchor="end">2026-10-11 05:23:41</text><text x="10" y="250">REC</text></g>');
  };
  A.ph.peephole = function(state){
    var fig = '';
    if(state === 'figure') fig = '<g><rect x="168" y="118" width="64" height="150" rx="26" fill="#1c1f1c"/><ellipse cx="203" cy="104" rx="25" ry="29" fill="#2b2b26" transform="rotate(16 203 104)"/><path d="M180 86 q22 -20 46 4 l-4 30 q-6 -26 -40 -20z" fill="#0e0f0e"/><path d="M176 92 q-6 30 4 60" stroke="#0e0f0e" stroke-width="6" fill="none"/></g>' +
      '<g fill="#2a3b34" opacity=".9"><ellipse cx="186" cy="290" rx="9" ry="4"/><ellipse cx="216" cy="296" rx="9" ry="4"/><ellipse cx="176" cy="318" rx="9" ry="4"/><ellipse cx="208" cy="326" rx="9" ry="4"/></g>';
    if(state === 'wet') fig = '<g fill="#2a3b34" opacity=".9"><ellipse cx="186" cy="290" rx="9" ry="4"/><ellipse cx="216" cy="296" rx="9" ry="4"/><ellipse cx="176" cy="318" rx="9" ry="4"/><ellipse cx="208" cy="326" rx="9" ry="4"/><ellipse cx="160" cy="250" rx="7" ry="3"/><ellipse cx="140" cy="226" rx="6" ry="2.5"/></g>';
    return svg('0 0 400 400', '<defs><radialGradient id="fe" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#5d6b5f"/><stop offset=".7" stop-color="#2c3530"/><stop offset="1" stop-color="#050605"/></radialGradient><clipPath id="cc"><circle cx="200" cy="200" r="180"/></clipPath></defs>' +
      '<rect width="400" height="400" fill="#000"/><g clip-path="url(#cc)"><rect width="400" height="400" fill="url(#fe)"/>' +
      '<path d="M40 40 Q200 0 360 40 L330 360 Q200 400 70 360Z" fill="#3e4b43" opacity=".6"/>' +
      '<path d="M70 360 Q200 400 330 360 L300 250 Q200 270 100 250Z" fill="#4b4c45"/>' +
      '<path d="M200 60 l-6 150 h12z" fill="#d9d2a0" opacity=".18"/><ellipse cx="200" cy="58" rx="16" ry="5" fill="#f4eebd" opacity=".85"/>' +
      '<rect x="100" y="150" width="30" height="100" fill="#26302b" transform="skewY(-12)"/><rect x="280" y="120" width="26" height="110" fill="#26302b" transform="skewY(10)"/>' +
      fig + '</g><circle cx="200" cy="200" r="180" fill="none" stroke="#111" stroke-width="12"/><circle cx="200" cy="200" r="190" fill="none" stroke="#000" stroke-width="14"/>');
  };
  A.ph.notebook = function(){
    return svg('0 0 300 260', '<rect width="300" height="260" fill="#6b5a47"/><g transform="rotate(3 150 130)"><rect x="30" y="20" width="240" height="220" fill="#efe6cf"/>' +
      '<g stroke="#c9d2de" stroke-width="1">' + (function(){ var s = ''; for(var y = 50; y < 240; y += 22) s += '<line x1="30" y1="' + y + '" x2="270" y2="' + y + '"/>'; return s; })() + '</g>' +
      '<g font-family="KaiTi,STKaiti,Kaiti SC,serif" fill="#2b3a5e" font-size="15"><text x="44" y="68">九月初二。塘边。</text><text x="44" y="112">……请先确认声音的来源。</text><text x="44" y="156">不是每个叫你的，都是人。</text><text x="44" y="200">也不是每个叫你的，都不是。</text></g>' +
      '<text x="250" y="232" font-size="11" fill="#7a6a50" text-anchor="end" font-family="sans-serif">— 外婆的本子</text></g>');
  };
  A.ph.notePaper = function(){
    return svg('0 0 300 200', '<rect width="300" height="200" fill="#3a3a36"/><g transform="rotate(-6 150 100)"><rect x="40" y="40" width="220" height="120" fill="#f1ecdf"/><path d="M40 40h220" stroke="#d2c7ad" stroke-width="3"/>' +
      '<g font-family="KaiTi,STKaiti,Kaiti SC,serif" fill="#22325a" font-size="16"><text x="56" y="84">有人从室内呼唤您的名字……</text></g>' +
      '<text x="246" y="146" font-size="11" fill="#6a6a6a" text-anchor="end" font-family="KaiTi,STKaiti,serif">D栋 何 2011.4</text></g>');
  };

  // ---------- 保安（谜题03） ----------
  A.guard = function(n){
    var sun = n !== 1;
    var badge = n === 1 ? '07' : n === 2 ? '07' : '19';
    if(n === 1) badge = '—';
    var eyes = sun ? '<rect x="38" y="52" width="44" height="10" rx="3" fill="#060606"/><line x1="60" y1="55" x2="60" y2="58" stroke="#333"/>' : '<ellipse cx="50" cy="57" rx="4" ry="4.5" fill="#f1efe8"/><ellipse cx="70" cy="57" rx="4" ry="4.5" fill="#f1efe8"/><circle cx="50" cy="57" r="2" fill="#111"/><circle cx="70" cy="57" r="2" fill="#111"/>';
    var mouth = n === 1 ? '<path d="M50 74 q10 5 20 0" stroke="#5a3a30" stroke-width="1.6" fill="none"/>' : '<line x1="52" y1="74" x2="68" y2="74" stroke="#5a3a30" stroke-width="1.6"/>';
    var skin = n === 1 ? '#c8bba7' : '#c39c7e';
    return svg('0 0 120 150', '<rect width="120" height="150" fill="#0f1214"/><rect x="0" y="110" width="120" height="40" fill="#1a1d1f"/>' +
      '<path d="M18 150 q0 -48 42 -52 q42 4 42 52z" fill="#26313d"/><path d="M52 98 l8 12 8 -12" fill="#d9d4c7"/><rect x="58" y="104" width="4" height="30" fill="#1b2128"/>' +
      '<rect x="72" y="118" width="20" height="13" fill="#c9b37a"/><text x="82" y="128" font-size="9" text-anchor="middle" fill="#222" font-family="monospace" font-weight="bold">' + badge + '</text>' +
      '<rect x="74" y="140" width="16" height="4" fill="#9a8a5a"/>' +
      '<ellipse cx="60" cy="62" rx="22" ry="26" fill="' + skin + '"/>' +
      '<path d="M34 46 q26 -26 52 0 v-6 q-26 -16 -52 0z" fill="#1d2630"/><rect x="32" y="40" width="56" height="7" rx="2" fill="#1d2630"/><rect x="52" y="34" width="16" height="6" fill="#c9b37a"/>' + eyes + mouth);
  };

  // ---------- 野佛（四种形态） ----------
  A.deity = function(form){
    var bg = '<rect width="300" height="360" fill="#0b0d0e"/><radialGradient id="dg' + form + '" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#2a2a22" stop-opacity=".9"/><stop offset="1" stop-color="#0b0d0e" stop-opacity="0"/></radialGradient><rect width="300" height="360" fill="url(#dg' + form + ')"/>';
    var silk = '<g stroke="#d6d0c0" stroke-width=".5" opacity=".35" fill="none"><path d="M0 40 Q150 120 300 30"/><path d="M20 0 Q140 160 280 0"/><path d="M0 120 Q150 170 300 110"/></g>';
    var pedestal = '<g><ellipse cx="150" cy="296" rx="96" ry="18" fill="#1f2620"/>' +
      '<path d="M60 290 q20 -26 40 0 q20 -30 50 0 q30 -30 50 0 q20 -26 40 0" fill="#3b2f25" stroke="' + G + '" stroke-width="1.2"/>' +
      '<path d="M76 300 q16 -16 32 0 q20 -20 42 0 q22 -20 42 0 q16 -16 32 0" fill="#2e251d" stroke="' + G + '" stroke-width="1"/></g>';
    var body = '<g><path d="M150 120 q-50 10 -58 80 q-4 40 10 86 h96 q14 -46 10 -86 q-8 -70 -58 -80z" fill="#4a3a28" stroke="' + G + '" stroke-width="1.4"/>' +
      '<path d="M110 200 q40 30 80 0 M106 232 q44 30 88 0 M112 262 q38 18 76 0" stroke="' + G2 + '" stroke-width="1" fill="none" opacity=".8"/>' +
      '<path d="M128 228 q22 -14 44 0 q-22 16 -44 0z" fill="#5c4830" stroke="' + G + '"/>' +
      '<ellipse cx="150" cy="96" rx="26" ry="32" fill="#7d6644" stroke="' + G + '" stroke-width="1.4"/>' +
      '<path d="M134 92 q6 3 12 0 M154 92 q6 3 12 0" stroke="#231a10" stroke-width="1.6" fill="none"/>' +
      '<path d="M146 112 q4 2 8 0" stroke="#231a10" stroke-width="1.4" fill="none"/>' +
      '<circle cx="150" cy="78" r="2.2" fill="#c0392b"/>' +
      '<path d="M120 70 q30 -40 60 0 q-30 -18 -60 0z" fill="#3b2e20" stroke="' + G + '"/></g>';
    if(form === 1){
      return svg('0 0 300 360', bg + silk +
        '<rect y="220" width="300" height="140" fill="#0e1a1b"/><g opacity=".9" fill="none" stroke="#8fb3ad" stroke-width="1.2">' +
        '<path d="M150 150 q-6 40 0 80 q6 40 -4 120"/><path d="M150 230 q-40 20 -70 70 M150 230 q40 20 70 70 M150 210 q-60 0 -100 40 M150 210 q60 0 100 40 M150 250 q-20 40 -50 90 M150 250 q20 40 50 90"/></g>' +
        '<ellipse cx="150" cy="170" rx="36" ry="46" fill="#9cc7c0" opacity=".14" stroke="#9cc7c0" stroke-opacity=".5"/><ellipse cx="150" cy="170" rx="18" ry="24" fill="#cfe7e1" opacity=".12"/>' +
        '<g fill="#cde4dc" opacity=".5"><circle cx="138" cy="160" r="1.5"/><circle cx="160" cy="176" r="1.2"/><circle cx="150" cy="190" r="1"/></g>' +
        '<ellipse cx="150" cy="226" rx="120" ry="8" fill="none" stroke="#9cc7c0" stroke-opacity=".3"/>');
    }
    if(form === 2) return svg('0 0 300 360', bg + '<circle cx="150" cy="110" r="70" fill="none" stroke="' + G + '" stroke-opacity=".35"/><circle cx="150" cy="110" r="84" fill="none" stroke="' + G + '" stroke-opacity=".15" stroke-dasharray="3 5"/>' + body + pedestal);
    var cracks = '<g stroke="#120c06" stroke-width="1.6" fill="none"><path d="M150 64 l-6 20 8 10 -10 22"/><path d="M108 170 l14 16 -6 20 12 18"/><path d="M190 190 l-12 12 6 18"/></g>' +
      '<g fill="#0b0d0e"><path d="M120 170 q10 -6 18 4 q-8 12 -18 -4z"/><path d="M168 216 q12 -4 16 8 q-12 6 -16 -8z"/></g>' +
      '<g fill="#2a1d12" opacity=".8"><circle cx="129" cy="172" r="2"/><circle cx="176" cy="218" r="2"/></g>';
    var legs = '<g stroke="#2b2520" stroke-width="5" fill="none" stroke-linecap="round"><path d="M110 280 q-40 -20 -70 10 l-14 40"/><path d="M190 280 q40 -20 70 10 l14 40"/><path d="M118 290 q-30 10 -50 50"/><path d="M182 290 q30 10 50 50"/></g>' +
      '<g stroke="' + G + '" stroke-width="1" fill="none" opacity=".6"><path d="M110 280 q-40 -20 -70 10 l-14 40"/><path d="M190 280 q40 -20 70 10 l14 40"/></g>';
    var roots = '<g stroke="#4d5a3a" stroke-width="2" fill="none" opacity=".9"><path d="M100 300 q-10 -60 20 -110 q10 -20 0 -50"/><path d="M200 300 q14 -70 -16 -120"/><path d="M150 300 q-30 -40 -20 -120"/></g>';
    if(form === 3) return svg('0 0 300 360', bg + silk + legs + body + cracks + roots + pedestal);
    // 第四形态：后期真实形态
    var petals = '';
    for(var i = 0; i < 9; i++){
      var a = (-80 + i * 20) * Math.PI / 180;
      var x = 150 + 120 * Math.sin(a), y = 210 - 110 * Math.cos(a);
      petals += '<path d="M150 210 Q' + (150 + 70 * Math.sin(a - 0.25)).toFixed(0) + ' ' + (210 - 70 * Math.cos(a - 0.25)).toFixed(0) + ' ' + x.toFixed(0) + ' ' + y.toFixed(0) + ' Q' + (150 + 70 * Math.sin(a + 0.25)).toFixed(0) + ' ' + (210 - 70 * Math.cos(a + 0.25)).toFixed(0) + ' 150 210Z" fill="#3a2a26" stroke="' + G + '" stroke-width=".8" opacity=".85"/>';
      petals += '<ellipse cx="' + (150 + 80 * Math.sin(a)).toFixed(0) + '" cy="' + (210 - 74 * Math.cos(a)).toFixed(0) + '" rx="4.5" ry="2.6" fill="#e9e2c9"/><circle cx="' + (150 + 80 * Math.sin(a)).toFixed(0) + '" cy="' + (210 - 74 * Math.cos(a)).toFixed(0) + '" r="1.6" fill="#111"/>';
    }
    var bigLegs = '<g stroke="#1e1a16" stroke-width="7" fill="none" stroke-linecap="round"><path d="M120 270 q-70 -60 -110 -10 l-6 80"/><path d="M180 270 q70 -60 110 -10 l6 80"/><path d="M126 284 q-50 0 -80 70"/><path d="M174 284 q50 0 80 70"/><path d="M134 290 q-20 30 -30 70"/><path d="M166 290 q20 30 30 70"/></g>' +
      '<g stroke="' + G + '" stroke-width="1" fill="none" opacity=".5"><path d="M120 270 q-70 -60 -110 -10 l-6 80"/><path d="M180 270 q70 -60 110 -10 l6 80"/></g>';
    return svg('0 0 300 360', bg + '<g stroke="#e8e2d0" stroke-width=".5" opacity=".4" fill="none"><path d="M0 0 L150 210 L300 0"/><path d="M0 100 L150 210 L300 90"/><path d="M0 200 L150 210 L300 210"/><path d="M60 0 L150 210 L240 0"/></g>' +
      bigLegs + petals + body + cracks + '<g fill="#e9e2c9"><ellipse cx="150" cy="150" rx="5" ry="3"/><ellipse cx="120" cy="250" rx="4" ry="2.4"/><ellipse cx="182" cy="246" rx="4" ry="2.4"/></g><g fill="#111"><circle cx="150" cy="150" r="1.8"/><circle cx="120" cy="250" r="1.4"/><circle cx="182" cy="246" r="1.4"/></g>' + pedestal);
  };

  // ---------- 内层游戏场景（插画） ----------
  A.sc = {};
  function room(wall, floor){ return '<rect width="400" height="300" fill="' + wall + '"/><path d="M0 220 L400 220 L400 300 L0 300Z" fill="' + floor + '"/><rect y="216" width="400" height="5" fill="rgba(0,0,0,.25)"/>'; }
  function lamp(x, c){ return '<rect x="' + (x - 26) + '" y="10" width="52" height="6" fill="#e9e4c8"/><path d="M' + (x - 26) + ' 16 L' + (x - 70) + ' 220 L' + (x + 70) + ' 220 L' + (x + 26) + ' 16Z" fill="' + (c || '#f3e7b0') + '" opacity=".06"/>'; }
  function paper(x, y, w, h, title, c){ return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (c || '#e8dfc6') + '"/><text x="' + (x + w / 2) + '" y="' + (y + 13) + '" font-size="8.5" text-anchor="middle" font-family="serif" fill="#2a241b" font-weight="bold">' + title + '</text><g stroke="#8a7f68" stroke-width="1.6">' + (function(){ var s = ''; for(var yy = y + 22; yy < y + h - 6; yy += 7) s += '<line x1="' + (x + 6) + '" y1="' + yy + '" x2="' + (x + w - 6 - (yy % 3) * 4) + '" y2="' + yy + '"/>'; return s; })() + '</g>'; }
  A.paperIcon = paper;
  A.sc.guardroom = function(){
    return svg('0 0 400 300', room('#2c3532', '#1c1f1d') + lamp(200) +
      '<rect x="30" y="40" width="150" height="100" fill="#0e1622" stroke="#555" stroke-width="5"/><g stroke="#3a4552" stroke-width="3">' + (function(){ var s = ''; for(var y = 48; y < 140; y += 10) s += '<line x1="33" y1="' + y + '" x2="177" y2="' + y + '"/>'; return s; })() + '</g>' +
      '<circle cx="150" cy="70" r="5" fill="#f0d98a" opacity=".7"/>' +
      paper(206, 36, 64, 84, '值班表', '#efe9dc') + paper(284, 30, 70, 100, '工作守则', '#ddd5bd') +
      '<rect x="20" y="170" width="300" height="16" fill="#5a4a36"/><rect x="30" y="186" width="10" height="60" fill="#3b3024"/><rect x="300" y="186" width="10" height="60" fill="#3b3024"/>' +
      '<rect x="60" y="150" width="70" height="22" fill="#d9cfb4" transform="rotate(-3 95 160)"/><text x="95" y="165" font-size="8" text-anchor="middle" fill="#3a2f22" font-family="serif" transform="rotate(-3 95 160)">留宿登记表</text>' +
      '<rect x="170" y="128" width="64" height="44" fill="#1a1d1c" stroke="#333" stroke-width="3"/><rect x="174" y="132" width="56" height="34" fill="#22312c"/><ellipse cx="202" cy="155" rx="16" ry="5" fill="#2e4a45"/><text x="176" y="140" font-size="5" fill="#cfd" font-family="monospace">CAM-02 莲花池</text>' +
      '<rect x="250" y="156" width="50" height="16" fill="#111" rx="2"/><rect x="256" y="158" width="38" height="6" fill="#222"/><text x="275" y="182" font-size="7" text-anchor="middle" fill="#888" font-family="sans-serif">墨镜</text>' +
      '<rect x="340" y="100" width="40" height="120" fill="#3b4441"/><circle cx="372" cy="160" r="2.5" fill="#999"/>' +
      '<rect x="345" y="60" width="30" height="30" fill="#e6e0d0"/><text x="360" y="79" font-size="10" text-anchor="middle" font-family="serif" fill="#8e2a22">7</text>');
  };
  A.sc.gym = function(){
    return svg('0 0 400 300', '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f8b8f"/><stop offset="1" stop-color="#b6b9b0"/></linearGradient></defs><rect width="400" height="300" fill="url(#sky)"/>' +
      '<rect x="0" y="40" width="70" height="160" fill="#8a776a"/><rect x="330" y="30" width="70" height="170" fill="#7e6c60"/>' +
      '<g fill="#5b4d44">' + (function(){ var s = ''; for(var y = 52; y < 190; y += 22){ s += '<rect x="12" y="' + y + '" width="12" height="12"/><rect x="40" y="' + y + '" width="12" height="12"/><rect x="342" y="' + (y - 8) + '" width="12" height="12"/><rect x="372" y="' + (y - 8) + '" width="12" height="12"/>'; } return s; })() + '</g>' +
      '<rect y="200" width="400" height="100" fill="#6b6e66"/><rect y="200" width="400" height="100" fill="#3d6d58" opacity=".35"/>' +
      '<g stroke="#e2d6b5" stroke-width="5" fill="none" stroke-linecap="round"><path d="M90 230 v-60 h60 v60"/><path d="M90 196 h60"/></g><g stroke="#4e7fa0" stroke-width="6" fill="none"><circle cx="200" cy="200" r="26"/></g><rect x="197" y="200" width="6" height="40" fill="#4e7fa0"/>' +
      '<g stroke="#d1a04a" stroke-width="6" fill="none" stroke-linecap="round"><path d="M250 240 l20 -50 l20 50"/><path d="M256 222 h28"/></g>' +
      paper(18, 120, 52, 64, '居民公告', '#efe6cf') + paper(80, 96, 50, 60, '检修告示', '#e0ddd5') +
      '<rect x="310" y="150" width="34" height="70" fill="#2d3a40"/><rect x="314" y="156" width="26" height="22" fill="#9fc2c5"/><text x="327" y="170" font-size="5.5" text-anchor="middle" fill="#123" font-family="sans-serif">维修查询</text><rect x="318" y="186" width="18" height="10" fill="#555"/>' +
      '<path d="M360 300 q10 -60 40 -80 v80z" fill="#3b5a49"/>');
  };
  A.sc.office = function(){
    return svg('0 0 400 300', room('#d8d3c5', '#8c8270') + lamp(200, '#fff') +
      '<rect x="0" y="0" width="400" height="26" fill="#2f6a55"/><text x="200" y="18" font-size="12" text-anchor="middle" fill="#fff" font-family="sans-serif">仁民物业管理处 · 服务台</text>' +
      '<rect x="40" y="160" width="300" height="60" fill="#a7987c"/><rect x="40" y="154" width="300" height="10" fill="#c7b999"/>' +
      '<g><rect x="180" y="104" width="36" height="52" rx="12" fill="#3c6b5a"/><circle cx="198" cy="94" r="14" fill="#d1b195"/><path d="M184 88 q14 -16 28 0z" fill="#2b2420"/><circle cx="193" cy="95" r="1.3" fill="#222"/><circle cx="203" cy="95" r="1.3" fill="#222"/></g>' +
      '<rect x="250" y="120" width="56" height="38" fill="#222"/><rect x="254" y="124" width="48" height="28" fill="#6f9bb3"/>' +
      paper(30, 50, 70, 90, '物业通讯录', '#f4f1e6') + paper(110, 50, 54, 70, '内部文件', '#e6e1d2') +
      '<rect x="350" y="60" width="44" height="160" fill="#7b7466"/><g stroke="#5b554b" stroke-width="2"><line x1="350" y1="100" x2="394" y2="100"/><line x1="350" y1="140" x2="394" y2="140"/><line x1="350" y1="180" x2="394" y2="180"/></g>' +
      '<rect x="80" y="140" width="40" height="16" fill="#fff"/><text x="100" y="151" font-size="6" text-anchor="middle" fill="#333" font-family="sans-serif">新居民登记</text>');
  };
  A.sc.clinic = function(){
    return svg('0 0 400 300', room('#cfd6d3', '#9aa39f') + lamp(140, '#fff') +
      '<rect x="0" y="0" width="400" height="24" fill="#c95b4c"/><text x="200" y="17" font-size="12" text-anchor="middle" fill="#fff" font-family="sans-serif">仁民小区 社区卫生室</text>' +
      '<rect x="20" y="50" width="100" height="160" fill="#e9ecea" stroke="#9aa" stroke-width="3"/><g stroke="#9aa" stroke-width="2"><line x1="20" y1="100" x2="120" y2="100"/><line x1="20" y1="150" x2="120" y2="150"/></g>' +
      '<g>' + (function(){ var s = ''; for(var i = 0; i < 5; i++) s += '<rect x="' + (30 + i * 18) + '" y="78" width="12" height="20" rx="2" fill="#4f7fc2"/><rect x="' + (30 + i * 18) + '" y="74" width="12" height="5" fill="#fff"/>'; return s; })() + '</g>' +
      '<rect x="160" y="150" width="140" height="10" fill="#e8e8e8"/><rect x="160" y="160" width="140" height="40" fill="#cdd4d1"/><rect x="164" y="200" width="6" height="20" fill="#888"/><rect x="290" y="200" width="6" height="20" fill="#888"/>' +
      '<path d="M310 40 v180 M310 40 h80" stroke="#aaa" stroke-width="3"/><path d="M312 44 q10 90 0 176 h60 q-10 -90 0 -176z" fill="#e6efe9" opacity=".9"/>' +
      '<g><rect x="200" y="88" width="34" height="56" rx="12" fill="#f4f4f4"/><circle cx="217" cy="76" r="13" fill="#d8b89c"/><path d="M204 72 q13 -16 26 0 v-4 q-13 -10 -26 0z" fill="#d6d2cc"/><circle cx="212" cy="77" r="1.2" fill="#222"/><circle cx="222" cy="77" r="1.2" fill="#222"/></g>' +
      '<rect x="244" y="112" width="34" height="44" fill="#f7f2e3" transform="rotate(4 260 134)"/><text x="261" y="126" font-size="5.5" text-anchor="middle" fill="#333" font-family="sans-serif" transform="rotate(4 260 134)">内部规定</text>');
  };
  A.sc.sanitation = function(){
    return svg('0 0 400 300', '<rect width="400" height="300" fill="#7d837e"/><rect x="0" y="230" width="400" height="70" fill="#4c4f4a"/>' +
      '<rect x="120" y="60" width="140" height="170" fill="#3d4a44" stroke="#2a312d" stroke-width="5"/><rect x="132" y="74" width="116" height="10" fill="#e9e2c9"/><text x="190" y="82" font-size="8" text-anchor="middle" fill="#2a2a2a" font-family="sans-serif">环卫处 · 闲人免进</text><circle cx="246" cy="150" r="4" fill="#bbb"/>' +
      '<rect x="280" y="110" width="40" height="56" fill="#c9c3b2"/><rect x="288" y="118" width="24" height="16" fill="#333"/><g fill="#777">' + (function(){ var s = ''; for(var i = 0; i < 4; i++) for(var j = 0; j < 3; j++) s += '<rect x="' + (287 + j * 9) + '" y="' + (138 + i * 6) + '" width="6" height="4"/>'; return s; })() + '</g><text x="300" y="176" font-size="7" text-anchor="middle" fill="#222" font-family="sans-serif">内线电话</text>' +
      '<rect x="40" y="150" width="56" height="80" fill="#2f6a4e"/><rect x="36" y="146" width="64" height="10" fill="#27573f"/><rect x="340" y="160" width="40" height="70" fill="#5a6e8a"/>' +
      '<rect x="60" y="90" width="40" height="40" fill="#b8b19c"/><rect x="64" y="94" width="32" height="30" fill="#e9e2c9"/><text x="80" y="110" font-size="6" text-anchor="middle" fill="#2e6a4e" font-family="sans-serif">宣传单</text>');
  };
  A.sc.basement = function(open){
    return svg('0 0 400 300', '<rect width="400" height="300" fill="#1a1d1b"/><path d="M100 0 L300 0 L260 300 L140 300Z" fill="#232825"/>' +
      (function(){ var s = ''; for(var i = 0; i < 8; i++){ var y = 160 + i * 18, w = 60 + i * 14; s += '<rect x="' + (200 - w / 2) + '" y="' + y + '" width="' + w + '" height="6" fill="#3a3f3b"/>'; } return s; })() +
      '<rect x="150" y="40" width="100" height="120" fill="' + (open ? '#050505' : '#2d332f') + '" stroke="#555" stroke-width="4"/>' +
      (open ? '<path d="M200 60 l-30 100 h60z" fill="#d9c27a" opacity=".08"/>' : '<g stroke="#4a514c" stroke-width="3">' + (function(){ var s = ''; for(var x = 160; x < 250; x += 12) s += '<line x1="' + x + '" y1="44" x2="' + x + '" y2="156"/>'; return s; })() + '</g><rect x="192" y="96" width="16" height="20" fill="#7a6a3a"/>') +
      '<rect x="258" y="70" width="44" height="58" fill="#d8ccad" transform="rotate(6 280 100)"/><path d="M258 118 l10 4 8 -6 10 6 10 -4 6 6" stroke="#1a1d1b" stroke-width="4" fill="none" transform="rotate(6 280 100)"/><text x="280" y="86" font-size="7" text-anchor="middle" fill="#3a2f22" font-family="serif" transform="rotate(6 280 100)">公　告</text>' +
      '<text x="200" y="30" font-size="10" text-anchor="middle" fill="#9a9a8a" font-family="sans-serif">地下区域 · 暂停开放</text>' +
      '<ellipse cx="200" cy="290" rx="70" ry="6" fill="#2b4a48" opacity=".6"/>');
  };
  A.sc.greenbelt = function(){
    return svg('0 0 400 300', '<rect width="400" height="300" fill="#8e958c"/><rect x="0" y="0" width="400" height="120" fill="#a7aca3"/>' +
      '<rect x="0" y="60" width="400" height="20" fill="#7a6c60"/>' +
      (function(){ var s = ''; for(var i = 0; i < 9; i++){ var x = 20 + i * 46; s += '<rect x="' + (x + 14) + '" y="120" width="8" height="70" fill="#4a3b2e"/><circle cx="' + (x + 18) + '" cy="110" r="30" fill="' + (i % 2 ? '#3f5e45' : '#4a6b4d') + '"/>'; } return s; })() +
      '<rect y="190" width="400" height="110" fill="#43603f"/><g fill="#35502f">' + (function(){ var s = ''; for(var i = 0; i < 40; i++) s += '<path d="M' + (i * 10) + ' 300 q3 -30 6 0z"/>'; return s; })() + '</g>' +
      '<g stroke="#2b2b2b" stroke-width="1.2" fill="#7a5a3e"><path d="M300 240 q10 -20 30 -10 q-10 10 -30 10z"/></g><path d="M300 240 q10 -20 30 -10" stroke="#222" fill="none"/>' +
      '<rect x="60" y="200" width="70" height="30" fill="#f1ead6"/><rect x="92" y="230" width="6" height="26" fill="#777"/><text x="95" y="219" font-size="10" text-anchor="middle" fill="#2e6a4e" font-family="sans-serif">爱护绿植</text>' +
      '<g fill="#2a2a2a" opacity=".5"><path d="M220 250 q8 -14 16 0 z"/><path d="M226 262 q6 -10 12 0z"/></g>');
  };
  A.sc.board = function(){
    return svg('0 0 400 300', '<rect width="400" height="300" fill="#6f7a78"/><rect y="230" width="400" height="70" fill="#4a4d4a"/>' +
      '<rect x="60" y="40" width="280" height="180" fill="#2e5a4a" stroke="#1d3a30" stroke-width="8"/><rect x="60" y="30" width="280" height="16" fill="#1d3a30"/><text x="200" y="42" font-size="11" text-anchor="middle" fill="#e9e2c9" font-family="sans-serif">社 区 公 告 栏</text>' +
      paper(80, 60, 110, 140, '仁民小区社区公告', '#e9dfc6') + paper(204, 64, 56, 70, '临时通告', '#f2ecdb') + paper(270, 60, 54, 60, '寻猫启事', '#fff') +
      '<rect x="80" y="220" width="8" height="40" fill="#333"/><rect x="312" y="220" width="8" height="40" fill="#333"/>');
  };
  A.sc.building = function(){
    return svg('0 0 400 300', '<rect width="400" height="300" fill="#9aa1a1"/><rect x="40" y="20" width="320" height="230" fill="#8b7464"/>' +
      (function(){ var s = ''; for(var y = 36; y < 230; y += 34) for(var x = 60; x < 340; x += 44) s += '<rect x="' + x + '" y="' + y + '" width="22" height="20" fill="#4a5258"/>'; return s; })() +
      '<rect y="250" width="400" height="50" fill="#5a5d5a"/><rect x="180" y="200" width="40" height="50" fill="#2f2a26"/>');
  };

  // ---------- 小区地图 ----------
  A.map = function(opt){
    // 仿真实小区入口的“平面示意图”导视牌：浅色印刷底、绿色标题条、红色“您现在的位置”
    opt = opt || {};
    var here = opt.here, locked = opt.locked || {}, seen = opt.seen || {};
    var F = 'font-family="&quot;PingFang SC&quot;,&quot;Microsoft YaHei&quot;,&quot;Noto Sans CJK SC&quot;,sans-serif"';
    function loc(id, x, y, w, h, name, fill, shape){
      var lk = locked[id];
      var s = '<g class="loc" data-act="inner:go:' + id + '">';
      if(shape === 'ell') s += '<ellipse cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" rx="' + (w / 2) + '" ry="' + (h / 2) + '" fill="' + fill + '" stroke="#6f9aa8" stroke-width="1.2"/>';
      else s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.5" fill="' + (lk ? '#e2dfd7' : fill) + '" stroke="' + (lk ? '#7d796f' : '#8f7150') + '" stroke-width="1" ' + (lk ? 'stroke-dasharray="3 2"' : '') + '/>';
      if(name) s += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 4) + '" font-size="' + (lk ? 10.5 : 13) + '" font-weight="' + (lk ? 500 : 600) + '" text-anchor="middle" fill="' + (lk ? '#4f4b43' : '#241f16') + '" ' + F + '>' + name + (lk ? '（未开放）' : '') + '</text>';
      if(seen[id]) s += '<path d="M' + (x + w - 10) + ' ' + (y + 6) + 'l2.5 3 5-6" stroke="#2f7a4b" stroke-width="1.6" fill="none"/>';
      return s + '</g>';
    }
    var pos = { gate: [180, 392], guard: [231, 379], board: [130, 369], gym: [82, 319], green: [32, 180], pond: [276, 198], office: [277, 307], clinic: [240, 331], sanitation: [314, 331], d: [313, 62], under: [231, 115], abc: [102, 90] };
    var h = here && pos[here] ? pos[here] : null;
    var road = '#d7d3c7', dash = '<line x1="180" y1="14" x2="180" y2="388" stroke="#fff" stroke-width="1.2" stroke-dasharray="7 6"/><line x1="12" y1="278" x2="348" y2="278" stroke="#fff" stroke-width="1.2" stroke-dasharray="7 6"/>';
    return svg('0 -32 360 484',
      '<rect y="-32" width="360" height="484" fill="#f1efe6"/><text x="14" y="-12" font-size="10" fill="#4a463e" ' + F + '>导 视 图  ·  GUIDE MAP</text><line x1="14" y1="-5" x2="346" y2="-5" stroke="#cfcabd"/>' +
      '<rect x="170" y="10" width="20" height="382" fill="' + road + '"/><rect x="10" y="270" width="340" height="16" fill="' + road + '"/>' + dash +
      loc('green', 12, 14, 40, 240, '', '#bcd5a6') + '<text x="32" y="120" font-size="12" font-weight="600" fill="#2c5228" writing-mode="tb" text-anchor="middle" ' + F + '>绿化带</text>' +
      '<circle cx="24" cy="40" r="5" fill="#9fc28a"/><circle cx="40" cy="70" r="5" fill="#9fc28a"/><circle cx="24" cy="200" r="5" fill="#9fc28a"/><circle cx="40" cy="230" r="5" fill="#9fc28a"/>' +
      loc('a', 66, 22, 72, 58, 'A栋', '#f1d5ad') + loc('b', 66, 100, 72, 58, 'B栋', '#f1d5ad') + loc('c', 204, 22, 62, 58, 'C栋', '#f1d5ad') +
      loc('d', 278, 14, 70, 96, 'D栋', '#ecc7b6') + loc('under', 196, 100, 70, 30, '地下区域', '#d6d3ca') +
      loc('pond', 206, 150, 140, 96, '莲花池', '#a7cfdc', 'ell') +
      '<ellipse cx="248" cy="196" rx="10" ry="4" fill="#7fb37f"/><ellipse cx="300" cy="206" rx="12" ry="4" fill="#7fb37f"/>' +
      loc('gym', 22, 296, 120, 46, '健身器材区', '#dfe8cf') + loc('board', 98, 356, 64, 26, '公告栏', '#ebe3cf') +
      loc('office', 204, 296, 146, 22, '物业管理办公室', '#e9e0cc') + loc('clinic', 204, 320, 72, 22, '卫生室', '#e9e0cc') + loc('sanitation', 278, 320, 72, 22, '环卫处', '#e9e0cc') +
      loc('guard', 204, 364, 54, 30, '保安室', '#e9e0cc') +
      loc('gate', 150, 394, 60, 18, '小区入口', '#d7d3c7') +
      (h ? '<g pointer-events="none"><path d="M' + h[0] + ' ' + h[1] + 'c-7-9-9-12-9-16a9 9 0 0 1 18 0c0 4-2 7-9 16z" transform="translate(0,-2)" fill="#d93a2b" stroke="#fff" stroke-width="1.2"/><circle cx="' + h[0] + '" cy="' + (h[1] - 18) + '" r="3.2" fill="#fff"/><rect x="' + (h[0] - 34) + '" y="' + (h[1] - 44) + '" width="68" height="15" rx="3" fill="#d93a2b"/><text x="' + h[0] + '" y="' + (h[1] - 33) + '" font-size="9.5" fill="#fff" text-anchor="middle" ' + F + '>您现在的位置</text></g>' : '') +
      '<rect x="0" y="414" width="360" height="38" fill="#2f6e4f"/><text x="14" y="438" font-size="15" fill="#fff" font-weight="bold" ' + F + '>仁民小区 平面示意图</text>' +
      '<text x="346" y="431" font-size="8.5" fill="#d9efe2" text-anchor="end" ' + F + '>仁民物业服务中心 制</text><text x="346" y="443" font-size="8.5" fill="#d9efe2" text-anchor="end" ' + F + '>N ↑</text>');
  };

  // 关系图节点位置（环形）
  A.ring = function(nodes, edges, sel){
    var cx = 180, cy = 175, R = 138, s = '';
    var pos = {};
    nodes.forEach(function(n, i){ var a = i / nodes.length * Math.PI * 2 - Math.PI / 2; pos[n.id] = [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#3a3530" stroke-dasharray="2 5"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (R - 40) + '" fill="none" stroke="#2a2724"/>';
    edges.forEach(function(e){ var a = pos[e[0]], b = pos[e[1]]; if(!a || !b) return; s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + (e[3] || '#8a7650') + '" stroke-width="1.4" opacity=".8"/><text x="' + ((a[0] + b[0]) / 2) + '" y="' + ((a[1] + b[1]) / 2 - 3) + '" font-size="9" text-anchor="middle" fill="#bfa978" font-family="sans-serif">' + L.esc(e[2]) + '</text>'; });
    nodes.forEach(function(n){ var p = pos[n.id]; var on = sel === n.id;
      s += '<g class="nd" data-act="graph:sel:' + n.id + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="22" fill="' + (n.known ? '#2a241b' : '#151515') + '" stroke="' + (on ? '#f0d890' : n.known ? '#b89a5e' : '#3a3a3a') + '" stroke-width="' + (on ? 2.5 : 1.4) + '"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" font-size="' + (n.known ? 12 : 16) + '" text-anchor="middle" fill="' + (n.known ? '#eae2cf' : '#555') + '" font-family="serif">' + (n.known ? L.esc(n.short) : '?') + '</text></g>';
    });
    s += '<g><circle cx="' + cx + '" cy="' + cy + '" r="30" fill="#0f0f0f" stroke="#6d5d3d"/></g>';
    return svg('0 0 360 350', s.replace('</g>' + '<g><circle cx="' + cx, '</g><g><circle cx="' + cx) + '<g transform="translate(' + (cx - 22) + ' ' + (cy - 16) + ') scale(.44)">' + A.lotusMini('#b89a5e').replace(/<\/?svg[^>]*>/g, '') + '</g>');
  };

  // ---------- 实景照片（assets/photo/），取代早期的手绘插画 ----------
  // 照片基于实拍素材合成（见 tools/make_album.py 与 docs/11_图片来源与许可.md），不绘制人物。
  var REAL = { campus: 'campus', cake: 'cake', cat: 'cat', sunset: 'sunset', food: 'food', duck: 'duck', book: 'book', doc: 'doc', group: 'group',
    lotusYard: 'lotusyard', noRemember: 'noremember', oldnotice: 'oldnotice', doctor: 'doctor', old: 'old', night: 'night', stairNotice: 'stair',
    monitor: 'monitor', notebook: 'notebook', notePaper: 'notepaper' };
  function realImg(f){ return '<img class="phimg" src="assets/photo/' + f + '.jpg" alt="">'; }
  Object.keys(REAL).forEach(function(k){ A.ph[k] = function(){ return realImg(REAL[k]); }; });
  A.ph.p1978 = function(neg){ return realImg(neg ? 'p1978neg' : 'p1978'); };
  A.ph.peephole = function(state){ return '<img class="phimg" src="assets/scene/' + ({ figure: 'peep_2', wet: 'peep_wet' }[state] || 'peep_1') + '.jpg" alt="">'; };
})();
