/* 详细路线图：瑞金出发·血战湘江 / 四渡赤水（内联 SVG + 程序化地形底图） */
(function(){
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var LF = window.Landform;
  var FONT_S = '"Songti SC","SimSun",serif';
  var FONT_K = '"KaiTi","STKaiti",serif';
  var RED = '#9B1B16', INK = '#3D3025', CLAY = '#7A6446', PAPER = '#F7EEDC';

  // 点：[经度, 纬度, 事件序号?]
  var TAC = {
    ruijin: {
      title: '瑞金出发 · 血战湘江',
      sub: '1934.10.10 — 1934.12.01 ｜ 于都河出发 · 连破四道封锁线',
      panel: { x: 30, y: 30, w: 690, h: 1048 },
      bbox: [110.25, 24.15, 116.35, 27.05],
      map: { x: 54, y: 150, w: 642 },
      route: [
        [116.03, 25.89, 0], [115.72, 25.98], [115.42, 25.95, 1], [115.06, 25.82],
        [114.92, 25.39, 2], [114.60, 25.33], [114.32, 25.12], [113.95, 25.12],
        [113.68, 25.55, 3], [113.25, 25.47], [112.95, 25.40, 4], [112.58, 25.24],
        [112.05, 25.36], [111.60, 25.53], [111.22, 25.62], [111.07, 25.93],
        [110.96, 25.85], [110.75, 25.73, 5], [110.67, 25.61]
      ],
      events: [
        { date: '10.10', title: '瑞金出发', short: '瑞金出发', lon: 116.03, lat: 25.89, dir: 't',
          desc: '中央红军主力8.6万余人从瑞金、于都等地集结出发，开始战略转移。' },
        { date: '10.17', title: '夜渡于都河', short: '于都', lon: 115.42, lat: 25.95, dir: 'bl',
          desc: '10月17日夜，中央红军从于都县城东门等渡口渡过于都河，踏上长征路。' },
        { date: '10.21', title: '突破第一道封锁线', short: '信丰', lon: 114.92, lat: 25.39, dir: 'br',
          desc: '在赣南信丰、安远间突破国民党军第一道封锁线，向西挺进。' },
        { date: '11.08', title: '突破第二道封锁线', short: '汝城', lon: 113.68, lat: 25.55, dir: 't',
          desc: '经广东仁化、湖南汝城，在城口至汝城一线突破第二道封锁线。' },
        { date: '11.13', title: '突破第三道封锁线', short: '宜章', lon: 112.95, lat: 25.40, dir: 'bl',
          desc: '在湖南宜章、郴州间突破第三道封锁线，继续向湘西前进。' },
        { date: '11.27', title: '血战湘江', short: '血战湘江', lon: 110.75, lat: 25.73, dir: 'b',
          desc: '红军在全州、兴安间血战湘江，突破第四道封锁线，由8.6万余人锐减至3万余人。' }
      ],
      blockades: [
        { name: '第一道封锁线', label: [114.5, 24.75], pts: [[114.78, 25.02], [114.86, 25.35], [114.9, 25.64], [115.02, 25.94]] },
        { name: '第二道封锁线', label: [113.55, 25.95], pts: [[113.98, 25.16], [113.86, 25.46], [113.78, 25.72], [113.92, 25.98]] },
        { name: '第三道封锁线', label: [112.3, 25.92], pts: [[113.08, 25.14], [112.97, 25.4], [112.86, 25.68], [112.98, 25.94]] },
        { name: '第四道封锁线 · 湘江', label: [111.55, 26.12], pts: [[111.28, 25.3], [111.1, 25.54], [110.98, 25.78], [111.06, 26.06]] }
      ],
      rivers: [
        { name: '湘江', lx: 111.42, ly: 26.42, pts: [[111.35, 25.28], [111.06, 25.92], [110.74, 26.46], [110.46, 27.06]] },
        { name: '潇水', lx: 111.92, ly: 25.95, pts: [[111.78, 25.32], [111.69, 25.78], [111.6, 26.18], [111.32, 26.34]] },
        { name: '于都河', lx: 114.95, ly: 26.34, pts: [[116.02, 25.88], [115.62, 25.97], [115.22, 26.0], [114.88, 26.16]] }
      ],
      provinces: [[115.6, 26.55, '江西'], [112.5, 26.55, '湖南'], [110.62, 24.62, '广西'], [113.9, 24.45, '广东']],
      regions: [[112.3, 24.78, '五岭'], [110.42, 26.32, '越城岭'], [114.6, 26.45, '赣南丘陵']],
      places: [[111.07, 25.93, '全州', 't'], [110.67, 25.61, '兴安', 'b'], [111.6, 25.53, '道县', 'l'],
               [114.32, 25.12, '南雄', 'b'], [113.75, 25.12, '仁化', 'b']],
      stats: [['53天', '历时'], ['8.6万余人', '出发兵力'], ['3万余人', '过湘江后']],
      note: '示意：行军路线按经停地名连线；地形为程序化地貌渲染，非精确军事地图'
    },
    chishui: {
      title: '四渡赤水',
      sub: '1935.01 — 1935.05 ｜ 赤水河两岸四次往返穿插 · 声东击西',
      panel: { x: 30, y: 30, w: 690, h: 1048 },
      bbox: [104.15, 26.15, 107.55, 28.95],
      map: { x: 80, y: 150, w: 590 },
      // steps[i].leg 为第 i 步要擦入的路径（null 表示只点亮点位）
      steps: [
        { ev: 0, leg: null },
        { ev: 1, leg: [[106.93, 27.73], [106.83, 27.98], [106.6, 28.2], [106.3, 28.32], [105.98, 28.3], [105.92, 28.43], [105.86, 28.2], [105.81, 28.04], [105.45, 27.95], [105.05, 27.85]] },
        { ev: 2, leg: [[105.05, 27.85], [105.35, 27.98], [105.72, 28.06], [106.04, 28.13], [106.16, 28.12], [106.42, 28.02], [106.72, 28.14], [106.84, 28.02], [106.93, 27.73]] },
        { ev: 3, leg: [[106.93, 27.73], [106.72, 27.78], [106.37, 27.85], [106.2, 28.08], [106.02, 28.3], [105.86, 28.48], [105.7, 28.55]] },
        { ev: 4, leg: [[105.7, 28.55], [105.95, 28.34], [106.14, 28.22], [106.36, 27.96], [106.55, 27.55], [106.76, 27.14]] },
        { ev: 5, leg: [[106.76, 27.14], [106.55, 26.86], [106.1, 26.66], [105.5, 26.52], [104.75, 26.36], [104.34, 26.32]] }
      ],
      legs: [], // 由 steps 自动提取
      events: [
        { date: '01.15—17', title: '遵义会议', short: '遵义会议', lon: 106.93, lat: 27.73, dir: 'tr',
          desc: '中共中央政治局在遵义召开扩大会议，纠正“左”倾军事错误，成为生死攸关的转折点。' },
        { date: '01.29', title: '一渡赤水', lon: 105.98, lat: 28.3, dir: 'tl',
          desc: '土城、元厚西渡赤水河，进入川南古蔺，随后向扎西集结。' },
        { date: '02.18—21', title: '二渡赤水', lon: 106.04, lat: 28.13, dir: 'l',
          desc: '太平渡、二郎滩东渡赤水河，回师黔北，再占遵义。' },
        { date: '03.16—17', title: '三渡赤水', lon: 106.37, lat: 27.85, dir: 'bl',
          desc: '茅台西渡赤水河，再入川南，引敌西向。' },
        { date: '03.21—22', title: '四渡赤水', lon: 106.14, lat: 28.22, dir: 'tr',
          desc: '太平渡、二郎滩东渡赤水河，随后南渡乌江、佯攻贵阳。' },
        { date: '03.31—05.09', title: '南渡乌江 · 巧渡金沙江', short: '南渡乌江', lon: 106.76, lat: 27.14, dir: 't',
          desc: '南渡乌江、佯攻贵阳，调出滇军后西进云南，5月初巧渡金沙江。' }
      ],
      arrowEvent: { date: '05.03—09', title: '→ 云南 · 巧渡金沙江', lon: 104.42, lat: 26.33, dir: 'r' },
      rivers: [
        { name: '赤水河', lx: 105.74, ly: 27.78, pts: [[105.08, 27.55], [105.55, 27.7], [105.92, 27.9], [106.12, 28.05], [106.16, 28.18], [106.02, 28.3], [105.88, 28.45], [105.86, 28.68], [105.98, 28.84]] },
        { name: '长江', lx: 105.28, ly: 28.62, pts: [[104.18, 28.62], [104.9, 28.78], [105.6, 28.82], [106.05, 28.9], [106.5, 29.25]] },
        { name: '乌江', lx: 105.86, ly: 27.02, pts: [[104.35, 26.55], [105.0, 26.7], [105.7, 26.85], [106.3, 26.95], [106.8, 27.15], [107.1, 27.55], [107.38, 28.1], [107.5, 28.75]] }
      ],
      provinces: [[106.55, 26.42, '贵州'], [104.72, 28.6, '四川'], [104.5, 26.28, '云南'], [107.22, 28.68, '重庆']],
      regions: [[106.35, 28.55, '大娄山'], [104.62, 27.35, '乌蒙山'], [105.35, 27.95, '川南丘陵']],
      places: [[105.81, 28.04, '古蔺', 'bl'], [105.05, 27.85, '扎西', 'bl'],
               [106.63, 26.62, '贵阳', 'b'], [106.84, 28.02, '娄山关', 'r'], [105.44, 28.18, '叙永', 't']],
      legend: [
        ['①', '1935.01.29 西渡', '土城、元厚 → 川南古蔺、扎西'],
        ['②', '1935.02.18 东渡', '太平渡、二郎滩 → 黔北遵义'],
        ['③', '1935.03.16 西渡', '茅台 → 川南古蔺、叙永'],
        ['④', '1935.03.21 东渡', '太平渡、二郎滩 → 乌江、贵阳']
      ],
      note: '示意：渡口与行军路线按史实顺序连接，地形为程序化地貌渲染'
    }
  };
  TAC.chishui.legs = TAC.chishui.steps.filter(function(s){ return s.leg; }).map(function(s){ return s.leg; });

  function svgEl(tag, attrs, text){
    var el = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (text != null) el.textContent = text;
    return el;
  }
  function tacProj(def){
    var bb = def.bbox, mw = def.map.w;
    var midLat = (bb[1] + bb[3]) / 2;
    var kx = Math.cos(midLat * Math.PI / 180);
    var spanX = (bb[2] - bb[0]) * kx, spanY = bb[3] - bb[1];
    var mh = mw * spanY / spanX;
    def.map.h = mh;
    function P(lon, lat){
      return [def.map.x + (lon - bb[0]) / (bb[2] - bb[0]) * mw,
              def.map.y + (bb[3] - lat) / (bb[3] - bb[1]) * mh];
    }
    return { P: P, w: mw, h: mh };
  }

  function smoothPath2(ps){
    if (ps.length < 2) return '';
    var d = 'M' + ps[0][0].toFixed(1) + ',' + ps[0][1].toFixed(1);
    for (var i = 0; i < ps.length - 1; i++){
      var p0 = ps[i - 1] || ps[i], p1 = ps[i], p2 = ps[i + 1], p3 = ps[i + 2] || ps[i + 1];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ',' + c2y.toFixed(1) +
           ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d;
  }

  // 程序化底图：高程分色 + 晕渲 + 等高线 + 河流 + 封锁线 + 省区/地貌注记
  function paintBase(def, prj){
    var mw = prj.w, mh = prj.h;
    var TW = Math.round(mw * 2), TH = Math.round(mh * 2);
    var cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
    var ctx = cv.getContext('2d');
    var bb = def.bbox;
    var midLat = (bb[1] + bb[3]) / 2;
    var kx = Math.cos(midLat * Math.PI / 180);
    var gw = 320, gh = Math.max(80, Math.round(gw * (bb[3] - bb[1]) / ((bb[2] - bb[0]) * kx)));
    var g = new Float32Array((gw + 1) * (gh + 1));
    for (var j = 0; j <= gh; j++){
      var lat = bb[3] - (j / gh) * (bb[3] - bb[1]);
      for (var i = 0; i <= gw; i++){
        var lon = bb[0] + (i / gw) * (bb[2] - bb[0]);
        g[j * (gw + 1) + i] = LF.height(lon, lat);
      }
    }
    function hg(i, j){
      i = i < 0 ? 0 : (i > gw ? gw : i); j = j < 0 ? 0 : (j > gh ? gh : j);
      return g[j * (gw + 1) + i];
    }
    var img = ctx.createImageData(TW, TH), data = img.data;
    var SH = 18;
    for (var py = 0; py < TH; py++){
      var gy = py / TH * gh, j0 = Math.floor(gy), fy = gy - j0;
      for (var px = 0; px < TW; px++){
        var gx = px / TW * gw, i0 = Math.floor(gx), fx = gx - i0;
        var h00 = hg(i0, j0), h10 = hg(i0 + 1, j0), h01 = hg(i0, j0 + 1), h11 = hg(i0 + 1, j0 + 1);
        var h = (h00 * (1 - fx) + h10 * fx) * (1 - fy) + (h01 * (1 - fx) + h11 * fx) * fy;
        var col = LF.paperRGB(h);
        // 晕渲：西北来光
        var hl = hg(i0 - 1, j0), hr = hg(i0 + 2, j0), hu = hg(i0, j0 - 1), hd = hg(i0, j0 + 2);
        var shade = 1 + ((hl - hr) * 0.75 + (hu - hd) * 0.55) * SH;
        // 等高线
        var cc = h * 24, cf = Math.abs(cc - Math.round(cc));
        if (cf < 0.06) shade *= 0.9;
        // 细部纸纹
        var gr = (Math.sin(px * 12.9898 + py * 78.233) * 43758.5453 % 1) * 7;
        shade = Math.max(0.70, Math.min(1.30, shade));
        var idx = (py * TW + px) * 4;
        data[idx] = Math.max(0, Math.min(255, col[0] * shade + gr));
        data[idx + 1] = Math.max(0, Math.min(255, col[1] * shade + gr));
        data[idx + 2] = Math.max(0, Math.min(255, col[2] * shade + gr));
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    var S = TW / mw; // 画布像素 / 舞台单位
    function CP(lon, lat){ var p = prj.P(lon, lat); return [(p[0] - def.map.x) * S, (p[1] - def.map.y) * S]; }

    // 省区水印
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    (def.provinces || []).forEach(function(p){
      var q = CP(p[0], p[1]);
      ctx.font = '700 ' + (30 * S) + 'px ' + FONT_S;
      ctx.fillStyle = 'rgba(92,70,42,.17)';
      ctx.fillText(p[2], q[0], q[1]);
    });
    // 地貌注记
    (def.regions || []).forEach(function(r){
      var q = CP(r[0], r[1]);
      ctx.font = '700 ' + (13 * S) + 'px ' + FONT_K;
      ctx.fillStyle = 'rgba(96,72,44,.5)';
      ctx.strokeStyle = 'rgba(247,238,220,.55)'; ctx.lineWidth = 3 * S * 0.6;
      ctx.strokeText(r[2], q[0], q[1]);
      ctx.fillText(r[2], q[0], q[1]);
    });
    ctx.restore();

    // 河流
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    (def.rivers || []).forEach(function(rv){
      var pts = rv.pts.map(function(p){ return CP(p[0], p[1]); });
      var d = smoothPath2(pts);
      var P2 = new Path2D(d);
      ctx.strokeStyle = 'rgba(247,240,224,.75)'; ctx.lineWidth = 6.4 * S; ctx.stroke(P2);
      ctx.strokeStyle = 'rgba(86,134,148,.82)'; ctx.lineWidth = 2.9 * S; ctx.stroke(P2);
      var lp = CP(rv.lx, rv.ly);
      ctx.font = 'italic 700 ' + (12.5 * S) + 'px ' + FONT_K;
      ctx.fillStyle = 'rgba(46,96,112,.92)';
      ctx.strokeStyle = 'rgba(247,240,224,.85)'; ctx.lineWidth = 3.6 * S;
      ctx.strokeText(rv.name, lp[0], lp[1]);
      ctx.fillText(rv.name, lp[0], lp[1]);
    });
    ctx.restore();

    // 封锁线（瑞金图）
    (def.blockades || []).forEach(function(b){
      var pts = b.pts.map(function(p){ return CP(p[0], p[1]); });
      var d = smoothPath2(pts);
      var P2 = new Path2D(d);
      ctx.save();
      ctx.lineCap = 'round'; ctx.setLineDash([8 * S, 6 * S]);
      ctx.strokeStyle = 'rgba(247,240,224,.7)'; ctx.lineWidth = 5.4 * S; ctx.stroke(P2);
      ctx.strokeStyle = 'rgba(66,80,96,.82)'; ctx.lineWidth = 2.5 * S; ctx.stroke(P2);
      ctx.setLineDash([]);
      // 两端短横（封锁线端帽）
      [pts[0], pts[pts.length - 1]].forEach(function(q, qi){
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(66,80,96,.85)'; ctx.lineWidth = 2.2 * S;
        ctx.moveTo(q[0] - 5 * S, q[1] + (qi ? 4 : -4) * S); ctx.lineTo(q[0] + 5 * S, q[1] + (qi ? -4 : 4) * S);
        ctx.stroke();
      });
      // 标签
      var lp = CP(b.label[0], b.label[1]);
      ctx.font = '700 ' + (11.5 * S) + 'px ' + FONT_K;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var tw = ctx.measureText(b.name).width + 10 * S;
      ctx.fillStyle = 'rgba(247,240,224,.82)';
      roundRectC(ctx, lp[0] - tw / 2, lp[1] - 10 * S, tw, 19 * S, 5 * S); ctx.fill();
      ctx.fillStyle = 'rgba(52,66,82,.95)';
      ctx.fillText(b.name, lp[0], lp[1] + 0.5 * S);
      ctx.restore();
    });

    // 静态地名
    ctx.save();
    (def.places || []).forEach(function(p){
      var q = CP(p[0], p[1]);
      var dx = 0, dy = 0, anchor = 'middle';
      if (p[3] === 'l') { dx = -5 * S; anchor = 'right'; dy = 3 * S; }
      else if (p[3] === 'r') { dx = 5 * S; anchor = 'left'; dy = 3 * S; }
      else if (p[3] === 't') { dy = -6 * S; }
      else if (p[3] === 'b') { dy = 13 * S; }
      else if (p[3] === 'tl') { dx = -4 * S; dy = -4 * S; anchor = 'right'; }
      else if (p[3] === 'tr') { dx = 4 * S; dy = -4 * S; anchor = 'left'; }
      else if (p[3] === 'bl') { dx = -4 * S; dy = 12 * S; anchor = 'right'; }
      else if (p[3] === 'br') { dx = 4 * S; dy = 12 * S; anchor = 'left'; }
      ctx.font = (11.5 * S) + 'px ' + FONT_K;
      ctx.textAlign = anchor === 'middle' ? 'center' : anchor; ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(247,240,224,.9)'; ctx.lineWidth = 3.4 * S;
      ctx.strokeText(p[2], q[0] + dx, q[1] + dy);
      ctx.fillStyle = 'rgba(78,60,40,.92)';
      ctx.fillText(p[2], q[0] + dx, q[1] + dy);
    });
    ctx.restore();

    // 四周压边
    var vg = ctx.createRadialGradient(TW / 2, TH / 2, Math.min(TW, TH) * 0.36, TW / 2, TH / 2, Math.max(TW, TH) * 0.72);
    vg.addColorStop(0, 'rgba(60,36,14,0)'); vg.addColorStop(1, 'rgba(60,36,14,.16)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, TW, TH);
    return cv.toDataURL('image/jpeg', 0.9);
  }
  function roundRectC(ctx, x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function estW(title, date){
    return title.length * 16 + (date ? date.length * 8.6 + 8 : 0) + 12;
  }
  function labelPos(x, y, dir, w, box){
    var tx = x, ty = y, anchor = 'start';
    if (dir === 't') { tx = x; ty = y - 20; anchor = 'middle'; }
    else if (dir === 'b') { tx = x; ty = y + 28; anchor = 'middle'; }
    else if (dir === 'tl') { tx = x - 14; ty = y - 10; anchor = 'end'; }
    else if (dir === 'tr') { tx = x + 14; ty = y - 10; anchor = 'start'; }
    else if (dir === 'bl') { tx = x - 14; ty = y + 24; anchor = 'end'; }
    else if (dir === 'br') { tx = x + 14; ty = y + 24; anchor = 'start'; }
    else if (dir === 'l') { tx = x - 16; ty = y + 5; anchor = 'end'; }
    else { tx = x + 16; ty = y + 5; anchor = 'start'; }
    // 收回到地图框内
    if (anchor === 'start' && tx + w > box.x + box.w - 8) tx = box.x + box.w - 8 - w;
    if (anchor === 'end' && tx - w < box.x + 8) tx = box.x + 8 + w;
    if (anchor === 'middle'){
      if (tx - w / 2 < box.x + 8) tx = box.x + 8 + w / 2;
      if (tx + w / 2 > box.x + box.w - 8) tx = box.x + box.w - 8 - w / 2;
    }
    if (ty < box.y + 20) ty = box.y + 20;
    if (ty > box.y + box.h - 8) ty = box.y + box.h - 8;
    return { x: tx, y: ty, anchor: anchor };
  }

  function buildTac(svg, kind){
    if (svg._tac) return svg._tac;
    var def = TAC[kind], p = def.panel;
    var prj = tacProj(def);
    var mapX = def.map.x, mapY = def.map.y, mapW = prj.w, mapH = prj.h;
    var box = { x: mapX, y: mapY, w: mapW, h: mapH };
    var root = svg.appendChild(svgEl('g', { 'class': 'rmap-layer' }));

    // 面板与标题栏
    root.appendChild(svgEl('rect', { 'class': 'rpanel', x: p.x, y: p.y, width: p.w, height: p.h, rx: 16 }));
    root.appendChild(svgEl('path', { 'class': 'rhead', d: 'M' + (p.x + 16) + ',' + p.y +
      ' H' + (p.x + p.w - 16) + ' Q' + (p.x + p.w) + ',' + p.y + ' ' + (p.x + p.w) + ',' + (p.y + 16) +
      ' V' + (p.y + 88) + ' H' + p.x + ' V' + (p.y + 16) +
      ' Q' + p.x + ',' + p.y + ' ' + (p.x + 16) + ',' + p.y + ' Z' }));
    root.appendChild(svgEl('text', { 'class': 'rtitle', x: p.x + 30, y: p.y + 54 }, def.title));
    root.appendChild(svgEl('text', { 'class': 'rsub', x: p.x + 30, y: p.y + 118 }, def.sub));

    // 重播按钮（胶囊）+ 关闭按钮
    var rep = svgEl('g', { 'class': 'rreplay' });
    rep.appendChild(svgEl('rect', { x: p.x + p.w - 250, y: p.y + 26, width: 100, height: 36, rx: 18 }));
    rep.appendChild(svgEl('text', { x: p.x + p.w - 200, y: p.y + 51, 'text-anchor': 'middle' }, '↻ 重播'));
    root.appendChild(rep);
    var close = svgEl('g', { 'class': 'rclose' });
    close.appendChild(svgEl('circle', { cx: p.x + p.w - 90, cy: p.y + 44, r: 19 }));
    close.appendChild(svgEl('text', { x: p.x + p.w - 90, y: p.y + 52, 'text-anchor': 'middle' }, '×'));
    root.appendChild(close);

    // 地图裁切框
    var clipId = 'tmclip-' + kind;
    var clip = svgEl('clipPath', { id: clipId });
    clip.appendChild(svgEl('rect', { x: mapX, y: mapY, width: mapW, height: mapH, rx: 10 }));
    svg.appendChild(clip);
    var mapG = root.appendChild(svgEl('g', { 'class': 'rt-map', 'clip-path': 'url(#' + clipId + ')' }));
    var baseURL = paintBase(def, prj);
    mapG.appendChild(svgEl('image', { x: mapX, y: mapY, width: mapW, height: mapH, href: baseURL, preserveAspectRatio: 'none' }));
    root.appendChild(svgEl('rect', { x: mapX, y: mapY, width: mapW, height: mapH, rx: 10, fill: 'none', stroke: 'rgba(155,27,22,.42)', 'stroke-width': 1.4 }));

    // 路线几何
    var eventPts = def.events.map(function(e){ var q = prj.P(e.lon, e.lat); return { x: q[0], y: q[1] }; });
    var steps = [], segGroups = [], eventMarkers = [], eventLabels = [];

    function addBasePath(ptsLL){
      var pts = ptsLL.map(function(q){ return prj.P(q[0], q[1]); });
      mapG.appendChild(svgEl('path', { 'class': 'rt-base', d: smoothPath2(pts) }));
    }
    function mkSeg(pathD, holder){
      var g = svgEl('g', { 'class': 'rt-seg' });
      g.appendChild(svgEl('path', { 'class': 'rt-shadow', d: pathD }));
      var lit = svgEl('path', { 'class': 'rt-lit', d: pathD });
      lit.style.opacity = '0';
      g.appendChild(lit);
      mapG.appendChild(g);
      holder.seg = { g: g, lit: lit };
      segGroups.push(holder.seg);
    }

    if (kind === 'ruijin'){
      // 底虚线
      addBasePath(def.route.map(function(q){ return q; }));
      // 事件对应的折线顶点序号
      var evIdx = [];
      def.route.forEach(function(q, i){ if (q[2] != null) evIdx[q[2]] = i; });
      for (var i = 0; i < def.events.length; i++){
        var step = { markerIds: [i], evIdx: i };
        if (i > 0){
          var sub = def.route.slice(evIdx[i - 1], evIdx[i] + 1).map(function(q){ return prj.P(q[0], q[1]); });
          mkSeg(smoothPath2(sub), step);
        }
        steps.push(step);
      }
    } else {
      def.steps.forEach(function(sd, i){
        var step = { markerIds: i === 5 ? [5, 6] : [i] };
        if (sd.leg){
          addBasePath(sd.leg);
          var pts = sd.leg.map(function(q){ return prj.P(q[0], q[1]); });
          mkSeg(smoothPath2(pts), step);
        }
        steps.push(step);
      });
    }

    // 事件点位与文字
    function addMarker(id, ev, special){
      var pt = eventPts[id];
      if (!pt){ var q = prj.P(ev.lon, ev.lat); pt = { x: q[0], y: q[1] }; }
      var g = svgEl('g', { 'class': 'rt-mk' + (special ? ' rt-arrowmk' : ''), transform: 'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ')' });
      if (special){
        g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 8.5 }));
        g.appendChild(svgEl('path', { d: 'M -4,-4.2 L 4,0 L -4,4.2 Z' }));
      } else {
        g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 12.5 }));
        g.appendChild(svgEl('text', { x: 0, y: 4.5, 'text-anchor': 'middle' }, String(id + 1)));
      }
      mapG.appendChild(g);
      return g;
    }
    def.events.forEach(function(ev, i){
      eventMarkers[i] = addMarker(i, ev, false);
    });
    var arrowMk = null;
    if (def.arrowEvent){
      arrowMk = addMarker(6, def.arrowEvent, true);
      eventMarkers[6] = arrowMk;
    }
    // 事件文字（序号 + 名称 + 日期），地图上用短名避免拥挤，完整标题见下方事件行
    def.events.forEach(function(ev, i){
      var pt = eventPts[i];
      var name = ev.short || ev.title;
      var w = estW(name, ev.date);
      var lp = labelPos(pt.x, pt.y, ev.dir, w, box);
      var t = svgEl('text', { 'class': 'rt-ev', x: lp.x.toFixed(1), y: lp.y.toFixed(1), 'text-anchor': lp.anchor });
      t.appendChild(svgEl('tspan', { 'class': 'rt-evn' }, name));
      t.appendChild(svgEl('tspan', { 'class': 'rt-evd', dx: '6' }, ev.date));
      mapG.appendChild(t);
      eventLabels[i] = t;
    });
    if (def.arrowEvent){
      var apq = prj.P(def.arrowEvent.lon, def.arrowEvent.lat);
      var aw = estW(def.arrowEvent.title, '');
      var alp = labelPos(apq[0], apq[1], 'r', aw, box);
      var at = svgEl('text', { 'class': 'rt-ev rt-eva', x: alp.x.toFixed(1), y: alp.y.toFixed(1), 'text-anchor': alp.anchor }, def.arrowEvent.title);
      mapG.appendChild(at);
      eventLabels[6] = at;
    }
    // 绑定到步骤
    steps.forEach(function(step, i){
      step.markerEls = step.markerIds.map(function(id){ return eventMarkers[id]; }).filter(Boolean);
      step.labelEls = step.markerIds.map(function(id){ return eventLabels[id]; }).filter(Boolean);
    });

    // 行进光点
    var dot = svgEl('g', { 'class': 'rt-dot' });
    dot.appendChild(svgEl('circle', { 'class': 'rt-dot-halo', r: 11 }));
    dot.appendChild(svgEl('circle', { 'class': 'rt-dot-core', r: 4 }));
    dot.style.opacity = '0';
    mapG.appendChild(dot);

    // 下方事件行
    var rows = [];
    var rowsStart = mapY + mapH + (kind === 'ruijin' ? 26 : 18);
    var rowH = kind === 'ruijin' ? 68 : 53;
    def.events.forEach(function(ev, i){
      var ry = rowsStart + i * rowH;
      var rg = svgEl('g', { 'class': 'rt-row' });
      rg.appendChild(svgEl('rect', { 'class': 'rt-rowbg', x: p.x + 24, y: ry + 2, width: p.w - 48, height: rowH - 7, rx: 9 }));
      rg.appendChild(svgEl('rect', { 'class': 'rt-rowbar', x: p.x + 24, y: ry + 2, width: 4.5, height: rowH - 7, rx: 2 }));
      rg.appendChild(svgEl('circle', { 'class': 'rt-rownum', cx: p.x + 52, cy: ry + (kind === 'ruijin' ? 30 : 24), r: 12.5 }));
      rg.appendChild(svgEl('text', { 'class': 'rt-rownumt', x: p.x + 52, y: ry + (kind === 'ruijin' ? 35 : 29), 'text-anchor': 'middle' }, String(i + 1)));
      rg.appendChild(svgEl('text', { 'class': 'rt-rowt', x: p.x + 76, y: ry + (kind === 'ruijin' ? 31 : 25) }, ev.title));
      rg.appendChild(svgEl('text', { 'class': 'rt-rowd', x: p.x + p.w - 30, y: ry + (kind === 'ruijin' ? 30 : 24), 'text-anchor': 'end' }, ev.date));
      var desc = svgEl('text', { 'class': 'rt-rowdesc', x: p.x + 76, y: ry + (kind === 'ruijin' ? 55 : 46) }, ev.desc);
      rg.appendChild(desc);
      // 描述过长时自动缩小字号
      if (ev.desc.length > (kind === 'ruijin' ? 34 : 38)) desc.setAttribute('style', 'font-size:' + (kind === 'ruijin' ? 13.5 : 12.8) + 'px');
      rg.addEventListener('click', function(){ jumpToStep(svg, i); });
      root.appendChild(rg);
      rows.push(rg);
    });

    // 瑞金图：数据条
    if (def.stats){
      var sy = rowsStart + def.events.length * rowH + 8;
      var sg = svgEl('g', { 'class': 'rt-stats' });
      sg.appendChild(svgEl('rect', { x: p.x + 24, y: sy, width: p.w - 48, height: 56, rx: 9, fill: 'rgba(155,27,22,.055)' }));
      var cw = (p.w - 48) / 3;
      def.stats.forEach(function(s, i){
        var cx = p.x + 24 + cw * (i + 0.5);
        if (i) sg.appendChild(svgEl('line', { x1: p.x + 24 + cw * i, y1: sy + 12, x2: p.x + 24 + cw * i, y2: sy + 44, stroke: 'rgba(155,27,22,.18)', 'stroke-width': 1 }));
        sg.appendChild(svgEl('text', { 'class': 'rt-statv', x: cx, y: sy + 27, 'text-anchor': 'middle' }, s[0]));
        sg.appendChild(svgEl('text', { 'class': 'rt-statl', x: cx, y: sy + 46, 'text-anchor': 'middle' }, s[1]));
      });
      root.appendChild(sg);
    }

    // 脚注
    root.appendChild(svgEl('text', { 'class': 'rt-note', x: p.x + 30, y: p.y + p.h - 20 }, def.note));

    // 遮罩：点空白处关闭（放在最底层）
    var back = svgEl('rect', { 'class': 'rback', x: 0, y: 0, width: 750, height: 1334 });
    back.addEventListener('click', function(){ closeRoute(); });
    svg.insertBefore(back, svg.firstChild);

    rep.addEventListener('click', function(e){ e.stopPropagation(); playTac(svg); });
    close.addEventListener('click', function(e){ e.stopPropagation(); closeRoute(); });
    ['rtitle', 'rsub', 'rt-map'].forEach(function(){}); // no-op
    mapG.addEventListener('click', function(e){
      // 点地图空白：不冒泡到遮罩（遮罩在 svg 层）
      e.stopPropagation();
    });
    root.addEventListener('click', function(e){ e.stopPropagation(); });

    var st = {
      kind: kind, def: def, steps: steps, rows: rows, segs: segGroups, markers: eventMarkers, labels: eventLabels,
      dot: dot, dotRaf: 0, timers: [], arrowMk: arrowMk, p: p, map: box, baseURL: baseURL
    };
    svg._tac = st;
    return st;
  }
  function clearTacTimers(st){
    st.timers.forEach(clearTimeout); st.timers = [];
    if (st.dotRaf){ cancelAnimationFrame(st.dotRaf); st.dotRaf = 0; }
  }
  function setDot(st, x, y, show){
    st.dot.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')');
    st.dot.style.opacity = show ? '1' : '0';
  }
  function markerXY(el){
    var tr = el.getAttribute('transform') || '', m = /translate\(([-\d.]+),([-\d.]+)\)/.exec(tr);
    return m ? { x: parseFloat(m[1]), y: parseFloat(m[2]) } : { x: 0, y: 0 };
  }
  function resetTac(svg){
    var st = svg && svg._tac;
    if (!st) return;
    clearTacTimers(st);
    st.segs.forEach(function(seg){
      seg.g.classList.remove('on');
      seg.lit.style.transition = 'none';
      seg.lit.style.strokeDasharray = '';
      seg.lit.style.strokeDashoffset = '';
      seg.lit.style.opacity = '0';
    });
    st.markers.forEach(function(m){ if (m) m.classList.remove('on'); });
    st.labels.forEach(function(l){ if (l) l.classList.remove('on'); });
    st.rows.forEach(function(r){ r.classList.remove('on'); });
    setDot(st, 0, 0, false);
  }
  function animateDot(st, pathEl, dur){
    var total = 0;
    try { total = pathEl.getTotalLength(); } catch (e) {}
    if (!total) total = 100;
    var t0 = performance.now();
    if (st.dotRaf) cancelAnimationFrame(st.dotRaf);
    function tick(now){
      var t = Math.min(1, (now - t0) / dur);
      var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      var p = pathEl.getPointAtLength(total * e);
      setDot(st, p.x, p.y, true);
      if (t < 1) st.dotRaf = requestAnimationFrame(tick);
      else { st.dotRaf = 0; setDot(st, p.x, p.y, true); }
    }
    st.dotRaf = requestAnimationFrame(tick);
  }
  function runStep(svg, idx, animate){
    var st = svg._tac, step = st.steps[idx];
    if (!step) return;
    st.rows.forEach(function(r, i){ r.classList.toggle('on', i === idx); });
    step.markerEls.forEach(function(m){ m.classList.add('on'); });
    step.labelEls.forEach(function(l){ l.classList.add('on'); });
    if (step.seg){
      var seg = step.seg, lit = seg.lit;
      seg.g.classList.add('on');
      if (animate){
        var len = 0;
        try { len = lit.getTotalLength(); } catch (e) {}
        if (!len) len = 900;
        lit.style.transition = 'none';
        lit.style.strokeDasharray = len + ' ' + len;
        lit.style.strokeDashoffset = len;
        lit.style.opacity = '0';
        lit.getBoundingClientRect();
        lit.style.transition = 'stroke-dashoffset .74s ease, opacity .16s ease';
        lit.style.strokeDashoffset = '0';
        lit.style.opacity = '1';
        animateDot(st, lit, 740);
      } else {
        lit.style.transition = 'none';
        lit.style.strokeDasharray = 'none';
        lit.style.strokeDashoffset = '0';
        lit.style.opacity = '1';
        var endP = { x: 0, y: 0 };
        try { var tt = lit.getTotalLength(); endP = lit.getPointAtLength(tt); } catch (e) {}
        setDot(st, endP.x, endP.y, true);
      }
    } else if (step.markerEls[0]){
      var pos = markerXY(step.markerEls[0]);
      setDot(st, pos.x, pos.y, true);
      // 第一步：先短暂停在起点，再开始第一段
      st.dot.style.opacity = '1';
    }
    if (animate && idx === st.steps.length - 1){
      // 全部走完：收尾时淡出行进光点，留下终点标记
      st.timers.push(setTimeout(function(){
        if (st.dotRaf) return;
        st.dot.style.transition = 'opacity .6s ease';
        st.dot.style.opacity = '0';
        setTimeout(function(){ st.dot.style.transition = ''; }, 700);
      }, 1150));
    }
  }
  function playTac(svg){
    var st = svg._tac;
    if (!st) return;
    resetTac(svg);
    var gap = st.kind === 'ruijin' ? 880 : 960;
    st.steps.forEach(function(step, i){
      st.timers.push(setTimeout(function(){ runStep(svg, i, true); }, 140 + i * gap));
    });
  }
  function jumpToStep(svg, idx){
    var st = svg._tac;
    if (!st) return;
    clearTacTimers(st);
    st.steps.forEach(function(step, i){
      var on = i <= idx;
      if (step.seg){
        step.seg.g.classList.toggle('on', on);
        var lit = step.seg.lit;
        lit.style.transition = 'none';
        lit.style.strokeDasharray = 'none';
        lit.style.strokeDashoffset = '0';
        lit.style.opacity = on ? '1' : '0';
      }
      step.markerEls.forEach(function(m){ m.classList.toggle('on', on); });
      step.labelEls.forEach(function(l){ l.classList.toggle('on', on); });
    });
    st.rows.forEach(function(r, i){ r.classList.toggle('on', i === idx); });
    var step = st.steps[idx];
    if (step && step.seg){
      var pnt = { x: 0, y: 0 };
      try { pnt = step.seg.lit.getPointAtLength(step.seg.lit.getTotalLength()); } catch (e) {}
      setDot(st, pnt.x, pnt.y, true);
    } else if (step && step.markerEls[0]){
      var pos = markerXY(step.markerEls[0]);
      setDot(st, pos.x, pos.y, true);
    }
  }

  function routeSvg(kind){
    return document.getElementById(kind === 'ruijin' ? 'rmapRuijin' : 'rmapChishui');
  }
  function resetRoutes(){
    ['ruijin', 'chishui'].forEach(function(k){
      var svg = routeSvg(k);
      if (!svg) return;
      resetTac(svg);
      svg.classList.remove('on');
    });
    var stg = document.getElementById('stage'); if (stg) stg.classList.remove('sb-open');
  }
  function closeRoute(){
    resetRoutes();
  }
  function showRoute(kind){
    var svg = routeSvg(kind);
    if (!svg) return;
    ['ruijin', 'chishui'].forEach(function(k){
      var s = routeSvg(k);
      if (s && s !== svg){ resetTac(s); s.classList.remove('on'); }
    });
    buildTac(svg, kind);
    svg.classList.add('on');
    var stg = document.getElementById('stage'); if (stg) stg.classList.add('sb-open');
    playTac(svg);
  }

  window.resetRoutes = resetRoutes;
  window.closeRoute = closeRoute;
  window.showRoute = showRoute;

  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') resetRoutes();
  });

  // 直达预览：?p=3&route=1 / ?p=5&route=1
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('route') === '1'){
      if (window.cur === 3) showRoute('ruijin');
      else if (window.cur === 5) showRoute('chishui');
    }
  } catch (e) { if (window.console) console.error(e); }
})();
