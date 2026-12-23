/* Am-arte · datos del configurador "Arma tu cuadro".

   Dos clases de moldura:
   - estado: 'proveedor'  → modelo real de un proveedor, con su código (codigoProveedor). Se dibuja con su color
     y su perfil (lista "perfil": colores del canto exterior al interior) y una textura genérica.
     Si el proveedor autoriza usar su fotografía, guárdala en img/marcos/proveedor/ y escribe su ruta en "foto",
     con "corte" [arriba, derecha, abajo, izquierda] en píxeles hasta el filo interior.
   - estado: 'conceptual' → diseño propio de Am-arte para la vista previa; aún no corresponde a un producto.
   Cuando el ancho real esté confirmado (anchoCm), cambia anchoConfirmado a true.
   "corte" son los píxeles desde cada borde de la imagen hasta el filo interior: [arriba, derecha, abajo, izquierda]. */
window.MOLDURAS = [
  { id: 'bastidor', grupo: 'Sin marco', nombre: 'Bastidor', descripcion: 'Tela tensada, sin marco; lista para colgar', tipo: 'bastidor', anchoCm: 0, permiteMarialuisa: false },
  { id: 'veneciana', grupo: 'Sin marco', nombre: 'Bastidor con caja veneciana', descripcion: 'Marco flotante delgado alrededor del lienzo', tipo: 'veneciana', anchoCm: 2.5, permiteMarialuisa: false },
  { id: 'mm-03-20', grupo: 'Molduras del proveedor +Marcos', nombre: 'Oro bizantino', descripcion: 'Dorado con hoja de oro irregular y fondo rojizo', tipo: 'perfil', perfil: ['#eac87c', '#f7f0cd', '#ecc873', '#f5e9b8', '#f5da95', '#e6bd7c', '#cf9154', '#c28a5b', '#ac744d', '#9a653f', '#602e10'], textura: 'patina', foto: '', anchoCm: 3.8, profundidadCm: 2.2, anchoConfirmado: false, codigoProveedor: '03-20', proveedor: '+Marcos', estado: 'proveedor', permiteMarialuisa: true },
  { id: 'mm-02-89', grupo: 'Molduras del proveedor +Marcos', nombre: 'Madera natural clara', descripcion: 'Tono madera clara con veta', tipo: 'perfil', perfil: ['#b97d42', '#d9a06f', '#c38758', '#d89f6d', '#cd915c', '#d29661', '#dda36b', '#c38550', '#c58953', '#c2844f', '#cb905e'], textura: 'veta', foto: '', anchoCm: 3.0, profundidadCm: 2.2, anchoConfirmado: false, codigoProveedor: '02-89', proveedor: '+Marcos', estado: 'proveedor', permiteMarialuisa: true },
  { id: 'mm-02-38', grupo: 'Molduras del proveedor +Marcos', nombre: 'Marfil con dorado envejecido', descripcion: 'Fondo marfil con toques dorados gastados', tipo: 'perfil', perfil: ['#d4c096', '#d1c1a0', '#dfcdae', '#ddd0b3', '#efdfc1', '#e7daba', '#e2d8ba', '#d8c8ab', '#e6dabe', '#e8ddc2', '#ece0be'], textura: 'patina', foto: '', anchoCm: 3.0, profundidadCm: 2.2, anchoConfirmado: false, codigoProveedor: '02-38', proveedor: '+Marcos', estado: 'proveedor', permiteMarialuisa: true },
  { id: 'mm-02-06', grupo: 'Molduras del proveedor +Marcos', nombre: 'Dorado claro', descripcion: 'Dorado pálido con textura suave', tipo: 'perfil', perfil: ['#bba682', '#eedaa8', '#ebd8a6', '#f4e4b7', '#dec793', '#f3e3b7', '#f3e5bc', '#f9ecca', '#dfd1b3', '#f2e3c5', '#f4ecda'], textura: 'patina', foto: '', anchoCm: 3.0, profundidadCm: 2.2, anchoConfirmado: false, codigoProveedor: '02-06', proveedor: '+Marcos', estado: 'proveedor', permiteMarialuisa: true },
  { id: 'mm-02-05', grupo: 'Molduras del proveedor +Marcos', nombre: 'Dorado antiguo con textura lineal', descripcion: 'Dorado envejecido con rayado fino', tipo: 'perfil', perfil: ['#826638', '#c8b490', '#c0ac85', '#e7dcbd', '#cebb99', '#e5d7b5', '#e5d9b7', '#eadbb8', '#b19a75', '#b1986c', '#d7ba8e'], textura: 'rayado', foto: '', anchoCm: 3.0, profundidadCm: 2.2, anchoConfirmado: false, codigoProveedor: '02-05', proveedor: '+Marcos', estado: 'proveedor', permiteMarialuisa: true },
  { id: 'mm-02-03', grupo: 'Molduras del proveedor +Marcos', nombre: 'Dorado satinado', descripcion: 'Dorado liso de brillo suave', tipo: 'perfil', perfil: ['#d89f4e', '#fdf1c1', '#f6e6b1', '#f6e6b3', '#f7e7b1', '#f4dfa4', '#e8d086', '#fcdd8d', '#f3cd6f', '#f1ca78', '#dfb55b'], textura: 'satinado', foto: '', anchoCm: 3.0, profundidadCm: 2.2, anchoConfirmado: false, codigoProveedor: '02-03', proveedor: '+Marcos', estado: 'proveedor', permiteMarialuisa: true },
  { id: 'negra', grupo: 'Madera y negras', nombre: 'Moldura negra delgada', descripcion: 'Perfil liso y sobrio', imagen: 'img/marcos/marco-negra.jpg', corte: [41, 34, 34, 38], anchoCm: 2, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'nogal', grupo: 'Madera y negras', nombre: 'Moldura nogal clásica', descripcion: 'Madera oscura con veta y molduración', imagen: 'img/marcos/marco-nogal.jpg', corte: [92, 79, 83, 83], anchoCm: 4.5, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'nogal-filete', grupo: 'Madera y negras', nombre: 'Nogal oscuro con filete dorado', descripcion: 'Filetes dorados por dentro y por fuera', imagen: 'img/marcos/marco-nogal-filete.webp', corte: [80, 78, 76, 78], anchoCm: 5, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'caoba-filete', grupo: 'Madera y negras', nombre: 'Caoba con filete dorado', descripcion: 'Madera rojiza con filete dorado interior', imagen: 'img/marcos/marco-caoba-filete.webp', corte: [82, 82, 82, 82], anchoCm: 5, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'nogal-esquineros', grupo: 'Madera y negras', nombre: 'Nogal con esquineros dorados', descripcion: 'Ornamentos dorados en las cuatro esquinas', imagen: 'img/marcos/marco-nogal-esquineros.webp', corte: [83, 86, 85, 85], anchoCm: 6.5, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'negro-plata', grupo: 'Madera y negras', nombre: 'Negro con filete plateado', descripcion: 'Negro cepillado con filete plateado interior', imagen: 'img/marcos/marco-negro-plata.webp', corte: [82, 82, 84, 82], anchoCm: 4.5, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'madera-miel', grupo: 'Madera y negras', nombre: 'Madera miel', descripcion: 'Madera clara tono miel con perfil redondeado', imagen: 'img/marcos/marco-madera-miel.webp', corte: [94, 92, 97, 94], anchoCm: 5, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'caoba-filete-fino', grupo: 'Madera y negras', nombre: 'Caoba con filete dorado fino', descripcion: 'Caoba rojiza de perfil amplio con filete dorado delgado', imagen: 'img/marcos/marco-caoba-filete-fino.webp', corte: [77, 80, 86, 87], anchoCm: 5, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'dorado-clasico', grupo: 'Doradas', nombre: 'Dorado clásico', descripcion: 'Dorado texturizado con doble filete, sin ornamentos', imagen: 'img/marcos/marco-dorado-clasico.webp', corte: [90, 87, 89, 85], anchoCm: 5, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'oro-barroco', grupo: 'Doradas', nombre: 'Marco oro barroco', descripcion: 'Dorado con repujado y ornamentos, estilo pan de oro', imagen: 'img/marcos/marco-oro.jpg', corte: [116, 113, 116, 110], anchoCm: 7, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'oro-envejecido', grupo: 'Doradas', nombre: 'Oro envejecido', descripcion: 'Dorado con pátina y perfil redondeado', imagen: 'img/marcos/marco-oro-envejecido.webp', corte: [97, 93, 94, 92], anchoCm: 6, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'marfil-oro', grupo: 'Doradas', nombre: 'Marfil y oro ornamentado', descripcion: 'Fondo marfil con filetes y ornamentos dorados', imagen: 'img/marcos/marco-marfil-oro.webp', corte: [75, 72, 77, 72], anchoCm: 6, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'plata', grupo: 'Plateadas', nombre: 'Moldura plata ornamentada', descripcion: 'Plata champaña con ornamentos en esquinas', imagen: 'img/marcos/marco-plata.jpg', corte: [88, 95, 100, 86], anchoCm: 5.5, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true },
  { id: 'plata-antigua', grupo: 'Plateadas', nombre: 'Plata antigua ornamentada', descripcion: 'Plata envejecida con ornamentos en esquinas y centros', imagen: 'img/marcos/marco-plata-antigua.webp', corte: [102, 107, 102, 107], anchoCm: 6, anchoConfirmado: false, codigoProveedor: '', estado: 'conceptual', permiteMarialuisa: true }
];

