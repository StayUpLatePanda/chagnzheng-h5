/* 共享地貌模块：由经纬度求地形高度，供 3D 沙盘与 2D 详图共同使用（程序化示意地貌） */
(function(){
  'use strict';
  var BBOX = { lonMin: 97.5, lonMax: 118.5, latMin: 23.8, latMax: 39.2 };
  var MIDLAT = (BBOX.latMin + BBOX.latMax) / 2;
  var KX = Math.cos(MIDLAT * Math.PI / 180);

  function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
  function smooth(a, b, x){ var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function g(lon, lat, cx, cy, sx, sy){
    var dx = (lon - cx) / sx, dy = (lat - cy) / sy;
    return Math.exp(-(dx * dx + dy * dy));
  }
  function hash2(x, y){
    var s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function vnoise(x, y){
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y){
    return vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 3.1, y * 2.03 - 1.7) * 0.27 +
           vnoise(x * 4.1 - 1.2, y * 4.1 + 5.3) * 0.18;
  }

  // 归一化高度 0..1（0 = 低地，1 = 极高山地）
  function height(lon, lat){
    var h = 0.14;

    // 东南丘陵
    h += 0.16 * g(lon, lat, 113.8, 26.3, 3.6, 2.4);
    // 云贵高原
    h += 0.27 * g(lon, lat, 104.4, 26.1, 2.9, 2.0);

    // 横断山 / 川西高原（西侧整体抬高）
    var west = 1 - smooth(99.6, 103.2, lon);
    h += west * 0.34 * smooth(25.0, 27.5, lat);
    h += 0.15 * (g(lon, lat, 99.2, 29.4, 0.55, 3.4) + g(lon, lat, 100.4, 29.8, 0.5, 3.2) +
                 g(lon, lat, 101.5, 30.5, 0.55, 3.0) + g(lon, lat, 102.3, 32.2, 0.5, 2.6));

    // 四川盆地（压低）
    h -= 0.17 * g(lon, lat, 105.6, 30.3, 2.7, 1.35);

    // 大雪山（夹金山）/ 岷山
    h += 0.34 * g(lon, lat, 102.7, 31.3, 1.25, 1.5);
    h += 0.24 * g(lon, lat, 102.72, 30.84, 0.62, 0.55);
    h += 0.24 * g(lon, lat, 103.5, 32.9, 1.4, 0.9);
    // 松潘草地（较平缓的高原面）
    h += 0.10 * g(lon, lat, 102.9, 33.5, 1.3, 0.85);

    // 秦岭
    h += 0.26 * Math.exp(-Math.pow((lat - (33.85 - 0.015 * (lon - 106))) / 0.55, 2)) *
         Math.exp(-Math.pow((lon - 107) / 4.2, 2));
    // 大巴山 / 武陵山
    h += 0.17 * g(lon, lat, 108.5, 32.0, 2.2, 0.7);
    h += 0.13 * g(lon, lat, 109.3, 27.9, 1.8, 0.7);
    // 黄土高原
    h += 0.27 * g(lon, lat, 107.8, 36.2, 2.9, 2.3);
    // 六盘山
    h += 0.16 * g(lon, lat, 106.3, 35.6, 0.55, 1.3);
    // 南岭 / 五岭
    h += 0.15 * Math.exp(-Math.pow((lat - 25.4) / 0.5, 2)) * Math.exp(-Math.pow((lon - 112.4) / 3.6, 2));
    // 武夷 / 罗霄山脉
    h += 0.12 * g(lon, lat, 114.1, 26.6, 1.4, 1.9);
    h += 0.10 * g(lon, lat, 114.0, 28.8, 1.4, 1.4);
    // 大娄山 / 乌蒙山
    h += 0.10 * g(lon, lat, 106.7, 28.2, 1.4, 0.5);
    h += 0.12 * g(lon, lat, 104.7, 26.9, 1.5, 0.9);

    // 山体细节噪声
    var n = fbm(lon * 0.85, lat * 0.85);
    var r = Math.abs(fbm(lon * 1.9 + 7.3, lat * 1.9 - 2.1) - 0.5);
    h += (n - 0.5) * 0.10 * (0.35 + h) + r * 0.07 * (0.4 + h);

    // 盆地腹地进一步压低
    h -= 0.04 * g(lon, lat, 105.8, 30.3, 2.2, 1.2);

    return clamp(h, 0.06, 0.96);
  }

  // 立体沙盘配色（低地橄榄绿 → 丘陵赭黄 → 高原棕 → 雪线米白）
  var RELIEF = [
    [0.06, 104, 120, 78],
    [0.16, 133, 140, 88],
    [0.28, 166, 152, 98],
    [0.40, 184, 144, 96],
    [0.52, 166, 118, 82],
    [0.64, 180, 150, 116],
    [0.74, 222, 212, 194],
    [0.84, 246, 242, 232]
  ];
  // 2D 详图纸图配色（更淡，便于红色路线突出）
  var PAPER = [
    [0.00, 222, 216, 186],
    [0.18, 226, 213, 176],
    [0.36, 226, 203, 164],
    [0.54, 216, 187, 148],
    [0.70, 210, 190, 162],
    [0.84, 232, 224, 208],
    [0.96, 246, 242, 232]
  ];
  function sample(stops, h){
    for (var i = 1; i < stops.length; i++){
      if (h <= stops[i][0]){
        var a = stops[i - 1], b = stops[i];
        var t = (h - a[0]) / Math.max(1e-6, b[0] - a[0]);
        return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
      }
    }
    var z = stops[stops.length - 1];
    return [z[1], z[2], z[3]];
  }
  function rgbStr(c, a){
    return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' +
           (a == null ? 1 : a) + ')';
  }

  window.Landform = {
    bbox: BBOX,
    kx: KX,
    clamp: clamp,
    smooth: smooth,
    height: height,
    reliefRGB: function(h){ return sample(RELIEF, h); },
    paperRGB: function(h){ return sample(PAPER, h); },
    rgbStr: rgbStr
  };
})();
