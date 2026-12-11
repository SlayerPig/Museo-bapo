import * as THREE from 'three';

// ==========================================
// 1. CONFIGURACIÓN DE TUS OBRAS Y RECUERDOS
// ==========================================
const OBRAS = [
  // --- SALA 1: LA PRADERA PRINCIPAL (x: -8..8, z: -10..6) ---
  {
    titulo: "Nuestro Primer Recuerdo",
    texto: "Aquí puedes escribir la historia de esta foto, un chiste interno o lo que más te gusta de ella.",
    tipo: "imagen",
    archivo: "assets/fotos/foto1.jpg",
    colorRespaldo: "#ff006e",
    pos: [-7.65, 2.2, -2],
    rotY: Math.PI / 2
  },
  {
    titulo: "Momento Favorito #2",
    texto: "Otro texto bonito o gracioso para que lo lea cuando se acerque a este cuadro.",
    tipo: "imagen",
    archivo: "assets/fotos/foto2.jpg",
    colorRespaldo: "#ffbe0b",
    pos: [7.65, 2.2, -2],
    rotY: -Math.PI / 2
  },
  {
    titulo: "Cuadro Trasero Izquierdo",
    texto: "Una dedicatoria especial junto a la salida de la pradera.",
    tipo: "imagen",
    archivo: "assets/fotos/foto3.jpg",
    colorRespaldo: "#00f5d4",
    pos: [-5.25, 2.2, -9.45],
    rotY: 0
  },
  {
    titulo: "Cuadro Trasero Derecho",
    texto: "Otro recuerdo justo al lado de las puertas hacia el siguiente tramo.",
    tipo: "imagen",
    archivo: "assets/fotos/foto6.jpg",
    colorRespaldo: "#ff5400",
    pos: [5.25, 2.2, -9.45],
    rotY: 0
  },

  // --- SALA 2: SALÓN DE RECUERDOS (x: -7..7, z: -25..-11) ---
  {
    titulo: "Video Especial #1",
    texto: "Este cuadro reproduce un video directo en la pared y también puedes verlo en grande aquí.",
    tipo: "video",
    archivo: "assets/videos/video1.mp4",
    colorRespaldo: "#8338ec",
    pos: [-6.65, 2.3, -18],
    rotY: Math.PI / 2
  },
  {
    titulo: "Otro Recuerdo en Movimiento",
    texto: "Puedes agregar todos los videos cortos (.mp4) o fotos que quieras.",
    tipo: "imagen",
    archivo: "assets/fotos/foto4.jpg",
    colorRespaldo: "#fb5607",
    pos: [6.45, 2.3, -18],
    rotY: -Math.PI / 2
  },

  // --- SALA 3: EL RINCÓN FELIS JEJE (x: -7..7, z: -43..-29) ---
  {
    titulo: "Rincón Izquierdo",
    texto: "Una nota o foto especial en la pared rosa del Rincón Felis.",
    tipo: "imagen",
    archivo: "assets/fotos/foto7.jpg",
    colorRespaldo: "#00bbf9",
    pos: [-6.65, 2.3, -36],
    rotY: Math.PI / 2
  },
  {
    titulo: "Rincón Derecho",
    texto: "Otro detalle bonito en la pared turquesa antes de llegar al final.",
    tipo: "imagen",
    archivo: "assets/fotos/foto8.jpg",
    colorRespaldo: "#ffbe0b",
    pos: [6.65, 2.3, -36],
    rotY: -Math.PI / 2
  },
  {
    titulo: "El Rincón Felis jeje",
    texto: "Llegaste al final del recorrido. Gracias por pagar el besito de entrada ❤️",
    tipo: "imagen",
    archivo: "assets/fotos/foto5.jpg",
    colorRespaldo: "#ff70a6",
    pos: [0, 2.3, -42.65],
    rotY: 0
  }
];

const NOTA_LIBRO_FINAL = {
  titulo: "Para ti",
  texto: "eeee",
  tipo: "texto"
};

const PUNTOS_CAMINO = [
  { pos: [0, 0.06, 3.6], sala: "🌱 La Pradera Principal" },
  { pos: [0, 0.06, -4.5], sala: "🌱 La Pradera Principal" },
  { pos: [0, 0.06, -10.5], sala: "🚪 Pasillo Colorido" },
  { pos: [0, 0.06, -18], sala: "🎬 Salón de Recuerdos" },
  { pos: [0, 0.06, -26.8], sala: "🌈 Camino al Rincón" },
  { pos: [0, 0.06, -36], sala: "💖 El Rincón Felis jeje" }
];

// ==========================================
// 2. SISTEMA DE CONTADOR DE BESITOS Y AUDIO
// ==========================================
const CLAVE_BESITOS = "museo_besitos_acumulados";
let totalBesitos = parseInt(localStorage.getItem(CLAVE_BESITOS) || "0", 10);

const pantallaEntrada = document.getElementById("pantalla-entrada");
const hud = document.getElementById("hud");
const spanBesitos = document.getElementById("num-besitos");
const musica = document.getElementById("musica-fondo");
const btnMusica = document.getElementById("btn-musica");
const modalObra = document.getElementById("modal-obra");
const modalTitulo = document.getElementById("modal-titulo");
const modalMedia = document.getElementById("modal-media");
const modalTexto = document.getElementById("modal-texto");

let musicaActiva = false;
spanBesitos.textContent = totalBesitos;

// ==========================================
// 3. ESCENA 3D, PAREDES COMPLETAS Y TECHO DE CRISTAL
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color("#1ea8ff");
scene.fog = new THREE.Fog("#1ea8ff", 32, 80);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 1.8, 4.8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const obstaculosSolidos = [];

function registrarObstaculo(x, z, ancho, prof) {
  obstaculosSolidos.push({
    minX: x - ancho / 2,
    maxX: x + ancho / 2,
    minZ: z - prof / 2,
    maxZ: z + prof / 2
  });
}

function agregarBordeNegro(mesh) {
  const edges = new THREE.EdgesGeometry(mesh.geometry);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000 }));
  mesh.add(line);
}

function crearMuro(w, h, d, x, y, z, color, solido = true) {
  const muro = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshBasicMaterial({ color })
  );
  muro.position.set(x, y, z);
  agregarBordeNegro(muro);
  scene.add(muro);
  if (solido) registrarObstaculo(x, z, w, d);
  return muro;
}

