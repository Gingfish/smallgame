(function () {
  'use strict';

  var colors = {
    red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#f59e0b',
    purple: '#a855f7', orange: '#f97316', teal: '#14b8a6', pink: '#ec4899',
    cyan: '#06b6d4', indigo: '#6366f1'
  };
  var colorNames = Object.keys(colors);
  var cn = {
    red: '红', blue: '蓝', green: '绿', yellow: '黄', purple: '紫',
    orange: '橙', teal: '青', pink: '粉', cyan: '天蓝', indigo: '靛'
  };
  var shapeNames = ['circle', 'square', 'triangle', 'diamond', 'star', 'hexagon', 'ring', 'cross'];
  var shapeCn = {
    circle: '圆形', square: '方形', triangle: '三角', diamond: '菱形',
    star: '星形', hexagon: '六边形', ring: '圆环', cross: '十字'
  };

  var paths = {
    'arrow-left': '<path d="M15 18l-6-6 6-6"/>',
    'target': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    'hourglass': '<path d="M6 2h12M6 22h12M6 2c0 5 6 6 6 10s-6 5-6 10M18 2c0 5-6 6-6 10s6 5 6 10"/>',
    'zap': '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
    'brain': '<path d="M9 3a4 4 0 00-4 4 4 4 0 00-1 7 4 4 0 003 6 4 4 0 008 0 4 4 0 003-6 4 4 0 00-1-7 4 4 0 00-4-4 4 4 0 00-4 0z"/><path d="M12 3v18"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'grid': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    'hand': '<path d="M8 13V5a2 2 0 014 0v6a2 2 0 014 0v1a2 2 0 014 0v4a6 6 0 01-6 6h-2a6 6 0 01-5-3l-2-4a2 2 0 013-2l2 2"/>',
    'pulse': '<path d="M2 12h4l3-8 4 16 3-8h6"/>',
    'compass': '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/>',
    'flame': '<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-3 3 0-3-2-5-3-7 0 4-4 6-4 10 0 4 3 7 7 7z"/>',
    'play': '<path d="M8 5l11 7-11 7z"/>',
    'refresh': '<path d="M20 11a8 8 0 10-2 6"/><path d="M20 4v7h-7"/>',
    'check': '<path d="M5 13l4 4L19 7"/>',
    'close': '<path d="M6 6l12 12M18 6L6 18"/>',
    'star': '<path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    'layers': '<path d="M12 2l9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 17l9 5 9-5"/>',
    'moon': '<path d="M20 14a8 8 0 11-9-11 7 7 0 009 11z"/>',
    'wind': '<path d="M3 8h11a3 3 0 10-3-3M3 12h15a3 3 0 11-3 3M3 16h8a3 3 0 11-3 3"/>',
    'lock': '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
    'chart': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    'search': '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    'filter': '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>'
  };

  function icon(name, size) {
    size = size || 24;
    var body = paths[name] || paths.target;
    return '<svg class="svg-icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  function shape(kind, color, size, text) {
    size = size || 64;
    var c = colors[color] || color || colors.indigo;
    var body;
    switch (kind) {
      case 'square': body = '<rect x="17" y="17" width="66" height="66" rx="10" fill="' + c + '"/>'; break;
      case 'triangle': body = '<polygon points="50,12 90,84 10,84" fill="' + c + '"/>'; break;
      case 'diamond': body = '<polygon points="50,8 92,50 50,92 8,50" fill="' + c + '"/>'; break;
      case 'star': body = '<polygon points="50,6 61,37 94,37 67,57 77,89 50,69 23,89 33,57 6,37 39,37" fill="' + c + '"/>'; break;
      case 'hexagon': body = '<polygon points="50,6 88,28 88,72 50,94 12,72 12,28" fill="' + c + '"/>'; break;
      case 'ring': body = '<circle cx="50" cy="50" r="32" fill="none" stroke="' + c + '" stroke-width="14"/>'; break;
      case 'cross': body = '<path d="M38 10h24v28h28v24H62v28H38V62H10V38h28z" fill="' + c + '"/>'; break;
      default: body = '<circle cx="50" cy="50" r="34" fill="' + c + '"/>';
    }
    var label = '';
    if (text) {
      var fs = String(text).length > 1 ? 20 : 28;
      label = '<text x="50" y="56" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="#fff" font-family="sans-serif">' + text + '</text>';
    }
    return '<svg class="svg-shape" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' + body + label + '</svg>';
  }

  function bird(size, color) {
    size = size || 46;
    var c = colors[color] || colors.yellow;
    return '<svg class="svg-bird" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<ellipse cx="48" cy="54" rx="32" ry="24" fill="' + c + '"/>' +
      '<polygon points="16,54 4,42 10,60" fill="' + c + '"/>' +
      '<polygon points="78,50 96,56 78,62" fill="#f97316"/>' +
      '<path d="M26 62q16 14 32 0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="64" cy="45" r="6" fill="#ffffff"/>' +
      '<circle cx="66" cy="45" r="3" fill="#0f172a"/>' +
      '</svg>';
  }

  window.WillIcons = {
    colors: colors,
    colorNames: colorNames,
    cn: cn,
    shapeNames: shapeNames,
    shapeCn: shapeCn,
    icon: icon,
    shape: shape,
    bird: bird,
    color: function (name) { return colors[name] || name; }
  };
})();
