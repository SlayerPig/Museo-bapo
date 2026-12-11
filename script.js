import * as THREE from 'three';

// ==========================================
// 1. CONFIGURACIÓN DE TUS OBRAS Y RECUERDOS
// ==========================================
// Cada cuadro va pegado exactamente a la cara de su pared para no flotar.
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

  // --- SALA 2: SALÓN DE RECUERDOS (x: -7..7, z: -25..-11) ---
  {
    titulo: "Video Especial #1",
    texto: "Este cuadro reproduce un video directo en la pared y también puedes verlo en grande aquí.",
    tipo: "video",
    archivo: "assets/videos/video1.mp4",
    colorRespaldo: "#8338ec",
    pos: [-6.45, 2.3, -18],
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
    titulo: "El Rincón Felis jeje",
    texto: "Llegaste al final del recorrido. Gracias por pagar el besito de entrada ❤️",
    tipo: "imagen",
    archivo: "assets/fotos/foto5.jpg",
    colorRespaldo: "#ff70a6",
    pos: [0, 2.3, -42.65],
    rotY: 0
  }
];

const PUNTOS_CAMINO = [
  { pos: [0, 0.06, 2], sala: "🌱 La Pradera Principal" },
  { pos: [0, 0.06, -4.5], sala: "🌱 La Pradera Principal" },
  { pos: [0, 0.06, -10.5], sala: "🚪 Pasillo Colorido" },
  { pos: [0, 0.06, -18], sala: "🎬 Salón de Recuerdos" },
  { pos: [0, 0.06, -27], sala: "🌈 Camino al Rincón" },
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
let musicaActiva = false;

spanBesitos.textContent = totalBesitos;

document.querySelectorAll(".btn-si").forEach(btn => {
  btn.addEventListener("click", () => {
    totalBesitos += 1;
    localStorage.setItem(CLAVE_BESITOS, totalBesitos.toString());
    spanBesitos.textContent = totalBesitos;

    pantallaEntrada.classList.add("oculto");
    hud.classList.remove("oculto");

    musica.play().then(() => {
      musicaActiva = true;
      btnMusica.textContent = "🔊 Música";
    }).catch(() => {
      btnMusica.textContent = "🔇 Sin audio";
    });
  });
});

btnMusica.addEventListener("click", () => {
  if (musicaActiva) {
    musica.pause();
    musicaActiva = false;
    btnMusica.textContent = "🔇 Música";
  } else {
    musica.play();
    musicaActiva = true;
    btnMusica.textContent = "🔊 Música";
  }
});

// ==========================================
// 3. ESCENA 3D, PAREDES COMPLETAS Y TECHO DE CRISTAL
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color("#1ea8ff");
scene.fog = new THREE.Fog("#1ea8ff", 32, 80);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 1.8, 3.5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Lista de obstáculos sólidos (AABB en XZ) para evitar atravesar paredes, puertas o muñecos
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

crearMuro(16.5, 4.5, 0.5, 0, 2.25, 6.0, "#00bbf9");       // Frontal
crearMuro(0.5, 4.5, 16.5, -8.0, 2.25, -2.0, "#ff006e");    // Izquierda
crearMuro(0.5, 4.5, 16.5, 8.0, 2.25, -2.0, "#8338ec");     // Derecha
crearMuro(5.5, 4.5, 0.5, -5.25, 2.25, -9.8, "#ffbe0b");    // Trasera izq (hueco -2.5..2.5)
crearMuro(5.5, 4.5, 0.5, 5.25, 2.25, -9.8, "#ffbe0b");     // Trasera der

// --- PASILLO / PUENTE 1 (z: -12.5..-8.5, x: -2.2..2.2) ---
const puente1 = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 0.4, 4.2),
  new THREE.MeshBasicMaterial({ color: "#ffbe0b" })
);
puente1.position.set(0, -0.16, -10.5); // Ligeramente elevado para evitar parpadeo con pisos
agregarBordeNegro(puente1);
scene.add(puente1);
crearMuro(0.4, 4.5, 4.2, -2.2, 2.25, -10.5, "#ff006e");
crearMuro(0.4, 4.5, 4.2, 2.2, 2.25, -10.5, "#00bbf9");

// --- ZONA 2: SALÓN DE RECUERDOS (x: -7..7, z: -25..-11) ---
const texMorado = crearTexturaAjedrez("#7b2cbf", "#1a0033");
texMorado.repeat.set(4, 4);
const pisoSala2 = new THREE.Mesh(
  new THREE.BoxGeometry(14, 0.4, 14),
  new THREE.MeshBasicMaterial({ map: texMorado })
);
pisoSala2.position.set(0, -0.2, -18);
agregarBordeNegro(pisoSala2);
scene.add(pisoSala2);