function crearTexturaAjedrez(color1, color2) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = color1;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = color2;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 6;
  ctx.strokeRect(0, 0, 128, 128);
  ctx.strokeRect(128, 0, 128, 128);
  ctx.strokeRect(0, 128, 128, 128);
  ctx.strokeRect(128, 128, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// --- ZONA 1: LA PRADERA PRINCIPAL (x: -8..8, z: -10..6) ---
const pisoPradera = new THREE.Mesh(
  new THREE.BoxGeometry(16, 0.4, 16),
  new THREE.MeshBasicMaterial({ color: "#39ff14" })
);
pisoPradera.position.set(0, -0.2, -2);
agregarBordeNegro(pisoPradera);
scene.add(pisoPradera);

crearMuro(16.5, 4.5, 0.5, 0, 2.25, 6.0, "#00bbf9");
crearMuro(0.5, 4.5, 16.5, -8.0, 2.25, -2.0, "#ff006e");
crearMuro(0.5, 4.5, 16.5, 8.0, 2.25, -2.0, "#8338ec");
crearMuro(5.5, 4.5, 0.5, -5.25, 2.25, -9.8, "#ffbe0b");
crearMuro(5.5, 4.5, 0.5, 5.25, 2.25, -9.8, "#ffbe0b");

// --- PASILLO / PUENTE 1 ---
const puente1 = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 0.4, 4.2),
  new THREE.MeshBasicMaterial({ color: "#ffbe0b" })
);
puente1.position.set(0, -0.16, -10.5);
agregarBordeNegro(puente1);
scene.add(puente1);
crearMuro(0.4, 4.5, 4.2, -2.2, 2.25, -10.5, "#ff006e");
crearMuro(0.4, 4.5, 4.2, 2.2, 2.25, -10.5, "#00bbf9");

// --- ZONA 2: SALÓN DE RECUERDOS ---
const texMorado = crearTexturaAjedrez("#7b2cbf", "#1a0033");
texMorado.repeat.set(4, 4);
const pisoSala2 = new THREE.Mesh(
  new THREE.BoxGeometry(14, 0.4, 14),
  new THREE.MeshBasicMaterial({ map: texMorado })
);
pisoSala2.position.set(0, -0.2, -18);
agregarBordeNegro(pisoSala2);
scene.add(pisoSala2);

crearMuro(0.5, 5, 14.4, -7.0, 2.5, -18, "#ff9e00");
crearMuro(0.5, 5, 14.4, 7.0, 2.5, -18, "#00f5d4");
crearMuro(4.8, 5, 0.5, -4.6, 2.5, -11.2, "#ff9e00");
crearMuro(4.8, 5, 0.5, 4.6, 2.5, -11.2, "#00f5d4");
crearMuro(4.8, 5, 0.5, -4.6, 2.5, -24.8, "#8338ec");
crearMuro(4.8, 5, 0.5, 4.6, 2.5, -24.8, "#ffbe0b");

// --- PASILLO / PUENTE 2 ---
const puente2 = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 0.4, 4.4),
  new THREE.MeshBasicMaterial({ color: "#ffbe0b" })
);
puente2.position.set(0, -0.16, -26.8);
agregarBordeNegro(puente2);
scene.add(puente2);
crearMuro(0.4, 5, 4.4, -2.2, 2.5, -26.8, "#8338ec");
crearMuro(0.4, 5, 4.4, 2.2, 2.5, -26.8, "#ffbe0b");

// --- ZONA 3: EL RINCÓN FELIS JEJE ---
const texFeliz = crearTexturaAjedrez("#ff70a6", "#ffbe0b");
texFeliz.repeat.set(4, 4);
const pisoSala3 = new THREE.Mesh(
  new THREE.BoxGeometry(14, 0.4, 14),
  new THREE.MeshBasicMaterial({ map: texFeliz })
);
pisoSala3.position.set(0, -0.2, -36);
agregarBordeNegro(pisoSala3);
scene.add(pisoSala3);

crearMuro(0.5, 5, 14.4, -7.0, 2.5, -36, "#ff70a6");
crearMuro(0.5, 5, 14.4, 7.0, 2.5, -36, "#00f5d4");
crearMuro(4.8, 5, 0.5, -4.6, 2.5, -29.0, "#ff70a6");
crearMuro(4.8, 5, 0.5, 4.6, 2.5, -29.0, "#00f5d4");
crearMuro(14.4, 5, 0.5, 0, 2.5, -43.0, "#ffbe0b");

// --- TECHO DE CRISTAL SOBRE TODO EL MUSEO ---
const techoCristal = new THREE.Mesh(
  new THREE.BoxGeometry(16.6, 0.15, 49.4),
  new THREE.MeshBasicMaterial({
    color: "#b8f2ff",
    transparent: true,
    opacity: 0.22
  })
);
techoCristal.position.set(0, 5.2, -18.5);
agregarBordeNegro(techoCristal);
scene.add(techoCristal);

// ==========================================
// 4. PERSONAJES, MESA DE UVAS Y SUSHI, MACETAS Y PELUCHES
// ==========================================
const objetosInteractivos = [];
let posicionPodioLibro = new THREE.Vector3(0, 0, -34.6);

function crearCajaBorde(w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshBasicMaterial({ color })
  );
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  agregarBordeNegro(m);
  return m;
}

