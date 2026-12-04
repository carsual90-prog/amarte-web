/* Am-arte · Ver el cuadro en tu pared con la cámara (prueba).
   Arma en el navegador un modelo 3D del cuadro elegido, a tamaño real (en metros),
   y lo muestra con <model-viewer>: en Android usa WebXR (Chrome) y en iPhone, AR Quick Look.
   No sube nada a ningún servidor: el modelo se crea en el teléfono. */
(function () {
  var DATOS = window.CATALOGO || [], MOLDURAS = window.MOLDURAS || [], MLS = window.MARIALUISAS || [];
  var ANCHOS = window.ANCHOS_MARIALUISA || [6], MEDIDAS = window.MEDIDAS || [];
  var $ = function (id) { return document.getElementById(id); };
  var porId = function (l, id) { return l.filter(function (x) { return x.id === id; })[0]; };
  var fmt = function (n) { return (Math.round(n * 10) / 10).toString(); };

  // ---------- Elección (misma dirección que "Arma tu cuadro") ----------
  var p; try { p = new URLSearchParams(location.search); } catch (e) { p = new URLSearchParams(); }
  var obra = porId(DATOS, p.get('clave')) || porId(DATOS, 'IMA001') || DATOS[0];
  var medida = porId(MEDIDAS, p.get('medida')) ? p.get('medida') : (p.get('medida') === 'personal' ? 'personal' : 'mediana');
  var lado = Number(p.get('lado'));
  var r = obra.ancho / obra.alto;
  var L = medida === 'personal' && lado >= 15 && lado <= 150 ? lado : (porId(MEDIDAS, medida) || porId(MEDIDAS, 'mediana')).ladoMayor;
  if (medida === 'personal' && !(lado >= 15 && lado <= 150)) medida = 'mediana';
  var imp = r >= 1 ? { w: L, h: L / r } : { w: L * r, h: L };
  var m = porId(MOLDURAS, p.get('moldura')) || porId(MOLDURAS, 'oro-barroco') || MOLDURAS[0];
  var mlOk = m.permiteMarialuisa !== false && m.tipo !== 'bastidor' && m.tipo !== 'veneciana';
  var ml = mlOk && p.get('ml') && p.get('ml') !== 'ninguna' ? porId(MLS, p.get('ml')) : null;
  var mlCm = ml ? (ANCHOS.indexOf(Number(p.get('mlancho'))) >= 0 ? Number(p.get('mlancho')) : 6) : 0;
  var marcoCm = m.tipo === 'bastidor' ? 0 : (m.anchoCm || 0);
  var W = imp.w + 2 * mlCm + 2 * marcoCm, H = imp.h + 2 * mlCm + 2 * marcoCm;

  $('ar-titulo').textContent = obra.titulo;
  $('ar-datos').textContent = obra.clave + ' · ' + fmt(W) + ' × ' + fmt(H) + ' cm en total (impresión de ' + fmt(imp.w) + ' × ' + fmt(imp.h) + ' cm) · ' + m.nombre + (ml ? ', marialuisa ' + ml.nombre.toLowerCase() + ' de ' + fmt(mlCm) + ' cm' : '');
  var volver = new URLSearchParams(location.search);
  $('ar-volver').href = 'arma-tu-cuadro.html?' + volver.toString() + '#' + obra.id;

  // ---------- Utilidades de imagen ----------
  function cargar(src) {
    return new Promise(function (ok, mal) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = mal; i.src = src; });
  }
  function aJPEG(canvas, q) {
    return new Promise(function (ok) { canvas.toBlob(function (b) { b.arrayBuffer().then(function (a) { ok(new Uint8Array(a)); }); }, 'image/jpeg', q || 0.88); });
  }
  function lienzo(w, h) { var c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; }
  function hexRGB(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255]; }
  function lin(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); } // sRGB a lineal (glTF usa color lineal en baseColorFactor)
  function promedio(canvas, x, y, w, h) {
    var d = canvas.getContext('2d').getImageData(x, y, Math.max(1, w), Math.max(1, h)).data, s = [0, 0, 0], n = 0;
    for (var i = 0; i < d.length; i += 16) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; }
    return [s[0] / n / 255, s[1] / n / 255, s[2] / n / 255];
  }

  // Textura de una moldura de perfil (+Marcos): marco con inglete y degradado de su perfil.
  function texturaPerfil(perfil) {
    var T = 512, b = 128, c = lienzo(T, T), g = c.getContext('2d');
    function lado(x0, y0, x1, y1, pts) {
      var grad = g.createLinearGradient(x0, y0, x1, y1);
      perfil.forEach(function (col, i) { grad.addColorStop(i / (perfil.length - 1), col); });
      g.fillStyle = grad; g.beginPath(); g.moveTo(pts[0], pts[1]);
      for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.closePath(); g.fill();
    }
    lado(0, 0, 0, b, [0, 0, T, 0, T - b, b, b, b]);           // arriba
    lado(0, T, 0, T - b, [0, T, T, T, T - b, T - b, b, T - b]); // abajo
    lado(0, 0, b, 0, [0, 0, b, b, b, T - b, 0, T]);            // izquierda
    lado(T, 0, T - b, 0, [T, 0, T - b, b, T - b, T - b, T, T]); // derecha
    return { canvas: c, corte: [b, b, b, b] };
  }

  // ---------- Geometría ----------
  var cm = 0.01;
  function Malla() { this.p = []; this.n = []; this.uv = []; this.i = []; }
  Malla.prototype.quad = function (a, b, c, d, nrm, uva, uvb, uvc, uvd) {
    var k = this.p.length / 3, self = this;
    [a, b, c, d].forEach(function (v) { self.p.push(v[0], v[1], v[2]); self.n.push(nrm[0], nrm[1], nrm[2]); });
    [uva || [0, 0], uvb || [1, 0], uvc || [1, 1], uvd || [0, 1]].forEach(function (u) { self.uv.push(u[0], u[1]); });
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  // rectángulo de frente (+Z); uv en [u0,v0]-[u1,v1] con v hacia abajo como en las imágenes
  Malla.prototype.frente = function (x0, y0, x1, y1, z, u0, v0, u1, v1) {
    this.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], [u0, v1], [u1, v1], [u1, v0], [u0, v0]);
  };
  // cara lateral de un rectángulo, de z0 a z1, hacia afuera
  Malla.prototype.costados = function (x0, y0, x1, y1, z0, z1, haciaDentro) {
    var s = haciaDentro ? -1 : 1;
    if (!haciaDentro) {
      this.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, s, 0]);      // arriba
      this.quad([x1, y0, z0], [x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [0, -s, 0]);     // abajo
      this.quad([x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [-s, 0, 0]);     // izquierda
      this.quad([x1, y1, z0], [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [s, 0, 0]);      // derecha
    } else {
      this.quad([x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [0, -1, 0]);
      this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, 1, 0]);
      this.quad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [1, 0, 0]);
      this.quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [-1, 0, 0]);
    }
  };

  // ---------- Escritor GLB mínimo (glTF 2.0 binario) ----------
  function glb(partes, imagenes) {
    var bin = [], off = 0, json = { asset: { version: '2.0', generator: 'Am-arte' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'Cuadro' }],
      meshes: [{ primitives: [] }], materials: [], textures: [], images: [], samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }],
      accessors: [], bufferViews: [], buffers: [] };
    function vista(bytes, target) {
      var pad = (4 - (bytes.length % 4)) % 4, v = { buffer: 0, byteOffset: off, byteLength: bytes.length };
      if (target) v.target = target;
      bin.push(bytes); if (pad) bin.push(new Uint8Array(pad)); off += bytes.length + pad;
      json.bufferViews.push(v); return json.bufferViews.length - 1;
    }
    imagenes.forEach(function (im) {
      json.images.push({ bufferView: vista(im, 0), mimeType: 'image/jpeg' });
      json.textures.push({ sampler: 0, source: json.images.length - 1 });
    });
    partes.forEach(function (pt) {
      var M = pt.malla; if (!M.i.length) return;
      var pos = new Float32Array(M.p), min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
      for (var k = 0; k < pos.length; k += 3) for (var a = 0; a < 3; a++) { min[a] = Math.min(min[a], pos[k + a]); max[a] = Math.max(max[a], pos[k + a]); }
      var acc = function (arr, type, comp, count, extra) {
        var b = new Uint8Array(arr.buffer); var bv = vista(b, comp === 5123 ? 34963 : 34962);
        var o = { bufferView: bv, componentType: comp, count: count, type: type }; for (var x in extra) o[x] = extra[x];
        json.accessors.push(o); return json.accessors.length - 1;
      };
      var aP = acc(pos, 'VEC3', 5126, pos.length / 3, { min: min, max: max });
      var aN = acc(new Float32Array(M.n), 'VEC3', 5126, M.n.length / 3);
      var aU = acc(new Float32Array(M.uv), 'VEC2', 5126, M.uv.length / 2);
      var aI = acc(new Uint16Array(M.i), 'SCALAR', 5123, M.i.length);
      var mat = { name: pt.nombre, doubleSided: true, pbrMetallicRoughness: { metallicFactor: pt.metal || 0, roughnessFactor: pt.rugosidad || 0.85 } };
      if (pt.textura != null) mat.pbrMetallicRoughness.baseColorTexture = { index: pt.textura };
      if (pt.color) mat.pbrMetallicRoughness.baseColorFactor = [lin(pt.color[0]), lin(pt.color[1]), lin(pt.color[2]), 1];
      json.materials.push(mat);
      json.meshes[0].primitives.push({ attributes: { POSITION: aP, NORMAL: aN, TEXCOORD_0: aU }, indices: aI, material: json.materials.length - 1 });
    });
    json.buffers.push({ byteLength: off });
    var js = new TextEncoder().encode(JSON.stringify(json)), jpad = (4 - (js.length % 4)) % 4;
    var total = 12 + 8 + js.length + jpad + 8 + off, out = new Uint8Array(total), dv = new DataView(out.buffer), o = 0;
    dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true); o = 12;
    dv.setUint32(o, js.length + jpad, true); dv.setUint32(o + 4, 0x4E4F534A, true); o += 8; out.set(js, o); o += js.length;
    for (var q = 0; q < jpad; q++) out[o++] = 0x20;
    dv.setUint32(o, off, true); dv.setUint32(o + 4, 0x004E4942, true); o += 8;
    bin.forEach(function (b) { out.set(b, o); o += b.length; });
    return out;
  }

  // ---------- Construcción del cuadro ----------
  async function construir() {
    var foto = await cargar('img/catalogo/grande/' + obra.id + '.webp');
    var cf = lienzo(foto.naturalWidth, foto.naturalHeight); cf.getContext('2d').drawImage(foto, 0, 0);
    var imagenes = [await aJPEG(cf, 0.9)], tObra = 0, partes = [];
    var bordeObra = promedio(cf, 0, 0, cf.width, 6);

    var x0 = -W / 2 * cm, x1 = W / 2 * cm, y0 = -H / 2 * cm, y1 = H / 2 * cm;
    var fondo = new Malla(); fondo.quad([x1, y0, 0], [x0, y0, 0], [x0, y1, 0], [x1, y1, 0], [0, 0, -1]);
    partes.push({ nombre: 'Reverso', malla: fondo, color: [0.36, 0.3, 0.24] });

    if (m.tipo === 'bastidor') {
      var D = 3.5 * cm, fr = new Malla(); fr.frente(x0, y0, x1, y1, D, 0, 0, 1, 1);
      partes.push({ nombre: 'Lienzo', malla: fr, textura: tObra, rugosidad: 0.95 });
      var cs = new Malla(); cs.costados(x0, y0, x1, y1, 0, D);
      partes.push({ nombre: 'Canto', malla: cs, color: bordeObra, rugosidad: 0.95 });
    } else {
      var prof = (m.tipo === 'veneciana' ? 3.5 : (m.profundidadCm || 2.4)) * cm, hondo = 0.6 * cm;
      var fw = marcoCm * cm, ix0 = x0 + fw, ix1 = x1 - fw, iy0 = y0 + fw, iy1 = y1 - fw;
      // textura del marco
      var tex = null, colorLado = [0.17, 0.13, 0.1], metal = 0;
      if (m.imagen) {
        var mi = await cargar(m.imagen), cmc = lienzo(mi.naturalWidth, mi.naturalHeight); cmc.getContext('2d').drawImage(mi, 0, 0);
        tex = { canvas: cmc, corte: m.corte };
        colorLado = promedio(cmc, 0, Math.round(cmc.height / 2) - 20, Math.max(4, m.corte[3] / 3), 40);
      } else if (m.perfil) {
        tex = texturaPerfil(m.perfil); colorLado = hexRGB(m.perfil[m.perfil.length - 1]);
        if (/dorad|oro|plat/i.test(m.nombre)) metal = 0.35;
      }
      var marco = new Malla();
      if (tex) {
        imagenes.push(await aJPEG(tex.canvas, 0.9));
        var T = tex.canvas, c = tex.corte, uL = c[3] / T.width, uR = 1 - c[1] / T.width, vT = c[0] / T.height, vB = 1 - c[2] / T.height;
        var xs = [x0, ix0, ix1, x1], ys = [y1, iy1, iy0, y0], us = [0, uL, uR, 1], vs = [0, vT, vB, 1];
        for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) {
          if (a === 1 && b === 1) continue; // el hueco
          marco.frente(xs[b], ys[a + 1], xs[b + 1], ys[a], prof, us[b], vs[a], us[b + 1], vs[a + 1]);
        }
        partes.push({ nombre: 'Moldura', malla: marco, textura: imagenes.length - 1, metal: metal, rugosidad: 0.55 });
      } else {
        marco.frente(x0, iy1, x1, y1, prof, 0, 0, 1, 1); marco.frente(x0, y0, x1, iy0, prof, 0, 0, 1, 1);
        marco.frente(x0, iy0, ix0, iy1, prof, 0, 0, 1, 1); marco.frente(ix1, iy0, x1, iy1, prof, 0, 0, 1, 1);
        partes.push({ nombre: 'Moldura', malla: marco, color: [0.07, 0.07, 0.07], rugosidad: 0.6 });
      }
      var lados = new Malla(); lados.costados(x0, y0, x1, y1, 0, prof);
      lados.costados(ix0, iy0, ix1, iy1, prof - hondo, prof, true);
      partes.push({ nombre: 'Canto de moldura', malla: lados, color: m.tipo === 'veneciana' ? [0.07, 0.07, 0.07] : colorLado, metal: metal, rugosidad: 0.6 });
      var zf = prof - hondo;
      if (ml) {
        var mx0 = ix0 + mlCm * cm, mx1 = ix1 - mlCm * cm, my0 = iy0 + mlCm * cm, my1 = iy1 - mlCm * cm, mal = new Malla();
        mal.frente(ix0, my1, ix1, iy1, zf, 0, 0, 1, 1); mal.frente(ix0, iy0, ix1, my0, zf, 0, 0, 1, 1);
        mal.frente(ix0, my0, mx0, my1, zf, 0, 0, 1, 1); mal.frente(mx1, my0, ix1, my1, zf, 0, 0, 1, 1);
        partes.push({ nombre: 'Marialuisa', malla: mal, color: hexRGB(ml.color || '#F3EFE6'), rugosidad: 0.95 });
        var ob = new Malla(); ob.frente(mx0, my0, mx1, my1, zf - 0.15 * cm, 0, 0, 1, 1);
        var bis = new Malla(); bis.costados(mx0, my0, mx1, my1, zf - 0.15 * cm, zf, true);
        partes.push({ nombre: 'Bisel', malla: bis, color: [0.96, 0.94, 0.9], rugosidad: 0.95 });
        partes.push({ nombre: 'Lienzo', malla: ob, textura: tObra, rugosidad: 0.95 });
      } else {
        var o2 = new Malla(); o2.frente(ix0, iy0, ix1, iy1, zf, 0, 0, 1, 1);
        partes.push({ nombre: 'Lienzo', malla: o2, textura: tObra, rugosidad: 0.95 });
      }
    }
    return new Blob([glb(partes, imagenes)], { type: 'model/gltf-binary' });
  }

  // ---------- Mostrar ----------
  var mv = $('ar-visor'), estado = $('ar-estado');
  construir().then(function (blob) {
    mv.src = URL.createObjectURL(blob);
  }).catch(function () {
    estado.textContent = 'No pudimos preparar el cuadro en 3D. Recarga la página o vuelve a Arma tu cuadro.';
  });
  mv.addEventListener('load', function () {
    estado.textContent = '';
    setTimeout(function () {
      if (!mv.canActivateAR) {
        estado.textContent = /Android|iPhone|iPad/i.test(navigator.userAgent)
          ? 'Tu teléfono o navegador no permite la cámara en vivo. En Android usa Chrome; en iPhone, Safari. Mientras, puedes girar el cuadro con el dedo.'
          : 'Abre esta página en tu celular para ver el cuadro en tu pared con la cámara. Aquí puedes girarlo con el ratón.';
      }
    }, 600);
  });
  mv.addEventListener('ar-status', function (e) {
    if (e.detail.status === 'failed') estado.textContent = 'No se pudo abrir la cámara. Revisa que la página tenga permiso de usar la cámara y vuelve a intentar.';
  });
  mv.addEventListener('ar-tracking', function (e) {
    $('ar-ayuda-en-vivo').hidden = e.detail.status !== 'not-tracking';
  });
})();