crearMuro(0.5, 5, 14.4, -7.0, 2.5, -18, "#ff9e00");        // Izquierda
crearMuro(0.5, 5, 14.4, 7.0, 2.5, -18, "#00f5d4");         // Derecha
crearMuro(4.8, 5, 0.5, -4.6, 2.5, -11.2, "#ff9e00");       // Frontal izq (hueco -2.2..2.2)
crearMuro(4.8, 5, 0.5, 4.6, 2.5, -11.2, "#00f5d4");        // Frontal der
crearMuro(4.8, 5, 0.5, -4.6, 2.5, -24.8, "#8338ec");       // Trasera izq (hueco -2.2..2.2)
crearMuro(4.8, 5, 0.5, 4.6, 2.5, -24.8, "#ffbe0b");        // Trasera der

// --- PASILLO / PUENTE 2 (z: -29..-24.5, x: -2.2..2.2) ---
const puente2 = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 0.4, 4.4),
  new THREE.MeshBasicMaterial({ color: "#ffbe0b" })
);
puente2.position.set(0, -0.16, -26.8);
agregarBordeNegro(puente2);
scene.add(puente2);
crearMuro(0.4, 5, 4.4, -2.2, 2.5, -26.8, "#8338ec");
crearMuro(0.4, 5, 4.4, 2.2, 2.5, -26.8, "#ffbe0b");

// --- ZONA 3: EL RINCÓN FELIS JEJE (x: -7..7, z: -43..-29) ---
const texFeliz = crearTexturaAjedrez("#ff70a6", "#ffbe0b");
texFeliz.repeat.set(4, 4);
const pisoSala3 = new THREE.Mesh(
  new THREE.BoxGeometry(14, 0.4, 14),
  new THREE.MeshBasicMaterial({ map: texFeliz })
);
pisoSala3.position.set(0, -0.2, -36);
agregarBordeNegro(pisoSala3);
scene.add(pisoSala3);

crearMuro(0.5, 5, 14.4, -7.0, 2.5, -36, "#ff70a6");        // Izquierda
crearMuro(0.5, 5, 14.4, 7.0, 2.5, -36, "#00f5d4");         // Derecha
crearMuro(4.8, 5, 0.5, -4.6, 2.5, -29.0, "#ff70a6");       // Frontal izq (hueco -2.2..2.2)
crearMuro(4.8, 5, 0.5, 4.6, 2.5, -29.0, "#00f5d4");        // Frontal der
crearMuro(14.4, 5, 0.5, 0, 2.5, -43.0, "#ffbe0b");         // Pared final del rincón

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
// 4. PERSONAJES TIPO SNAILCORE (SÓLIDOS) Y ESTRELLAS
// ==========================================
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

  // Colisión sólida para que no se atraviesen
  registrarObstaculo(x, z, 0.9, 0.9);
  return grupo;
}

const guardias = [
  crearPersonajeSnail("#39ff14", "#ff006e", -3.2, -5.5, 0.4),
  crearPersonajeSnail("#ffbe0b", "#8338ec", 3.5, -15, -0.6),
  crearPersonajeSnail("#00f5d4", "#ff5400", -3.5, -39, 0.5)
];

// Estrellas contenidas bajo el techo de cristal (y entre 1.5 y 4.6)
const estrellas = [];
for (let i = 0; i < 30; i++) {
  const estrella = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.35, 0),
    new THREE.MeshBasicMaterial({ color: "#ffee00" })
  );
  const baseY = 2.4 + Math.random() * 2.1;
  estrella.position.set(
    (Math.random() - 0.5) * 12,
    baseY,
    -2 - Math.random() * 39
  );
  estrella.userData = { baseY };
  agregarBordeNegro(estrella);
  scene.add(estrella);
  estrellas.push(estrella);
}

// ==========================================
// 5. PUERTAS CON PERILLA SOLIDARIA, CUADROS Y CAMINOS
// ==========================================
const objetosInteractivos = [];
const puertas = [];
const textureLoader = new THREE.TextureLoader();