function crearMesaUvasYSushi(x, z, rotY = 0) {
  const mesaGrupo = new THREE.Group();
  const altoMesa = 0.85;
  const wMesa = 1.8;
  const dMesa = 1.0;

  mesaGrupo.add(crearCajaBorde(wMesa, 0.1, dMesa, "#d97706", 0, altoMesa, 0));
  [
    [-wMesa / 2 + 0.12, -dMesa / 2 + 0.12],
    [ wMesa / 2 - 0.12, -dMesa / 2 + 0.12],
    [-wMesa / 2 + 0.12,  dMesa / 2 - 0.12],
    [ wMesa / 2 - 0.12,  dMesa / 2 - 0.12]
  ].forEach(([px, pz]) => {
    mesaGrupo.add(crearCajaBorde(0.12, altoMesa, 0.12, "#92400e", px, altoMesa / 2, pz));
  });

  const ySuperficie = altoMesa + 0.05;

  const platoUvas = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.05, 16),
    new THREE.MeshBasicMaterial({ color: "#ffffff" })
  );
  platoUvas.position.set(-0.45, ySuperficie + 0.025, 0);
  agregarBordeNegro(platoUvas);
  mesaGrupo.add(platoUvas);

  const offsetsUvas = [
    [-0.08, 0.06, -0.06, "#7209b7"],
    [ 0.0,  0.07, -0.04, "#8338ec"],
    [ 0.08, 0.06, -0.06, "#7209b7"],
    [-0.05, 0.07,  0.03, "#8338ec"],
    [ 0.05, 0.07,  0.03, "#7209b7"],
    [ 0.0,  0.13, -0.01, "#9d4edd"]
  ];
  offsetsUvas.forEach(([ux, uy, uz, col]) => {
    const uva = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.065, 1),
      new THREE.MeshBasicMaterial({ color: col })
    );
    uva.position.set(-0.45 + ux, ySuperficie + uy, uz);
    agregarBordeNegro(uva);
    mesaGrupo.add(uva);
  });

  const platoSushi = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.05, 16),
    new THREE.MeshBasicMaterial({ color: "#f8f9fa" })
  );
  platoSushi.position.set(0.45, ySuperficie + 0.025, 0);
  agregarBordeNegro(platoSushi);
  mesaGrupo.add(platoSushi);

  const piezasSushi = [
    [0.33, -0.08],
    [0.45, -0.10],
    [0.57, -0.08],
    [0.37,  0.06],
    [0.49,  0.06],
    [0.59,  0.05]
  ];
  piezasSushi.forEach(([sx, sz]) => {
    const rollo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.09, 12),
      new THREE.MeshBasicMaterial({ color: "#ffffff" })
    );
    rollo.position.set(sx, ySuperficie + 0.07, sz);
    agregarBordeNegro(rollo);
    mesaGrupo.add(rollo);

    const alga = new THREE.Mesh(
      new THREE.CylinderGeometry(0.071, 0.071, 0.045, 12),
      new THREE.MeshBasicMaterial({ color: "#1b4332" })
    );
    alga.position.set(sx, ySuperficie + 0.07, sz);
    agregarBordeNegro(alga);
    mesaGrupo.add(alga);

    const salmon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.095, 10),
      new THREE.MeshBasicMaterial({ color: "#ff6b6b" })
    );
    salmon.position.set(sx, ySuperficie + 0.072, sz);
    agregarBordeNegro(salmon);
    mesaGrupo.add(salmon);
  });

  mesaGrupo.position.set(x, 0, z);
  mesaGrupo.rotation.y = rotY;
  scene.add(mesaGrupo);
  registrarObstaculo(x, z, wMesa, dMesa);
  return mesaGrupo;
}

// Podio + libro combinados con una única hitbox amplia y sólida
function crearPodioConLibro(x, z, datosNota) {
  const grupo = new THREE.Group();
  posicionPodioLibro = new THREE.Vector3(x, 0, z);

  const base = crearCajaBorde(0.95, 0.14, 0.95, "#7b2cbf", 0, 0.07, 0);
  const columna = crearCajaBorde(0.66, 0.92, 0.66, "#ffbe0b", 0, 0.6, 0);
  const atril = crearCajaBorde(0.84, 0.08, 0.78, "#ff006e", 0, 1.08, 0, 0.22, 0, 0);
  grupo.add(base, columna, atril);

  const libroGrupo = new THREE.Group();
  libroGrupo.position.set(0, 1.14, 0.02);
  libroGrupo.rotation.x = 0.22;

  const tapa = crearCajaBorde(0.68, 0.03, 0.48, "#3a86ff", 0, 0.015, 0);
  const hojaIzq = crearCajaBorde(0.31, 0.025, 0.44, "#fffdf7", -0.16, 0.035, 0, 0, 0, -0.05);
  const hojaDer = crearCajaBorde(0.31, 0.025, 0.44, "#fffdf7",  0.16, 0.035, 0, 0, 0,  0.05);
  const lomo = crearCajaBorde(0.04, 0.04, 0.45, "#1d2d44", 0, 0.035, 0);

  libroGrupo.add(tapa, hojaIzq, hojaDer, lomo);
  grupo.add(libroGrupo);

  // Hitbox combinada que cubre todo el podio y el libro abierto
  const hitboxCombinada = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.45, 1.15),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitboxCombinada.position.set(0, 0.725, 0);
  hitboxCombinada.userData = { tipoInteractivo: "obra", obra: datosNota };
  grupo.add(hitboxCombinada);
  objetosInteractivos.push(hitboxCombinada);

  grupo.position.set(x, 0, z);
  scene.add(grupo);
  registrarObstaculo(x, z, 0.95, 0.95);
  return grupo;
}

function crearPersonajeSnail(colorCuerpo, colorRopa, x, z, rotY) {
  const grupo = new THREE.Group();

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.4, 1.3, 8),
    new THREE.MeshBasicMaterial({ color: colorRopa })
  );
  torso.position.y = 0.85;
  agregarBordeNegro(torso);
  grupo.add(torso);

  const cabeza = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.7, 8),
    new THREE.MeshBasicMaterial({ color: colorCuerpo })
  );
  cabeza.position.y = 1.8;
  agregarBordeNegro(cabeza);
  grupo.add(cabeza);

  [-0.1, 0.1].forEach(offsetX => {
    const antena = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, 0.45, 6),
      new THREE.MeshBasicMaterial({ color: colorCuerpo })
    );
    antena.position.set(offsetX, 2.3, 0);
    antena.rotation.z = offsetX > 0 ? -0.15 : 0.15;
    agregarBordeNegro(antena);
    grupo.add(antena);
  });

  grupo.position.set(x, 0, z);
  grupo.rotation.y = rotY;
  scene.add(grupo);

  registrarObstaculo(x, z, 0.9, 0.9);
  return grupo;
}

function crearMaceta(x, z, colorMaceta, colorPlanta) {
  const grupo = new THREE.Group();

  const maceta = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.32, 0.65, 10),
    new THREE.MeshBasicMaterial({ color: colorMaceta })
  );
  maceta.position.y = 0.325;
  agregarBordeNegro(maceta);
  grupo.add(maceta);

  const tierra = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.08, 10),
    new THREE.MeshBasicMaterial({ color: "#4a2c18" })
  );
  tierra.position.y = 0.63;
  agregarBordeNegro(tierra);
  grupo.add(tierra);

  const tallo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.09, 0.55, 8),
    new THREE.MeshBasicMaterial({ color: colorPlanta })
  );
  tallo.position.y = 0.9;
  agregarBordeNegro(tallo);
  grupo.add(tallo);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const hoja = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.1, 0.18),
      new THREE.MeshBasicMaterial({ color: colorPlanta })
    );
    hoja.position.set(Math.cos(ang) * 0.24, 1.05 + (i % 2) * 0.1, Math.sin(ang) * 0.24);
    hoja.rotation.y = -ang;
    hoja.rotation.z = 0.35;
    agregarBordeNegro(hoja);
    grupo.add(hoja);
  }

  grupo.position.set(x, 0, z);
  scene.add(grupo);
  registrarObstaculo(x, z, 0.95, 0.95);
  return grupo;
}

