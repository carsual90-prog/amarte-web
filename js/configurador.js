/* Am-arte · Arma tu cuadro (tres capas independientes: imagen, marialuisa y moldura) */
(function () {
  'use strict';
  var DATOS = window.CATALOGO || [], MOLDURAS = window.MOLDURAS || [], MLS = window.MARIALUISAS || [];
  var ANCHOS = window.ANCHOS_MARIALUISA || [6], MEDIDAS = window.MEDIDAS || [];
  var LADO_MIN = 15, LADO_MAX = 1000; // 1000 cm solo evita errores de dedo: el límite real es el ancho de la impresora
  var ANCHO_IMPRESORA = 120; // nuestra impresora imprime hasta 120 cm de ancho; el largo solo lo limita la proporción de la imagen
  var MATERIALES = [
    { id: 'canvas', nombre: 'Tela canvas', detalle: 'Textura de óleo sobre lienzo' },
    { id: 'vinil', nombre: 'Vinil mate', detalle: 'Más económico' }];
  if (!DATOS.length || !MOLDURAS.length || !MEDIDAS.length) return; // el aviso de la página explica el problema
  var PAREDES = [
    { id: 'blanca', nombre: 'Pared blanca', color: '#EEEBE5' }, { id: 'arena', nombre: 'Pared arena', color: '#E2D5BF' },
    { id: 'gris', nombre: 'Pared gris', color: '#C9CBCC' }, { id: 'azul', nombre: 'Pared azul', color: '#3E5272' },
    { id: 'terracota', nombre: 'Pared terracota', color: '#B9775A' }];
  var SUGERIDAS = ['IMA001', 'IMA021', 'IMA017', 'IMA003', 'IMA018', 'IMA033', 'IMA013', 'IMA050', 'IMA087', 'IMA091', 'IMA157', 'IMA206', 'IMA039', 'IMA090'];
  var $ = function (id) { return document.getElementById(id); };
  var norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var porId = function (lista, id) { return lista.filter(function (x) { return x.id === id; })[0]; };
  var fmt = function (n) { return (Math.round(n * 10) / 10).toString(); };
  function decodificar(s) { try { return decodeURIComponent(s); } catch (e) { return ''; } }
  // Acepta "60", "60.5" o "60,5". Devuelve null si no es una medida válida.
  function leerLado(v) {
    if (v === null || v === undefined) return null;
    var t = String(v).trim().replace(',', '.');
    if (!/^\d+(\.\d+)?$/.test(t)) return null;
    var n = Number(t);
    return n >= LADO_MIN && n <= LADO_MAX ? Math.round(n * 10) / 10 : null;
  }

  // ---------- Estado inicial (también desde la dirección compartida) ----------
  var p; try { p = new URLSearchParams(location.search); } catch (e) { p = new URLSearchParams(); }
  var obraIni = p.get('clave') || decodificar(location.hash.slice(1));
  var obra0 = porId(DATOS, obraIni) || DATOS.filter(function (o) { return o.clave === obraIni; })[0] || porId(DATOS, 'IMA001') || DATOS[0];
  var medidaIni = p.get('medida');
  var ladoTxt = p.get('lado');
  var E = {
    obra: obra0,
    medida: porId(MEDIDAS, medidaIni) ? medidaIni : (medidaIni === 'personal' ? 'personal' : 'mediana'),
    lado: ladoTxt === null ? 60 : leerLado(ladoTxt),
    ladoVista: 60,
    moldura: porId(MOLDURAS, p.get('moldura')) ? p.get('moldura') : 'oro-barroco',
    ml: p.get('ml') && (p.get('ml') === 'ninguna' || porId(MLS, p.get('ml'))) ? p.get('ml') : 'ninguna',
    mlAncho: ANCHOS.indexOf(Number(p.get('mlancho'))) >= 0 ? Number(p.get('mlancho')) : (ANCHOS.indexOf(6) >= 0 ? 6 : ANCHOS[0]),
    material: porId(MATERIALES, p.get('material')) ? p.get('material') : 'canvas',
    pared: porId(PAREDES, p.get('pared')) ? p.get('pared') : 'blanca', q: ''
  };
  if (E.lado !== null) E.ladoVista = E.lado;

  function orientacion(o) { var r = o.ancho / o.alto; return r > 1.08 ? 'horizontal' : (r < 0.92 ? 'vertical' : 'cuadrada'); }
  function proporcionCorta(o) { var r = o.ancho / o.alto; return Math.min(r, 1 / r); }
  // Lado mayor más grande que cabe en la impresora para esta imagen (el lado corto no puede pasar de 120 cm).
  function ladoMaximo(o) { return Math.min(LADO_MAX, Math.floor(ANCHO_IMPRESORA / proporcionCorta(o) * 2) / 2); }
  function excedeImpresora() { return E.medida === 'personal' && E.lado !== null && E.lado > ladoMaximo(E.obra); }
  function medidaValida() { return E.medida !== 'personal' || (E.lado !== null && !excedeImpresora()); }
  function ladoMayor() { return E.medida === 'personal' ? E.ladoVista : porId(MEDIDAS, E.medida).ladoMayor; }
  // Medida de impresión: lado mayor elegido; el otro lado sigue la proporción de la imagen (sin recortar ni deformar).
  function impresion() {
    var L = ladoMayor(), o = E.obra, r = o.ancho / o.alto;
    return r >= 1 ? { w: L, h: L / r } : { w: L * r, h: L };
  }

  // ---------- Texturas genéricas para las molduras de perfil ----------
  var RUIDO = 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncR type='linear' slope='.55' intercept='.55'/><feFuncG type='linear' slope='.55' intercept='.55'/><feFuncB type='linear' slope='.55' intercept='.55'/><feFuncA type='linear' slope='0' intercept='1'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>") + '")';
  function texturas(tipo, dir) {
    if (tipo === 'patina') return [RUIDO];
    if (tipo === 'rayado') return ['repeating-linear-gradient(' + dir + ', rgba(70,50,20,.16) 0 1px, rgba(255,255,255,0) 1px 3px)', RUIDO];
    if (tipo === 'veta') {
      var largo = (dir === 'to bottom' || dir === 'to top') ? 'to bottom' : 'to right';
      return ['repeating-linear-gradient(' + largo + ', rgba(110,60,25,.10) 0 1px, rgba(255,255,255,0) 1px 4px, rgba(110,60,25,.06) 4px 6px, rgba(255,255,255,0) 6px 9px)'];
    }
    return [];
  }
  // Las cuatro piezas de la moldura se cortan a 45° y se iluminan desde arriba a la izquierda.
  var PIEZAS = [
    { dir: 'to bottom', luz: 1.06, css: 'left:0;top:0;right:0;height:B', clip: 'polygon(0 0,100% 0,calc(100% - B) 100%,B 100%)' },
    { dir: 'to left', luz: 0.9, css: 'top:0;right:0;bottom:0;width:B', clip: 'polygon(0 B,100% 0,100% 100%,0 calc(100% - B))' },
    { dir: 'to top', luz: 0.82, css: 'left:0;right:0;bottom:0;height:B', clip: 'polygon(B 0,calc(100% - B) 0,100% 100%,0 100%)' },
    { dir: 'to right', luz: 1, css: 'top:0;left:0;bottom:0;width:B', clip: 'polygon(0 0,100% B,100% calc(100% - B),0 100%)' }];
  function pintarPiezas(caja, m, bpx) {
    var hijos = caja.children;
    for (var i = 0; i < 4; i++) {
      var pz = PIEZAS[i], el = hijos[i], b = bpx + 'px';
      el.style.cssText = 'position:absolute;' + pz.css.replace(/B/g, b) + ';clip-path:' + pz.clip.replace(/B/g, b) + ';filter:brightness(' + pz.luz + ')';
      var capas = texturas(m.textura, pz.dir).concat(['linear-gradient(' + pz.dir + ',' + m.perfil.join(',') + ')']);
      el.style.backgroundImage = capas.join(',');
      el.style.backgroundBlendMode = 'multiply';
    }
  }

  // ---------- Opciones ----------
  function radio(nombre, valor, marcado, contenido, clase, etiqueta) {
    var l = document.createElement('label');
    l.className = clase || 'op';
    var i = document.createElement('input');
    i.type = 'radio'; i.name = nombre; i.value = valor; i.checked = !!marcado;
    if (etiqueta) i.setAttribute('aria-label', etiqueta);
    l.appendChild(i);
    if (typeof contenido === 'string') l.insertAdjacentHTML('beforeend', contenido); else if (contenido) l.appendChild(contenido);
    return l;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function pintarImagenes() {
    var box = $('c-imagenes'); box.innerHTML = '';
    var nq = norm(E.q.trim()), lista;
    if (nq) lista = DATOS.filter(function (o) { return norm(o.clave + ' ' + o.titulo).indexOf(nq) >= 0; });
    else {
      lista = SUGERIDAS.map(function (c) { return porId(DATOS, c); }).filter(Boolean);
      if (lista.indexOf(E.obra) < 0) lista.unshift(E.obra);
    }
    var total = lista.length; lista = lista.slice(0, 60);
    lista.forEach(function (o) {
      var img = '<img src="img/catalogo/mini/' + esc(o.id) + '.webp" alt="" width="80" height="100" loading="lazy" decoding="async">';
      box.appendChild(radio('obra', o.id, o === E.obra, img, 'miniatura', o.clave + ', ' + o.titulo));
    });
    $('c-nota').textContent = nq ? (total ? total + (total === 1 ? ' imagen encontrada' : ' imágenes encontradas') + (total > 60 ? '; se muestran las primeras 60' : '') : 'No encontramos esa imagen. Escríbenos y la incluimos.') : 'Algunas sugerencias. Busca para ver todo el catálogo.';
  }

  function pintarMedidas() {
    var box = $('c-medidas'); box.innerHTML = '';
    MEDIDAS.forEach(function (m) {
      box.appendChild(radio('medida', m.id, E.medida === m.id, '<span>' + esc(m.nombre) + (m.nota ? ' <em class="medida-nota">' + esc(m.nota) + '</em>' : '') + '<small>' + esc(m.referencia) + '</small></span>'));
    });
    box.appendChild(radio('medida', 'personal', E.medida === 'personal', '<span>Personalizada<small>Tú eliges el lado mayor</small></span>'));
  }

  function pintarMateriales() {
    var box = $('c-material'); box.innerHTML = '';
    MATERIALES.forEach(function (x) {
      box.appendChild(radio('material', x.id, E.material === x.id, '<span>' + esc(x.nombre) + '<small>' + esc(x.detalle) + '</small></span>'));
    });
  }

  function muestraMarco(m) {
    var s = document.createElement('span'); s.className = 'muestra'; s.setAttribute('aria-hidden', 'true');
    var src = m.imagen || m.foto;
    if (src) { s.style.borderStyle = 'solid'; s.style.borderWidth = '11px'; s.style.borderImage = 'url(' + src + ') ' + m.corte.join(' ') + ' stretch'; s.style.background = '#E9E1D3'; }
    else if (m.tipo === 'perfil') {
      var c = m.perfil, n = c.length;
      s.style.borderStyle = 'solid'; s.style.borderWidth = '11px';
      s.style.borderColor = c[Math.floor(n * 0.35)] + ' ' + c[Math.floor(n * 0.7)] + ' ' + c[Math.floor(n * 0.8)] + ' ' + c[Math.floor(n * 0.45)];
      s.style.background = '#E9E1D3';
    }
    else if (m.tipo === 'veneciana') { s.style.background = '#121212'; s.style.border = '5px solid #2B211B'; }
    else { s.style.background = '#8C7B66'; s.style.boxShadow = '2px 3px 0 rgba(0,0,0,.2)'; }
    return s;
  }
  function textoAncho(m) {
    if (!m.anchoCm) return '';
    return fmt(m.anchoCm) + ' cm' + (m.anchoConfirmado ? '' : (m.estado === 'proveedor' ? ' (por confirmar)' : ' (estimado)'));
  }
  function pintarMolduras() {
    var raiz = $('c-molduras'); raiz.innerHTML = '';
    var grupo = null, box = null, conteo = {};
    MOLDURAS.forEach(function (x) { conteo[x.grupo] = (conteo[x.grupo] || 0) + 1; });
    MOLDURAS.forEach(function (m) {
      if (m.grupo !== grupo) {
        grupo = m.grupo;
        var d = document.createElement('details'); d.className = 'grupo-mold';
        d.open = MOLDURAS.some(function (x) { return x.grupo === grupo && x.id === E.moldura; });
        var sm = document.createElement('summary'); sm.innerHTML = '<span>' + esc(grupo) + '</span><span class="grupo-mold__n">' + conteo[grupo] + (conteo[grupo] === 1 ? ' opción' : ' opciones') + '</span>';
        d.appendChild(sm); box = document.createElement('div'); box.className = 'opciones-col'; d.appendChild(box); raiz.appendChild(d);
        if (m.estado === 'proveedor') { var n = document.createElement('p'); n.className = 'nota'; n.textContent = 'Modelos reales con su código. La vista muestra su color, su ancho y su acabado de forma aproximada.'; box.appendChild(n); }
        if (m.estado === 'conceptual') { var n2 = document.createElement('p'); n2.className = 'nota'; n2.textContent = 'Diseños de muestra de Am-arte: sirven para imaginar el estilo; el modelo final se confirma contigo.'; box.appendChild(n2); }
      }
      var cont = document.createElement('span'); cont.style.display = 'contents';
      cont.appendChild(muestraMarco(m));
      var t = document.createElement('span');
      var marca = m.estado === 'proveedor' ? '<span class="etiqueta etiqueta--real">' + esc(m.proveedor) + ' ' + esc(m.codigoProveedor) + '</span>' : (m.estado === 'conceptual' ? '<span class="etiqueta">Diseño de muestra</span>' : '');
      var ancho = textoAncho(m);
      t.innerHTML = esc(m.nombre) + marca + '<small>' + esc(m.descripcion + (ancho ? ', ' + ancho : '')) + '</small>';
      cont.appendChild(t);
      box.appendChild(radio('moldura', m.id, E.moldura === m.id, cont));
    });
  }

  function pintarML() {
    var box = $('c-ml'); box.innerHTML = '';
    box.appendChild(radio('ml', 'ninguna', E.ml === 'ninguna', '<span>Sin marialuisa</span>'));
    MLS.forEach(function (m) {
      box.appendChild(radio('ml', m.id, E.ml === m.id, '<span class="muestra-ml" aria-hidden="true" style="background:' + esc(m.color) + '"></span><span>' + esc(m.nombre) + '</span>'));
    });
    var ab = $('c-ml-ancho'); ab.innerHTML = '';
    ANCHOS.forEach(function (a) { ab.appendChild(radio('mlancho', String(a), E.mlAncho === a, '<span>' + fmt(a) + ' cm</span>')); });
  }

  function pintarParedes() {
    var box = $('c-pared'); box.innerHTML = '';
    PAREDES.forEach(function (w) {
      var l = radio('pared', w.id, E.pared === w.id, '', 'op pared-op', w.nombre);
      l.style.background = w.color; l.title = w.nombre;
      box.appendChild(l);
    });
  }

  function mostrarErrorLado() {
    var input = $('c-lado'), err = $('c-lado-error');
    if (E.medida === 'personal' && E.lado === null) {
      err.textContent = 'Escribe el lado mayor en centímetros, de ' + LADO_MIN + ' cm en adelante (el lado corto puede llegar a ' + ANCHO_IMPRESORA + ' cm).';
      input.setAttribute('aria-invalid', 'true');
    } else if (excedeImpresora()) {
      err.textContent = 'Con esta imagen el lado corto quedaría de ' + fmt(E.lado * proporcionCorta(E.obra)) + ' cm, y nuestra impresora imprime hasta ' + ANCHO_IMPRESORA + ' cm de ancho. El lado mayor puede ser de hasta ' + fmt(ladoMaximo(E.obra)) + ' cm.';
      input.setAttribute('aria-invalid', 'true');
    } else { err.textContent = ''; input.setAttribute('aria-invalid', 'false'); }
  }

  // ---------- Vista previa ----------
  function actualizar() {
    var o = E.obra, m = porId(MOLDURAS, E.moldura), imp = impresion();
    var mlOk = m.permiteMarialuisa, ml = mlOk && E.ml !== 'ninguna' ? porId(MLS, E.ml) : null;
    var mlCm = ml ? E.mlAncho : 0, marcoCm = m.anchoCm || 0;
    var extW = imp.w + 2 * mlCm + 2 * marcoCm, extH = imp.h + 2 * mlCm + 2 * marcoCm;
    var valida = medidaValida();

    $('d-ml').hidden = !mlOk; $('c-ml-bloq').hidden = mlOk;
    $('c-ml-ancho-box').hidden = !ml;
    $('c-personal').hidden = E.medida !== 'personal';
    mostrarErrorLado();

    // escala que cabe en la pared
    var pared = $('pared'), cs = getComputedStyle(pared);
    var dispW = pared.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 24;
    var dispH = Math.min(520, Math.max(300, window.innerHeight * 0.62));
    var k = Math.min(dispW / extW, dispH / extH);
    var px = function (cm) { return Math.max(0, cm * k) + 'px'; };

    // capa 1: imagen religiosa, completa y con su proporción
    var img = $('capa-img');
    if (img.getAttribute('data-id') !== o.id) { img.src = 'img/catalogo/grande/' + o.id + '.webp'; img.setAttribute('data-id', o.id); }
    img.alt = o.titulo;
    img.style.width = px(imp.w); img.style.height = px(imp.h);

    // capa 2: marialuisa con bisel interior
    var capaMl = $('capa-ml');
    capaMl.style.borderImage = ''; capaMl.style.borderWidth = '0'; capaMl.style.borderColor = 'transparent'; capaMl.style.boxShadow = '';
    img.style.boxShadow = '';
    if (ml) {
      capaMl.style.borderWidth = px(mlCm);
      if (ml.imagen) capaMl.style.borderImage = 'url(' + ml.imagen + ') ' + ml.corte.join(' ') + ' stretch';
      else capaMl.style.borderColor = ml.color;
      var bisel = Math.max(1, 0.3 * k);
      img.style.boxShadow = '0 0 0 ' + bisel + 'px ' + (ml.id === 'negra' ? '#E9E4DA' : '#FAF7F1') + ', 0 0 0 ' + (bisel + 1) + 'px rgba(0,0,0,.14)';
    }

    // capa 3: moldura exterior
    var capaM = $('capa-marco'), piezas = $('piezas'), sombra = $('sombra');
    capaM.style.borderImage = ''; capaM.style.borderWidth = '0'; capaM.style.borderColor = 'transparent'; capaM.style.background = ''; capaM.style.padding = '0';
    piezas.hidden = true; sombra.hidden = true;
    var prof = m.profundidadCm || (m.anchoCm ? 2.2 : 2), sk = Math.max(2, prof * k);
    capaM.style.boxShadow = (sk * 0.3) + 'px ' + (sk * 0.55) + 'px ' + (sk * 1.1) + 'px rgba(0,0,0,.30), 0 1px 2px rgba(0,0,0,.25)';
    var src = m.imagen || m.foto, interior = 0;
    if (src) { capaM.style.borderWidth = px(marcoCm); capaM.style.borderImage = 'url(' + src + ') ' + m.corte.join(' ') + ' stretch'; sombra.hidden = false; }
    else if (m.tipo === 'perfil') {
      interior = marcoCm * k;
      capaM.style.padding = interior + 'px';
      piezas.hidden = false; pintarPiezas(piezas, m, interior); sombra.hidden = false;
    }
    else if (m.tipo === 'veneciana') { capaM.style.borderWidth = px(marcoCm * 0.55); capaM.style.borderColor = '#2B211B'; interior = marcoCm * 0.45 * k; capaM.style.padding = interior + 'px'; capaM.style.background = '#121212'; }
    else { capaM.style.boxShadow = '4px 6px 0 rgba(0,0,0,.18), 10px 18px 30px rgba(0,0,0,.28)'; }
    if (!sombra.hidden) {
      sombra.style.inset = interior + 'px';
      var s = Math.max(2, 0.35 * k);
      sombra.style.boxShadow = 'inset ' + s * 0.6 + 'px ' + s * 0.8 + 'px ' + s * 1.6 + 'px rgba(0,0,0,.34), inset 0 0 ' + s + 'px rgba(0,0,0,.18)';
    }

    pared.style.backgroundColor = porId(PAREDES, E.pared).color;
    $('v-titulo').textContent = o.titulo; $('v-clave').textContent = o.clave;
    var total = valida ? fmt(extW) + ' × ' + fmt(extH) + ' cm' : 'pendiente';
    $('v-total').textContent = total;
    $('c-impresion').textContent = valida
      ? 'Impresión: ' + fmt(imp.w) + ' × ' + fmt(imp.h) + ' cm, formato ' + orientacion(o) + ', ajustada a la proporción de la imagen.'
      : 'Corrige la medida para calcular la impresión.';

    // comparación a escala de las medidas estándar
    var esc2 = $('escala'); esc2.innerHTML = '';
    MEDIDAS.forEach(function (md) {
      var r = o.ancho / o.alto, L = md.ladoMayor, w = r >= 1 ? L : L * r, h = r >= 1 ? L / r : L;
      var d = document.createElement('div'); d.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px';
      d.innerHTML = '<div style="width:' + Math.round(w * 1.1) + 'px;height:' + Math.round(h * 1.1) + 'px;border-radius:2px;background:' + (md.id === E.medida ? '#0B2A4C' : '#D9CFBF') + '"></div><span style="font-size:12px;color:#615850">' + esc(md.nombre) + '</span>';
      esc2.appendChild(d);
    });

    // resumen y WhatsApp
    var medidaTxt = E.medida === 'personal' ? (valida ? 'Personalizada, lado mayor ' + fmt(E.lado) + ' cm' : 'Personalizada (medida no válida)') : porId(MEDIDAS, E.medida).nombre + ' (' + porId(MEDIDAS, E.medida).referencia + ')';
    var tipo = m.tipo === 'bastidor' ? 'En bastidor, sin marco' : (m.tipo === 'veneciana' ? 'En bastidor con caja veneciana' : 'Con moldura');
    var matTxt = porId(MATERIALES, E.material).nombre;
    var moldTxt = m.tipo === 'bastidor' ? m.nombre + ' (sin moldura)' : m.nombre + (m.codigoProveedor ? ', código ' + m.proveedor + ' ' + m.codigoProveedor : (m.estado === 'conceptual' ? ' (diseño de muestra, sin código)' : ''));
    var anchoM = m.anchoCm ? textoAncho(m) : 'No aplica';
    var mlTxt = !mlOk ? 'No aplica' : (ml ? ml.nombre + ', ' + fmt(mlCm) + ' cm de ancho' : 'Sin marialuisa');
    var filas = [
      ['Clave', o.clave], ['Imagen', o.titulo], ['Formato', orientacion(o)], ['Medida', medidaTxt],
      ['Impresión', valida ? fmt(imp.w) + ' × ' + fmt(imp.h) + ' cm' : 'pendiente'], ['Material', matTxt], ['Acabado', tipo], ['Moldura', moldTxt], ['Ancho de moldura', anchoM],
      ['Marialuisa', mlTxt], ['Medida exterior aprox.', total]];
    var dl = $('c-resumen'); dl.innerHTML = '';
    filas.forEach(function (f) { var dt = document.createElement('dt'); dt.textContent = f[0]; var dd = document.createElement('dd'); dd.textContent = f[1]; dl.appendChild(dt); dl.appendChild(dd); });
    var wa = $('c-wa');
    if (valida) {
      var texto = ['Hola, quiero pedir este cuadro de Am-arte:'].concat(filas.map(function (f) { return f[0] + ': ' + f[1]; }));
      texto.push('Quedo atento al precio y a los datos para el pago.');
      wa.href = window.AMARTE.whatsapp(texto.join('\n'));
      wa.removeAttribute('aria-disabled'); wa.classList.remove('btn--apagado'); $('c-wa-aviso').textContent = '';
    } else {
      wa.removeAttribute('href'); wa.setAttribute('aria-disabled', 'true'); wa.classList.add('btn--apagado');
      $('c-wa-aviso').textContent = excedeImpresora() ? 'Reduce la medida: el lado corto no puede pasar de ' + ANCHO_IMPRESORA + ' cm.' : 'Corrige la medida personalizada para poder enviar tu pedido.';
    }

    // dirección para compartir esta combinación (con la pared incluida)
    var q = new URLSearchParams({ clave: o.id, medida: E.medida, material: E.material, moldura: E.moldura, ml: E.ml, mlancho: E.mlAncho, pared: E.pared });
    if (E.medida === 'personal' && valida) q.set('lado', E.lado);
    try { history.replaceState(null, '', location.pathname + '?' + q.toString() + '#' + o.id); } catch (e) {}
    var ponValor = function (id, txt) { var el = $(id); if (el) el.textContent = txt; };
    ponValor('s-imagen', o.titulo + ' · ' + o.clave);
    ponValor('s-medida', E.medida === 'personal' ? (valida ? 'Personalizada, ' + fmt(imp.w) + ' × ' + fmt(imp.h) + ' cm' : 'Personalizada: revisa la medida') : porId(MEDIDAS, E.medida).nombre + ', ' + fmt(imp.w) + ' × ' + fmt(imp.h) + ' cm');
    ponValor('s-material', porId(MATERIALES, E.material).nombre);
    var med = porId(MEDIDAS, E.medida), desde = med && med.desde && med.desde[E.material];
    $('c-precio').textContent = desde ? 'Desde $' + desde.toLocaleString('es-MX') + ' pesos en ' + (E.material === 'vinil' ? 'vinil mate' : 'canvas') + ', tamaño ' + med.nombre : 'Medida especial: te la cotizamos por WhatsApp';
    ponValor('s-moldura', m.nombre);
    ponValor('s-ml', ml ? ml.nombre + ', ' + fmt(mlCm) + ' cm' : 'Sin marialuisa');
    ponValor('s-pared', (porId(PAREDES, E.pared) || {}).nombre || '');
    if (E.medida === 'personal' && !valida) { var dm = $('d-medida'); if (dm) dm.open = true; }
    var enlaceAR = $('c-ar'); if (enlaceAR) enlaceAR.href = 'prueba-ar.html?' + q.toString(); var enlaceFoto = $('c-foto'); if (enlaceFoto) enlaceFoto.href = 'pared-foto.html?' + q.toString();
    $('mini-total').textContent = total;
    if (flotante.open) llenarFlotante();
  }

  // ---------- Vista previa compacta (celular) ----------
  var flotante = $('vista-flotante');
  function copiaCuadro(maxW, maxH) {
    var orig = $('capa-marco'), w = orig.offsetWidth, h = orig.offsetHeight;
    var s = Math.min(maxW / w, maxH / h);
    var caja = document.createElement('span');
    caja.style.cssText = 'display:block;position:relative;width:' + w * s + 'px;height:' + h * s + 'px';
    var c = orig.cloneNode(true);
    [c].concat([].slice.call(c.querySelectorAll('[id]'))).forEach(function (n) { n.removeAttribute('id'); });
    c.querySelectorAll('img').forEach(function (i) { i.alt = ''; i.removeAttribute('loading'); });
    c.style.position = 'absolute'; c.style.left = '0'; c.style.top = '0'; c.style.width = w + 'px'; c.style.height = h + 'px'; c.style.boxSizing = 'border-box';
    c.style.transform = 'scale(' + s + ')'; c.style.transformOrigin = '0 0';
    caja.appendChild(c);
    return caja;
  }
  function llenarMini() { var b = $('mini-cuadro'); b.innerHTML = ''; b.appendChild(copiaCuadro(56, 56)); }
  function llenarFlotante() {
    var b = $('vf-cuadro'); b.innerHTML = '';
    b.style.backgroundColor = porId(PAREDES, E.pared).color;
    b.appendChild(copiaCuadro(Math.max(120, b.clientWidth - 32), window.innerHeight * 0.58));
    $('vf-texto').textContent = E.obra.clave + ', ' + E.obra.titulo + '. Medida exterior aproximada: ' + $('v-total').textContent + '.';
  }
  var vistaVisible = true, opcionesVisibles = false;
  function revisarMini() {
    var mostrar = window.matchMedia('(max-width: 980px)').matches && !vistaVisible && opcionesVisibles;
    $('mini').hidden = !mostrar;
    document.body.classList.toggle('con-mini', mostrar);
    if (mostrar) llenarMini();
  }
  if ('IntersectionObserver' in window) {
    var obsVista = new IntersectionObserver(function (es) { vistaVisible = es[0].isIntersecting; revisarMini(); }, { threshold: 0.15 });
    obsVista.observe($('pared'));
    var obsOps = new IntersectionObserver(function (es) { opcionesVisibles = es[0].isIntersecting; revisarMini(); });
    obsOps.observe($('opciones'));
  }
  $('mini-ver').addEventListener('click', function () {
    if (typeof flotante.showModal === 'function') flotante.showModal(); else flotante.setAttribute('open', '');
    llenarFlotante();
  });
  $('vf-cerrar').addEventListener('click', function () { flotante.close ? flotante.close() : flotante.removeAttribute('open'); });
  flotante.addEventListener('click', function (e) { if (e.target === flotante) flotante.close(); });
  flotante.addEventListener('close', function () { $('mini-ver').focus(); });

  // ---------- Eventos ----------
  $('opciones').addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'obra') E.obra = porId(DATOS, t.value);
    else if (t.name === 'medida') E.medida = t.value;
    else if (t.name === 'moldura') E.moldura = t.value;
    else if (t.name === 'material') E.material = t.value;
    else if (t.name === 'ml') E.ml = t.value;
    else if (t.name === 'mlancho') E.mlAncho = Number(t.value);
    else if (t.name === 'pared') E.pared = t.value;
    else return;
    actualizar();
    if (!$('mini').hidden) llenarMini();
  });
  var tq;
  $('c-buscar').addEventListener('input', function (e) { clearTimeout(tq); tq = setTimeout(function () { E.q = e.target.value; pintarImagenes(); }, 120); });
  $('c-lado').addEventListener('input', function (e) {
    E.lado = leerLado(e.target.value);
    if (E.lado !== null) E.ladoVista = E.lado;
    actualizar();
    if (!$('mini').hidden) llenarMini();
  });
  $('c-wa').addEventListener('click', function (e) {
    if (this.getAttribute('aria-disabled') === 'true') { e.preventDefault(); $('c-lado').focus(); }
  });
  var tr; window.addEventListener('resize', function () { clearTimeout(tr); tr = setTimeout(function () { actualizar(); revisarMini(); }, 100); });

  $('c-lado').value = ladoTxt !== null && E.lado === null ? ladoTxt.slice(0, 12) : E.ladoVista;
  if (E.medida === 'personal' && $('d-medida')) $('d-medida').open = true;
  var formOps = $('opciones'); if (formOps) formOps.addEventListener('submit', function (e) { e.preventDefault(); });
  pintarImagenes(); pintarMedidas(); pintarMateriales(); pintarMolduras(); pintarML(); pintarParedes();
  actualizar();
  document.querySelector('.cfg').classList.add('listo');
  window.AMARTE_CONFIGURADOR_LISTO = true;
})();
