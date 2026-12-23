/* Asistente guiado: preguntas con opciones y respuestas ya escritas. No usa inteligencia artificial,
   no guarda ni envía nada de lo que la persona elige.
   Para cambiar una respuesta, edita TEMAS: cada tema tiene t (texto), y o (opciones).
   Una opción lleva a otro tema (ir), a una página (url) o a WhatsApp (wa: mensaje; num: otro número). */
(function () {
  'use strict';
  if (window.top !== window.self) return;
  var NOTARIA = '524433140833';
  function cat(par, v) { return { r: v, url: 'catalogo.html?' + par + '=' + encodeURIComponent(v) }; }
  var HUMANO = { r: 'Hablar con una persona', wa: 'Hola, estoy en la página de Am-arte y tengo una pregunta.' };
  var ARMAR = { r: 'Abrir Arma tu cuadro', url: 'arma-tu-cuadro.html' };

  var TEMAS = {
    inicio: { t: ['Hola, paz y bien. ¿En qué te ayudamos?'], o: [
      { r: 'Busco una imagen', ir: 'imagen' },
      { r: 'Medidas y materiales', ir: 'medidas' },
      { r: '¿Cuánto cuesta?', ir: 'precio' },
      { r: 'Pago y tiempo de entrega', ir: 'entrega' },
      { r: 'Tengo un familiar en prisión', ir: 'familiar' },
      { r: 'Quiero ayudar', ir: 'ayudar' },
      HUMANO ] },
    imagen: { t: ['Con gusto. ¿Cómo prefieres buscarla?'], o: [
      { r: 'Por intención', ir: 'intencion' },
      { r: 'Por lugar u ocasión', ir: 'ocasion' },
      { r: 'Ver todo el catálogo', url: 'catalogo.html' },
      { r: 'No encuentro la que busco', wa: 'Hola, busco una imagen que no encuentro en el catálogo de Am-arte: ' } ] },
    intencion: { t: ['¿Para qué la buscas? Te llevo a las obras que corresponden.'], o: [
      cat('int', 'Protección del hogar'), cat('int', 'Por la familia'), cat('int', 'Devoción a la Virgen'),
      cat('int', 'Para quien pasa una prueba'), cat('int', 'Por la salud') ] },
    ocasion: { t: ['¿Para qué lugar u ocasión?'], o: [
      cat('oca', 'Sala o recámara'), cat('oca', 'Cuarto de niños'), cat('oca', 'Comedor'), cat('oca', 'Capilla o parroquia'),
      cat('oca', 'Bautizo'), cat('oca', 'Primera comunión'), cat('oca', 'Confirmación'), cat('oca', 'Boda'),
      cat('oca', 'Quince años'), cat('oca', 'Ordenación o sacerdote'), cat('oca', 'Duelo y consuelo') ] },
    medidas: { t: [
      'Tenemos tres medidas: Carta (21.59 × 27.94 cm, ideal para regalo), Mediana (40 × 50 cm) y Jumbo (60 × 75 cm).',
      'También la hacemos a tu medida, hasta 1.20 m de ancho. Puedes elegir canvas o vinil mate, y la moldura que más te guste.' ], o: [
      ARMAR, { r: '¿Cuánto cuesta?', ir: 'precio' } ] },
    precio: { t: ['En canvas: Carta desde $200 (con marco delgado ya incluido), Mediana desde $600 y Jumbo desde $1,000.', 'En vinil mate, también con marco delgado: Carta desde $100, Mediana desde $300 y Jumbo desde $600.', 'El total depende del marco. Elige tu combinación en Arma tu cuadro y envíanosla por WhatsApp para confirmarlo.'], o: [
      ARMAR, { r: 'Preguntar un precio', wa: 'Hola, quisiera saber el precio de una imagen de Am-arte.' } ] },
    entrega: { t: ['El pago es por transferencia o depósito. A partir de tu pago, la obra queda lista en una semana aproximadamente.', 'Por ahora entregamos en la ciudad de Morelia. Si vives en otro lugar, escríbenos antes de hacer tu pedido.'], o: [
      { r: 'Preguntar por la entrega', wa: 'Hola, quisiera preguntar por la entrega de una obra de Am-arte. Vivo en: ' },
      { r: 'Leer los términos de venta', url: 'terminos-de-venta.html' } ] },
    familiar: { t: ['No están solos. Los requisitos y la aportación de cada trámite los informa la notaría del Santuario del Santo Niño de la Salud, por WhatsApp (solo mensajes, no recibe llamadas).', 'Si necesitas orientación como familia, escribe a la Pastoral. Te atendemos con discreción.'], o: [
      { r: 'Escribir a la notaría', wa: 'Hola, tengo un familiar en prisión y quisiera información sobre los trámites de la Pastoral Penitenciaria.', num: NOTARIA },
      { r: 'Pedir orientación a la Pastoral', wa: 'Hola, tengo un familiar en prisión y quisiera orientación.' },
      { r: 'Leer más para las familias', url: 'nuestra-pastoral.html#familias' } ] },
    ayudar: { t: ['Gracias por tu generosidad. ¿Cómo te gustaría ayudar?'], o: [
      { r: 'Adquirir una imagen', url: 'catalogo.html' },
      { r: 'Donar libros o artículos', url: 'nuestra-pastoral.html#libros' },
      { r: 'Dar un donativo', ir: 'donativo' },
      { r: 'Ser agente de pastoral', url: 'nuestra-pastoral.html#agente' },
      { r: 'Orar por ellos', url: 'nuestra-pastoral.html#oracion' } ] },
    donativo: { t: ['Gracias. Escríbenos por WhatsApp y te decimos cómo hacer tu donativo. Si necesitas recibo o factura, te lo damos a través de Cáritas Diocesana Morelia.'], o: [
      { r: 'Donar por WhatsApp', wa: 'Hola, quisiera dar un donativo a la Pastoral Penitenciaria.' } ] }
  };
  window.AMARTE_ASISTENTE = TEMAS; // para las pruebas

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function icono(d) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.appendChild(p); return s;
  }

  var caja = el('div', 'asis'), boton = el('button', 'asis__abrir'), panel = el('section', 'asis__panel');
  boton.type = 'button'; boton.setAttribute('aria-expanded', 'false'); boton.setAttribute('aria-controls', 'asis-panel');
  boton.appendChild(icono('M4 5.5h16v10.5h-9l-4.5 4v-4H4zM8.5 9.5h7M8.5 12.5h4.5'));
  boton.appendChild(el('span', '', '¿Te ayudamos?'));
  panel.id = 'asis-panel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'asis-tit');

  var cab = el('div', 'asis__cab'), tit = el('h2', 'asis__tit', '¿En qué te ayudamos?'), cerrar = el('button', 'asis__cerrar');
  tit.id = 'asis-tit'; cerrar.type = 'button'; cerrar.setAttribute('aria-label', 'Cerrar la ayuda');
  cerrar.appendChild(icono('M6 6l12 12M18 6L6 18'));
  cab.appendChild(tit); cab.appendChild(cerrar);
  var charla = el('div', 'asis__charla'); charla.setAttribute('role', 'log'); charla.setAttribute('aria-live', 'polite'); charla.tabIndex = 0;
  charla.setAttribute('aria-label', 'Conversación');
  var opciones = el('div', 'asis__ops'); opciones.setAttribute('role', 'group'); opciones.setAttribute('aria-label', 'Opciones');
  panel.appendChild(cab); panel.appendChild(charla); panel.appendChild(opciones);
  caja.appendChild(panel); caja.appendChild(boton); document.body.appendChild(caja);
  if (document.querySelector('.mini')) caja.classList.add('asis--con-mini');

  function mostrar(id, dicho, enfocar) {
    var tema = TEMAS[id], ancla = null;
    if (dicho) { ancla = el('p', 'asis__yo', dicho); charla.appendChild(ancla); }
    tema.t.forEach(function (x) { charla.appendChild(el('p', 'asis__msj', x)); });
    opciones.textContent = '';
    tema.o.concat(id === 'inicio' ? [] : [{ r: 'Volver al inicio', ir: 'inicio', volver: true }]).forEach(function (o) {
      var b;
      if (o.ir) {
        b = el('button', 'asis__op' + (o.volver ? ' asis__op--volver' : ''), o.r); b.type = 'button';
        b.addEventListener('click', function () {
          if (o.volver) { charla.textContent = ''; mostrar('inicio', '', true); } else mostrar(o.ir, o.r, true);
        });
      } else {
        b = el('a', 'asis__op asis__op--ir', o.r);
        if (o.wa) {
          b.href = o.num ? 'https://wa.me/' + o.num + '?text=' + encodeURIComponent(o.wa) : window.AMARTE.whatsapp(o.wa);
          b.target = '_blank'; b.rel = 'noopener'; b.classList.add('asis__op--wa');
          b.appendChild(el('span', 'sr-only', ' (abre WhatsApp)'));
        } else {
          b.href = o.url;
          b.addEventListener('click', function () { abrir(false, true); });
        }
      }
      opciones.appendChild(b);
    });
    opciones.scrollTop = 0;
    charla.scrollTop = ancla ? ancla.offsetTop - charla.offsetTop - 8 : 0;
    if (enfocar) opciones.firstChild.focus({ preventScroll: true });
  }
  function abrir(si, sinFoco) {
    panel.hidden = !si; caja.classList.toggle('asis--abierto', si);
    boton.setAttribute('aria-expanded', si ? 'true' : 'false');
    if (si) { if (!charla.firstChild) mostrar('inicio'); opciones.firstChild.focus({ preventScroll: true }); }
    else if (!sinFoco) boton.focus({ preventScroll: true });
  }
  boton.addEventListener('click', function () { abrir(panel.hidden); });
  cerrar.addEventListener('click', function () { abrir(false); });
  caja.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); abrir(false); } });
})();