function crearPelucheTiburon(x, z, rotY) {
  const grupo = new THREE.Group();
  grupo.add(crearCajaBorde(0.75, 0.55, 1.25, "#5bc0eb", 0, 0.38, 0));
  grupo.add(crearCajaBorde(0.62, 0.22, 1.05, "#e0fbfc", 0, 0.2, 0.05));
  grupo.add(crearCajaBorde(0.14, 0.42, 0.32, "#3a86ff", 0, 0.82, -0.05, -0.3));
  grupo.add(crearCajaBorde(0.36, 0.1, 0.26, "#3a86ff", -0.5, 0.32, 0.1, 0, 0, 0.25));
  grupo.add(crearCajaBorde(0.36, 0.1, 0.26, "#3a86ff", 0.5, 0.32, 0.1, 0, 0, -0.25));
  grupo.add(crearCajaBorde(0.14, 0.48, 0.22, "#3a86ff", 0, 0.48, -0.72, 0.45));
  grupo.add(crearCajaBorde(0.1, 0.1, 0.08, "#000000", -0.22, 0.48, 0.63));
  grupo.add(crearCajaBorde(0.1, 0.1, 0.08, "#000000", 0.22, 0.48, 0.63));
  grupo.add(crearCajaBorde(0.36, 0.1, 0.08, "#ffffff", 0, 0.29, 0.63));

  grupo.position.set(x, 0, z);
  grupo.rotation.y = rotY;
  scene.add(grupo);
  registrarObstaculo(x, z, 1.35, 1.35);
  return grupo;
}

function crearPelucheMarcianitoKawaii(x, z, rotY) {
  const grupo = new THREE.Group();
  const verdeKawaii = "#72efdd";
  const verdeOscuro = "#48bfe3";
  const rubor = "#ff70a6";

  grupo.add(crearCajaBorde(0.62, 0.52, 0.56, verdeKawaii, 0, 0.34, 0));
  grupo.add(crearCajaBorde(0.22, 0.16, 0.42, verdeKawaii, -0.2, 0.12, 0.34));
  grupo.add(crearCajaBorde(0.22, 0.16, 0.42, verdeKawaii, 0.2, 0.12, 0.34));
  grupo.add(crearCajaBorde(0.16, 0.32, 0.16, verdeKawaii, -0.38, 0.38, 0.06, 0.3, 0, 0.25));
  grupo.add(crearCajaBorde(0.16, 0.32, 0.16, verdeKawaii, 0.38, 0.38, 0.06, 0.3, 0, -0.25));

  grupo.add(crearCajaBorde(0.82, 0.62, 0.68, verdeKawaii, 0, 0.88, 0.02));
  grupo.add(crearCajaBorde(0.18, 0.16, 0.16, verdeOscuro, -0.28, 1.24, 0.02, 0, 0, 0.22));
  grupo.add(crearCajaBorde(0.18, 0.16, 0.16, verdeOscuro, 0.28, 1.24, 0.02, 0, 0, -0.22));

  grupo.add(crearCajaBorde(0.06, 0.32, 0.06, verdeOscuro, -0.18, 1.34, 0.02, 0, 0, 0.25));
  grupo.add(crearCajaBorde(0.14, 0.14, 0.14, "#ffee00", -0.23, 1.5, 0.02));
  grupo.add(crearCajaBorde(0.06, 0.32, 0.06, verdeOscuro, 0.18, 1.34, 0.02, 0, 0, -0.25));
  grupo.add(crearCajaBorde(0.14, 0.14, 0.14, "#ffee00", 0.23, 1.5, 0.02));

  grupo.add(crearCajaBorde(0.14, 0.16, 0.06, "#111111", -0.22, 0.9, 0.36));
  grupo.add(crearCajaBorde(0.14, 0.16, 0.06, "#111111", 0.22, 0.9, 0.36));
  grupo.add(crearCajaBorde(0.16, 0.09, 0.06, rubor, -0.31, 0.78, 0.36));
  grupo.add(crearCajaBorde(0.16, 0.09, 0.06, rubor, 0.31, 0.78, 0.36));
  grupo.add(crearCajaBorde(0.14, 0.06, 0.06, "#111111", 0, 0.77, 0.36));

  grupo.position.set(x, 0, z);
  grupo.rotation.y = rotY;
  scene.add(grupo);
  registrarObstaculo(x, z, 1.0, 1.0);
  return grupo;
}

