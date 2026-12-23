"""Genera js/guia-datos.js a partir de la hoja "Por obra" de guia-encuentra-tu-imagen.xlsx.
Uso: python3 herramientas/guia_desde_excel.py ruta/al/archivo.xlsx
Lee la clave (columna A), la intención (D) y el espacio u ocasión (E), separados por comas."""
import sys, json
from openpyxl import load_workbook
ORDEN_INT = ['Protección del hogar', 'Por la familia', 'Devoción a la Virgen', 'Para quien pasa una prueba', 'Por la salud']
ORDEN_OCA = ['Sala o recámara', 'Cuarto de niños', 'Comedor', 'Capilla o parroquia', 'Bautizo', 'Primera comunión', 'Confirmación', 'Boda', 'Quince años', 'Ordenación o sacerdote', 'Duelo y consuelo']
ws = load_workbook(sys.argv[1], data_only=True)['Por obra']
s = open('js/catalogo-datos.js', encoding='utf-8').read()
cat = json.loads(s[s.index('['):s.rindex(']') + 1])
# las claves se repiten en algunas obras: se empata por posición (mismo orden que el catálogo) y se comprueba la clave
filas = [r for r in ws.iter_rows(min_row=5, values_only=True) if r[0]]
assert len(filas) == len(cat), 'la hoja y el catálogo no tienen el mismo número de obras'
intg, ocag = {}, {}
for o, r in zip(cat, filas):
    assert r[0] == o['clave'], (r[0], o['clave'])
    for col, dest in ((3, intg), (4, ocag)):
        for e in (r[col] or '').split(','):
            e = e.strip()
            if e: dest.setdefault(e, []).append(o['id'])
orden = lambda d, ref: {k: d[k] for k in sorted(d, key=lambda k: ref.index(k) if k in ref else 99)}
js = ('/* Guía "Encuentra tu imagen": qué obras corresponden a cada intención y a cada espacio u ocasión.\n'
      '   Generado con herramientas/guia_desde_excel.py; no editar a mano. */\n'
      'window.GUIA = ' + json.dumps({'intenciones': orden(intg, ORDEN_INT), 'ocasiones': orden(ocag, ORDEN_OCA)}, ensure_ascii=False) + ';\n')
open('js/guia-datos.js', 'w', encoding='utf-8').write(js)
print({k: len(v) for k, v in intg.items()}, {k: len(v) for k, v in ocag.items()})
