/* 3D 长征立体沙盘：程序化地形 + 四路红军路线 + 可旋转/缩放/时间轴 */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var LF = window.Landform;
  if (!LF || !window.THREE) return;
  var BB = LF.bbox;
  var MIDLAT = (BB.latMin + BB.latMax) / 2;
  var KX = Math.cos(MIDLAT * Math.PI / 180);
  var WORLD = { w: 212, d: 212 * (BB.latMax - BB.latMin) / ((BB.lonMax - BB.lonMin) * KX), hmax: 20 };

  // 世界坐标：X 向东，Z 向南（北侧为 -Z），Y 为高度
  function worldX(lon){ return (lon - (BB.lonMin + BB.lonMax) / 2) / (BB.lonMax - BB.lonMin) * WORLD.w; }
  function worldZ(lat){ return (lat - (BB.latMin + BB.latMax) / 2) / (BB.latMax - BB.latMin) * WORLD.d; }
  function terrainY(lon, lat){ return LF.height(lon, lat) * WORLD.hmax; }
  function worldPos(lon, lat, lift){ return new THREE.Vector3(worldX(lon), terrainY(lon, lat) + (lift || 0), worldZ(lat)); }

  // 河流（经度、纬度折线）
  var RIVERS = [
    { name: '金沙江', pts: [[99.4, 31.4], [99.9, 29.4], [99.5, 27.6], [99.8, 26.6], [100.6, 26.2], [101.6, 26.0], [102.5, 26.2], [103.3, 27.2], [104.2, 28.1], [104.6, 28.7]], lx: 100.9, ly: 26.35 },
    { name: '长江', pts: [[104.6, 28.7], [105.3, 28.8], [106.0, 29.2], [106.6, 29.6], [107.6, 29.9], [108.5, 30.7], [109.6, 31.0], [110.8, 30.8], [112.0, 30.4], [113.5, 30.3], [114.6, 30.6], [116.0, 30.0], [117.2, 30.3]], lx: 110.6, ly: 31.15 },
    { name: '大渡河', pts: [[101.7, 32.7], [102.0, 31.5], [102.05, 30.4], [102.25, 29.9], [102.6, 29.4], [103.2, 29.25], [103.8, 29.45]], lx: 102.25, ly: 30.35 },
    { name: '岷江', pts: [[103.7, 32.8], [103.6, 31.5], [103.78, 30.4], [103.9, 29.4], [104.4, 28.75]], lx: 103.35, ly: 31.9 },
    { name: '嘉陵江', pts: [[106.4, 33.6], [105.9, 32.4], [106.15, 31.2], [106.3, 30.2], [106.5, 29.55]], lx: 105.55, ly: 32.1 },
    { name: '赤水河', pts: [[105.05, 27.55], [105.6, 27.72], [106.0, 27.95], [106.16, 28.14], [106.0, 28.31], [105.85, 28.48], [105.88, 28.74], [105.96, 28.82]], lx: 105.42, ly: 28.0 },
    { name: '乌江', pts: [[104.7, 26.8], [105.6, 26.9], [106.4, 27.0], [106.85, 27.2], [107.2, 27.65], [107.5, 28.3], [107.65, 29.2], [107.45, 29.9]], lx: 106.5, ly: 27.32 },
    { name: '湘江', pts: [[111.35, 25.3], [111.05, 25.95], [110.72, 26.5], [110.45, 27.1], [110.1, 27.8], [109.95, 28.3]], lx: 111.35, ly: 26.75 },
    { name: '渭河', pts: [[104.5, 34.9], [105.6, 34.5], [106.6, 34.4], [108.0, 34.45], [109.6, 34.55], [110.2, 34.65]], lx: 107.0, ly: 34.78 }
  ];
  // 烘焙在地形上的区域名
  var REGION_LABELS = [
    ['四川盆地', 105.2, 30.35, 0, 22], ['云贵高原', 104.9, 25.25, 0, 22],
    ['横断山', 98.85, 29.6, -72, 21], ['大雪山', 103.35, 31.15, 0, 20],
    ['松潘草地', 102.2, 33.75, 0, 20], ['黄土高原', 108.4, 37.3, 0, 22],
    ['秦岭', 107.6, 33.25, 0, 20], ['五岭', 112.6, 24.7, 0, 20],
    ['乌蒙山', 104.4, 28.05, 0, 19], ['大娄山', 107.35, 28.35, 0, 19],
    ['大别山', 115.9, 31.2, 0, 19], ['武夷山', 116.9, 26.8, 0, 19]
  ];

  // 把地形烘焙成贴图（高程分色 + 等高线 + 晕渲 + 河流 + 地貌注记）
  function bakeTerrainTexture(){
    var TW = 1024, TH = Math.round(TW * (BB.latMax - BB.latMin) / ((BB.lonMax - BB.lonMin) * KX));
    var cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
    var ctx = cv.getContext('2d');
    // 先算粗网格高度，再逐像素双线性采样（避免每像素重复运行高度函数）
    var GW = 220, GH = Math.round(GW * (BB.latMax - BB.latMin) / ((BB.lonMax - BB.lonMin) * KX));
    var grid = new Float32Array((GW + 1) * (GH + 1));
    for (var gj = 0; gj <= GH; gj++){
      var glat = BB.latMax - (gj / GH) * (BB.latMax - BB.latMin);
      for (var gi = 0; gi <= GW; gi++){
        var glon = BB.lonMin + (gi / GW) * (BB.lonMax - BB.lonMin);
        grid[gj * (GW + 1) + gi] = LF.height(glon, glat);
      }
    }
    function gridH(i, j){
      i = i < 0 ? 0 : (i > GW ? GW : i); j = j < 0 ? 0 : (j > GH ? GH : j);
      return grid[j * (GW + 1) + i];
    }
    var img = ctx.createImageData(TW, TH);
    var data = img.data;
    for (var y = 0; y < TH; y++){
      var gy = y / TH * GH, j0 = Math.floor(gy), fy = gy - j0;
      for (var x = 0; x < TW; x++){
        var gx = x / TW * GW, i0 = Math.floor(gx), fx = gx - i0;
        var h00 = gridH(i0, j0), h10 = gridH(i0 + 1, j0), h01 = gridH(i0, j0 + 1), h11 = gridH(i0 + 1, j0 + 1);
        var h = (h00 * (1 - fx) + h10 * fx) * (1 - fy) + (h01 * (1 - fx) + h11 * fx) * fy;
        var c = LF.reliefRGB(h);
        // 邻域坡度做晕渲（西北来光，烘焙进贴图叠在实时光照上）
        var shade = 1 + ((gridH(i0 - 1, j0) - gridH(i0 + 2, j0)) * 0.72 + (gridH(i0, j0 - 1) - gridH(i0, j0 + 2)) * 0.52) * 16;
        // 等高线
        var cc = h * 17, cf = Math.abs(cc - Math.round(cc));
        if (cf < 0.055) shade *= 0.80;
        // 雪线提亮
        if (h > 0.68){ var s = Math.min(1, (h - 0.68) / 0.16); c[0] += (250 - c[0]) * s * 0.38; c[1] += (246 - c[1]) * s * 0.38; c[2] += (238 - c[2]) * s * 0.38; }
        shade = Math.max(0.62, Math.min(1.34, shade));
        // 纸纹颗粒
        var gr = (hashPix(x, y) - 0.5) * 9;
        var i = (y * TW + x) * 4;
        data[i] = Math.max(0, Math.min(255, c[0] * shade + gr));
        data[i + 1] = Math.max(0, Math.min(255, c[1] * shade + gr));
        data[i + 2] = Math.max(0, Math.min(255, c[2] * shade + gr));
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // 经纬网（淡）
    ctx.save();
    ctx.strokeStyle = 'rgba(52,35,20,.10)'; ctx.lineWidth = 1;
    for (var lo = 100; lo <= 118; lo += 2){
      var gx = (lo - BB.lonMin) / (BB.lonMax - BB.lonMin) * TW;
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, TH); ctx.stroke();
    }
    for (var la = 24; la <= 39; la += 2){
      var gy = (BB.latMax - la) / (BB.latMax - BB.latMin) * TH;
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(TW, gy); ctx.stroke();
    }
    ctx.restore();

    // 河流
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    RIVERS.forEach(function(rv){
      var pts = rv.pts.map(function(p){
        return [(p[0] - BB.lonMin) / (BB.lonMax - BB.lonMin) * TW,
                (BB.latMax - p[1]) / (BB.latMax - BB.latMin) * TH];
      });
      var d = smoothD(pts);
      ctx.strokeStyle = 'rgba(42,72,82,.30)'; ctx.lineWidth = 5.5; ctx.stroke(new Path2D(d));
      ctx.strokeStyle = 'rgba(118,176,192,.86)'; ctx.lineWidth = 2.4; ctx.stroke(new Path2D(d));
      var lp = [(rv.lx - BB.lonMin) / (BB.lonMax - BB.lonMin) * TW,
                (BB.latMax - rv.ly) / (BB.latMax - BB.latMin) * TH];
      ctx.font = '700 21px "KaiTi","STKaiti",serif';
      ctx.fillStyle = 'rgba(44,92,106,.92)';
      ctx.strokeStyle = 'rgba(245,236,214,.78)'; ctx.lineWidth = 4;
      ctx.strokeText(rv.name, lp[0], lp[1]); ctx.fillText(rv.name, lp[0], lp[1]);
    });
    ctx.restore();

    // 地貌区域注记
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    REGION_LABELS.forEach(function(t){
      var px = (t[1] - BB.lonMin) / (BB.lonMax - BB.lonMin) * TW;
      var py = (BB.latMax - t[2]) / (BB.latMax - BB.latMin) * TH;
      ctx.save();
      ctx.translate(px, py); ctx.rotate((t[3] || 0) * Math.PI / 180);
      ctx.font = '700 ' + t[4] + 'px "Songti SC","SimSun",serif';
      ctx.fillStyle = 'rgba(62,44,26,.44)';
      ctx.shadowColor = 'rgba(250,242,224,.5)'; ctx.shadowBlur = 3;
      ctx.fillText(t[0], 0, 0);
      ctx.restore();
    });
    ctx.restore();

    // 四周压边，增加沙盘实体感
    var vg = ctx.createRadialGradient(TW / 2, TH / 2, Math.min(TW, TH) * 0.32, TW / 2, TH / 2, Math.max(TW, TH) * 0.72);
    vg.addColorStop(0, 'rgba(20,10,4,0)'); vg.addColorStop(1, 'rgba(16,8,4,.34)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, TW, TH);

    var tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }
  function hashPix(x, y){ var s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }
  function smoothD(pts){
    if (pts.length < 3) return 'M' + pts[0][0] + ',' + pts[0][1] + ' L' + pts[1][0] + ',' + pts[1][1];
    var d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++){
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || pts[i + 1];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ',' + c2y.toFixed(1) +
           ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d;
  }

  // 发光点贴图
  function glowTexture(){
    var s = 96, cv = document.createElement('canvas'); cv.width = cv.height = s;
    var c = cv.getContext('2d');
    var rg = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    rg.addColorStop(0, 'rgba(255,255,255,1)');
    rg.addColorStop(0.22, 'rgba(255,255,255,.85)');
    rg.addColorStop(0.5, 'rgba(255,255,255,.28)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = rg; c.fillRect(0, 0, s, s);
    var t = new THREE.CanvasTexture(cv); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }

  // 构建地形网格
  function buildTerrain(){
    var NX = 176, NZ = Math.round(NX * WORLD.d / WORLD.w);
    var geo = new THREE.PlaneGeometry(WORLD.w, WORLD.d, NX, NZ);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position, uv = geo.attributes.uv;
    for (var i = 0; i < pos.count; i++){
      var x = pos.getX(i), z = pos.getZ(i);
      var lon = (x / WORLD.w + 0.5) * (BB.lonMax - BB.lonMin) + BB.lonMin;
      var lat = (0.5 - z / WORLD.d) * (BB.latMax - BB.latMin) + BB.latMin;
      var h = LF.height(lon, lat);
      pos.setY(i, h * WORLD.hmax);
      // 北侧（z 为负）对应贴图顶部（v = 1）
      uv.setXY(i, (x / WORLD.w + 0.5), 0.5 - z / WORLD.d);
    }
    pos.needsUpdate = true; uv.needsUpdate = true;
    geo.computeVertexNormals();
    var mat = new THREE.MeshStandardMaterial({
      map: bakeTerrainTexture(), roughness: 0.97, metalness: 0.02
    });
    var mesh = new THREE.Mesh(geo, mat);
    return mesh;
  }
  // ── 沙盘状态与场景 ──
  var SB = {
    open: false, inited: false, raf: 0, labels: [], stops: [], routes: [], events: [],
    canvas: null, renderer: null, scene: null, camera: null, stage: null, labelBox: null,
    glowTex: null, lastNow: 0, drag: null, pointers: {}, pinchDist: 0, tipTimer: 0
  };
  var T0 = Date.UTC(1934, 9, 1), T1 = Date.UTC(1937, 1, 1);
  function dateAt(t){ return new Date(T0 + (T1 - T0) * t); }
  function tOfDate(str){ return (Date.parse(str + 'T00:00:00Z') - T0) / (T1 - T0); }
  function fmtYM(d){ return d.getUTCFullYear() + '.' + ('0' + (d.getUTCMonth() + 1)).slice(-2); }
  function fmtFull(d){ return d.getUTCFullYear() + '.' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '.' + ('0' + d.getUTCDate()).slice(-2); }
  var MAJOR = { '瑞金': 1, '湘江': 1, '遵义': 1, '赤水': 1, '金沙江': 1, '泸定桥': 1, '夹金山': 1, '若尔盖': 1, '吴起镇': 1, '何家冲': 1, '永坪': 1, '桑植': 1, '会宁': 1 };

  var state = {
    unit: 'all', t: 0, playing: false, selectedStop: null,
    az: -0.2, el: 0.72, dist: 430,
    tAz: -0.2, tEl: 0.72, tDist: 430,
    spin: true, topView: false, autoStarted: false
  };
  var CAM_TARGET = new THREE.Vector3(0, 8, 0);

  function setupScene(){
    SB.stage = $('sbStage'); SB.labelBox = $('sbLabels');
    SB.canvas = $('sbCanvas');
    var W = 750, H = 794;
    var renderer = new THREE.WebGLRenderer({ canvas: SB.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x000000, 0);
    SB.renderer = renderer;

    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x150c08, 0.00125);
    SB.scene = scene;

    var camera = new THREE.PerspectiveCamera(34, W / H, 1, 3000);
    SB.camera = camera;

    // 灯光：暖色主光 + 冷色轮廓光
    scene.add(new THREE.AmbientLight(0xfff0dc, 0.78));
    var key = new THREE.DirectionalLight(0xfff1d8, 0.92); key.position.set(-90, 150, 80); scene.add(key);
    var rim = new THREE.DirectionalLight(0x8fb4d9, 0.30); rim.position.set(110, 50, -110); scene.add(rim);
    var fill = new THREE.DirectionalLight(0xffb37a, 0.22); fill.position.set(40, 60, 140); scene.add(fill);

    // 展台
    var plinthMat = new THREE.MeshStandardMaterial({ color: 0x2b1810, roughness: 0.86, metalness: 0.08 });
    var plinth = new THREE.Mesh(new THREE.BoxGeometry(WORLD.w + 9, 6, WORLD.d + 9), plinthMat);
    plinth.position.y = -4.6; scene.add(plinth);
    var trimMat = new THREE.MeshStandardMaterial({ color: 0x7a5631, roughness: 0.55, metalness: 0.35 });
    var trim = new THREE.Mesh(new THREE.BoxGeometry(WORLD.w + 3.2, 1.5, WORLD.d + 3.2), trimMat);
    trim.position.y = -1.15; scene.add(trim);

    // 地形
    SB.glowTex = glowTexture();
    var terrain = buildTerrain();
    scene.add(terrain);

    // 四路红军
    SB.routes = window.LM_ROUTES.map(function(r, idx){ return buildRoute(r, idx); });
    SB.events = window.LM_EVENTS.map(function(e){
      return { d: e.d, t: e.t, units: e.units || [], at: tOfDate(e.d) };
    });
    buildTimelineUI();
  }

  // 计算路线上某站点对应的进度（按折线累计弦长）
  function cumLengths(path){
    var cum = [0], total = 0;
    for (var i = 1; i < path.length; i++){
      var dx = path[i][0] - path[i - 1][0], dy = path[i][1] - path[i - 1][1];
      total += Math.sqrt(dx * dx + dy * dy);
      cum.push(total);
    }
    return { cum: cum, total: total || 1 };
  }
  function stopFraction(path, lon, lat){
    var best = 0, bd = 1e9;
    for (var i = 0; i < path.length; i++){
      var dx = path[i][0] - lon, dy = path[i][1] - lat, d = dx * dx + dy * dy;
      if (d < bd){ bd = d; best = i; }
    }
    var cl = cumLengths(path);
    return cl.cum[best] / cl.total;
  }

  function buildRoute(route, idx){
    var color = new THREE.Color(route.color);
    var bright = color.clone().lerp(new THREE.Color(0xffffff), 0.34);
    var lift = 1.3 + idx * 0.32;
    var pts3 = [], path = [];
    for (var i = 0; i < route.path.length; i += 2){
      path.push([route.path[i], route.path[i + 1]]);
      pts3.push(worldPos(route.path[i], route.path[i + 1], lift));
    }
    var curve = new THREE.CatmullRomCurve3(pts3, false, 'centripetal', 0.5);
    var segs = Math.max(160, pts3.length * 9);
    var geoBase = new THREE.TubeGeometry(curve, segs, 0.72, 6, false);
    var geoGlow = new THREE.TubeGeometry(curve, segs, 1.75, 6, false);
    var geoCore = new THREE.TubeGeometry(curve, segs, 0.62, 6, false);
    var perSeg = 6 * 6; // radialSegments * 6

    var base = new THREE.Mesh(geoBase, new THREE.MeshBasicMaterial({
      color: color.clone().lerp(new THREE.Color(0x2a1a12), 0.25), transparent: true, opacity: 0.3, depthWrite: false
    }));
    var glow = new THREE.Mesh(geoGlow, new THREE.MeshBasicMaterial({
      color: bright, transparent: true, opacity: 0.24, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    var core = new THREE.Mesh(geoCore, new THREE.MeshBasicMaterial({ color: bright, transparent: true, opacity: 0.98, depthWrite: false }));
    base.renderOrder = 2; glow.renderOrder = 3; core.renderOrder = 4;
    SB.scene.add(base); SB.scene.add(glow); SB.scene.add(core);

    // 行进光点
    var head = new THREE.Sprite(new THREE.SpriteMaterial({
      map: SB.glowTex, color: bright, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    head.scale.set(7.5, 7.5, 1);
    SB.scene.add(head);

    var r = {
      id: route.id, label: route.label, name: route.name, color: route.color, colorObj: color, brightObj: bright,
      desc: route.desc, startT: tOfDate(route.start), endT: tOfDate(route.end), startStr: route.start, endStr: route.end,
      curve: curve, segs: segs, perSeg: perSeg, base: base, glow: glow, core: core, head: head,
      stops: [], visible: true, progress: 0, reveal: 0, opacity: 0
    };

    route.stops.forEach(function(s, si){
      var frac = stopFraction(path, s.x, s.y);
      var wp = worldPos(s.x, s.y, lift + 2.3);
      // 发光贴片 + 白色核心
      var halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: SB.glowTex, color: bright, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      var hs = s.t === 'start' || s.t === 'end' ? 8.5 : 6.2;
      halo.scale.set(hs, hs, 1);
      halo.position.copy(wp);
      var coreS = new THREE.Mesh(new THREE.SphereGeometry(s.t === 'start' || s.t === 'end' ? 1.25 : 0.92, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xfff6e6 }));
      coreS.position.copy(wp);
      SB.scene.add(halo); SB.scene.add(coreS);

      // 起点 / 终点：小旗杆光柱
      var beam = null;
      if (s.t === 'start' || s.t === 'end'){
        var bg = new THREE.CylinderGeometry(0.18, 0.18, 7.5, 6);
        beam = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: bright, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
        beam.position.set(wp.x, wp.y - 1.6, wp.z);
        SB.scene.add(beam);
      }
      // DOM 标签
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'sb-lbl';
      el.style.setProperty('--c', route.color);
      el.innerHTML = '<i></i><span>' + s.n + '</span>';
      el.addEventListener('click', function(ev){ ev.stopPropagation(); selectStop(stop); });
      SB.labelBox.appendChild(el);

      var stop = {
        route: r, routeIdx: idx, name: s.n, type: s.t, desc: s.d, lon: s.x, lat: s.y,
        frac: frac, world: wp, halo: halo, core: coreS, beam: beam, el: el, major: !!MAJOR[s.n],
        visible: false, sx: -999, sy: -999, sw: 0, sh: 0
      };
      r.stops.push(stop);
      SB.stops.push(stop);
    });
    return r;
  }

  // 根据 state.unit 与当前日期更新每条路线的“已走进度”
  function updateRouteProgress(dateMs){
    SB.routes.forEach(function(r){
      var show = state.unit === 'all' ? true : state.unit === r.id;
      r.visible = show;
      var p = 0;
      if (state.unit !== 'all' && state.unit === r.id){
        p = (dateMs - (T0 + r.startT * (T1 - T0))) / ((r.endT - r.startT) * (T1 - T0));
      } else {
        p = (dateMs - (T0 + r.startT * (T1 - T0))) / ((r.endT - r.startT) * (T1 - T0));
      }
      p = Math.max(0, Math.min(1, p));
      // 抵达终点前只显示已走部分；整段时间开始前隐藏
      r.progress = p;
      var targetOp = 0;
      if (show) targetOp = (dateMs >= T0 + r.startT * (T1 - T0) - 86400000 * 6) ? 1 : (state.unit === r.id ? 1 : 0);
      r.opacity += (targetOp - r.opacity) * 0.12;
      if (state.unit !== 'all' && !show) r.opacity = 0;

      var op = r.opacity;
      r.base.visible = glowVis(r, op);
      r.glow.visible = r.core.visible = r.base.visible;
      r.base.material.opacity = 0.3 * op;
      r.glow.material.opacity = 0.24 * op;
      r.core.material.opacity = 0.96 * op;
      var segFrac = Math.round(p * r.segs);
      var count = segFrac * r.perSeg;
      r.base.geometry.setDrawRange(0, r.base.geometry.index.count);
      r.glow.geometry.setDrawRange(0, count);
      r.core.geometry.setDrawRange(0, count);

      // 行进光点
      if (r.visible && p > 0.002 && p < 0.999){
        var hp = r.curve.getPointAt(p);
        r.head.position.copy(hp); r.head.position.y += 0.7;
        r.head.visible = true;
      } else if (r.visible && p >= 0.999){
        var ep = r.curve.getPointAt(1);
        r.head.position.copy(ep); r.head.position.y += 0.9;
        r.head.visible = true; r.head.material.opacity = 0.55;
      } else {
        r.head.visible = false;
      }
      if (r.head.visible) r.head.material.opacity = (p >= 0.999 ? 0.5 : 0.95) * op;

      // 站点可见性：已走过（或整段路线选中时全部显示为待点亮）
      r.stops.forEach(function(s){
        var passed = p >= s.frac - 0.004;
        var vis = r.visible && op > 0.05 && (state.unit === r.id ? true : passed);
        s.visible = vis;
        var active = passed || state.unit === r.id;
        s.halo.visible = s.core.visible = vis && active;
        if (s.beam) s.beam.visible = vis && active;
        if (s.halo.visible){
          var pulse = state.selectedStop === s ? 1.25 + 0.18 * Math.sin(performance.now() * 0.005) : (s.type === 'start' || s.type === 'end' ? 1.0 : 0.86);
          var hs = (s.type === 'start' || s.type === 'end' ? 8.5 : 6.2) * pulse;
          s.halo.scale.set(hs, hs, 1);
          s.halo.material.opacity = (passed ? 0.85 : 0.32) * op;
          s.core.material.opacity = passed ? op : 0.35 * op;
        }
      });
    });
  }
  function glowVis(r, op){ return op > 0.02 && !!r.visible; }

  // ── 相机与 3D→屏幕投影 ──
  var projV = new THREE.Vector3();
  function applyCamera(){
    var c = SB.camera, s = state;
    var ce = Math.cos(s.el);
    c.position.set(Math.sin(s.az) * ce * s.dist, CAM_TARGET.y + Math.sin(s.el) * s.dist, Math.cos(s.az) * ce * s.dist);
    c.lookAt(CAM_TARGET);
    c.updateMatrixWorld();
  }
  function project(wp){
    projV.copy(wp).project(SB.camera);
    return { x: (projV.x * 0.5 + 0.5) * 750, y: (-projV.y * 0.5 + 0.5) * 794, z: projV.z };
  }

  // 标签排布：按优先级贪心避让，放不下就暂时隐藏（仍可点地图光点）
  function updateLabels(){
    var box = SB.labelBox;
    var items = [];
    var usedNames = {};
    SB.stops.forEach(function(s){
      if (!s.visible || s.route.opacity < 0.08){ s.el.style.display = 'none'; return; }
      var showLab;
      if (state.unit === 'all'){
        showLab = s.major && s.route.progress >= s.frac - 0.004;
        if (showLab && usedNames[s.name]){ s.el.style.display = 'none'; return; }
      }
      else showLab = state.unit === s.route.id;
      var pr = project(s.world);
      s.sx = pr.x; s.sy = pr.y;
      if (!showLab || pr.z > 1 || pr.x < -40 || pr.x > 790 || pr.y < 120 || pr.y > 960){ s.el.style.display = 'none'; return; }
      if (state.unit === 'all') usedNames[s.name] = 1;
      var pri = state.selectedStop === s ? 0 : (s.type !== 'port' ? 1 : (s.route.progress >= s.frac - 0.004 ? 2 : 3));
      items.push({ s: s, x: pr.x, y: pr.y, pri: pri, seed: s.routeIdx * 31 + (s.name.charCodeAt(0) || 0) });
    });
    items.sort(function(a, b){ return a.pri - b.pri || a.seed - b.seed; });
    var placed = [];
    items.forEach(function(it){
      var s = it.s, w = s.name.length * 17 + 30, h = 24;
      var cands = [[0, -18], [0, 14], [w / 2 + 8, -12], [-(w / 2 + 8), -12]];
      var ok = null;
      for (var i = 0; i < cands.length && !ok; i++){
        var left = it.x + cands[i][0] - w / 2, top = it.y + cands[i][1] - (cands[i][1] < 0 ? h : 0);
        if (cands[i][1] === 14) top = it.y + 14;
        if (left < 10 || left + w > 740 || top < 158 || top + h > 946) continue;
        var hit = false;
        for (var k = 0; k < placed.length; k++){
          var q = placed[k];
          if (left < q[0] + q[2] + 3 && left + w + 3 > q[0] && top < q[1] + q[3] + 2 && top + h + 2 > q[1]){ hit = true; break; }
        }
        if (!hit) ok = { left: left, top: top, w: w, h: h };
      }
      if (ok){
        placed.push([ok.left, ok.top, ok.w, ok.h]);
        s.el.style.display = 'block';
        s.el.style.left = ok.left.toFixed(1) + 'px';
        s.el.style.top = ok.top.toFixed(1) + 'px';
        s.el.classList.toggle('pending', state.unit !== 'all' && s.route.progress < s.frac - 0.004);
        s.el.classList.toggle('sel', state.selectedStop === s);
      } else {
        s.el.style.display = 'none';
      }
    });
  }

  // ── 时间轴 ──
  var spanStart = 0, spanEnd = 1;
  function unitSpan(){
    if (state.unit === 'all') return [0, 1];
    for (var i = 0; i < SB.routes.length; i++) if (SB.routes[i].id === state.unit) return [SB.routes[i].startT, SB.routes[i].endT];
    return [0, 1];
  }
  function buildTimelineUI(){
    var ticks = $('sbTicks');
    if (!ticks) return;
    ticks.innerHTML = '';
    SB.events.forEach(function(e){
      var d = document.createElement('i');
      d.className = 'sb-ev'; d.style.left = (e.at * 100) + '%';
      d.title = e.d + ' ' + e.t;
      ticks.appendChild(d);
      e.dot = d;
    });
  }
  function syncTimeline(){
    var fill = $('sbFill'), thumb = $('sbThumb');
    if (!fill) return;
    fill.style.width = (state.t * 100).toFixed(2) + '%';
    thumb.style.left = (state.t * 100).toFixed(2) + '%';
    var s = spanStart, e = spanEnd;
    var tr = $('sbTrack');
    if (tr){
      // 非全部模式：把当前单位的时间段在轨道上淡化标出
      if (!tr._mask){ tr._mask = document.createElement('i'); tr._mask.className = 'sb-span'; tr.appendChild(tr._mask); }
      if (state.unit === 'all') tr._mask.style.opacity = '0';
      else { tr._mask.style.opacity = '1'; tr._mask.style.left = (s * 100) + '%'; tr._mask.style.width = ((e - s) * 100) + '%'; }
    }
    SB.events.forEach(function(ev){ if (ev.dot) ev.dot.classList.toggle('on', ev.at <= state.t + 0.002); });
  }

  // ── 信息卡 ──
  var lastInfo = '';
  function updateInfo(){
    var d = dateAt(state.t);
    var dateStr, title, desc;
    if (state.selectedStop){
      var st = state.selectedStop;
      dateStr = st.route.label + ' · ' + st.name;
      title = st.name + ' · ' + st.route.name;
      desc = st.desc;
    } else {
      dateStr = fmtFull(d);
      var ev = null;
      for (var i = 0; i < SB.events.length; i++){
        var e = SB.events[i];
        if (e.at <= state.t + 0.002 && (state.unit === 'all' || e.units.indexOf(state.unit) >= 0)) ev = e;
      }
      if (state.unit === 'all'){
        if (ev){ title = ev.t; desc = '红军长征由多支部队分别转移：中央红军、红二十五军、红二与红四方面军先后出发，最终会师陕甘。'; }
        else { title = '红军长征路线图'; desc = '1934年10月至1936年10月，四路红军跨越十余省，行程二万五千里。拖动时间轴，看各路军行军进程。'; }
      } else {
        var r = SB.routes.filter(function(x){ return x.id === state.unit; })[0];
        if (ev){ title = ev.t; desc = r.name + '：' + r.desc; }
        else { title = r.name; desc = r.desc; }
      }
    }
    var key = dateStr + '|' + title + '|' + desc;
    if (key === lastInfo) return;
    lastInfo = key;
    $('sbDate').textContent = dateStr;
    $('sbTitle').textContent = title;
    $('sbDesc').textContent = desc;
  }

  function selectStop(stop){
    state.selectedStop = stop;
    updateInfo();
  }
  function clearStop(){
    if (!state.selectedStop) return;
    state.selectedStop = null;
    updateInfo();
  }

  // ── 交互控制 ──
  function resetView(){
    state.topView = false; state.tAz = -0.2; state.tEl = 0.72; state.tDist = 430;
    state.spin = false; syncTools();
  }
  function syncTools(){
    var sp = $('sbSpin'), tl = $('sbTilt');
    if (sp) sp.classList.toggle('on', state.spin);
    if (tl) tl.textContent = state.topView ? '立体视角' : '俯视视角';
  }
  function hideHint(){
    var h = $('sbHint');
    if (h) h.classList.add('hide');
  }
  function selectUnit(unit){
    state.unit = unit;
    state.selectedStop = null;
    var chips = document.querySelectorAll('#sbChips .sb-chip');
    Array.prototype.forEach.call(chips, function(c){ c.classList.toggle('on', c.getAttribute('data-unit') === unit); });
    var sp = unitSpan();
    state.t = sp[0];
    if (unit !== 'all' && state.t < 0.001) state.t = 0;
    state.playing = true;
    lastInfo = '';
    updateInfo();
  }
  function bindControls(){
    var stage = SB.stage;

    function localPt(e){
      var r = stage.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * 750, y: (e.clientY - r.top) / r.height * 794 };
    }
    stage.addEventListener('pointerdown', function(e){
      if (e.target.closest && e.target.closest('button')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      SB.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(SB.pointers);
      if (ids.length === 1){
        SB.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0 };
      } else if (ids.length === 2){
        var a = SB.pointers[ids[0]], b = SB.pointers[ids[1]];
        SB.pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        SB.drag = null;
      }
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      hideHint();
    });
    stage.addEventListener('pointermove', function(e){
      if (!SB.pointers[e.pointerId]) return;
      SB.pointers[e.pointerId].x = e.clientX; SB.pointers[e.pointerId].y = e.clientY;
      var ids = Object.keys(SB.pointers);
      if (ids.length >= 2){
        var a = SB.pointers[ids[0]], b = SB.pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (SB.pinchDist > 0){
          state.tDist = LF.clamp(state.tDist * (SB.pinchDist / Math.max(1, d)), 230, 720);
        }
        SB.pinchDist = d;
        return;
      }
      var dr = SB.drag;
      if (!dr || dr.id !== e.pointerId) return;
      var dx = e.clientX - dr.lx, dy = e.clientY - dr.ly;
      dr.lx = e.clientX; dr.ly = e.clientY;
      dr.moved += Math.abs(dx) + Math.abs(dy);
      if (dr.moved > 5){
        state.tAz -= dx * 0.0062;
        state.tEl = LF.clamp(state.tEl + dy * 0.0048, 0.34, 1.36);
        if (state.spin){ state.spin = false; syncTools(); }
      }
    });
    function endPointer(e){
      var dr = SB.drag;
      delete SB.pointers[e.pointerId];
      if (Object.keys(SB.pointers).length < 2) SB.pinchDist = 0;
      if (dr && dr.id === e.pointerId){
        SB.drag = null;
        if (dr.moved <= 6){
          // 轻触：就近选中光点
          var pt = localPt(e);
          var best = null, bd = 32;
          SB.stops.forEach(function(s){
            if (!s.halo.visible) return;
            var d = Math.hypot(s.sx - pt.x, s.sy - pt.y);
            if (d < bd){ bd = d; best = s; }
          });
          if (best) selectStop(best); else clearStop();
        }
      }
    }
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);
    stage.addEventListener('wheel', function(e){
      e.preventDefault();
      state.tDist = LF.clamp(state.tDist * (1 + e.deltaY * 0.0011), 230, 720);
    }, { passive: false });
    stage.addEventListener('dblclick', function(e){
      if (e.target.closest && e.target.closest('button')) return;
      resetView();
    });

    // 工具按钮
    $('sbReset').addEventListener('click', function(e){ e.stopPropagation(); resetView(); });
    $('sbSpin').addEventListener('click', function(e){ e.stopPropagation(); state.spin = !state.spin; syncTools(); });
    $('sbTilt').addEventListener('click', function(e){
      e.stopPropagation();
      state.topView = !state.topView;
      state.tEl = state.topView ? 1.34 : 0.72;
      state.tDist = state.topView ? 400 : 430;
      spinOffForView();
      syncTools();
    });
    function spinOffForView(){ state.spin = false; }

    // 部队切换
    Array.prototype.forEach.call(document.querySelectorAll('#sbChips .sb-chip'), function(btn){
      btn.addEventListener('click', function(e){
        e.stopPropagation();
        var u = btn.getAttribute('data-unit');
        selectUnit(u);
      });
    });

    // 播放 / 暂停
    $('sbPlay').addEventListener('click', function(e){
      e.stopPropagation();
      if (state.playing){ state.playing = false; }
      else {
        var sp = unitSpan();
        if (state.t >= sp[1] - 0.004 || state.t < sp[0]) state.t = sp[0];
        state.playing = true;
      }
    });

    // 时间轴拖动
    var track = $('sbTrack'), dragging = false;
    function tFromClient(x){
      var r = track.getBoundingClientRect();
      return LF.clamp((x - r.left) / Math.max(1, r.width), 0, 1);
    }
    function scrub(e){
      state.t = tFromClient(e.clientX); state.playing = false; clearStop();
    }
    track.addEventListener('pointerdown', function(e){
      e.stopPropagation(); dragging = true; track.setPointerCapture(e.pointerId); scrub(e);
    });
    track.addEventListener('pointermove', function(e){ if (dragging) scrub(e); });
    track.addEventListener('pointerup', function(e){ dragging = false; try { track.releasePointerCapture(e.pointerId); } catch (err) {} });
    track.addEventListener('pointercancel', function(){ dragging = false; });
    track.addEventListener('click', function(e){ e.stopPropagation(); });

    // 关闭
    $('atlasClose').addEventListener('click', closeSandbox);
    var dim = document.querySelector('#atlas .atlas-dim');
    if (dim) dim.addEventListener('click', closeSandbox);
  }

  // ── 每帧 ──
  function frame(now){
    if (!SB.open) return;
    SB.raf = requestAnimationFrame(frame);
    var dt = Math.min(120, now - (SB.lastNow || now));
    SB.lastNow = now;
    if (state.playing){
      var sp = unitSpan();
      var speed = state.unit === 'all' ? dt / 19000 : dt * (sp[1] - sp[0]) / 5600;
      state.t += speed;
      if (state.t >= sp[1]){ state.t = sp[1]; state.playing = false; }
    }
    // 相机平滑与自转
    if (state.spin && !SB.drag){ state.tAz += dt * 0.00009; state.tEl += (0.72 - state.tEl) * 0.010; }
    var k = 1 - Math.pow(0.001, dt / 1000);      // 平滑系数（约 120ms 收敛）
    state.az += (state.tAz - state.az) * Math.min(1, k * 1.25);
    state.el += (state.tEl - state.el) * Math.min(1, k * 1.25);
    state.dist += (state.tDist - state.dist) * Math.min(1, k * 1.25);
    applyCamera();

    var d = dateAt(state.t);
    updateRouteProgress(d.getTime());
    updateLabels();
    updateInfo();
    syncTimeline();
    $('sbPlay').textContent = state.playing ? '❚❚' : '▶';
    SB.renderer.render(SB.scene, SB.camera);
  }

  function openSandbox(){
    var atlas = $('atlas');
    if (!atlas) return;
    if (!SB.inited){
      try {
        setupScene();
        bindControls();
        SB.inited = true;
      } catch (err){
        var eb = $('sbFallback');
        if (eb) eb.style.display = 'flex';
        if (window.console) console.error('3D 沙盘初始化失败：', err);
        return;
      }
    }
    SB.open = true; SB.lastNow = 0;
    atlas.classList.add('on');
    atlas.setAttribute('aria-hidden', 'false');
    var stg = $('stage'); if (stg) stg.classList.add('sb-open');
    var mt = $('musicTip'); if (mt) mt.classList.add('hide');
    state.unit = 'all'; state.t = 0; state.playing = true; state.selectedStop = null; lastInfo = '';
    var chips = document.querySelectorAll('#sbChips .sb-chip');
    Array.prototype.forEach.call(chips, function(c){ c.classList.toggle('on', c.getAttribute('data-unit') === 'all'); });
    syncTools();
    if (!SB.raf) SB.raf = requestAnimationFrame(frame);
  }
  function closeSandbox(){
    SB.open = false; state.playing = false;
    if (SB.raf){ cancelAnimationFrame(SB.raf); SB.raf = 0; }
    var atlas = $('atlas');
    if (atlas){ atlas.classList.remove('on'); atlas.setAttribute('aria-hidden', 'true'); }
    var stg = $('stage'); if (stg) stg.classList.remove('sb-open');
  }

  function init(){
    var btn = $('btnAtlas');
    if (btn){
      btn.addEventListener('click', function(e){ e.stopPropagation(); openSandbox(); });
    }
    // 方便调试/直达：?sandbox=1
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('sandbox') === '1'){
        setTimeout(openSandbox, 60);
      }
    } catch (err) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.LongMarchSandbox = { open: openSandbox, close: closeSandbox };
})();