function crearPelucheVariado(tipo, x, z, rotY) {
  const g = new THREE.Group();

  if (tipo === "conejo") {
    g.add(crearCajaBorde(0.56, 0.52, 0.48, "#ffffff", 0, 0.32, 0));
    g.add(crearCajaBorde(0.54, 0.48, 0.48, "#ffffff", 0, 0.8, 0.04));
    g.add(crearCajaBorde(0.14, 0.44, 0.12, "#ffffff", -0.15, 1.22, 0.04));
    g.add(crearCajaBorde(0.14, 0.44, 0.12, "#ffffff", 0.15, 1.22, 0.04));
    g.add(crearCajaBorde(0.08, 0.28, 0.06, "#ff9ebb", -0.15, 1.22, 0.08));
    g.add(crearCajaBorde(0.08, 0.28, 0.06, "#ff9ebb", 0.15, 1.22, 0.08));
    g.add(crearCajaBorde(0.09, 0.09, 0.06, "#000", -0.14, 0.82, 0.29));
    g.add(crearCajaBorde(0.09, 0.09, 0.06, "#000", 0.14, 0.82, 0.29));
  } else if (tipo === "pinguino") {
    g.add(crearCajaBorde(0.58, 0.82, 0.52, "#1d2d44", 0, 0.45, 0));
    g.add(crearCajaBorde(0.4, 0.62, 0.14, "#ffffff", 0, 0.4, 0.22));
    g.add(crearCajaBorde(0.14, 0.42, 0.22, "#1d2d44", -0.35, 0.52, 0, 0, 0, 0.35));
    g.add(crearCajaBorde(0.14, 0.42, 0.22, "#1d2d44", 0.35, 0.52, 0, 0, 0, -0.35));
    g.add(crearCajaBorde(0.16, 0.1, 0.14, "#ff9e00", 0, 0.68, 0.31));
    g.add(crearCajaBorde(0.08, 0.08, 0.06, "#fff", -0.14, 0.78, 0.27));
    g.add(crearCajaBorde(0.08, 0.08, 0.06, "#fff", 0.14, 0.78, 0.27));
  } else if (tipo === "buey") {
    g.add(crearCajaBorde(0.68, 0.56, 0.62, "#8b5a2b", 0, 0.34, 0));
    g.add(crearCajaBorde(0.58, 0.5, 0.54, "#8b5a2b", 0, 0.82, 0.06));
    g.add(crearCajaBorde(0.1, 0.26, 0.1, "#f4e4c1", -0.24, 1.16, 0.06, 0, 0, 0.35));
    g.add(crearCajaBorde(0.1, 0.26, 0.1, "#f4e4c1", 0.24, 1.16, 0.06, 0, 0, -0.35));
    g.add(crearCajaBorde(0.42, 0.22, 0.14, "#d2a679", 0, 0.72, 0.34));
    g.add(crearCajaBorde(0.08, 0.08, 0.06, "#000", -0.16, 0.88, 0.34));
    g.add(crearCajaBorde(0.08, 0.08, 0.06, "#000", 0.16, 0.88, 0.34));
  } else if (tipo === "mapache") {
    g.add(crearCajaBorde(0.6, 0.54, 0.52, "#7d8597", 0, 0.33, 0));
    g.add(crearCajaBorde(0.58, 0.48, 0.5, "#7d8597", 0, 0.78, 0.04));
    g.add(crearCajaBorde(0.48, 0.14, 0.08, "#2b2d42", 0, 0.82, 0.3));
    g.add(crearCajaBorde(0.14, 0.14, 0.12, "#2b2d42", -0.22, 1.06, 0.04));
    g.add(crearCajaBorde(0.14, 0.14, 0.12, "#2b2d42", 0.22, 1.06, 0.04));
    g.add(crearCajaBorde(0.16, 0.16, 0.45, "#2b2d42", 0, 0.28, -0.42, 0.4));
  } else if (tipo === "carinosito") {
    g.add(crearCajaBorde(0.64, 0.6, 0.54, "#ff70a6", 0, 0.36, 0));
    g.add(crearCajaBorde(0.6, 0.52, 0.52, "#ff70a6", 0, 0.86, 0.02));
    g.add(crearCajaBorde(0.16, 0.16, 0.14, "#ff70a6", -0.24, 1.15, 0.02));
    g.add(crearCajaBorde(0.16, 0.16, 0.14, "#ff70a6", 0.24, 1.15, 0.02));
    g.add(crearCajaBorde(0.34, 0.1, 0.08, "#ff0000", 0, 0.46, 0.28));
    g.add(crearCajaBorde(0.34, 0.09, 0.08, "#ffee00", 0, 0.36, 0.28));
    g.add(crearCajaBorde(0.34, 0.09, 0.08, "#00bbf9", 0, 0.27, 0.28));
    g.add(crearCajaBorde(0.1, 0.1, 0.06, "#111", -0.15, 0.88, 0.29));
    g.add(crearCajaBorde(0.1, 0.1, 0.06, "#111", 0.15, 0.88, 0.29));
  } else if (tipo === "jengibre") {
    const galleta = "#c68642";
    g.add(crearCajaBorde(0.54, 0.64, 0.24, galleta, 0, 0.42, 0));
    g.add(crearCajaBorde(0.56, 0.52, 0.24, galleta, 0, 0.94, 0));
    g.add(crearCajaBorde(0.38, 0.16, 0.22, galleta, 0, 0.56, 0));
    g.add(crearCajaBorde(0.18, 0.34, 0.22, galleta, -0.16, 0.16, 0));
    g.add(crearCajaBorde(0.18, 0.34, 0.22, galleta, 0.16, 0.16, 0));
    g.add(crearCajaBorde(0.08, 0.08, 0.06, "#111", -0.14, 0.98, 0.14));
    g.add(crearCajaBorde(0.08, 0.08, 0.06, "#111", 0.14, 0.98, 0.14));
    g.add(crearCajaBorde(0.16, 0.07, 0.06, "#ff006e", 0, 0.82, 0.14));
    g.add(crearCajaBorde(0.08, 0.08, 0.08, "#39ff14", 0, 0.52, 0.14));
  } else if (tipo === "murcielaga") {
    const morado = "#9d4edd";
    g.add(crearCajaBorde(0.56, 0.56, 0.48, morado, 0, 0.34, 0));
    g.add(crearCajaBorde(0.56, 0.48, 0.48, morado, 0, 0.8, 0.02));
    g.add(crearCajaBorde(0.56, 0.34, 0.1, "#7b2cbf", -0.52, 0.46, -0.04, 0, 0, 0.2));
    g.add(crearCajaBorde(0.56, 0.34, 0.1, "#7b2cbf", 0.52, 0.46, -0.04, 0, 0, -0.2));
    g.add(crearCajaBorde(0.16, 0.26, 0.12, morado, -0.2, 1.14, 0.02, 0, 0, 0.25));
    g.add(crearCajaBorde(0.16, 0.26, 0.12, morado, 0.2, 1.14, 0.02, 0, 0, -0.25));
    g.add(crearCajaBorde(0.1, 0.1, 0.06, "#ffee00", -0.14, 0.84, 0.27));
    g.add(crearCajaBorde(0.1, 0.1, 0.06, "#ffee00", 0.14, 0.84, 0.27));
  } else if (tipo === "polar") {
    const blancoNieve = "#f8f9fa";
    g.add(crearCajaBorde(0.68, 0.62, 0.6, blancoNieve, 0, 0.38, 0));
    g.add(crearCajaBorde(0.6, 0.52, 0.56, blancoNieve, 0, 0.88, 0.05));
    g.add(crearCajaBorde(0.16, 0.16, 0.14, blancoNieve, -0.24, 1.16, 0.05));
    g.add(crearCajaBorde(0.16, 0.16, 0.14, blancoNieve, 0.24, 1.16, 0.05));
    g.add(crearCajaBorde(0.2, 0.14, 0.12, "#e9ecef", 0, 0.82, 0.34));
    g.add(crearCajaBorde(0.1, 0.08, 0.06, "#111", 0, 0.88, 0.41));
    g.add(crearCajaBorde(0.08, 0.08, 0.06, "#111", -0.16, 0.94, 0.34));
    g.add(crearCajaBorde(0.08, 0.08, 0.06, "#111", 0.16, 0.94, 0.34));
  } else if (tipo === "brontosaurio") {
    const gris = "#8d99ae";
    g.add(crearCajaBorde(0.68, 0.56, 0.95, gris, 0, 0.45, 0));
    g.add(crearCajaBorde(0.2, 0.42, 0.2, gris, -0.24, 0.21, 0.32));
    g.add(crearCajaBorde(0.2, 0.42, 0.2, gris, 0.24, 0.21, 0.32));
    g.add(crearCajaBorde(0.2, 0.42, 0.2, gris, -0.24, 0.21, -0.32));
    g.add(crearCajaBorde(0.2, 0.42, 0.2, gris, 0.24, 0.21, -0.32));
    g.add(crearCajaBorde(0.28, 0.68, 0.28, gris, 0, 0.86, 0.38, 0.32));
    g.add(crearCajaBorde(0.34, 0.24, 0.42, gris, 0, 1.2, 0.56));
    g.add(crearCajaBorde(0.24, 0.22, 0.72, gris, 0, 0.46, -0.72, -0.25));
  }

  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  scene.add(g);
  registrarObstaculo(x, z, 1.15, 1.15);
  return g;
}

