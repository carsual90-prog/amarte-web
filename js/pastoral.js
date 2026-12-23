/* Am-arte · formulario "Quiero colaborar": no guarda nada, solo prepara un mensaje de WhatsApp */
(function () {
  'use strict';
  var f = document.getElementById('form-colabora');
  if (!f) return;
  var nombre = document.getElementById('c-nombre'), acepto = document.getElementById('c-acepto');
  var formas = f.querySelector('.np-opciones'), estado = document.getElementById('c-estado');
  function error(id, txt) { document.getElementById(id).textContent = txt; }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    estado.textContent = '';
    var elegidas = [].slice.call(f.querySelectorAll('input[name=forma]:checked')).map(function (i) { return i.value; });
    var n = nombre.value.trim(), primero = null;
    if (!n) { error('c-nombre-error', 'Escribe tu nombre.'); nombre.setAttribute('aria-invalid', 'true'); primero = primero || nombre; }
    else { error('c-nombre-error', ''); nombre.setAttribute('aria-invalid', 'false'); }
    if (!elegidas.length) { error('c-formas-error', 'Elige al menos una forma de colaborar.'); formas.setAttribute('aria-invalid', 'true'); primero = primero || f.querySelector('input[name=forma]'); }
    else { error('c-formas-error', ''); formas.removeAttribute('aria-invalid'); }
    if (!acepto.checked) { error('c-acepto-error', 'Para contactarte necesitamos tu consentimiento.'); acepto.parentNode.setAttribute('data-invalido', ''); primero = primero || acepto; }
    else { error('c-acepto-error', ''); acepto.parentNode.removeAttribute('data-invalido'); }
    if (primero) { primero.focus(); return; }
    var lineas = ['Hola, quiero colaborar con la Pastoral Penitenciaria.', 'Nombre: ' + n];
    var mun = document.getElementById('c-municipio').value.trim(), par = document.getElementById('c-parroquia').value.trim();
    if (mun) lineas.push('Municipio: ' + mun);
    if (par) lineas.push('Parroquia o comunidad: ' + par);
    lineas.push('Me gustaría: ' + elegidas.join('; ') + '.');
    var msj = document.getElementById('c-mensaje').value.trim();
    if (msj) lineas.push('Mensaje: ' + msj);
    lineas.push('Acepto el aviso de privacidad.');
    estado.textContent = 'Tu mensaje está listo.';
    var ir = document.createElement('a');
    ir.href = window.AMARTE.whatsapp(lineas.join('\n'));
    ir.target = '_blank'; ir.rel = 'noopener'; ir.className = 'btn';
    ir.textContent = 'Enviar por WhatsApp';
    estado.appendChild(ir);
    ir.focus();
  });
})();
