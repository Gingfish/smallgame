(function () {
  'use strict';

  var I = window.WillIcons;

  var CATS = [
    { key: 'casual', dir: 'casual', name: '消遣', sub: '随手玩一局，轻松不费脑', icon: 'zap', color: '#d97706', soft: '#fffbeb' },
    { key: 'focus', dir: 'focus', name: '专注力', sub: '把注意力锁定在唯一目标上', icon: 'eye', color: '#4f46e5', soft: '#eef2ff' },
    { key: 'control', dir: 'control', name: '自制力', sub: '对诱惑说不，学会延迟满足', icon: 'shield', color: '#0891b2', soft: '#ecfeff' },
    { key: 'patience', dir: 'patience', name: '忍耐力', sub: '把正确的事持续做下去', icon: 'hourglass', color: '#d97706', soft: '#fffbeb' },
    { key: 'resistance', dir: 'resistance', name: '抗干扰', sub: '在复杂信息中保持判断清晰', icon: 'wind', color: '#db2777', soft: '#fdf2f8' }
  ];

  var MECH = {
    'tap-rush': '快速点击', 'target-grid': '目标筛选', 'hold': '长按坚持',
    'reaction': '信号反应', 'wait': '静止克制', 'memory-seq': '序列记忆',
    'timing': '精准停摆', 'count': '数量辨识', 'stroop': '色词判断',
    'balance': '稳定控制', 'order': '顺序执行', 'flappy': '飞鸟计分'
  };

  var GAME_INDEX = [
    { id: 'g06', cat: 'casual', title: '翻牌配对', desc: '翻开方块记住顺序，像配对卡片一样轻松玩。', icon: 'brain', mech: 'memory-seq', level: 1 },
    { id: 'g07', cat: 'casual', title: '停停看', desc: '看准时机按下停止，越接近目标越开心。', icon: 'target', mech: 'timing', level: 1 },
    { id: 'g08', cat: 'casual', title: '转转停', desc: '指针绕圈转，点停在高亮扇区。', icon: 'compass', mech: 'timing', level: 1 },
    { id: 'g09', cat: 'casual', title: '数一数', desc: '在图形堆里数出指定图形的数量。', icon: 'grid', mech: 'count', level: 1 },
    { id: 'g10', cat: 'casual', title: '找最大', desc: '在图形堆里找最大或最小的那个。', icon: 'eye', mech: 'target-grid', level: 1 },
    { id: 'g11', cat: 'casual', title: '跟着圈圈', desc: '让小点跟着虚线圈慢慢走。', icon: 'shield', mech: 'balance', level: 1 },
    { id: 'g12', cat: 'casual', title: '数字接龙', desc: '按数字从小到大依次点击，像接龙一样。', icon: 'chart', mech: 'order', level: 1 },
    { id: 'g19', cat: 'casual', title: '找不同', desc: '找出颜色与其他图形不同的那一个。', icon: 'eye', mech: 'target-grid', level: 1 },
    { id: 'g20', cat: 'casual', title: '一线之间', desc: '在很窄的区域里按下停止。', icon: 'compass', mech: 'timing', level: 1 },
    { id: 'g21', cat: 'casual', title: '倒着数', desc: '从大到小点击数字。', icon: 'layers', mech: 'order', level: 1 },
    { id: 'g22', cat: 'casual', title: '别碰它', desc: '看着诱饵不动手，坚持到结束。', icon: 'lock', mech: 'wait', level: 1 },
    { id: 'g23', cat: 'casual', title: '排除圆形', desc: '圆形不要点，其他形状都点。', icon: 'close', mech: 'target-grid', level: 1 },
    { id: 'g24', cat: 'casual', title: '长按一下', desc: '按住图形等进度走完。', icon: 'flame', mech: 'hold', level: 1 },
    { id: 'g25', cat: 'casual', title: '慢悠悠', desc: '慢慢跟随圆圈，别着急。', icon: 'moon', mech: 'balance', level: 1 },
    { id: 'g26', cat: 'casual', title: '快手指', desc: '看到绿色就点，反应越快越好。', icon: 'zap', mech: 'reaction', level: 1 },
    { id: 'g32', cat: 'casual', title: '木头人', desc: '当个木头人，别动也别点。', icon: 'lock', mech: 'wait', level: 1 },
    { id: 'g33', cat: 'casual', title: '稳住六边形', desc: '按住六边形别松手。', icon: 'shield', mech: 'hold', level: 1 },
    { id: 'g34', cat: 'casual', title: '多停几次', desc: '连续八次停摆，随点随玩。', icon: 'compass', mech: 'timing', level: 1 },
    { id: 'g35', cat: 'casual', title: '长一点记忆', desc: '记住更长的亮起顺序。', icon: 'brain', mech: 'memory-seq', level: 1 },
    { id: 'g36', cat: 'casual', title: '慢点也行', desc: '不赶时间，慢慢点击目标。', icon: 'clock', mech: 'tap-rush', level: 1 },
    { id: 'g37', cat: 'casual', title: '数数游戏', desc: '一轮一轮数图形，轻松消遣。', icon: 'grid', mech: 'count', level: 1 },
    { id: 'g38', cat: 'casual', title: '等等看', desc: '等一等，别急着点。', icon: 'hourglass', mech: 'wait', level: 1 },
    { id: 'g44', cat: 'casual', title: '找粉色菱形', desc: '一大堆图形里找粉色菱形。', icon: 'grid', mech: 'count', level: 1 },
    { id: 'g45', cat: 'casual', title: '青色在哪', desc: '在相近颜色里找出青色。', icon: 'compass', mech: 'target-grid', level: 1 },
    { id: 'g46', cat: 'casual', title: '反着点', desc: '星形不点，其他都点。', icon: 'close', mech: 'target-grid', level: 1 },
    { id: 'g47', cat: 'casual', title: '快速闪记', desc: '闪光很快，看清楚顺序再点。', icon: 'brain', mech: 'memory-seq', level: 1 },
    { id: 'g48', cat: 'casual', title: '不看它', desc: '诱饵就在眼前，就是不动手。', icon: 'eye', mech: 'wait', level: 1 },
    { id: 'g49', cat: 'casual', title: '稳住再点', desc: '等信号出现再出手。', icon: 'pulse', mech: 'reaction', level: 1 },
    { id: 'g50', cat: 'casual', title: '变规则', desc: '每轮换一个规则，跟着变。', icon: 'flame', mech: 'target-grid', level: 1 },
    { id: 'g51', cat: 'casual', title: '飞鸟消遣', desc: '点击让小鸟起飞，穿过柱子数字就增加，撞上就掉下来。', icon: 'zap', mech: 'flappy', level: 1 },

    { id: 'g01', cat: 'focus', title: '专注追击', desc: '快速点击不断出现的目标图形，在时限内尽量多命中。', icon: 'target', mech: 'tap-rush', level: 1 },
    { id: 'g02', cat: 'focus', title: '数字狙击', desc: '在混排图块中只点击指定数字，训练注意聚焦。', icon: 'grid', mech: 'target-grid', level: 1 },
    { id: 'g03', cat: 'focus', title: '形状猎手', desc: '从多种图形里准确定位指定形状，不被其他形状带走。', icon: 'eye', mech: 'target-grid', level: 2 },
    { id: 'g04', cat: 'focus', title: '色彩锁定', desc: '只看颜色不看形状，把目标颜色逐一点出来。', icon: 'compass', mech: 'target-grid', level: 1 },
    { id: 'g05', cat: 'focus', title: '闪序记忆', desc: '记住依次亮起的方块，再按相同顺序还原。', icon: 'brain', mech: 'memory-seq', level: 2 },

    { id: 'g14', cat: 'control', title: '忍住不点', desc: '诱饵不断闪动，坚持到时间结束都不要点击。', icon: 'hand', mech: 'wait', level: 1 },
    { id: 'g15', cat: 'control', title: '红灯止步', desc: '只在绿灯亮起时行动，任何抢跑都记为失误。', icon: 'shield', mech: 'reaction', level: 2 },
    { id: 'g16', cat: 'control', title: '禁色回避', desc: '跳过被禁止的颜色，只点击其余所有图块。', icon: 'close', mech: 'target-grid', level: 1 },
    { id: 'g17', cat: 'control', title: '延迟满足', desc: '更长的静止克制挑战，熬过诱惑才能拿到满分。', icon: 'hourglass', mech: 'wait', level: 2 },
    { id: 'g18', cat: 'control', title: '克制连击', desc: '追击目标的同时避开高频出现的诱饵。', icon: 'target', mech: 'tap-rush', level: 2 },

    { id: 'g27', cat: 'patience', title: '长按蓄力', desc: '按住中心图形直到进度填满，中途松手即归零。', icon: 'hand', mech: 'hold', level: 1 },
    { id: 'g28', cat: 'patience', title: '分段坚持', desc: '连续完成多次长按，保持稳定输出不中断。', icon: 'layers', mech: 'hold', level: 2 },
    { id: 'g29', cat: 'patience', title: '静待花开', desc: '不做任何操作，安静坚持四十秒。', icon: 'moon', mech: 'wait', level: 2 },
    { id: 'g30', cat: 'patience', title: '呼吸守衡', desc: '慢速移动的圆圈，跟随节奏长时间维持。', icon: 'pulse', mech: 'balance', level: 2 },
    { id: 'g31', cat: 'patience', title: '持久追击', desc: '四十五秒连续点击目标，考验长时间专注。', icon: 'target', mech: 'tap-rush', level: 2 },

    { id: 'g39', cat: 'resistance', title: '色词干扰', desc: '按文字的墨色选择色块，不要被文字含义带走。', icon: 'eye', mech: 'stroop', level: 2 },
    { id: 'g40', cat: 'resistance', title: '名实相符', desc: '点击形状与文字描述一致的图块。', icon: 'layers', mech: 'target-grid', level: 2 },
    { id: 'g41', cat: 'resistance', title: '噪声定位', desc: '在大量干扰图形中找到唯一的目标形状。', icon: 'target', mech: 'target-grid', level: 3 },
    { id: 'g42', cat: 'resistance', title: '闪烁诱饵', desc: '诱饵出现比例更高，持续辨别真假目标。', icon: 'zap', mech: 'tap-rush', level: 3 },
    { id: 'g43', cat: 'resistance', title: '混乱顺序', desc: '颜色与形状被打乱，仍按数字顺序执行。', icon: 'chart', mech: 'order', level: 2 }
  ];

  var state = { query: '', cat: 'all' };

  function catOf(key) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].key === key) return CATS[i];
    return CATS[0];
  }

  function pathOf(g) {
    return 'games/' + catOf(g.cat).dir + '/' + g.id + '/index.html';
  }

  function doneOf(g) {
    try { return localStorage.getItem('willgame:done:' + g.id) === '1'; } catch (e) { return false; }
  }

  function bestOf(g) {
    try { return parseInt(localStorage.getItem('willgame:best:' + g.id) || '0', 10) || 0; } catch (e) { return 0; }
  }

  function countOf(cat) {
    return GAME_INDEX.filter(function (g) { return g.cat === cat; }).length;
  }

  function dots(level) {
    var out = '';
    for (var i = 1; i <= 3; i++) {
      out += '<svg class="' + (i <= level ? '' : 'dot-off') + '" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><circle cx="4" cy="4" r="3.2" fill="currentColor"/></svg>';
    }
    return out;
  }

  function cardHtml(g) {
    var c = catOf(g.cat);
    var done = doneOf(g);
    return '<a class="card" href="' + pathOf(g) + '" style="--cat:' + c.color + ';--cat-soft:' + c.soft + '">' +
      '<div class="card-top"><span class="num">' + g.id.toUpperCase() + '</span><span class="card-icon">' + I.icon(g.icon, 21) + '</span></div>' +
      '<h3>' + g.title + '</h3><p>' + g.desc + '</p>' +
      '<div class="card-foot"><span class="tag">' + (MECH[g.mech] || '综合训练') + '</span><span class="dots" style="color:' + c.color + '">' + dots(g.level) + '</span></div>' +
      '<div class="card-status' + (done ? ' done' : '') + '">' +
        (done ? I.icon('check', 14) + ' 已完成 · 最佳 ' + bestOf(g) + ' 分' : '尚未挑战') +
      '</div></a>';
  }

  function filtered() {
    var q = state.query.trim().toLowerCase();
    return GAME_INDEX.filter(function (g) {
      if (state.cat !== 'all' && g.cat !== state.cat) return false;
      if (!q) return true;
      return (g.id + g.title + g.desc + MECH[g.mech]).toLowerCase().indexOf(q) >= 0;
    });
  }

  function render() {
    var list = filtered();
    var completed = GAME_INDEX.filter(doneOf).length;
    var html =
      '<header class="hero"><div class="hero-inner">' +
        '<div class="hero-brand">' + I.icon('brain', 20) + '<span>鲸鱼岛乐乐站 · 小游戏合集</span></div>' +
        '<h1>鲸鱼岛乐乐站</h1>' +
        '<p>三十个消遣小游戏，二十个意志训练；随手点开就能玩。</p>' +
        '<div class="hero-stats">' +
          '<div class="stat"><strong>' + GAME_INDEX.length + '</strong><span>个小游戏</span></div>' +
          '<div class="stat"><strong>' + countOf('casual') + '</strong><span>消遣类</span></div>' +
          '<div class="stat"><strong>' + (GAME_INDEX.length - countOf('casual')) + '</strong><span>意志类</span></div>' +
          '<div class="stat"><strong>' + completed + '</strong><span>已完成</span></div>' +
        '</div>' +
      '</div></header>' +
      '<main class="main">' +
        '<div class="toolbar">' +
          '<label class="search">' + I.icon('search', 18) + '<input id="searchInput" type="search" placeholder="搜索游戏名称、编号或机制" value="' + state.query.replace(/"/g, '&quot;') + '"></label>' +
          '<div class="tabs" id="tabs"></div>' +
          '<span class="result-count" id="resultCount"></span>' +
        '</div><div id="sections"></div>' +
        '<div class="footer">鲸鱼岛乐乐站 · 图形均由 SVG 矢量绘制</div>' +
      '</main>';

    document.getElementById('app').innerHTML = html;

    var tabs = document.getElementById('tabs');
    var tabData = [{ key: 'all', name: '全部' }].concat(CATS.map(function (c) { return { key: c.key, name: c.name, icon: c.icon }; }));
    tabs.innerHTML = tabData.map(function (t) {
      return '<button class="tab' + (state.cat === t.key ? ' active' : '') + '" data-cat="' + t.key + '">' +
        (t.icon ? I.icon(t.icon, 15) : '') + t.name + '</button>';
    }).join('');
    tabs.onclick = function (e) {
      var b = e.target.closest('.tab');
      if (!b) return;
      state.cat = b.getAttribute('data-cat');
      render();
    };

    var input = document.getElementById('searchInput');
    input.addEventListener('input', function () {
      state.query = input.value;
      var pos = input.selectionStart;
      render();
      var next = document.getElementById('searchInput');
      next.focus();
      next.setSelectionRange(pos, pos);
    });

    document.getElementById('resultCount').textContent = '共 ' + list.length + ' 项';

    var sections = document.getElementById('sections');
    if (!list.length) {
      sections.innerHTML = '<div class="empty">没有找到匹配的小游戏，换个关键词试试。</div>';
      return;
    }
    sections.innerHTML = CATS.map(function (c) {
      var items = list.filter(function (g) { return g.cat === c.key; });
      if (!items.length) return '';
      return '<section class="section" style="--cat:' + c.color + ';--cat-soft:' + c.soft + '">' +
        '<div class="section-head">' +
          '<div class="section-mark">' + I.icon(c.icon, 21) + '</div>' +
          '<div><h2>' + c.name + '</h2><p>' + c.sub + '</p></div>' +
          '<span class="section-count">' + items.length + ' 项</span>' +
        '</div><div class="grid">' + items.map(cardHtml).join('') + '</div></section>';
    }).join('');
  }

  render();
})();