const guardias = [
  crearPersonajeSnail("#39ff14", "#ff006e", -3.2, -5.5, 0.4),
  crearPersonajeSnail("#ffbe0b", "#8338ec", 3.5, -15, -0.6),
  crearPersonajeSnail("#00f5d4", "#ff5400", -3.5, -39, 0.5)
];

crearMesaUvasYSushi(0, 1.6, 0);
crearPodioConLibro(0, -34.6, NOTA_LIBRO_FINAL);

crearMaceta(-6.9,  4.9, "#ff006e", "#39ff14");
crearMaceta( 6.9,  4.9, "#ffbe0b", "#00f5d4");
crearMaceta(-6.9, -8.7, "#8338ec", "#39ff14");
crearMaceta( 6.9, -8.7, "#fb5607", "#00f5d4");

const pelucheTiburon = crearPelucheTiburon(5.3, 4.3, -Math.PI * 0.75);
const pelucheMarcianito = crearPelucheMarcianitoKawaii(-5.3, 4.3, Math.PI * 0.75);

crearPelucheVariado("conejo",       -5.6, -12.5,  2.35);
crearPelucheVariado("pinguino",      5.6, -12.5, -2.35);
crearPelucheVariado("buey",         -5.6, -23.5,  0.85);
crearPelucheVariado("mapache",       5.6, -23.5, -0.85);

crearPelucheVariado("carinosito",  -5.6, -30.5,  2.35);
crearPelucheVariado("jengibre",      5.6, -30.5, -2.35);
crearPelucheVariado("murcielaga",  -5.6, -41.5,  0.85);
crearPelucheVariado("polar",         5.6, -41.5, -0.85);
crearPelucheVariado("brontosaurio",-4.2, -36.0,  Math.PI / 2);
crearPelucheVariado("brontosaurio", 4.2, -36.0, -Math.PI / 2);

const estrellas = [];
for (let i = 0; i < 28; i++) {
  const estrella = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshBasicMaterial({ color: "#ffee00" })
  );
  const baseY = 2.6 + Math.random() * 1.8;
  estrella.position.set(
    (Math.random() - 0.5) * 11,
    baseY,
    -2 - Math.random() * 39
  );
  estrella.userData = { baseY };
  agregarBordeNegro(estrella);
  scene.add(estrella);
  estrellas.push(estrella);
}

// ==========================================
// 5. TRENECITO CON RIELES EN EL SEGUNDO CUARTO
// ==========================================
const CENTRO_TREN_X = 0;
const CENTRO_TREN_Z = -18;
const RX_TREN = 3.2;
const RZ_TREN = 3.4;

function puntoEnVia(u) {
  const ang = u * Math.PI * 2;
  return {
    x: CENTRO_TREN_X + Math.cos(ang) * RX_TREN,
    z: CENTRO_TREN_Z + Math.sin(ang) * RZ_TREN,
    ang
  };
}

const segmentosVia = 72;
for (let i = 0; i < segmentosVia; i++) {
  const u1 = i / segmentosVia;
  const u2 = (i + 1) / segmentosVia;
  const p1 = puntoEnVia(u1);
  const p2 = puntoEnVia(u2);
  const mx = (p1.x + p2.x) / 2;
  const mz = (p1.z + p2.z) / 2;
  const dx = p2.x - p1.x;
  const dz = p2.z - p1.z;
  const largo = Math.hypot(dx, dz) + 0.04;
  const yawVia = Math.atan2(dx, dz);

  const durmiente = crearCajaBorde(0.62, 0.04, 0.14, "#6f4518", mx, 0.03, mz, 0, yawVia, 0);
  scene.add(durmiente);

  const nx = -Math.sin(yawVia) * 0.18;
  const nz = Math.cos(yawVia) * 0.18;
  scene.add(crearCajaBorde(0.06, 0.06, largo, "#adb5bd", mx + nx, 0.06, mz + nz, 0, yawVia, 0));
  scene.add(crearCajaBorde(0.06, 0.06, largo, "#adb5bd", mx - nx, 0.06, mz - nz, 0, yawVia, 0));
}

const trenGrupo = new THREE.Group();
trenGrupo.add(crearCajaBorde(0.52, 0.42, 0.78, "#ff006e", 0, 0.31, 0.35));
trenGrupo.add(crearCajaBorde(0.46, 0.34, 0.36, "#ffbe0b", 0, 0.62, 0.18));
trenGrupo.add(crearCajaBorde(0.14, 0.24, 0.14, "#222222", 0, 0.64, 0.62));
trenGrupo.add(crearCajaBorde(0.5, 0.36, 0.64, "#00bbf9", 0, 0.28, -0.45));
trenGrupo.add(crearCajaBorde(0.36, 0.2, 0.44, "#39ff14", 0, 0.54, -0.45));
scene.add(trenGrupo);

let progresoTren = 0;
const bloqueColisionTren = { minX: 0, maxX: 0, minZ: 0, maxZ: 0 };

function actualizarPosicionTren(u) {
  const p = puntoEnVia(u);
  const pSig = puntoEnVia((u + 0.01) % 1);
  trenGrupo.position.set(p.x, 0.08, p.z);
  trenGrupo.rotation.y = Math.atan2(pSig.x - p.x, pSig.z - p.z);

  bloqueColisionTren.minX = p.x - 0.55;
  bloqueColisionTren.maxX = p.x + 0.55;
  bloqueColisionTren.minZ = p.z - 0.55;
  bloqueColisionTren.maxZ = p.z + 0.55;
}
actualizarPosicionTren(0);

// ==========================================
// 6. SONIDO DE "CHUU CHUU" SUAVE POR PROXIMIDAD Y PUERTAS
// ==========================================
let audioCtx = null;
let chuuGain = null;
let chuuOsc = null;
let chuuLfo = null;

function iniciarAudioTren() {
  if (audioCtx) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;

  audioCtx = new Ctx();
  chuuOsc = audioCtx.createOscillator();
  const filtro = audioCtx.createBiquadFilter();
  chuuGain = audioCtx.createGain();

  chuuLfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();

  chuuOsc.type = "triangle";
  chuuOsc.frequency.value = 145;

  filtro.type = "bandpass";
  filtro.frequency.value = 520;
  filtro.Q.value = 2.2;

  chuuLfo.type = "sine";
  chuuLfo.frequency.value = 3.2;
  lfoGain.gain.value = 0.014;

  chuuGain.gain.value = 0.0;

  chuuLfo.connect(lfoGain);
  lfoGain.connect(chuuGain.gain);

  chuuOsc.connect(filtro);
  filtro.connect(chuuGain);
  chuuGain.connect(audioCtx.destination);

  chuuOsc.start();
  chuuLfo.start();
}