function crearPuerta(ancho, alto, xBisagra, y, z, direccionGiro) {
  const pivote = new THREE.Group();
  pivote.position.set(xBisagra, y, z);

  const hoja = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, alto, 0.22),
    new THREE.MeshBasicMaterial({ color: "#ff5400" })
  );
  hoja.position.set(ancho / 2, alto / 2, 0);
  agregarBordeNegro(hoja);

  // Perilla hija directa de `hoja` a media altura para moverse siempre con ella
  const manija = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.32, 0.36),
    new THREE.MeshBasicMaterial({ color: "#ffee00" })
  );
  manija.position.set(ancho - 0.35, 0, 0);
  agregarBordeNegro(manija);
  hoja.add(manija);

  pivote.add(hoja);
  scene.add(pivote);

  const estadoPuerta = {
    pivote,
    z,
    abierta: false,
    anguloCerrado: 0,
    anguloAbierto: direccionGiro * (Math.PI * 0.55)
  };

  hoja.userData = { tipoInteractivo: "puerta", puerta: estadoPuerta };
  manija.userData = { tipoInteractivo: "puerta", puerta: estadoPuerta };
  objetosInteractivos.push(hoja, manija);
  puertas.push(estadoPuerta);

  return estadoPuerta;
}

crearPuerta(2.45, 3.8, -2.48, 0, -9.8, -1);
crearPuerta(2.45, 3.8, 2.48, 0, -9.8, 1);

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
// 6. CONTROLES, PUERTAS (CLIC / E) Y COLISIÓN BIDIRECCIONAL
// ==========================================
let yaw = 0;
let pitch = 0;
let arrastrando = false;
let prevX = 0;
let prevY = 0;
let movioMouse = false;
let destinoCamara = null;

const modalObra = document.getElementById("modal-obra");
const modalTitulo = document.getElementById("modal-titulo");
const modalMedia = document.getElementById("modal-media");
const modalTexto = document.getElementById("modal-texto");

function alternarPuertasCercanas() {
  puertas.forEach((p) => {
    const dist = camera.position.distanceTo(p.pivote.position);
    if (dist < 11) {
      p.abierta = !p.abierta;
    }
  });
}

window.addEventListener("pointerdown", (e) => {
  if (!pantallaEntrada.classList.contains("oculto")) return;
  if (!modalObra.classList.contains("oculto")) return;
  arrastrando = true;
  movioMouse = false;
  prevX = e.clientX;
  prevY = e.clientY;
});

window.addEventListener("pointermove", (e) => {
  if (!arrastrando) return;
  const dx = e.clientX - prevX;
  const dy = e.clientY - prevY;
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) movioMouse = true;
  yaw -= dx * 0.004;
  pitch = Math.max(-0.6, Math.min(0.6, pitch - dy * 0.004));
  prevX = e.clientX;
  prevY = e.clientY;
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

window.addEventListener("pointerup", (e) => {
  arrastrando = false;
  if (movioMouse) return;
  if (!pantallaEntrada.classList.contains("oculto")) return;
  if (!modalObra.classList.contains("oculto")) return;

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(objetosInteractivos);
  if (hits.length > 0) {
    const data = hits[0].object.userData;
    if (data.tipoInteractivo === "camino") {
      destinoCamara = new THREE.Vector3(data.destino[0], 1.8, data.destino[2]);
      labelSala.textContent = data.sala;
    } else if (data.tipoInteractivo === "obra") {
      abrirModal(data.obra);
    } else if (data.tipoInteractivo === "puerta") {
      data.puerta.abierta = !data.puerta.abierta;
    }
  }
});

const teclas = {};
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  teclas[k] = true;
  if (k === "e" && pantallaEntrada.classList.contains("oculto") && modalObra.classList.contains("oculto")) {
    alternarPuertasCercanas();
  }
});
window.addEventListener("keyup", (e) => {
  teclas[e.key.toLowerCase()] = false;
});

function abrirModal(obra) {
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
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ==========================================
// 7. BUCLE DE ANIMACIÓN Y COLISIONES SÓLIDAS
// ==========================================
const clock = new THREE.Clock();
const RADIO_JUGADOR = 0.55;

function resolverColisiones(pos) {
  const bloquesActivos = [...obstaculosSolidos];

  // Si las puertas están cerradas, bloquean el hueco de z = -9.8 (x entre -2.5 y 2.5)
  const algunaPuertaAbierta = puertas.some(p => p.abierta);
  if (!algunaPuertaAbierta) {
    bloquesActivos.push({
      minX: -2.5,
      maxX: 2.5,
      minZ: -10.05,
      maxZ: -9.55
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
  const t = clock.getElapsedTime();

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

  puertas.forEach((p) => {
    const objetivo = p.abierta ? p.anguloAbierto : p.anguloCerrado;
    p.pivote.rotation.y += (objetivo - p.pivote.rotation.y) * 0.1;
  });

  estrellas.forEach((e, i) => {
    e.rotation.y = t + i;
    e.position.y = e.userData.baseY + Math.sin(t * 2 + i) * 0.25;
  });

  guardias.forEach((g, i) => {
    g.position.y = Math.abs(Math.sin(t * 3 + i)) * 0.12;
  });

  renderer.render(scene, camera);
}

animar();