window.MARIALUISAS = [
  { id: 'blanca', nombre: 'Blanca', color: '#EDECEC', imagen: 'img/marialuisas/mat-blanca.webp', corte: [101, 103, 103, 101] },
  { id: 'marfil', nombre: 'Marfil', color: '#ECDEC7', imagen: 'img/marialuisas/mat-marfil.webp', corte: [98, 98, 100, 96] },
  { id: 'arena', nombre: 'Arena', color: '#EADBC5', imagen: 'img/marialuisas/mat-arena.webp', corte: [105, 88, 107, 87] },
  { id: 'gris', nombre: 'Gris perla', color: '#C5C8D0', imagen: 'img/marialuisas/mat-gris.webp', corte: [107, 103, 106, 101] },
  { id: 'negra', nombre: 'Negra', color: '#1C1B1F' }
];

/* Anchos de marialuisa ofrecidos (cm). Ajustar a lo que se maneje en el taller. */
window.ANCHOS_MARIALUISA = [4, 6, 8];

/* Medidas estándar: el lado mayor de la impresión. El lado menor se calcula con la proporción de cada imagen,
   para no recortarla ni deformarla. */
/* desde: precio de partida en pesos por material. Si cambia, actualiza también las tablas de index.html y catalogo.html,
   las preguntas frecuentes de catalogo.html y js/asistente.js. */
window.MEDIDAS = [
  { id: 'carta', nombre: 'Carta', ladoMayor: 27.94, referencia: '21.59 × 27.94 cm', nota: 'Ideal para regalo', desde: { canvas: 200, vinil: 100 } },
  { id: 'mediana', nombre: 'Mediana', ladoMayor: 50, referencia: '40 × 50 cm', desde: { canvas: 600, vinil: 300 } },
  { id: 'jumbo', nombre: 'Jumbo', ladoMayor: 75, referencia: '60 × 75 cm', desde: { canvas: 1000, vinil: 600 } }
];