function actualizarSonidoTren(camPos) {
  if (!chuuGain || !audioCtx) return;

  const dx = camPos.x - trenGrupo.position.x;
  const dz = camPos.z - trenGrupo.position.z;
  const dist = Math.hypot(dx, dz);

  const alcanceMax = 15.0;
  let nivel = Math.max(0, 1 - dist / alcanceMax);
  nivel = nivel * nivel * 0.032;

  const puertaPrincipalCerrada = !puertas.some(p => Math.abs(p.z - (-9.8)) < 0.5 && p.abierta);
  if (camPos.z > -9.8 && puertaPrincipalCerrada) {
    nivel *= 0.04;
  }

  chuuGain.gain.setTargetAtTime(nivel, audioCtx.currentTime, 0.08);
}

// ==========================================
// 7. PUERTAS DOBLES SIN PERILLAS, CUADROS Y CAMINOS
// ==========================================
const puertas = [];
const textureLoader = new THREE.TextureLoader();

function crearHojaPuerta(ancho, alto, xBisagra, y, z, lado, colorHoja) {
  const pivote = new THREE.Group();
  pivote.position.set(xBisagra, y, z);

  const grosorHoja = 0.22;
  const hoja = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, alto, grosorHoja),
    new THREE.MeshBasicMaterial({ color: colorHoja })
  );
  hoja.position.set(-lado * (ancho / 2), alto / 2, 0);
  agregarBordeNegro(hoja);

  const estadoPuerta = {
    pivote,
    z,
    abierta: false,
    anguloCerrado: 0,
    anguloAbierto: -lado * (Math.PI * 0.45)
  };

  pivote.add(hoja);
  scene.add(pivote);

  hoja.userData = { tipoInteractivo: "puerta", puerta: estadoPuerta };
  objetosInteractivos.push(hoja);
  puertas.push(estadoPuerta);

  return estadoPuerta;
}

crearHojaPuerta(2.42, 3.8, -2.45, 0, -9.8, -1, "#ff5400");
crearHojaPuerta(2.42, 3.8,  2.45, 0, -9.8,  1, "#ff5400");

crearHojaPuerta(2.18, 4.0, -2.20, 0, -25.0, -1, "#ff006e");
crearHojaPuerta(2.18, 4.0,  2.20, 0, -25.0,  1, "#00bbf9");

OBRAS.forEach((obra) => {
  const grupoCuadro = new THREE.Group();

  const marco = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.0, 0.16),
    new THREE.MeshBasicMaterial({ color: "#000000" })
  );
  grupoCuadro.add(marco);

  let materialLienzo = new THREE.MeshBasicMaterial({ color: obra.colorRespaldo });

  if (obra.tipo === "imagen") {
    textureLoader.load(
      obra.archivo,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        lienzo.material = new THREE.MeshBasicMaterial({ map: tex });
      },
      undefined,
      () => {}
    );
  } else if (obra.tipo === "video") {
    const vid = document.createElement("video");
    vid.src = obra.archivo;
    vid.crossOrigin = "anonymous";
    vid.loop = true;
    vid.muted = true;
    vid.playsInline = true;
    vid.play().catch(() => {});
    const vidTex = new THREE.VideoTexture(vid);
    vidTex.colorSpace = THREE.SRGBColorSpace;
    materialLienzo = new THREE.MeshBasicMaterial({ map: vidTex });
  }

  const lienzo = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.7), materialLienzo);
  lienzo.position.z = 0.09;
  lienzo.userData = { tipoInteractivo: "obra", obra };
  grupoCuadro.add(lienzo);

  grupoCuadro.position.set(...obra.pos);
  grupoCuadro.rotation.y = obra.rotY;
  scene.add(grupoCuadro);
  objetosInteractivos.push(lienzo);
});

const labelSala = document.getElementById("nombre-sala");
PUNTOS_CAMINO.forEach((punto) => {
  const anillo = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 24),
    new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide })
  );
  anillo.rotation.x = -Math.PI / 2;
  anillo.position.set(...punto.pos);
  anillo.userData = { tipoInteractivo: "camino", destino: punto.pos, sala: punto.sala };
  scene.add(anillo);
  objetosInteractivos.push(anillo);
});

// ==========================================
// 8. CONTROLES (MOUSE LIBRE SIN CLIC + MIRA CENTRAL)
// ==========================================
let yaw = 0;
let pitch = 0;
let destinoCamara = null;

function enJuegoActivo() {
  return (
    pantallaEntrada.classList.contains("oculto") &&
    modalObra.classList.contains("oculto")
  );
}

function solicitarBloqueoCursor() {
  if (!enJuegoActivo()) return;
  if (document.pointerLockElement !== renderer.domElement && renderer.domElement.requestPointerLock) {
    try {
      renderer.domElement.requestPointerLock();
    } catch (_) {}
  }
}

function liberarCursor() {
  if (document.pointerLockElement && document.exitPointerLock) {
    try {
      document.exitPointerLock();
    } catch (_) {}
  }
}

spanBesitos.textContent = totalBesitos;

document.querySelectorAll(".btn-si").forEach(btn => {
  btn.addEventListener("click", () => {
    totalBesitos += 1;
    localStorage.setItem(CLAVE_BESITOS, totalBesitos.toString());
    spanBesitos.textContent = totalBesitos;

    pantallaEntrada.classList.add("oculto");
    hud.classList.remove("oculto");

    iniciarAudioTren();
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    musica.play().then(() => {
      musicaActiva = true;
      btnMusica.textContent = "🔊 Música";
    }).catch(() => {
      btnMusica.textContent = "🔇 Sin audio";
    });

    solicitarBloqueoCursor();
  });
});

btnMusica.addEventListener("click", (e) => {
  e.stopPropagation();
  if (musicaActiva) {
    musica.pause();
    musicaActiva = false;
    btnMusica.textContent = "🔇 Música";
  } else {
    musica.play().catch(() => {});
    musicaActiva = true;
    btnMusica.textContent = "🔊 Música";
  }
});

let ultimoMouseX = window.innerWidth / 2;
let ultimoMouseY = window.innerHeight / 2;

window.addEventListener("mousemove", (e) => {
  ultimoMouseX = e.clientX;
  ultimoMouseY = e.clientY;
  if (!enJuegoActivo()) return;

  if (document.pointerLockElement === renderer.domElement) {
    yaw -= e.movementX * 0.0028;
    pitch = Math.max(-0.6, Math.min(0.6, pitch - e.movementY * 0.0028));
  } else {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    yaw = -nx * 1.4;
    pitch = Math.max(-0.6, Math.min(0.6, -ny * 0.55));
  }
});

const raycaster = new THREE.Raycaster();
const puntoRayo = new THREE.Vector2(0, 0);

