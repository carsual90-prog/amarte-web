/* Am-arte · catálogo */
(function () {
  'use strict';
  var DATOS = window.CATALOGO || [];
  if (!DATOS.length) return; // el aviso de la página explica el problema
  var COLECCIONES = ['Jesucristo', 'Virgen María', 'Sagrada Familia', 'Santos', 'Ángeles y arcángeles', 'Santo Niño de la Salud', 'Escenas bíblicas', 'Vía Crucis', 'Arte universal'];
  var PAGINA = 48;
  var $ = function (id) { return document.getElementById(id); };
  var norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var params = new URLSearchParams(location.search);
  var GUIA = window.GUIA || { intenciones: {}, ocasiones: {} };
  var estado = { q: params.get('q') || '', col: params.get('col') || 'Todas', int: params.get('int') || '', oca: params.get('oca') || '', limite: PAGINA };
  if (estado.int && !GUIA.intenciones[estado.int]) estado.int = '';
  if (estado.oca && !GUIA.ocasiones[estado.oca]) estado.oca = '';
  if (estado.col !== 'Todas' && COLECCIONES.indexOf(estado.col) < 0) estado.col = 'Todas';

  var buscar = $('buscar'), chips = $('chips'), rejilla = $('rejilla'), conteo = $('conteo'), mas = $('mas'), vacio = $('vacio');
  buscar.value = estado.q;

  function guardarURL() {
    var p = new URLSearchParams();
    if (estado.q) p.set('q', estado.q);
    if (estado.col !== 'Todas') p.set('col', estado.col);
    if (estado.int) p.set('int', estado.int);
    if (estado.oca) p.set('oca', estado.oca);
    var qs = p.toString();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) {}
  }

  function filtrar() {
    var nq = norm(estado.q.trim());
    var si = estado.int ? GUIA.intenciones[estado.int] : null, so = estado.oca ? GUIA.ocasiones[estado.oca] : null;
    return DATOS.filter(function (o) {
      return (estado.col === 'Todas' || o.coleccion === estado.col) && (!nq || norm(o.clave + ' ' + o.titulo).indexOf(nq) >= 0) &&
        (!si || si.indexOf(o.id) >= 0) && (!so || so.indexOf(o.id) >= 0);
    });
  }

  function pintarChips() {
    chips.innerHTML = '';
    ['Todas'].concat(COLECCIONES).forEach(function (c) {
      var n = c === 'Todas' ? DATOS.length : DATOS.filter(function (o) { return o.coleccion === c; }).length;
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', c === estado.col ? 'true' : 'false');
      b.style.cssText = 'padding: 10px 16px; border-radius: 999px; font-size: 14px; font-weight: 500; cursor: pointer; min-height: 44px; ' +
        (c === estado.col ? 'background: #0B2A4C; color: #FFFFFF; border: 1px solid #0B2A4C' : 'background: #FFFFFF; color: #332C27; border: 1px solid #D9CBB2');
      b.innerHTML = c + ' <span style="opacity: .7">' + n + '</span>';
      b.addEventListener('click', function () { estado.col = c; estado.limite = PAGINA; guardarURL(); pintarChips(); pintar(); });
      chips.appendChild(b);
    });
  }

  function tarjeta(o) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'obra';
    b.style.cssText = 'all: unset; cursor: pointer; display: flex; flex-direction: column; gap: 8px; width: 100%';
    var marco = document.createElement('span');
    marco.className = 'obra-marco';
    marco.style.cssText = 'position: relative; display: block; aspect-ratio: 4 / 5; background: #FFFFFF; box-shadow: 0 1px 0 #D9B46A, 0 14px 24px -20px rgba(51,44,39,.55); border-radius: 3px';
    var img = document.createElement('img');
    img.src = 'img/catalogo/mini/' + o.id + '.webp';
    img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    img.width = o.ancho; img.height = o.alto;
    img.style.cssText = 'position: absolute; inset: 7px; width: calc(100% - 14px); height: calc(100% - 14px); object-fit: contain; background: #332C27';
    marco.appendChild(img);
    var k = document.createElement('span');
    k.style.cssText = 'font-size: 11px; font-weight: 600; letter-spacing: 0.1em; color: #8C6118';
    k.textContent = o.clave;
    var t = document.createElement('span');
    t.style.cssText = "font-family: 'EB Garamond', serif; font-size: 20px; font-weight: 600; line-height: 1.1; margin-top: -4px";
    t.textContent = o.titulo;
    var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = ', ver ficha';
    b.appendChild(marco); b.appendChild(k); b.appendChild(t); b.appendChild(sr);
    b.addEventListener('click', function () { abrir(o, b); });
    li.appendChild(b);
    return li;
  }

  function pintar() {
    var lista = filtrar();
    rejilla.innerHTML = '';
    var frag = document.createDocumentFragment();
    lista.slice(0, estado.limite).forEach(function (o) { frag.appendChild(tarjeta(o)); });
    rejilla.appendChild(frag);
    conteo.textContent = lista.length + (lista.length === 1 ? ' imagen' : ' imágenes') + (estado.col === 'Todas' ? '' : ' en ' + estado.col) +
      (estado.int ? ' · ' + estado.int : '') + (estado.oca ? ' · ' + estado.oca : '');
    vacio.hidden = lista.length > 0;
    mas.hidden = lista.length <= estado.limite;
  }

  var t0;
  // Guía "Encuentra tu imagen": dos listas, por intención y por espacio u ocasión
  (function () {
    var fi = $('f-int'), fo = $('f-oca'), caja = $('guia');
    if (!fi || !fo || !caja) return;
    function llenar(sel, grupo, actual) {
      Object.keys(grupo).forEach(function (k) {
        var op = document.createElement('option'); op.value = k; op.textContent = k + ' (' + grupo[k].length + ')';
        if (k === actual) op.selected = true; sel.appendChild(op);
      });
    }
    llenar(fi, GUIA.intenciones, estado.int); llenar(fo, GUIA.ocasiones, estado.oca);
    if (Object.keys(GUIA.intenciones).length || Object.keys(GUIA.ocasiones).length) caja.hidden = false;
    function cambio() { estado.int = fi.value; estado.oca = fo.value; estado.limite = PAGINA; guardarURL(); pintar(); }
    fi.addEventListener('change', cambio); fo.addEventListener('change', cambio);
  })();

  buscar.addEventListener('input', function () {
    clearTimeout(t0);
    t0 = setTimeout(function () { estado.q = buscar.value; estado.limite = PAGINA; guardarURL(); pintar(); }, 120);
  });
  mas.addEventListener('click', function () {
    var antes = estado.limite; estado.limite += PAGINA; pintar();
    var b = rejilla.children[antes] && rejilla.children[antes].querySelector('button');
    if (b) b.focus();
  });

  // Ficha
  var ficha = $('ficha'), origen = null;
  function orientacion(o) { var r = o.ancho / o.alto; return r > 1.08 ? 'horizontal' : (r < 0.92 ? 'vertical' : 'cuadrada'); }
  var fichaObra = null;
  function abrir(o, desde) {
    origen = desde; fichaObra = o;
    var img = $('ficha-img');
    img.src = 'img/catalogo/grande/' + o.id + '.webp';
    img.alt = o.titulo;
    img.width = o.ancho; img.height = o.alto;
    $('ficha-titulo').textContent = o.titulo;
    $('ficha-meta').textContent = 'Clave ' + o.clave + ', colección ' + o.coleccion + ', formato ' + orientacion(o);
    $('ficha-wa').href = window.AMARTE.whatsapp('Hola, me interesa la imagen ' + o.clave + ' (' + o.titulo + '). ¿Me pueden dar precios y medidas?');
    $('ficha-armar').href = 'arma-tu-cuadro.html?clave=' + encodeURIComponent(o.id) + '#' + encodeURIComponent(o.id);
    if (typeof ficha.showModal === 'function') ficha.showModal(); else ficha.setAttribute('open', '');
    $('ficha-cerrar').focus();
  }
  function cerrar() { if (ficha.open) ficha.close ? ficha.close() : ficha.removeAttribute('open'); }
  $('ficha-cerrar').addEventListener('click', cerrar);
  $('ficha-precios').addEventListener('click', function () { origen = null; cerrar(); });
  ficha.addEventListener('click', function (e) { if (e.target === ficha) cerrar(); });
  ficha.addEventListener('close', function () { if (origen) origen.focus(); });

  // Vista ampliada: muestra la obra completa y permite acercarse sin recortarla ni deformarla.
  var visor = $('visor'), vImg = $('visor-img'), vArea = $('visor-area'), zoom = 1, actual = null;
  function ajustar() {
    if (!actual) return;
    var W = vArea.clientWidth - 16, H = vArea.clientHeight - 16;
    var base = Math.min(W / actual.ancho, H / actual.alto);
    vImg.style.width = Math.round(actual.ancho * base * zoom) + 'px';
    $('visor-menos').disabled = zoom <= 1; $('visor-mas').disabled = zoom >= 3;
  }
  function abrirVisor() {
    actual = fichaObra; if (!actual) return;
    zoom = 1; vImg.src = $('ficha-img').src; vImg.alt = actual.titulo;
    $('visor-titulo').textContent = actual.clave + ', ' + actual.titulo;
    if (typeof visor.showModal === 'function') visor.showModal(); else visor.setAttribute('open', '');
    ajustar(); vArea.focus();
  }
  function acercar(f) {
    var cx = (vArea.scrollLeft + vArea.clientWidth / 2) / vArea.scrollWidth, cy = (vArea.scrollTop + vArea.clientHeight / 2) / vArea.scrollHeight;
    zoom = Math.min(3, Math.max(1, zoom * f)); ajustar();
    vArea.scrollLeft = cx * vArea.scrollWidth - vArea.clientWidth / 2; vArea.scrollTop = cy * vArea.scrollHeight - vArea.clientHeight / 2;
  }
  $('ficha-ampliar').addEventListener('click', abrirVisor);
  $('visor-mas').addEventListener('click', function () { acercar(1.5); });
  $('visor-menos').addEventListener('click', function () { acercar(1 / 1.5); });
  $('visor-cerrar').addEventListener('click', function () { visor.close ? visor.close() : visor.removeAttribute('open'); });
  visor.addEventListener('close', function () { $('ficha-ampliar').focus(); });
  vArea.addEventListener('keydown', function (e) { if (e.key === '+' || e.key === '=') acercar(1.5); else if (e.key === '-') acercar(1 / 1.5); });
  window.addEventListener('resize', function () { if (visor.open) ajustar(); });

  pintarChips();
  pintar();
  var abrirClave = params.get('clave');
  if (abrirClave) { var o = DATOS.filter(function (x) { return x.id === abrirClave || x.clave === abrirClave; })[0]; if (o) abrir(o, null); }
  window.AMARTE_CATALOGO_LISTO = true;
})();
