/* Am-arte · Lee el cuadro elegido desde la dirección (misma que "Arma tu cuadro")
   y calcula sus medidas reales. Lo usan "Ver en mi pared con la cámara" y "Probar con una foto". */
(function () {
  var DATOS = window.CATALOGO || [], MOLDURAS = window.MOLDURAS || [], MLS = window.MARIALUISAS || [];
  var ANCHOS = window.ANCHOS_MARIALUISA || [6], MEDIDAS = window.MEDIDAS || [];
  var porId = function (l, id) { return l.filter(function (x) { return x.id === id; })[0]; };
  var p; try { p = new URLSearchParams(location.search); } catch (e) { p = new URLSearchParams(); }
  var obra = porId(DATOS, p.get('clave')) || porId(DATOS, 'IMA001') || DATOS[0];
  var medida = porId(MEDIDAS, p.get('medida')) ? p.get('medida') : (p.get('medida') === 'personal' ? 'personal' : 'mediana');
  var lado = Number(p.get('lado'));
  if (medida === 'personal' && !(lado >= 15 && lado <= 150)) medida = 'mediana';
  var r = obra.ancho / obra.alto;
  var L = medida === 'personal' ? lado : porId(MEDIDAS, medida).ladoMayor;
  var imp = r >= 1 ? { w: L, h: L / r } : { w: L * r, h: L };
  var m = porId(MOLDURAS, p.get('moldura')) || porId(MOLDURAS, 'oro-barroco') || MOLDURAS[0];
  var mlOk = m.permiteMarialuisa !== false && m.tipo !== 'bastidor' && m.tipo !== 'veneciana';
  var ml = mlOk && p.get('ml') && p.get('ml') !== 'ninguna' ? porId(MLS, p.get('ml')) : null;
  var mlCm = ml ? (ANCHOS.indexOf(Number(p.get('mlancho'))) >= 0 ? Number(p.get('mlancho')) : 6) : 0;
  var marcoCm = m.tipo === 'bastidor' ? 0 : (m.anchoCm || 0);
  var fmt = function (n) { return (Math.round(n * 10) / 10).toString(); };

  // Textura de una moldura de perfil (+Marcos): marco con inglete y el degradado de su perfil.
  function texturaPerfil(perfil) {
    var T = 512, b = 128, c = document.createElement('canvas'); c.width = T; c.height = T;
    var g = c.getContext('2d');
    function lado(x0, y0, x1, y1, pts) {
      var grad = g.createLinearGradient(x0, y0, x1, y1);
      perfil.forEach(function (col, i) { grad.addColorStop(i / (perfil.length - 1), col); });
      g.fillStyle = grad; g.beginPath(); g.moveTo(pts[0], pts[1]);
      for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.closePath(); g.fill();
    }
    lado(0, 0, 0, b, [0, 0, T, 0, T - b, b, b, b]);
    lado(0, T, 0, T - b, [0, T, T, T, T - b, T - b, b, T - b]);
    lado(0, 0, b, 0, [0, 0, b, b, b, T - b, 0, T]);
    lado(T, 0, T - b, 0, [T, 0, T - b, b, T - b, T - b, T, T]);
    return { canvas: c, corte: [b, b, b, b] };
  }

  window.AMARTE_ELECCION = {
    obra: obra, medida: medida, imp: imp, moldura: m, ml: ml, mlCm: mlCm, marcoCm: marcoCm,
    W: imp.w + 2 * mlCm + 2 * marcoCm, H: imp.h + 2 * mlCm + 2 * marcoCm,
    fmt: fmt, texturaPerfil: texturaPerfil,
    descripcion: function () {
      return obra.clave + ' · ' + fmt(this.W) + ' × ' + fmt(this.H) + ' cm en total (impresión de ' + fmt(imp.w) + ' × ' + fmt(imp.h) + ' cm) · ' + m.nombre + (ml ? ', marialuisa ' + ml.nombre.toLowerCase() + ' de ' + fmt(mlCm) + ' cm' : '');
    },
    volver: function () { return 'arma-tu-cuadro.html?' + p.toString() + '#' + obra.id; }
  };
})();
