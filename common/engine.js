(function () {
  'use strict';

  var I = window.WillIcons;
  var cfg = window.GAME_CONFIG || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var state = null;
  var api = null;
  var lastFrame = 0;
  var cats = { focus: '专注力', control: '自制力', patience: '忍耐力', resistance: '抗干扰', casual: '消遣' };

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function id() { return cfg.id || cfg.title || 'unknown'; }
  function getBest() { try { return parseInt(localStorage.getItem('willgame:best:' + id()) || '0', 10) || 0; } catch (e) { return 0; } }
  function setBest(v) { try { localStorage.setItem('willgame:best:' + id(), String(v)); } catch (e) {} }
  function markDone() { try { localStorage.setItem('willgame:done:' + id(), '1'); } catch (e) {} }

  function renderShell() {
    $('#app').innerHTML =
      '<div class="wrap">' +
        '<header class="topbar">' +
          '<a class="back" href="../../../index.html">' + I.icon('arrow-left', 20) + '<span>返回大厅</span></a>' +
          '<div class="brand">' + I.icon(cfg.icon || 'target', 22) + '<span>意志训练 / ' + (cats[cfg.category] || '意志类') + '</span></div>' +
        '</header>' +
        '<section class="intro">' +
          '<div class="badge">' + (cats[cfg.category] || '意志类') + ' · ' + id().toUpperCase() + '</div>' +
          '<h1>' + (cfg.title || '小游戏') + '</h1>' +
          '<p>' + (cfg.desc || '') + '</p>' +
        '</section>' +
        '<section class="hud">' +
          '<div class="hud-card"><span>得分</span><strong id="hudScore">0</strong></div>' +
          '<div class="hud-card"><span id="hudTimeLabel">时间</span><strong id="hudTime">0.0s</strong></div>' +
          '<div class="hud-card"><span>进度</span><strong id="hudRound">0 / 0</strong></div>' +
          '<div class="hud-card"><span>最佳</span><strong id="hudBest">' + getBest() + '</strong></div>' +
        '</section>' +
        '<div class="tip" id="tip">' + (cfg.tip || '点击开始挑战，按提示完成目标') + '</div>' +
        '<section class="stage" id="stage"></section>' +
        '<footer class="actions">' +
          '<button class="btn primary" id="startBtn">' + I.icon('play', 18) + ' 开始挑战</button>' +
          '<button class="btn" id="restartBtn">' + I.icon('refresh', 18) + ' 重新开始</button>' +
        '</footer>' +
        '<div class="overlay hidden" id="overlay"></div>' +
      '</div>';
  }

  function renderHud() {
    if (!state) return;
    $('#hudScore').textContent = Math.round(state.score);
    $('#hudRound').textContent = state.round + ' / ' + state.total;
    $('#hudBest').textContent = getBest();
  }

  function updateTimer() {
    if (!state) return;
    $('#hudTimeLabel').textContent = state.mode === 'down' ? '剩余时间' : '用时';
    $('#hudTime').textContent = (state.mode === 'down' ? state.timeLeft : state.elapsed).toFixed(1) + 's';
  }

  function clearTimers() {
    if (!state) return;
    state.timers.forEach(function (t) { clearTimeout(t); });
    state.timers = [];
  }

  function starSvg(on) {
    return '<svg width="34" height="34" viewBox="0 0 24 24" fill="' + (on ? '#f59e0b' : 'none') + '" stroke="#f59e0b" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
  }

  function showOverlay(score, detail, isRecord) {
    var goal = cfg.goal || 100;
    var stars = score >= goal ? 3 : (score >= goal * 0.55 ? 2 : 1);
    var overlay = $('#overlay');
    overlay.innerHTML =
      '<div class="dialog">' +
        '<div class="dialog-icon">' + I.icon('check', 38) + '</div>' +
        '<h2>挑战完成</h2>' +
        '<div class="stars">' + starSvg(stars >= 1) + starSvg(stars >= 2) + starSvg(stars >= 3) + '</div>' +
        '<div class="final-score">' + score + '<small>分</small></div>' +
        '<p class="detail">' + (detail || '') + '</p>' +
        '<div class="best-line">历史最佳 ' + getBest() + ' 分' + (isRecord ? '<span class="record">新纪录</span>' : '') + '</div>' +
        '<div class="dialog-actions">' +
          '<button class="btn primary" id="againBtn">' + I.icon('refresh', 18) + ' 再来一次</button>' +
          '<a class="btn" href="../../../index.html">' + I.icon('grid', 18) + ' 返回大厅</a>' +
        '</div>' +
      '</div>';
    overlay.classList.remove('hidden');
    $('#againBtn').onclick = reset;
  }

  api = {
    cfg: cfg,
    get score() { return state ? state.score : 0; },
    get elapsed() { return state ? state.elapsed : 0; },
    addScore: function (v) {
      if (!state) return;
      state.score = Math.max(0, state.score + v);
      renderHud();
    },
    setRound: function (cur, total) {
      if (!state) return;
      state.round = cur;
      state.total = total;
      renderHud();
    },
    tip: function (text) { var t = $('#tip'); if (t) t.textContent = text; },
    setTimerLabel: function (text) { var t = $('#hudTimeLabel'); if (t) t.textContent = text; },
    startCountdown: function (sec, done) {
      state.mode = 'down'; state.timeLeft = sec; state.onTimeUp = done || null;
      state.running = true; state.started = true;
      updateTimer();
    },
    startStopwatch: function () {
      state.mode = 'up'; state.elapsed = 0; state.onTimeUp = null;
      state.running = true; state.started = true;
      updateTimer();
    },
    later: function (fn, ms) {
      var t = setTimeout(fn, ms);
      if (state) state.timers.push(t);
      return t;
    },
    finish: function (score, detail) {
      if (!state || state.finished) return;
      state.finished = true;
      state.running = false;
      clearTimers();
      var final = Math.max(0, Math.round(typeof score === 'number' ? score : state.score));
      state.score = final;
      var prev = getBest();
      if (final > prev) setBest(final);
      markDone();
      renderHud();
      showOverlay(final, detail || '', final > prev);
    },
    rand: rand,
    pick: pick,
    shuffle: shuffle
  };

  var mechanics = {};

  mechanics['tap-rush'] = {
    init: function (stage) {
      stage.innerHTML = '<div class="arena tap-arena"><div class="arena-label">' + (cfg.hint || '点击出现的目标，避开诱饵') + '</div><div class="tap-field" id="tapField"></div></div>';
      this.field = $('#tapField', stage);
      var field = this.field;
      field.onclick = function () { api.addScore(-1); api.tip('点空了，-1 分'); };
    },
    start: function () {
      var self = this;
      api.startCountdown(cfg.time || 30, function () { api.finish(api.score, '完成追击，得分 ' + api.score); });
      this.spawn();
      void self;
    },
    spawn: function () {
      if (!state.running || !this.field) return;
      var self = this;
      this.field.innerHTML = '';
      var isDecoy = cfg.decoy && Math.random() < (cfg.decoyRate || 0.3);
      var kind = isDecoy ? pick(cfg.decoyShapes || ['star', 'cross']) : pick(cfg.shapes || ['circle', 'square', 'triangle', 'diamond']);
      var color = isDecoy ? 'red' : pick(cfg.colors || ['blue', 'green', 'purple', 'teal']);
      var btn = document.createElement('button');
      btn.className = 'target' + (isDecoy ? ' decoy' : '');
      btn.style.left = rand(10, 88).toFixed(1) + '%';
      btn.style.top = rand(20, 82).toFixed(1) + '%';
      btn.innerHTML = I.shape(kind, color, cfg.targetSize || 74, cfg.showNumber ? String(Math.floor(rand(1, 10))) : '');
      btn.onclick = function (e) {
        e.stopPropagation();
        if (isDecoy) { api.addScore(-4); api.tip('这是诱饵，-4 分'); }
        else { api.addScore(10); api.tip('命中，+10 分'); }
        self.spawn();
      };
      this.field.appendChild(btn);
    }
  };

  mechanics['target-grid'] = {
    init: function (stage) {
      stage.innerHTML = '<div class="arena grid-arena"><div class="arena-label" id="ruleLabel"></div><div class="tile-grid" id="tileGrid"></div></div>';
      this.ruleLabel = $('#ruleLabel', stage);
      this.grid = $('#tileGrid', stage);
      this.round = 0;
    },
    start: function () {
      var self = this;
      api.setRound(1, cfg.rounds || 5);
      api.startCountdown(cfg.time || 90, function () { api.finish(api.score, '完成 ' + self.round + ' 轮筛选'); });
      this.render();
    },
    test: function (rule, t, all) {
      var p = rule.split(':'), k = p[0], v = p[1];
      if (k === 'color') return t.color === v;
      if (k === 'shape') return t.shape === v;
      if (k === 'label') return t.label === v;
      if (k === 'no-color') return t.color !== v;
      if (k === 'no-shape') return t.shape !== v;
      if (k === 'odd-color') return all.filter(function (x) { return x.color === t.color; }).length === 1;
      if (k === 'odd-shape') return all.filter(function (x) { return x.shape === t.shape; }).length === 1;
      if (k === 'biggest') return t.size === Math.max.apply(null, all.map(function (x) { return x.size; }));
      if (k === 'smallest') return t.size === Math.min.apply(null, all.map(function (x) { return x.size; }));
      if (k === 'namedShape') return t.shape === t.wordShape;
      if (k === 'namedColor') return t.color === t.word;
      if (k === 'mismatch') return t.color !== t.word;
      return false;
    },
    ruleText: function (rule) {
      var p = rule.split(':'), k = p[0], v = p[1];
      if (k === 'color') return '点击' + (I.cn[v] || v) + '色图形';
      if (k === 'shape') return '点击' + (I.shapeCn[v] || v);
      if (k === 'label') return '点击数字 ' + v;
      if (k === 'no-color') return '点击除' + (I.cn[v] || v) + '色以外的图形';
      if (k === 'no-shape') return '点击除' + (I.shapeCn[v] || v) + '以外的图形';
      if (k === 'odd-color') return '点击颜色唯一的那个图形';
      if (k === 'odd-shape') return '点击形状唯一的那个图形';
      if (k === 'biggest') return '点击尺寸最大的图形';
      if (k === 'smallest') return '点击尺寸最小的图形';
      if (k === 'namedShape') return '点击形状与文字一致的图形';
      if (k === 'namedColor') return '点击颜色与文字一致的图形';
      if (k === 'mismatch') return '点击颜色与文字不一致的图形';
      return '按提示点击目标';
    },
    render: function () {
      var self = this;
      var rules = cfg.rules || [cfg.rule || 'color:blue'];
      var rule = rules[this.round % rules.length];
      var key = rule.split(':')[0], val = rule.split(':')[1];
      var n = cfg.tiles || 12;
      var palette = cfg.palette || I.colorNames.slice(0, 8);
      var tiles = [], i;
      for (i = 0; i < n; i++) {
        tiles.push({
          shape: pick(I.shapeNames), color: pick(palette),
          label: String(Math.floor(rand(1, 10))), word: pick(palette),
          wordShape: pick(I.shapeNames), size: pick([52, 64, 76, 88])
        });
      }
      if (key === 'odd-color') { tiles[0].color = palette[palette.length - 1]; for (i = 1; i < n; i++) tiles[i].color = palette[0]; }
      if (key === 'odd-shape') { tiles[0].shape = 'star'; for (i = 1; i < n; i++) tiles[i].shape = 'circle'; }
      if (key === 'biggest') { tiles[0].size = 96; for (i = 1; i < n; i++) tiles[i].size = pick([46, 54, 62, 70]); }
      if (key === 'smallest') { tiles[0].size = 38; for (i = 1; i < n; i++) tiles[i].size = pick([62, 72, 82, 90]); }
      if (key === 'color') { for (i = 0; i < n; i++) tiles[i].color = (i % 3 === 0 ? val : pick(palette)); }
      if (key === 'shape') { for (i = 0; i < n; i++) tiles[i].shape = (i % 3 === 0 ? val : pick(I.shapeNames)); }
      if (key === 'label') { for (i = 0; i < n; i++) tiles[i].label = (i % 3 === 0 ? val : String(Math.floor(rand(1, 10)))); }
      if (key === 'no-color') {
        for (i = 0; i < n; i++) tiles[i].color = (i < n - 3 ? val : pick(palette.filter(function (c) { return c !== val; })));
      }
      if (key === 'no-shape') {
        for (i = 0; i < n; i++) tiles[i].shape = (i < n - 3 ? val : pick(I.shapeNames.filter(function (s) { return s !== val; })));
      }
      if (key === 'namedColor') {
        for (i = 0; i < n; i++) tiles[i].word = (i % 2 === 0 ? tiles[i].color : pick(palette.filter(function (c) { return c !== tiles[i].color; })));
      }
      if (key === 'namedShape') {
        for (i = 0; i < n; i++) tiles[i].wordShape = (i % 2 === 0 ? tiles[i].shape : pick(I.shapeNames.filter(function (s) { return s !== tiles[i].shape; })));
      }
      if (key === 'mismatch') {
        for (i = 0; i < n; i++) tiles[i].word = (i % 2 === 1 ? tiles[i].color : pick(palette.filter(function (c) { return c !== tiles[i].color; })));
      }

      var correctSet = {};
      tiles.forEach(function (t, idx) { if (self.test(rule, t, tiles)) correctSet[idx] = true; });
      var count = Object.keys(correctSet).length;
      if (count === 0) correctSet[0] = true;
      if (count === n) delete correctSet[n - 1];
      this.remaining = Object.keys(correctSet).length;
      this.busy = false;

      this.ruleLabel.innerHTML = '规则：' + this.ruleText(rule) + '（本轮 ' + this.remaining + ' 个目标）';
      this.grid.innerHTML = '';
      tiles.forEach(function (t, idx) {
        var b = document.createElement('button');
        b.className = 'tile';
        var word = '';
        if (key === 'namedShape') word = I.shapeCn[t.wordShape];
        else if (key === 'namedColor' || key === 'mismatch') word = I.cn[t.word];
        b.innerHTML = I.shape(t.shape, t.color, t.size, (key === 'namedShape' || key === 'namedColor' || key === 'mismatch') ? '' : t.label) +
          (word ? '<span class="tile-word">' + word + '</span>' : '');
        b.onclick = function () {
          if (self.busy || !state.running) return;
          if (correctSet[idx]) {
            b.classList.add('done'); api.addScore(20); self.remaining--;
            api.tip('命中目标，+20 分');
            if (self.remaining <= 0) {
              self.busy = true; api.addScore(50);
              self.round++;
              if (self.round >= (cfg.rounds || 5)) api.finish(api.score, '完成全部 ' + self.round + ' 轮筛选');
              else {
                api.setRound(self.round + 1, cfg.rounds || 5);
                api.later(function () { self.render(); }, 420);
              }
            }
          } else {
            api.addScore(-5); api.tip('不是目标，-5 分');
            b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
            api.later(function () { b.classList.remove('wrong'); }, 320);
          }
        };
        self.grid.appendChild(b);
      });
    }
  };

  mechanics['hold'] = {
    init: function (stage) {
      stage.innerHTML =
        '<div class="arena hold-arena">' +
          '<div class="hold-core" id="holdCore">' + I.shape(cfg.shape || 'circle', cfg.color || 'indigo', 118) + '<span>' + (cfg.coreText || '按住这里') + '</span></div>' +
          '<div class="hold-bar"><div class="hold-fill" id="holdFill"></div></div>' +
          '<div class="arena-label">' + (cfg.hint || '按住中心图形，松开即归零') + '</div>' +
        '</div>';
      this.core = $('#holdCore', stage);
      this.fill = $('#holdFill', stage);
      this.progress = 0; this.holding = false; this.done = 0;
      var self = this;
      this.onDown = function (e) {
        e.preventDefault(); self.holding = true; self.core.classList.add('active');
      };
      this.onUp = function () {
        if (!self.holding) return;
        self.holding = false; self.core.classList.remove('active');
        if (self.progress < (cfg.holdMs || 2500)) { api.addScore(-3); api.tip('松手过早，-3 分'); }
        self.progress = 0; self.fill.style.width = '0%';
      };
      this.core.addEventListener('pointerdown', this.onDown);
      window.addEventListener('pointerup', this.onUp);
      window.addEventListener('pointercancel', this.onUp);
    },
    start: function () {
      api.setRound(1, cfg.holds || 3);
      api.startStopwatch();
    },
    tick: function (dt) {
      var need = cfg.holdMs || 2500;
      if (this.holding) this.progress += dt * 1000;
      this.fill.style.width = Math.min(100, this.progress / need * 100) + '%';
      if (this.progress >= need) {
        this.progress = 0; this.fill.style.width = '0%';
        this.holding = false; this.core.classList.remove('active');
        this.done++;
        api.addScore(50);
        api.setRound(Math.min(this.done + 1, cfg.holds || 3), cfg.holds || 3);
        api.tip('坚持完成一次，+50 分');
        if (this.done >= (cfg.holds || 3)) api.finish(api.score, '完成 ' + this.done + ' 次长按');
      }
    },
    destroy: function () {
      window.removeEventListener('pointerup', this.onUp);
      window.removeEventListener('pointercancel', this.onUp);
    }
  };

  mechanics['reaction'] = {
    init: function (stage) {
      stage.innerHTML =
        '<div class="arena reaction-arena">' +
          '<button class="signal waiting" id="signal"></button>' +
          '<div class="arena-label">' + (cfg.hint || '等待圆形变绿后再点击，抢跑会扣分') + '</div>' +
        '</div>';
      this.signal = $('#signal', stage);
      this.trial = 0; this.rts = [];
      var self = this;
      this.signal.onclick = function () { self.hit(); };
    },
    start: function () {
      api.setRound(1, cfg.trials || 5);
      this.next();
    },
    next: function () {
      var self = this;
      this.armed = false;
      this.signal.className = 'signal waiting';
      this.signal.innerHTML = I.shape('circle', '#94a3b8', 126) + '<span>等待</span>';
      api.later(function () {
        if (!state.running) return;
        self.armed = true;
        self.t = performance.now();
        self.signal.className = 'signal go';
        self.signal.innerHTML = I.shape('circle', '#22c55e', 126) + '<span>点击</span>';
      }, rand(cfg.minDelay || 900, cfg.maxDelay || 3000));
    },
    hit: function () {
      if (!state.running) return;
      var self = this;
      if (!this.armed) {
        api.addScore(-6);
        api.tip('抢跑，-6 分');
        api.later(function () { self.next(); }, 520);
        return;
      }
      var rt = performance.now() - this.t;
      this.rts.push(rt);
      var pts = Math.max(5, Math.round(600 - rt / 5));
      api.addScore(pts);
      this.trial++;
      api.tip('反应 ' + Math.round(rt) + ' 毫秒，+' + pts + ' 分');
      api.setRound(Math.min(this.trial + 1, cfg.trials || 5), cfg.trials || 5);
      this.armed = false;
      if (this.trial >= (cfg.trials || 5)) {
        var avg = Math.round(this.rts.reduce(function (a, b) { return a + b; }, 0) / this.rts.length);
        api.finish(api.score, '平均反应 ' + avg + ' 毫秒');
      } else {
        this.signal.className = 'signal done';
        api.later(function () { self.next(); }, 680);
      }
    }
  };

  mechanics['wait'] = {
    init: function (stage) {
      var tempt = cfg.temptation
        ? '<div class="tempt-row">' +
            '<button class="tempt">' + I.shape('circle', 'red', 52) + '<span>点我</span></button>' +
            '<button class="tempt">' + I.shape('triangle', 'orange', 52) + '<span>按这里</span></button>' +
          '</div>'
        : '';
      stage.innerHTML =
        '<div class="arena wait-arena">' +
          '<div class="calm">' + I.shape('ring', cfg.color || 'indigo', 164) + '<span class="calm-text">' + (cfg.calmText || '保持静止') + '</span></div>' +
          '<div class="wait-count" id="waitCount">0.0 秒</div>' + tempt +
        '</div>';
      this.count = $('#waitCount', stage);
      this.arena = stage.querySelector('.arena');
      var self = this;
      this.onDown = function () {
        if (!state.running) return;
        api.addScore(-5); api.tip('没有忍住，-5 分');
      };
      this.arena.addEventListener('pointerdown', this.onDown);
      if (cfg.moveFail) {
        this.onMove = function () {
          if (!state.running) return;
          var now = performance.now();
          if (now - (self.lastMove || 0) < 700) return;
          self.lastMove = now;
          api.addScore(-2); api.tip('移动过多，-2 分');
        };
        this.arena.addEventListener('pointermove', this.onMove);
      }
    },
    start: function () { api.setRound(1, 1); api.startStopwatch(); },
    tick: function () {
      this.count.textContent = api.elapsed.toFixed(1) + ' 秒';
      if (api.elapsed >= (cfg.seconds || 20)) {
        api.finish(Math.max(0, api.score + 100), '坚持了 ' + Math.round(api.elapsed) + ' 秒');
      }
    },
    destroy: function () {
      this.arena.removeEventListener('pointerdown', this.onDown);
      if (this.onMove) this.arena.removeEventListener('pointermove', this.onMove);
    }
  };

  mechanics['memory-seq'] = {
    init: function (stage) {
      var n = cfg.tiles || 9;
      stage.innerHTML =
        '<div class="arena memory-arena">' +
          '<div class="arena-label" id="mTip">记住亮起的顺序</div>' +
          '<div class="mem-grid' + (n > 9 ? ' cols4' : '') + '" id="memGrid"></div>' +
        '</div>';
      this.grid = $('#memGrid', stage);
      this.tip = $('#mTip', stage);
      this.n = n;
      this.buttons = [];
      var self = this;
      for (var i = 0; i < n; i++) {
        var b = document.createElement('button');
        b.className = 'mem-tile';
        b.innerHTML = I.shape(pick(I.shapeNames), pick(I.colorNames.slice(0, 6)), 54);
        b.onclick = (function (idx) { return function () { self.pickTile(idx); }; })(i);
        this.grid.appendChild(b);
        this.buttons.push(b);
      }
    },
    start: function () { this.level = 0; this.play(); },
    play: function () {
      var self = this;
      this.level++;
      var len = (cfg.startLength || 3) + this.level - 1;
      this.seq = [];
      for (var i = 0; i < len; i++) this.seq.push(Math.floor(Math.random() * this.n));
      this.input = 0;
      this.busy = true;
      this.buttons.forEach(function (b) { b.classList.remove('lit', 'wrong'); b.disabled = true; });
      this.tip.textContent = '第 ' + this.level + ' 轮：记住 ' + len + ' 个位置';
      api.setRound(this.level, cfg.rounds || 5);
      var flash = cfg.flash || 460;
      this.seq.forEach(function (idx, i) {
        api.later(function () {
          self.buttons[idx].classList.add('lit');
          api.later(function () { self.buttons[idx].classList.remove('lit'); }, flash);
        }, i * (flash + 170));
      });
      api.later(function () {
        self.busy = false;
        self.buttons.forEach(function (b) { b.disabled = false; });
        self.tip.textContent = '现在按刚才的顺序点击';
      }, this.seq.length * (flash + 170) + 340);
    },
    pickTile: function (idx) {
      if (this.busy || !state.running) return;
      var self = this;
      if (this.seq[this.input] === idx) {
        this.input++;
        api.addScore(15);
        if (this.input >= this.seq.length) {
          api.addScore(60);
          if (this.level >= (cfg.rounds || 5)) api.finish(api.score, '完成 ' + this.level + ' 轮记忆');
          else {
            this.busy = true;
            this.buttons.forEach(function (b) { b.disabled = true; });
            api.later(function () { self.play(); }, 520);
          }
        }
      } else {
        api.addScore(-10);
        api.tip('顺序错误，-10 分');
        this.buttons[idx].classList.add('wrong');
        this.busy = true;
        api.later(function () { self.play(); }, 640);
      }
    }
  };

  mechanics['timing'] = {
    init: function (stage) {
      this.round = 0; this.pos = 0; this.dir = 1; this.angle = 0;
      if (cfg.mode === 'circle') {
        stage.innerHTML =
          '<div class="arena timing-arena">' +
            '<div class="dial-wrap" id="dialWrap"></div>' +
            '<button class="btn primary stop-btn" id="stopBtn">' + I.icon('target', 18) + ' 停止</button>' +
          '</div>';
        this.dial = $('#dialWrap', stage);
      } else {
        stage.innerHTML =
          '<div class="arena timing-arena">' +
            '<div class="track"><div class="zone" id="zone"></div><div class="marker" id="marker"></div></div>' +
            '<button class="btn primary stop-btn" id="stopBtn">' + I.icon('target', 18) + ' 停止</button>' +
          '</div>';
        this.marker = $('#marker', stage);
        this.zone = $('#zone', stage);
      }
      var self = this;
      $('#stopBtn', stage).onclick = function () { self.stop(); };
      this.setupRound();
    },
    setupRound: function () {
      this.zoneCenter = rand(26, 74);
      this.zoneHalf = cfg.zoneWidth || 10;
      this.zh = this.zoneHalf * 3.6;
      this.zc = rand(20, 340);
      if (this.zone) {
        this.zone.style.left = (this.zoneCenter - this.zoneHalf) + '%';
        this.zone.style.width = (this.zoneHalf * 2) + '%';
      }
      if (this.dial) this.drawDial();
    },
    drawDial: function () {
      var r = 120, c = 2 * Math.PI * r;
      var arc = c * (this.zh * 2) / 360;
      var offset = -c * (this.zc - this.zh) / 360;
      this.dial.innerHTML =
        '<svg width="280" height="280" viewBox="0 0 300 300" aria-hidden="true">' +
          '<circle cx="150" cy="150" r="120" fill="none" stroke="#e2e8f0" stroke-width="18"/>' +
          '<circle cx="150" cy="150" r="120" fill="none" stroke="#6366f1" stroke-width="18" stroke-dasharray="' + arc + ' ' + c + '" stroke-dashoffset="' + offset + '" transform="rotate(-90 150 150)"/>' +
          '<line x1="150" y1="150" x2="150" y2="42" stroke="#0f172a" stroke-width="6" stroke-linecap="round" transform="rotate(' + this.angle + ' 150 150)"/>' +
          '<circle cx="150" cy="150" r="9" fill="#0f172a"/>' +
        '</svg>';
    },
    start: function () { api.setRound(1, cfg.rounds || 5); },
    tick: function (dt) {
      var speed = cfg.speed || 45;
      if (cfg.mode === 'circle') {
        this.angle = (this.angle + speed * dt * 3) % 360;
        this.drawDial();
      } else {
        this.pos += this.dir * speed * dt;
        if (this.pos >= 100) { this.pos = 100; this.dir = -1; }
        if (this.pos <= 0) { this.pos = 0; this.dir = 1; }
        this.marker.style.left = this.pos + '%';
      }
    },
    stop: function () {
      if (!state.running) return;
      var acc;
      if (cfg.mode === 'circle') {
        var diff = Math.abs(((this.angle - this.zc) % 360 + 540) % 360 - 180);
        acc = Math.max(0, 1 - diff / this.zh);
      } else {
        acc = Math.max(0, 1 - Math.abs(this.pos - this.zoneCenter) / this.zoneHalf);
      }
      var pts = Math.round(100 * acc);
      api.addScore(pts);
      api.tip('精度 ' + Math.round(acc * 100) + '%，+' + pts + ' 分');
      this.round++;
      api.setRound(Math.min(this.round + 1, cfg.rounds || 5), cfg.rounds || 5);
      if (this.round >= (cfg.rounds || 5)) {
        api.finish(api.score, '平均精度约 ' + Math.round(api.score / (cfg.rounds || 5)) + '%');
      } else {
        this.pos = 0; this.dir = Math.random() < 0.5 ? 1 : -1;
        this.setupRound();
      }
    }
  };

  mechanics['count'] = {
    init: function (stage) {
      stage.innerHTML =
        '<div class="arena count-arena">' +
          '<div class="arena-label" id="cTip"></div>' +
          '<div class="count-field" id="cField"></div>' +
          '<div class="answer-row" id="answerRow"></div>' +
        '</div>';
      this.field = $('#cField', stage);
      this.tip = $('#cTip', stage);
      this.row = $('#answerRow', stage);
      var self = this;
      for (var i = 1; i <= 9; i++) {
        var b = document.createElement('button');
        b.className = 'answer'; b.textContent = String(i);
        b.onclick = (function (n) { return function () { self.submit(n); }; })(i);
        this.row.appendChild(b);
      }
    },
    start: function () {
      var self = this;
      this.round = 0;
      this.render();
      api.startCountdown(cfg.time || 60, function () { api.finish(api.score, '完成 ' + self.round + ' 轮清点'); });
    },
    place: function (shape, color, size) {
      var s = document.createElement('div');
      s.className = 'count-item';
      s.style.left = rand(5, 93).toFixed(1) + '%';
      s.style.top = rand(5, 88).toFixed(1) + '%';
      s.innerHTML = I.shape(shape, color, size || 46);
      this.field.appendChild(s);
    },
    render: function () {
      var shape = cfg.targetShape || 'circle';
      var color = cfg.targetColor || 'blue';
      var total = Math.floor(rand(cfg.minCount || 3, (cfg.maxCount || 8) + 1));
      this.correct = total;
      this.busy = false;
      this.tip.textContent = '数一数：有几个' + (I.cn[color] || color) + '色' + (I.shapeCn[shape] || shape) + '？';
      this.field.innerHTML = '';
      for (var i = 0; i < total; i++) this.place(shape, color);
      var extras = cfg.distractors || 14;
      for (var j = 0; j < extras; j++) {
        var s = pick(I.shapeNames), c = pick(I.colorNames.slice(0, 8));
        if (s === shape && c === color) { j--; continue; }
        this.place(s, c, 44);
      }
      api.setRound(this.round + 1, cfg.rounds || 5);
    },
    submit: function (n) {
      if (this.busy || !state.running) return;
      this.busy = true;
      if (n === this.correct) { api.addScore(20); api.tip('数对了，+20 分'); }
      else { api.addScore(-5); api.tip('数错了，-5 分，答案是 ' + this.correct); }
      var self = this;
      this.round++;
      if (this.round >= (cfg.rounds || 5)) api.finish(api.score, '完成 ' + this.round + ' 轮清点');
      else api.later(function () { self.render(); }, 480);
    }
  };

  mechanics['stroop'] = {
    init: function (stage) {
      stage.innerHTML =
        '<div class="arena stroop-arena">' +
          '<div class="arena-label">' + (cfg.hint || '按文字的“颜色”选择，不要被文字含义干扰') + '</div>' +
          '<div class="stroop-word" id="stroopWord"></div>' +
          '<div class="swatches" id="swatches"></div>' +
        '</div>';
      this.word = $('#stroopWord', stage);
      this.sw = $('#swatches', stage);
      var self = this;
      I.colorNames.slice(0, 6).forEach(function (c) {
        var b = document.createElement('button');
        b.className = 'swatch';
        b.innerHTML = I.shape('circle', c, 48) + '<span>' + I.cn[c] + '</span>';
        b.onclick = function () { self.submit(c); };
        self.sw.appendChild(b);
      });
    },
    start: function () {
      var self = this;
      this.round = 0;
      this.render();
      api.startCountdown(cfg.time || 45, function () { api.finish(api.score, '完成 ' + self.round + ' 轮判断'); });
    },
    render: function () {
      var names = I.colorNames.slice(0, 6);
      var wordName = pick(names);
      this.correct = pick(names.filter(function (n) { return n !== wordName; }));
      this.word.textContent = I.cn[wordName];
      this.word.style.color = I.color(this.correct);
      this.busy = false;
    },
    submit: function (c) {
      if (this.busy || !state.running) return;
      this.busy = true;
      if (c === this.correct) { api.addScore(20); api.tip('判断正确，+20 分'); }
      else { api.addScore(-5); api.tip('被文字干扰了，-5 分'); }
      var self = this;
      this.round++;
      api.setRound(this.round, cfg.rounds || 10);
      if (this.round >= (cfg.rounds || 10)) api.finish(api.score, '完成 ' + this.round + ' 轮色词判断');
      else api.later(function () { self.render(); }, 360);
    }
  };

  mechanics['balance'] = {
    init: function (stage) {
      stage.innerHTML =
        '<div class="arena balance-arena">' +
          '<div class="field" id="field"><div class="target-dot" id="targetDot"></div><div class="player-dot" id="playerDot"></div></div>' +
          '<div class="arena-label">' + (cfg.hint || '移动指针，让黑点始终留在虚线圈内') + '</div>' +
        '</div>';
      this.field = $('#field', stage);
      this.target = $('#targetDot', stage);
      this.player = $('#playerDot', stage);
      this.px = 50; this.py = 50;
      this.phase = rand(0, 6);
      var self = this;
      this.field.addEventListener('pointermove', function (e) {
        var r = self.field.getBoundingClientRect();
        self.px = (e.clientX - r.left) / r.width * 100;
        self.py = (e.clientY - r.top) / r.height * 100;
      });
    },
    start: function () { api.setRound(1, 1); api.startStopwatch(); },
    tick: function (dt) {
      this.phase += dt * (cfg.targetSpeed || 0.6);
      var cx = 50 + Math.sin(this.phase) * 27;
      var cy = 50 + Math.cos(this.phase * 0.73) * 23;
      this.target.style.left = cx + '%';
      this.target.style.top = cy + '%';
      this.player.style.left = this.px + '%';
      this.player.style.top = this.py + '%';
      var dx = this.px - cx, dy = this.py - cy;
      var inside = Math.sqrt(dx * dx + dy * dy) < (cfg.radius || 14);
      if (inside) { api.addScore(10 * dt); api.tip('保持在圈内，持续得分'); }
      else { api.addScore(-4 * dt); api.tip('偏离目标，分数下降'); }
      if (api.elapsed >= (cfg.seconds || 30)) {
        api.finish(Math.round(api.score), '坚持了 ' + Math.round(api.elapsed) + ' 秒');
      }
    }
  };

  mechanics['order'] = {
    init: function (stage) {
      stage.innerHTML =
        '<div class="arena order-arena">' +
          '<div class="arena-label" id="oTip">' + (cfg.hint || '按数字从小到大的顺序点击') + '</div>' +
          '<div class="order-grid" id="orderGrid"></div>' +
        '</div>';
      this.grid = $('#orderGrid', stage);
      this.tip = $('#oTip', stage);
    },
    start: function () { this.round = 0; this.render(); },
    render: function () {
      var self = this;
      var n = cfg.count || 8;
      this.expected = cfg.descending ? n : 1;
      this.busy = false;
      var order = shuffle(Array.apply(null, { length: n }).map(function (_, i) { return i + 1; }));
      this.grid.innerHTML = '';
      order.forEach(function (v) {
        var b = document.createElement('button');
        b.className = 'order-tile';
        b.innerHTML = I.shape(pick(I.shapeNames), pick(I.colorNames.slice(0, 6)), 54, String(v));
        b.onclick = function () { self.tap(v, b); };
        self.grid.appendChild(b);
      });
      api.setRound(this.round + 1, cfg.rounds || 5);
    },
    tap: function (v, b) {
      if (this.busy || !state.running) return;
      var self = this;
      if (v === this.expected) {
        b.classList.add('done');
        this.expected += cfg.descending ? -1 : 1;
        api.addScore(15);
        if (this.expected === 0 || this.expected > (cfg.count || 8)) {
          api.addScore(40);
          this.busy = true;
          this.round++;
          if (this.round >= (cfg.rounds || 5)) api.finish(api.score, '完成 ' + this.round + ' 轮顺序挑战');
          else api.later(function () { self.render(); }, 420);
        }
      } else {
        api.addScore(-6);
        api.tip('顺序错误，-6 分');
        b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
        this.busy = true;
        api.later(function () { b.classList.remove('wrong'); self.busy = false; }, 320);
      }
    }
  };

  mechanics['flappy'] = {
    init: function (stage) {
      stage.innerHTML =
        '<div class="arena flappy-arena" id="flappyArena">' +
          '<div class="flappy-score" id="flappyScore">0</div>' +
          '<div class="flappy-pipes" id="flappyPipes"></div>' +
          '<div class="flappy-bird" id="flappyBird">' + I.bird(46, 'yellow') + '</div>' +
          '<div class="flappy-ground"></div>' +
          '<div class="flappy-hint">点击画面或按空格，让小鸟向上飞</div>' +
        '</div>';
      this.arena = $('#flappyArena', stage);
      this.birdEl = $('#flappyBird', stage);
      this.pipesEl = $('#flappyPipes', stage);
      this.scoreEl = $('#flappyScore', stage);
      this.y = 210; this.v = 0; this.pipes = []; this.spawnTimer = 0;
      this.score = 0; this.dead = false;
      var self = this;
      this.flap = function (e) {
        if (e && e.type === 'keydown' && e.code !== 'Space') return;
        if (e && e.preventDefault) e.preventDefault();
        if (!state.running || self.dead) return;
        self.v = -280;
      };
      this.key = function (e) { self.flap(e); };
      this.arena.addEventListener('pointerdown', this.flap);
      window.addEventListener('keydown', this.key);
    },
    start: function () {
      api.startStopwatch();
      api.setRound(0, cfg.goalPipes || 10);
      this.spawn();
    },
    spawn: function () {
      var gapTop = rand(70, 220);
      var top = document.createElement('div');
      top.className = 'flappy-pipe';
      top.style.left = this.arena.clientWidth + 'px';
      top.style.top = '0px';
      top.style.height = gapTop + 'px';
      var bottom = document.createElement('div');
      bottom.className = 'flappy-pipe';
      bottom.style.left = this.arena.clientWidth + 'px';
      bottom.style.top = (gapTop + 150) + 'px';
      bottom.style.bottom = '0px';
      bottom.style.height = 'auto';
      this.pipesEl.appendChild(top);
      this.pipesEl.appendChild(bottom);
      this.pipes.push({ top: top, bottom: bottom, x: this.arena.clientWidth, gapTop: gapTop, passed: false });
    },
    tick: function (dt) {
      var w = this.arena.clientWidth;
      var h = this.arena.clientHeight;
      if (this.dead) {
        this.birdEl.style.top = Math.min(this.y, h - 32) + 'px';
        return;
      }
      this.v += 900 * dt;
      this.y += this.v * dt;
      if (this.y < 20) { this.y = 20; this.v = 0; }
      var tilt = Math.max(-25, Math.min(70, this.v / 12));
      this.birdEl.style.top = this.y + 'px';
      this.birdEl.style.transform = 'translate(-50%, -50%) rotate(' + tilt + 'deg)';
      if (this.dead) return;
      this.spawnTimer += dt;
      if (this.spawnTimer > 1.7) { this.spawnTimer = 0; this.spawn(); }
      var birdX = w * 0.22;
      for (var i = 0; i < this.pipes.length; i++) {
        var p = this.pipes[i];
        p.x -= 150 * dt;
        p.top.style.left = p.x + 'px';
        p.bottom.style.left = p.x + 'px';
        if (!p.passed && p.x + 56 < birdX) {
          p.passed = true;
          this.score++;
          this.scoreEl.textContent = String(this.score);
          api.addScore(10);
          api.setRound(this.score, cfg.goalPipes || 10);
          api.tip('飞过 ' + this.score + ' 根柱子，+10 分');
        }
        if (p.x < birdX + 32 && p.x + 56 > birdX - 32) {
          if (this.y < p.gapTop + 18 || this.y + 32 > p.gapTop + 132) this.crash();
        }
      }
      this.pipes = this.pipes.filter(function (p) { return p.x > -80; });
      if (this.y > h - 32) this.crash();
    },
    crash: function () {
      if (this.dead) return;
      this.dead = true;
      api.tip('撞到柱子，小鸟掉了下来');
      var self = this;
      api.later(function () { api.finish(self.score * 10, '一共飞过 ' + self.score + ' 根柱子'); }, 650);
    },
    destroy: function () {
      this.arena.removeEventListener('pointerdown', this.flap);
      window.removeEventListener('keydown', this.key);
    }
  };

  function reset() {
    if (state && state.mechanic && state.mechanic.destroy) state.mechanic.destroy();
    clearTimers();
    state = {
      score: 0, mode: 'up', elapsed: 0, timeLeft: 0, running: false, started: false,
      finished: false, onTimeUp: null, timers: [], mechanic: null,
      round: 0, total: cfg.rounds || 0
    };
    var stage = $('#stage');
    if (stage) stage.innerHTML = '';
    var overlay = $('#overlay');
    if (overlay) { overlay.classList.add('hidden'); overlay.innerHTML = ''; }
    var startBtn = $('#startBtn');
    if (startBtn) { startBtn.disabled = false; startBtn.innerHTML = I.icon('play', 18) + ' 开始挑战'; }
    var tip = $('#tip');
    if (tip) tip.textContent = cfg.tip || '点击开始挑战，按提示完成目标';
    renderHud();
    updateTimer();
    var m = mechanics[cfg.mechanic] || mechanics['tap-rush'];
    state.mechanic = m;
    if (m.init) m.init(stage);
  }

  function start() {
    if (!state || state.started) return;
    var btn = $('#startBtn');
    btn.disabled = true;
    btn.innerHTML = I.icon('pulse', 18) + ' 挑战中';
    state.started = true;
    state.running = true;
    if (state.mechanic.start) state.mechanic.start();
  }

  function loop(now) {
    var dt = lastFrame ? Math.min(0.06, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    if (state && state.running) {
      if (state.mode === 'down') {
        state.timeLeft -= dt;
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          state.running = false;
          updateTimer();
          var done = state.onTimeUp;
          state.onTimeUp = null;
          if (done) done();
        } else {
          updateTimer();
        }
      } else {
        state.elapsed += dt;
        updateTimer();
      }
      if (state.running && state.mechanic && state.mechanic.tick) state.mechanic.tick(dt);
    }
    requestAnimationFrame(loop);
  }

  window.WillGame = {
    boot: function () {
      cfg = window.GAME_CONFIG || cfg;
      api.cfg = cfg;
      renderShell();
      $('#startBtn').onclick = start;
      $('#restartBtn').onclick = reset;
      reset();
      requestAnimationFrame(loop);
    }
  };
})();