function alternarPuertasCercanas() {
  if (puertas.length === 0) return;

  let puertaMasCercana = puertas[0];
  let menorDist = camera.position.distanceTo(puertas[0].pivote.position);

  for (const p of puertas) {
    const d = camera.position.distanceTo(p.pivote.position);
    if (d < menorDist) {
      menorDist = d;
      puertaMasCercana = p;
    }
  }

  if (menorDist < 14) {
    const nuevoEstado = !puertaMasCercana.abierta;
    puertas.forEach((p) => {
      if (Math.abs(p.z - puertaMasCercana.z) < 0.5) {
        p.abierta = nuevoEstado;
      }
    });
  }
}

function ejecutarInteraccionPorRayo(clientX, clientY) {
  if (document.pointerLockElement === renderer.domElement) {
    puntoRayo.set(0, 0);
  } else {
    puntoRayo.set(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );
  }

  raycaster.setFromCamera(puntoRayo, camera);
  const hits = raycaster.intersectObjects(objetosInteractivos, false);
  if (hits.length > 0) {
    const data = hits[0].object.userData;
    if (data.tipoInteractivo === "camino") {
      destinoCamara = new THREE.Vector3(data.destino[0], 1.8, data.destino[2]);
      labelSala.textContent = data.sala;
      return true;
    } else if (data.tipoInteractivo === "obra") {
      abrirModal(data.obra);
      return true;
    } else if (data.tipoInteractivo === "puerta" && data.puerta) {
      const nuevoEstado = !data.puerta.abierta;
      puertas.forEach((p) => {
        if (Math.abs(p.z - data.puerta.z) < 0.5) {
          p.abierta = nuevoEstado;
        }
      });
      return true;
    }
  }
  return false;
}

renderer.domElement.addEventListener("pointerdown", (e) => {
  if (!enJuegoActivo()) return;
  if (e.button !== 0) return;

  const interactuo = ejecutarInteraccionPorRayo(e.clientX, e.clientY);
  if (!interactuo && document.pointerLockElement !== renderer.domElement) {
    solicitarBloqueoCursor();
  }
});

const teclas = {};
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  teclas[k] = true;
  if (enJuegoActivo() && (k === "e" || k === "enter")) {
    const distLibro = Math.hypot(
      camera.position.x - posicionPodioLibro.x,
      camera.position.z - posicionPodioLibro.z
    );
    if (distLibro < 4.5) {
      abrirModal(NOTA_LIBRO_FINAL);
      return;
    }
    if (k === "e") {
      alternarPuertasCercanas();
    }
  }
});
window.addEventListener("keyup", (e) => {
  teclas[e.key.toLowerCase()] = false;
});

function abrirModal(obra) {
  liberarCursor();
  modalTitulo.textContent = obra.titulo;
  modalTexto.textContent = obra.texto;
  modalMedia.innerHTML = "";

  if (obra.tipo === "imagen") {
    const img = document.createElement("img");
    img.src = obra.archivo;
    img.onerror = () => (img.style.display = "none");
    modalMedia.appendChild(img);
  } else if (obra.tipo === "video") {
    const vid = document.createElement("video");
    vid.src = obra.archivo;
    vid.controls = true;
    vid.autoplay = true;
    modalMedia.appendChild(vid);
  }
  modalObra.classList.remove("oculto");
}

document.getElementById("cerrar-modal").addEventListener("click", () => {
  modalObra.classList.add("oculto");
  modalMedia.innerHTML = "";
  solicitarBloqueoCursor();
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ==========================================
// 9. BUCLE DE ANIMACIÓN, TREN Y COLISIONES SÓLIDAS
// ==========================================
const clock = new THREE.Clock();
const RADIO_JUGADOR = 0.55;

function resolverColisiones(pos) {
  const bloquesActivos = [...obstaculosSolidos, bloqueColisionTren];

  const umbral1Abierto = puertas.some(p => Math.abs(p.z - (-9.8)) < 0.5 && p.abierta);
  if (!umbral1Abierto) {
    bloquesActivos.push({
      minX: -2.45,
      maxX: 2.45,
      minZ: -10.05,
      maxZ: -9.55
    });
  }

  const umbral2Abierto = puertas.some(p => Math.abs(p.z - (-25.0)) < 0.5 && p.abierta);
  if (!umbral2Abierto) {
    bloquesActivos.push({
      minX: -2.2,
      maxX: 2.2,
      minZ: -25.25,
      maxZ: -24.75
    });
  }

  for (const b of bloquesActivos) {
    const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
    const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < RADIO_JUGADOR * RADIO_JUGADOR) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const overlap = RADIO_JUGADOR - dist;
        pos.x += (dx / dist) * overlap;
        pos.z += (dz / dist) * overlap;
      } else {
        pos.z += RADIO_JUGADOR;
      }
    }
  }
}

function animar() {
  requestAnimationFrame(animar);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  progresoTren = (progresoTren + dt * 0.085) % 1;
  actualizarPosicionTren(progresoTren);

  camera.rotation.order = "YXZ";
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;

  const vel = 0.12;
  const dirZ = Number(Boolean(teclas["s"] || teclas["arrowdown"])) - Number(Boolean(teclas["w"] || teclas["arrowup"]));
  const dirX = Number(Boolean(teclas["d"] || teclas["arrowright"])) - Number(Boolean(teclas["a"] || teclas["arrowleft"]));

  if (dirZ !== 0 || dirX !== 0) {
    destinoCamara = null;
    camera.position.x += (Math.sin(yaw) * dirZ + Math.cos(yaw) * dirX) * vel;
    camera.position.z += (Math.cos(yaw) * dirZ - Math.sin(yaw) * dirX) * vel;
  }

  if (destinoCamara) {
    camera.position.lerp(destinoCamara, 0.08);
    if (camera.position.distanceTo(destinoCamara) < 0.08) {
      destinoCamara = null;
    }
  }

  resolverColisiones(camera.position);
  actualizarSonidoTren(camera.position);

  puertas.forEach((p) => {
    const objetivo = p.abierta ? p.anguloAbierto : p.anguloCerrado;
    p.pivote.rotation.y += (objetivo - p.pivote.rotation.y) * 0.12;
  });

  pelucheTiburon.rotation.z = Math.sin(t * 2.2) * 0.04;
  pelucheMarcianito.rotation.z = Math.cos(t * 2.0) * 0.035;

  estrellas.forEach((e, i) => {
    e.rotation.y = t + i;
    e.position.y = e.userData.baseY + Math.sin(t * 2 + i) * 0.2;
  });

  guardias.forEach((g, i) => {
    g.position.y = Math.abs(Math.sin(t * 3 + i)) * 0.12;
  });

  renderer.render(scene, camera);
}

animar();
