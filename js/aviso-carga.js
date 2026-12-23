/* Si el catálogo o el configurador no terminan de cargar, muestra el aviso de la página.
   Va en un archivo aparte (no dentro del HTML) para cumplir la política de seguridad del contenido. */
window.addEventListener('load', function () {
  [['fallo-catalogo', 'AMARTE_CATALOGO_LISTO'], ['fallo-configurador', 'AMARTE_CONFIGURADOR_LISTO']].forEach(function (p) {
    var f = document.getElementById(p[0]);
    if (f && !window[p[1]]) f.hidden = false;
  });
});
