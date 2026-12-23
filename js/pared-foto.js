/* Am-arte · Probar el cuadro sobre una foto de tu pared (prueba).
   La foto nunca sale del teléfono: se dibuja en un <canvas> dentro de la página.
   La escala sale de una medida conocida en la foto (una hoja carta, por ejemplo) o del ancho de la pared. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var EL = window.AMARTE_ELECCION, obra = EL.obra, m = EL.moldura, ml = EL.ml, fmt = EL.fmt;
  $('pf-titulo').textContent = obra.titulo;
  $('pf-datos').textContent = EL.descripcion();
  $('pf-volver').href = EL.volver();

  var lienzo = $('pf-lienzo'), ctx = lienzo.getContext('2d'), caja = $('pf-caja');
  var fondo = null, FW = 0, FH = 0;            // foto (en píxeles de la foto, máx. 2000)
  var p1 = null, p2 = null;                     // extremos de la línea de referencia
  var cx = 0, cy = 0;                           // centro del cuadro
  var cuadro = null, cuadroK = 0;               // cuadro dibujado y sus píxeles por cm
  var arrastre = null;

  function cargar(src) { return new Promise(function (ok, mal) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = mal; i.src = src; }); }
  var obraImg = cargar('img/catalogo/grande/' + obra.id + '.webp');
  var marcoTex = m.imagen ? cargar(m.imagen).then(function (im) { return { canvas: im, corte: m.corte }; })
    : (m.perfil ? Promise.resolve(EL.texturaPerfil(m.perfil)) : Promise.resolve(null));

  // ---------- Escala ----------
  function modo() { return document.querySelector('input[name="pf-modo"]:checked').value; }
  function refCm() {
    var v = $('pf-ref').value;
    if (v === 'otra') { var n = Number(String($('pf-ref-cm').value).replace(',', '.')); return n > 0 ? n : 0; }
    return Number(v);
  }
  function pxPorCm() {
    if (!fondo) return 0;
    if (modo() === 'pared') { var a = Number(String($('pf-pared').value).replace(',', '.')); return a > 0 ? FW / a : 0; }
    var d = Math.hypot(p2.x - p1.x, p2.y - p1.y), c = refCm();
    return c > 0 ? d / c : 0;
  }

  // ---------- Dibujo del cuadro (moldura, marialuisa e imagen) ----------
  function nueveCortes(g, src, corte, w, h, b) {
    var S = src.width || src.naturalWidth, T = src.height || src.naturalHeight;
    var t = corte[0], r = corte[1], bo = corte[2], l = corte[3];
    var sx = [0, l, S - r, S], sy = [0, t, T - bo, T], dx = [0, b, w - b, w], dy = [0, b, h - b, h];
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
      if (i === 1 && j === 1) continue;
      g.drawImage(src, sx[j], sy[i], sx[j + 1] - sx[j], sy[i + 1] - sy[i], dx[j], dy[i], dx[j + 1] - dx[j], dy[i + 1] - dy[i]);
    }
  }
  function armarCuadro(k, foto, tex) {
    var w = Math.max(2, Math.round(EL.W * k)), h = Math.max(2, Math.round(EL.H * k));
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
    var b = EL.marcoCm * k, mlb = EL.mlCm * k;
    if (m.tipo === 'veneciana') { g.fillStyle = '#2B211B'; g.fillRect(0, 0, w, h); g.fillStyle = '#121212'; g.fillRect(b * 0.55, b * 0.55, w - b * 1.1, h - b * 1.1); }
    else if (tex && b > 0) nueveCortes(g, tex.canvas, tex.corte, w, h, b);
    else if (b > 0) { g.fillStyle = '#5A4632'; g.fillRect(0, 0, w, h); }
    if (ml) { g.fillStyle = ml.color || '#F3EFE6'; g.fillRect(b, b, w - 2 * b, h - 2 * b); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = Math.max(1, k * 0.15); g.strokeRect(b + mlb, b + mlb, w - 2 * (b + mlb), h - 2 * (b + mlb)); }
    g.drawImage(foto, b + mlb, b + mlb, w - 2 * (b + mlb), h - 2 * (b + mlb));
    if (m.tipo === 'bastidor') { var gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(0.03, 'rgba(0,0,0,0)'); gr.addColorStop(0.97, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    return c;
  }

  // ---------- Pintar la escena ----------
  function escalaVista() { return lienzo.width / FW; } // px del lienzo por px de la foto
  function rectCuadro() { var k = pxPorCm(); var w = EL.W * k, h = EL.H * k; return { x: cx - w / 2, y: cy - h / 2, w: w, h: h, k: k }; }
  function componer(g, s, conGuia) {
    g.drawImage(fondo, 0, 0, FW * s, FH * s);
    var R = rectCuadro();
    if (cuadro && R.k > 0) {
      g.save(); g.shadowColor = 'rgba(0,0,0,.38)'; g.shadowBlur = Math.max(4, R.w * s * 0.035); g.shadowOffsetY = Math.max(2, R.w * s * 0.015);
      g.drawImage(cuadro, R.x * s, R.y * s, R.w * s, R.h * s); g.restore();
    }
    if (conGuia && modo() === 'ref' && $('pf-guia').checked) {
      var u = Math.max(2, lienzo.width / 300);
      g.save(); g.lineWidth = u * 1.5; g.strokeStyle = '#F2C14E'; g.setLineDash([u * 5, u * 3]);
      g.beginPath(); g.moveTo(p1.x * s, p1.y * s); g.lineTo(p2.x * s, p2.y * s); g.stroke(); g.setLineDash([]);
      [p1, p2].forEach(function (q) { g.beginPath(); g.arc(q.x * s, q.y * s, u * 7, 0, Math.PI * 2); g.fillStyle = 'rgba(242,193,78,.35)'; g.fill(); g.lineWidth = u * 1.5; g.strokeStyle = '#F2C14E'; g.stroke(); g.beginPath(); g.arc(q.x * s, q.y * s, u * 1.6, 0, Math.PI * 2); g.fillStyle = '#1B2A55'; g.fill(); });
      g.restore();
    }
  }
  function pintar() {
    if (!fondo) return;
    componer(ctx, escalaVista(), true);
    var k = pxPorCm();
    $('pf-estado').textContent = k > 0 ? 'Tu cuadro mide ' + fmt(EL.W) + ' × ' + fmt(EL.H) + ' cm. Arrástralo para moverlo.' : (modo() === 'ref' ? 'Escribe cuánto mide tu referencia.' : 'Escribe el ancho de la pared que se ve en la foto.');
    $('pf-guardar').disabled = !(k > 0);
  }
  var pendiente = null;
  function rearmar() {
    var k = pxPorCm(); if (!(k > 0)) { cuadro = null; pintar(); return; }
    var kk = Math.min(k, 1600 / Math.max(EL.W, EL.H)); // limita el tamaño del dibujo
    if (cuadro && Math.abs(kk - cuadroK) / kk < 0.04) { pintar(); return; }
    clearTimeout(pendiente);
    pendiente = setTimeout(function () {
      Promise.all([obraImg, marcoTex]).then(function (r) { cuadro = armarCuadro(kk, r[0], r[1]); cuadroK = kk; pintar(); });
    }, 60);
    pintar();
  }
  function ajustarLienzo() {
    if (!fondo) return;
    var ancho = caja.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 2);
    lienzo.width = Math.round(ancho * dpr); lienzo.height = Math.round(ancho * FH / FW * dpr);
    lienzo.style.width = ancho + 'px'; lienzo.style.height = Math.round(ancho * FH / FW) + 'px';
    pintar();
  }

  // ---------- Foto ----------
  $('pf-archivo').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var url = URL.createObjectURL(f);
    cargar(url).then(function (im) {
      var s = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight));
      FW = Math.round(im.naturalWidth * s); FH = Math.round(im.naturalHeight * s);
      fondo = document.createElement('canvas'); fondo.width = FW; fondo.height = FH; fondo.getContext('2d').drawImage(im, 0, 0, FW, FH);
      URL.revokeObjectURL(url);
      p1 = { x: FW * 0.08, y: FH * 0.9 }; p2 = { x: FW * 0.3, y: FH * 0.9 };
      cx = FW / 2; cy = FH * 0.42;
      $('pf-vacio').hidden = true; lienzo.hidden = false; $('pf-pasos2').hidden = false;
      ajustarLienzo(); rearmar();
    }).catch(function () { $('pf-estado').textContent = 'No pudimos abrir esa foto. Prueba con otra.'; });
  });

  // ---------- Arrastrar: extremos de la línea o el cuadro ----------
  function puntoFoto(ev) { var r = lienzo.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * FW, y: (ev.clientY - r.top) / r.height * FH }; }
  lienzo.addEventListener('pointerdown', function (ev) {
    if (!fondo) return;
    var q = puntoFoto(ev), radio = 30 / lienzo.getBoundingClientRect().width * FW;
    if (modo() === 'ref' && $('pf-guia').checked) {
      if (Math.hypot(q.x - p1.x, q.y - p1.y) < radio) arrastre = { tipo: 'p1' };
      else if (Math.hypot(q.x - p2.x, q.y - p2.y) < radio) arrastre = { tipo: 'p2' };
    }
    if (!arrastre) { var R = rectCuadro(); if (q.x >= R.x && q.x <= R.x + R.w && q.y >= R.y && q.y <= R.y + R.h) arrastre = { tipo: 'cuadro', dx: q.x - cx, dy: q.y - cy }; }
    if (arrastre) { lienzo.setPointerCapture(ev.pointerId); ev.preventDefault(); }
  });
  lienzo.addEventListener('pointermove', function (ev) {
    if (!arrastre) return;
    var q = puntoFoto(ev);
    q.x = Math.max(0, Math.min(FW, q.x)); q.y = Math.max(0, Math.min(FH, q.y));
    if (arrastre.tipo === 'p1') { p1 = q; rearmar(); }
    else if (arrastre.tipo === 'p2') { p2 = q; rearmar(); }
    else { cx = q.x - arrastre.dx; cy = q.y - arrastre.dy; pintar(); }
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { lienzo.addEventListener(t, function () { arrastre = null; }); });

  // ---------- Controles ----------
  function cambiarModo() {
    var ref = modo() === 'ref';
    $('pf-caja-ref').hidden = !ref; $('pf-caja-pared').hidden = ref;
    rearmar();
  }
  document.querySelectorAll('input[name="pf-modo"]').forEach(function (r) { r.addEventListener('change', cambiarModo); });
  $('pf-ref').addEventListener('change', function () { $('pf-ref-otra').hidden = $('pf-ref').value !== 'otra'; rearmar(); });
  ['pf-ref-cm', 'pf-pared'].forEach(function (id) { $(id).addEventListener('input', rearmar); });
  $('pf-guia').addEventListener('change', pintar);
  var tr; window.addEventListener('resize', function () { clearTimeout(tr); tr = setTimeout(ajustarLienzo, 120); });

  // ---------- Guardar la imagen (se queda en el teléfono) ----------
  $('pf-guardar').addEventListener('click', function () {
    if (!fondo || !cuadro) return;
    var c = document.createElement('canvas'); c.width = FW; c.height = FH;
    componer(c.getContext('2d'), 1, false);
    c.toBlob(function (b) {
      var nombre = 'am-arte-' + obra.clave + '-en-mi-pared.jpg';
      var archivo = (typeof File === 'function') ? new File([b], nombre, { type: 'image/jpeg' }) : null;
      if (archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) {
        navigator.share({ files: [archivo], title: 'Así se vería mi cuadro de Am-arte' }).catch(function () {});
      } else {
        var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre;
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      }
    }, 'image/jpeg', 0.9);
  });
})();
