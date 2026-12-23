/* Evita que otra página muestre este sitio dentro de un marco para hacerse pasar por él. */
if (window.top !== window.self) {
  document.documentElement.style.visibility = 'hidden';
  try { window.top.location.replace(window.self.location.href); } catch (e) {}
}
/* Am-arte · funciones comunes */
(function () {
  'use strict';
  // Número de WhatsApp de la Pastoral (formato internacional sin "+" ni espacios).
  var WHATSAPP = '524433285677';
  window.AMARTE = window.AMARTE || {};
  window.AMARTE.whatsapp = function (texto) {
    return 'https://wa.me/' + WHATSAPP + (texto ? '?text=' + encodeURIComponent(texto) : '');
  };

  // Menú en celular
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var abierto = menu.classList.toggle('abierto');
      btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { menu.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('abierto')) { menu.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  }

  // Enlaces de WhatsApp generales
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = window.AMARTE.whatsapp(a.getAttribute('data-wa'));
    a.target = '_blank'; a.rel = 'noopener';
  });

  // Formulario de pedido de la página de inicio
  var form = document.getElementById('form-pedido');
  if (form) {
    var claves = {};
    (window.CATALOGO || []).forEach(function (o) { claves[o.clave] = o.titulo; });
    var aviso = document.getElementById('form-estado');
    function marcar(campo, msg) {
      var err = document.getElementById(campo.id + '-error');
      campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg || '';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = form.nombre, clave = form.clave;
      var ok = true, primero = null;
      var n = nombre.value.trim();
      if (n.length < 2) { marcar(nombre, 'Escribe tu nombre.'); ok = false; primero = primero || nombre; } else marcar(nombre, '');
      var c = clave.value.trim().toUpperCase().replace(/\s+/g, '');
      if (/^\d{1,3}$/.test(c)) c = 'IMA' + ('00' + c).slice(-3);
      if (c && !claves[c]) { marcar(clave, 'No encontramos esa clave. Revisa el catálogo o déjala en blanco.'); ok = false; primero = primero || clave; }
      else marcar(clave, '');
      if (!ok) { primero.focus(); aviso.textContent = 'Revisa los campos marcados.'; return; }
      clave.value = c;
      var lineas = ['Hola, quiero hacer un pedido de Am-arte.', 'Nombre: ' + n,
        'Imagen: ' + (c ? c + ' (' + claves[c] + ')' : 'por definir'),
        'Medida: ' + form.medida.value, 'Material: ' + (form.material ? form.material.value : 'Tela canvas'), 'Acabado: ' + form.acabado.value];
      var msg = form.mensaje.value.trim();
      if (msg) lineas.push('Mensaje: ' + msg);
      aviso.textContent = 'Tu pedido está listo. ';
      var ir = document.createElement('a');
      ir.href = window.AMARTE.whatsapp(lineas.join('\n'));
      ir.target = '_blank'; ir.rel = 'noopener';
      ir.className = 'btn';
      ir.textContent = 'Enviar por WhatsApp';
      aviso.appendChild(ir);
      ir.focus();
    });
  }


  /* Protección de las imágenes del catálogo.
     Ninguna página puede impedir del todo que alguien copie lo que ve en pantalla.
     Lo que de verdad protege: las imágenes publicadas miden 800 px como máximo (no alcanzan para imprimir)
     y llevan marca de agua. Esto solo desanima la copia casual: clic derecho, arrastrar,
     "abrir imagen en pestaña nueva", guardar con Ctrl+S, imprimir y la tecla de captura. */
  (function proteger() {
    var RUTA = /img\/catalogo\//;
    function esProtegida(el) {
      if (!el || !el.closest) return false;
      var img = el.tagName === 'IMG' ? el : el.closest('img');
      if (img && RUTA.test(img.getAttribute('src') || '')) return true;
      return !!el.closest('[data-protegida]');
    }
    document.addEventListener('contextmenu', function (e) { if (esProtegida(e.target)) e.preventDefault(); });
    document.addEventListener('dragstart', function (e) { if (esProtegida(e.target)) e.preventDefault(); });
    var raiz = document.documentElement;
    var tapar = function () { raiz.classList.add('imgs-veladas'); };
    var destapar = function () { raiz.classList.remove('imgs-veladas'); };
    document.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); }
      if (k === 'printscreen' || ((e.metaKey && e.shiftKey) && (k === '3' || k === '4' || k === '5' || k === 's'))) {
        tapar(); setTimeout(destapar, 1500);
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText('').catch(function () {}); } catch (err) {}
      }
    });
    document.addEventListener('keyup', function (e) {
      if ((e.key || '').toLowerCase() === 'printscreen') { tapar(); setTimeout(destapar, 1500); }
    });
    /* Al cambiar de ventana o de app (donde suelen estar las herramientas de recorte) las imágenes se velan. */
    window.addEventListener('blur', tapar);
    window.addEventListener('focus', destapar);
    document.addEventListener('visibilitychange', function () { if (document.hidden) tapar(); else destapar(); });
  })();


  /* Plegables marcados con mas--abierto-amplio: abiertos de entrada en pantallas amplias. */
  if (window.matchMedia && window.matchMedia('(min-width: 900px)').matches) {
    document.querySelectorAll('details.mas--abierto-amplio, details.mas--solo-movil').forEach(function (d) { d.open = true; });
  }
  var anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();
})();

// Aparición suave al desplazarse: los elementos entran con un ligero movimiento hacia arriba, una sola vez.
// Solo si el navegador lo permite y la persona no pidió reducir el movimiento; sin JavaScript todo se ve normal.
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sel = 'main h2, .obra, .tarjeta-viva, .pasos__lista > li, .orla, .orn--esperanza, .confianza li, .np-tarjeta, .np-col, .np-foto, .np-obra, .np-cita, .lamina';
  var els = Array.prototype.slice.call(document.querySelectorAll(sel));
  var alto = window.innerHeight;
  els = els.filter(function (el) {
    if (el.closest('.cab')) return false;
    var r = el.getBoundingClientRect();
    return !(r.top < alto && r.bottom > 0 && r.height > 0); // lo que ya está a la vista no se anima
  });
  if (!els.length) return;
  document.documentElement.classList.add('revelar-activo');
  els.forEach(function (el) {
    var hermanos = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (h) { return els.indexOf(h) >= 0; }) : [];
    var i = hermanos.indexOf(el);
    if (i > 0) el.style.transitionDelay = Math.min(i, 4) * 90 + 'ms';
    el.classList.add('revelar');
  });
  var obs = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target; obs.unobserve(el);
      el.classList.add('visto');
      setTimeout(function () { el.classList.remove('revelar', 'visto'); el.style.transitionDelay = ''; }, 1200);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  els.forEach(function (el) { obs.observe(el); });
})();
