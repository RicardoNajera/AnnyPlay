const API = 'https://desktop-ba3jcrh.tailb9a9b1.ts.net';
const TMDB_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI3ZDMwZTZhNzdmMjI4MWQxMDUxNzhmMjA4OTMzOTU3NiIsIm5iZiI6MTc0NzE4NzI1Ny41OTYsInN1YiI6IjY4MjNmNjM5ZTJjNmUwZmJlNGFkOWMwOSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.cQ14KEFSWN3Rli3nTka7TyymIo5Tfy22kRLd6g05yAM';
const TMDB_API = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p/w500';
const TMDB_IMG_CHICO = 'https://image.tmdb.org/t/p/w185';
const tmdbCache = new Map();

function norm(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function tmdbGet(ruta, params) {
  const u = new URL(TMDB_API + ruta);
  const p = params || {};
  const idioma = p.language || 'es-MX';
  Object.keys(p).forEach(function (k) { if (k !== 'language') u.searchParams.set(k, p[k]); });
  u.searchParams.set('language', idioma);
  return fetch(u.toString(), {
    headers: { Authorization: 'Bearer ' + TMDB_TOKEN, accept: 'application/json' }
  }).then(function (r) { return r.ok ? r.json() : null; });
}

const SECCIONES = [
  { id: 'tv', nombre: 'TV' },
  { id: 'peliculas', nombre: 'Películas' },
  { id: 'series', nombre: 'Series' },
  { id: 'karaoke', nombre: 'Karaoke' },
  { id: 'adultos', nombre: 'Adultos' }
];

const FILTROS = [
  { id: 'todo', nombre: 'Todo' },
  { id: 'peliculas', nombre: 'Películas' },
  { id: 'series', nombre: 'Series' },
  { id: 'tv', nombre: 'TV' }
];

const $ = (s) => document.querySelector(s);

const ICO = {
  play: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5v13l11-6.5z"/></svg>',
  pausa: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M9 5v14M15 5v14"/></svg>',
  sonido: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M14.8 9.2a4 4 0 0 1 0 5.6"/><path d="M17.4 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>',
  mudo: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>',
  cerrar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ampliar: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  compartir: '<svg viewBox="0 0 1024 1024" width="19" height="19"><path fill="currentColor" d="M696.106667 136.746667a36.266667 36.266667 0 1 0-26.88 67.370666c43.178667 17.237333 84.949333 48.042667 116.864 75.904l0.896 0.768c-79.573333 15.914667-147.242667 43.008-201.002667 81.877334-70.314667 50.858667-115.029333 120.704-130.986667 206.72a36.266667 36.266667 0 1 0 71.296 13.226666c12.544-67.498667 46.805333-121.130667 102.186667-161.194666 56.192-40.618667 135.765333-68.394667 239.530667-79.616a36.266667 36.266667 0 0 0 23.466666-59.904l-0.128-0.128-0.256-0.298667-0.853333-0.981333a560.853333 560.853333 0 0 0-14.762667-15.744 718.378667 718.378667 0 0 0-41.685333-39.381334c-34.474667-30.08-83.456-66.986667-137.685333-88.618666z"/><path fill="currentColor" d="M206.933333 341.333333A134.4 134.4 0 0 1 341.333333 206.933333h85.333334a36.266667 36.266667 0 0 0 0-72.533333H341.333333A206.933333 206.933333 0 0 0 134.4 341.333333v341.333334A206.933333 206.933333 0 0 0 341.333333 889.6h341.333334A206.933333 206.933333 0 0 0 889.6 682.666667v-149.333334a36.266667 36.266667 0 0 0-72.533333 0V682.666667A134.4 134.4 0 0 1 682.666667 817.066667H341.333333A134.4 134.4 0 0 1 206.933333 682.666667V341.333333z"/></svg>'
};

const estado = {
  vistaBuscar: false,
  filtro: 'todo',
  texto: '',
  resultados: [],
  respaldo: null,
  sello: 0,
  timerIA: null,
  controlIA: null,
  fichaToken: 0,
  hls: null,
  ts: null,
  urlActual: '',
  media: null,
  flujo: null,
  trozos: [],
  limiteVoz: null,
  enviarAlParar: false,
  asistente: null,
  contextoVoz: null,
  vigilanciaVoz: null,
  vozSello: 0,
  generoVoz: '',
  seccionActual: 'tv',
  vistaGeneral: false,
  paqSecciones: null,
  paqTs: 0,
  paqObs: null,
  paqGen: 0,
  paqItems: [],
  heroTimer: null,
  heroSwiped: false,
  carruselRaf: null,
  carruselDir: 1,
  metaVideo: null,
  ultimoReporte: 0,
  caratulaActual: ''
};

function escapar(t) {
  return String(t == null ? '' : t)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function placeholder(titulo) {
  const letra = escapar(String(titulo || '?').trim().charAt(0).toUpperCase() || '#');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450">' +
    '<rect width="300" height="450" fill="#151b26"/>' +
    '<text x="150" y="252" font-family="Arial" font-size="96" font-weight="700" fill="#2c3a4e" text-anchor="middle">' + letra + '</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

let popEnCurso = false;
let permitirSalida = false;

function empujarEstado(obj) {
  if (popEnCurso) return;
  try { history.pushState(obj, ''); } catch (e) {}
}

function preguntarSalir() {
  const m = $('#salirModal');
  if (m) m.hidden = false;
}

function retroceder(vista, fallback) {
  if (popEnCurso) return;
  const st = history.state;
  if (st && st.vista && st.vista !== 'inicio' && (!vista || st.vista === vista)) {
    history.back();
  } else if (fallback) {
    fallback();
  }
}

function irA(st) {
  popEnCurso = true;
  try {
    const v = st && st.vista;
    const pl = $('#player');
    if (pl && !pl.hidden) cerrarPlayer(true);
    const det = $('#detalle');
    if (v !== 'ficha' && det && !det.hidden) cerrarDetalle(true);
    const vb = $('#vistaBuscar');
    if (v === 'buscar') {
      abrirBuscar(true);
    } else {
      if (vb && !vb.hidden) cerrarBuscar(true);
      if (v === 'categoria' && st.seccion) {
        const sec = SECCIONES.find(function (s) { return s.id === st.seccion; }) || SECCIONES[0];
        $('#vistaSeccion').hidden = false;
        document.querySelectorAll('.tab').forEach(function (b) { b.classList.toggle('activo', b.dataset.seccion === st.seccion); });
        estado.seccionActual = st.seccion;
        const tt = $('#seccionTitulo'); if (tt) tt.textContent = sec.nombre;
        verCategoriaSeccion(st.seccion, { id: st.catId, nombre: st.catNombre || st.catId }, true);
      } else if (v === 'seccion' && st.seccion) {
        abrirSeccion(st.seccion, true);
      } else if (v === 'ficha') {
        /* ficha abierta */
      } else {
        if ($('#vistaSeccion').hidden) { $('#vistaBuscar').hidden = true; $('#vistaSeccion').hidden = false; }
        if (estado.paq) verCategoriasSeccion(estado.seccionActual || 'tv');
      }
    }
  } finally {
    setTimeout(function () { popEnCurso = false; }, 40);
  }
}

function tiposDeSeccionGeneral(sec) {
  if (sec === 'peliculas') return ['pelicula'];
  if (sec === 'series') return ['serie'];
  if (sec === 'tv' || sec === 'tv_en_vivo') return ['tv'];
  return ['pelicula', 'serie', 'tv'];
}

function pintarTabs() {
  const cont = $('#tabs');
  cont.innerHTML = SECCIONES.map(function (s) {
    return '<button class="tab" data-seccion="' + s.id + '">' + s.nombre + '</button>';
  }).join('');
  cont.querySelectorAll('.tab').forEach(function (b) {
    b.addEventListener('click', function () { abrirSeccion(b.dataset.seccion); });
  });
}

function pintarFiltros() {
  const cont = $('#filtros');
  cont.innerHTML = FILTROS.map(function (f) {
    return '<button class="chip' + (f.id === estado.filtro ? ' activo' : '') + '" data-filtro="' + f.id + '">' + f.nombre + '</button>';
  }).join('');
  cont.querySelectorAll('.chip').forEach(function (b) {
    b.addEventListener('click', function () {
      estado.filtro = b.dataset.filtro;
      pintarFiltros();
      ejecutarBusqueda(true);
    });
  });
}

function abrirSeccion(id, sinHist) {
  const sec = SECCIONES.find(function (s) { return s.id === id; }) || SECCIONES[0];
  const vistaP = $('#vistaSeccion');
  if (!estado.vistaBuscar && vistaP && !vistaP.hidden && estado.seccionActual === sec.id && estado.vistaGeneral) {
    document.querySelectorAll('.tab').forEach(function (b) { b.classList.toggle('activo', b.dataset.seccion === sec.id); });
    return;
  }
  if (!sinHist) empujarEstado({ vista: 'seccion', seccion: id });
  estado.vistaBuscar = false;
  $('#vistaBuscar').hidden = true;
  $('#vistaSeccion').hidden = false;
  document.querySelectorAll('.tab').forEach(function (b) {
    b.classList.toggle('activo', b.dataset.seccion === id);
  });
  estado.seccionActual = sec.id;
  const tituloSeccion = $('#seccionTitulo');
  if (tituloSeccion) tituloSeccion.textContent = sec.nombre;
  verCategoriasSeccion(sec.id);
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString('es');
}

function ajustarEscalaHorizontal() {
  const v = $('#vistaSeccion');
  if (!v) return;
  v.style.zoom = '';
  v.style.width = '';
  v.style.maxWidth = '';
}

function cortarPaquete() {
  if (estado.paqObs) { try { estado.paqObs.disconnect(); } catch (e) {} estado.paqObs = null; }
  if (estado.heroTimer) { clearInterval(estado.heroTimer); estado.heroTimer = null; }
  if (estado.carruselRaf) { cancelAnimationFrame(estado.carruselRaf); estado.carruselRaf = null; }
  estado.paqGen = (estado.paqGen || 0) + 1;
  estado.paq = null;
}

function seccionesPaquete() {
  const ahora = Date.now();
  if (estado.paqSecciones && (ahora - estado.paqTs) < 300000) return Promise.resolve(estado.paqSecciones);
  if (estado.paqSeccionesPromesa) return estado.paqSeccionesPromesa;
  estado.paqSeccionesPromesa = fetch(API + '/paquete/secciones', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      estado.paqSecciones = d;
      estado.paqTs = ahora;
      estado.paqSeccionesPromesa = null;
      return d;
    }).catch(function (e) { estado.paqSeccionesPromesa = null; throw e; });
  return estado.paqSeccionesPromesa;
}

function imagenPaquete(src, texto) {
  const img = document.createElement('img');
  img.loading = 'lazy';
  img.decoding = 'async';
  img.alt = texto || '';
  img.addEventListener('error', function () {
    if (img.dataset.fb) return;
    img.dataset.fb = '1';
    img.src = placeholder(texto || '');
  });
  img.src = src || placeholder(texto || '');
  return img;
}

function tarjetaCategoria(cat, onTap) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'carrusel-item';
  const nombre = cat.nombre || cat.id || '';
  b.appendChild(imagenPaquete(cat.caratula, nombre));
  const t = document.createElement('span');
  t.className = 'carrusel-nombre';
  t.textContent = nombre;
  b.appendChild(t);
  b.addEventListener('click', function () { onTap(cat); });
  return b;
}

function tarjetaTile(cat, onTap) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'cat-tile';
  const nombre = cat.nombre || cat.id || '';
  b.appendChild(imagenPaquete(cat.caratula, nombre));
  const t = document.createElement('span');
  t.className = 'cat-tile-nombre';
  t.textContent = nombre;
  b.appendChild(t);
  b.addEventListener('click', function () { onTap(cat); });
  return b;
}

function tarjetaTv(cat, onTap) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tv-card';
  const nombre = cat.nombre || cat.id || '';
  const fondo = document.createElement('span');
  fondo.className = 'tv-fondo';
  fondo.style.backgroundImage = 'url("' + (cat.caratula || placeholder(nombre)) + '")';
  b.appendChild(fondo);
  const velo = document.createElement('span');
  velo.className = 'tv-velo';
  b.appendChild(velo);
  const vivo = document.createElement('span');
  vivo.className = 'tv-vivo';
  vivo.innerHTML = '<i></i>En vivo';
  b.appendChild(vivo);
  const logo = imagenPaquete(cat.caratula, nombre);
  logo.className = 'tv-logo';
  b.appendChild(logo);
  const t = document.createElement('span');
  t.className = 'tv-nombre';
  t.textContent = nombre;
  b.appendChild(t);
  b.addEventListener('click', function () { onTap(cat); });
  return b;
}

function verCategoriasSeccion(seccion) {
  estado.vistaGeneral = true;
  cortarPaquete();
  const vista = $('#vistaSeccion');
  if (vista) vista.classList.toggle('tv-modo', seccion === 'tv');
  const cab = $('#catCabecera'); if (cab) cab.hidden = true;
  const catGrid = $('#seccionCategorias');
  const carrusel = $('#seccionCarrusel');
  const pista = $('#seccionCarruselPista');
  const hero = $('#seccionHero');
  const itemsGrid = $('#seccionItems');
  const sent = $('#seccionSentinel');
  if (itemsGrid) { itemsGrid.innerHTML = ''; itemsGrid.hidden = true; itemsGrid.classList.remove('tv-canales'); }
  if (catGrid) { catGrid.innerHTML = ''; catGrid.hidden = true; }
  if (pista) pista.innerHTML = '';
  if (carrusel) carrusel.hidden = true;
  if (hero) hero.hidden = true;
  if (sent) sent.hidden = true;
  estado.paqItems = [];
  if (estado.vistaBuscar) return;
  restaurarFilasSeccion(seccion);
  pintarContinuar();
  pintarRecomendadas();
  pintarGuardados();
  if (estado.paqSecciones && (Date.now() - estado.paqTs) < 300000) {
    aplicarCategoriasSeccion(seccion, estado.paqSecciones);
    return;
  }
  mostrarEsqueletoCategorias(seccion);
  seccionesPaquete().then(function (d) {
    if (estado.seccionActual !== seccion || estado.vistaBuscar) return;
    aplicarCategoriasSeccion(seccion, d);
  }).catch(function () { quitarEsqueletoCategorias(); });
}

function aplicarCategoriasSeccion(seccion, d) {
  quitarEsqueletoCategorias();
  const catGrid = $('#seccionCategorias');
  const carrusel = $('#seccionCarrusel');
  const hero = $('#seccionHero');
  const pista = $('#seccionCarruselPista');
    const sec = (d.secciones || []).find(function (s) { return s.seccion === seccion; });
    const cats = sec ? (sec.categorias || []) : [];
    if (!cats.length) return;
    const abrir = function (c) { verCategoriaSeccion(seccion, c); };

    const heroBtn = $('#seccionHeroBtn');
    const heroFondo = $('#seccionHeroFondo');
    const heroLogo = $('#seccionHeroLogo');
    const heroNombre = $('#seccionHeroNombre');
    const heroPuntos = $('#seccionHeroPuntos');
    if (hero && heroBtn && heroFondo && heroLogo && heroNombre) {
      const conArte = cats.filter(function (c) { return c.caratula; });
      const lista = (conArte.length ? conArte : cats).slice(0, 6);
      const totalHero = lista.length;
      let hIdx = 0;
      if (heroPuntos) {
        heroPuntos.innerHTML = '';
        lista.forEach(function () {
          const punto = document.createElement('i');
          heroPuntos.appendChild(punto);
        });
      }
      const pintarHero = function () {
        if (!totalHero) return;
        const pos = ((hIdx % totalHero) + totalHero) % totalHero;
        const c = lista[pos];
        const nombre = c.nombre || c.id || '';
        heroFondo.onerror = function () { heroFondo.onerror = null; heroFondo.src = placeholder(''); };
        heroLogo.onerror = function () { heroLogo.onerror = null; heroLogo.src = placeholder(nombre); };
        heroFondo.src = c.caratula || placeholder('');
        heroLogo.src = c.caratula || placeholder(nombre);
        heroNombre.textContent = nombre;
        heroBtn.dataset.cat = c.id;
        if (heroPuntos) {
          const puntos = heroPuntos.children;
          for (let i = 0; i < puntos.length; i++) {
            puntos[i].classList.toggle('on', i === pos);
          }
        }
      };
      const programarHero = function () {
        if (estado.heroTimer) { clearInterval(estado.heroTimer); estado.heroTimer = null; }
        if (totalHero < 2) return;
        estado.heroTimer = setInterval(function () {
          if (estado.seccionActual !== seccion || estado.vistaBuscar || hero.hidden) return;
          irHero(1, true);
        }, 4200);
      };
      const irHero = function (delta, automatico) {
        if (totalHero < 2) return;
        hIdx = hIdx + delta;
        heroBtn.classList.add('cambiando');
        setTimeout(function () {
          pintarHero();
          heroBtn.classList.remove('cambiando');
        }, 220);
        if (!automatico) programarHero();
      };
      pintarHero();
      hero.hidden = false;
      estado.heroSwiped = false;
      heroBtn.onclick = function () {
        if (estado.heroSwiped) { estado.heroSwiped = false; return; }
        const id = heroBtn.dataset.cat;
        const c = cats.find(function (x) { return x.id === id; });
        if (c) verCategoriaSeccion(seccion, c);
      };
      let heroX = null;
      let heroY = null;
      heroBtn.onpointerdown = function (ev) {
        heroX = ev.clientX;
        heroY = ev.clientY;
        estado.heroSwiped = false;
      };
      heroBtn.onpointermove = function (ev) {
        if (heroX === null) return;
        if (Math.abs(ev.clientX - heroX) > 36 && Math.abs(ev.clientX - heroX) > Math.abs(ev.clientY - heroY)) {
          estado.heroSwiped = true;
        }
      };
      const soltarHero = function (ev) {
        if (heroX === null) return;
        const dx = ev.clientX - heroX;
        const dy = ev.clientY - heroY;
        heroX = null;
        heroY = null;
        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
          estado.heroSwiped = true;
          irHero(dx < 0 ? 1 : -1, false);
        }
      };
      heroBtn.onpointerup = soltarHero;
      heroBtn.onpointercancel = function () { heroX = null; heroY = null; };
      programarHero();
    }

    if (carrusel && pista && seccion !== 'tv') {
      const destacadas = cats.slice(0, 18);
      const fragC = document.createDocumentFragment();
      destacadas.forEach(function (c) { fragC.appendChild(tarjetaCategoria(c, abrir)); });
      pista.innerHTML = '';
      pista.appendChild(fragC);
      carrusel.hidden = false;
      iniciarCarrusel(carrusel);
    }

    if (catGrid) {
      const esTv = seccion === 'tv';
      catGrid.classList.toggle('tv-grid', esTv);
      const fragG = document.createDocumentFragment();
      cats.forEach(function (c) {
        fragG.appendChild(esTv ? tarjetaTv(c, abrir) : tarjetaTile(c, abrir));
      });
      catGrid.innerHTML = '';
      catGrid.appendChild(fragG);
      catGrid.hidden = false;
    }
  if (catGrid && !catGrid.hidden) { catGrid.classList.remove('aparecer'); void catGrid.offsetWidth; catGrid.classList.add('aparecer'); }
  if (hero && !hero.hidden) { hero.classList.remove('aparecer'); void hero.offsetWidth; hero.classList.add('aparecer'); }
}

function iniciarCarrusel(caja) {
  const pista = caja.firstElementChild;
  if (!pista) return;
  if (estado.carruselRaf) { cancelAnimationFrame(estado.carruselRaf); estado.carruselRaf = null; }
  const AUTO_PX = 18;
  let dist = 0;
  let dur = 0;
  let movido = false;
  let arrastrando = false;
  let x0 = 0;
  let px0 = 0;
  let dirUlt = 1;
  let ultimaMuestra = -1;
  const leerPx = function () {
    let px = 0;
    try {
      const m = getComputedStyle(pista).transform;
      if (m && m.indexOf('matrix3d') === 0) px = -parseFloat(m.slice(m.indexOf('(') + 1, -1).split(',')[12]) || 0;
      else if (m && m.indexOf('matrix') === 0) px = -parseFloat(m.slice(m.indexOf('(') + 1, -1).split(',')[4]) || 0;
    } catch (e) {}
    return px;
  };
  if (estado.carruselMuestreo) { clearInterval(estado.carruselMuestreo); estado.carruselMuestreo = null; }
  estado.carruselMuestreo = setInterval(function () {
    if (!pista.isConnected || document.hidden) return;
    const px = leerPx();
    if (ultimaMuestra >= 0 && Math.abs(px - ultimaMuestra) > 0.4) dirUlt = px > ultimaMuestra ? 1 : -1;
    ultimaMuestra = px;
  }, 300);
  const reanudarEn = function (px, dir) {
    const d = dir || dirUlt || 1;
    const p = dist > 0 ? Math.max(0, Math.min(1, px / dist)) : 0;
    pista.style.transform = '';
    pista.style.animation = 'none';
    void pista.offsetWidth;
    pista.style.animation = '';
    if (dist > 0 && dur > 0) {
      pista.style.animationDelay = '-' + (d >= 0 ? p * dur : (2 - p) * dur).toFixed(3) + 's';
      dirUlt = d;
      ultimaMuestra = p * dist;
    }
  };
  caja.onpointerdown = function (ev) {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    px0 = leerPx();
    x0 = ev.clientX;
    arrastrando = true;
    movido = false;
    pista.style.animation = 'none';
    pista.style.transform = 'translate3d(' + (-px0).toFixed(2) + 'px,0,0)';
  };
  caja.onpointermove = function (ev) {
    if (!arrastrando) return;
    const dx = ev.clientX - x0;
    if (!movido && Math.abs(dx) < 5) return;
    if (!movido) {
      movido = true;
      try { caja.setPointerCapture(ev.pointerId); } catch (e) {}
      caja.classList.add('arrastrando');
    }
    if (ev.cancelable) ev.preventDefault();
    const px = Math.max(0, Math.min(dist, px0 - dx));
    pista.style.transform = 'translate3d(' + (-px).toFixed(2) + 'px,0,0)';
  };
  caja.onpointerup = function (ev) {
    if (!arrastrando) return;
    arrastrando = false;
    caja.classList.remove('arrastrando');
    try { caja.releasePointerCapture(ev.pointerId); } catch (e) {}
    const dx = movido ? (ev.clientX - x0) : 0;
    const px = movido ? Math.max(0, Math.min(dist, px0 - dx)) : px0;
    const dir = (movido && Math.abs(px - px0) > 0.5) ? (px > px0 ? 1 : -1) : dirUlt;
    if (movido) setTimeout(function () { movido = false; }, 80);
    reanudarEn(px, dir);
  };
  caja.onpointercancel = function () {
    if (!arrastrando) return;
    arrastrando = false;
    caja.classList.remove('arrastrando');
    movido = false;
    reanudarEn(px0, dirUlt);
  };
  caja.onwheel = function (ev) {
    if (Math.abs(ev.deltaX) <= Math.abs(ev.deltaY)) return;
    const px = Math.max(0, Math.min(dist, leerPx() + ev.deltaX));
    reanudarEn(px, ev.deltaX > 0 ? 1 : -1);
  };
  if (estado.carruselClickFn) caja.removeEventListener('click', estado.carruselClickFn, true);
  estado.carruselClickFn = function (ev) {
    if (movido) { ev.preventDefault(); ev.stopPropagation(); movido = false; }
  };
  caja.addEventListener('click', estado.carruselClickFn, true);
  const hijos = pista.children;
  const n = hijos.length;
  if (n > 0) {
    const fin = hijos[n - 1].offsetLeft + hijos[n - 1].offsetWidth;
    const der = Math.max(0, pista.offsetWidth - fin);
    dist = fin + der - caja.clientWidth;
  }
  pista.classList.remove('auto');
  pista.style.animation = '';
  pista.style.animationDelay = '';
  pista.style.transform = '';
  void pista.offsetWidth;
  if (dist > 8) {
    dur = Math.max(18, dist / AUTO_PX);
    pista.style.setProperty('--carrusel-avance', dist.toFixed(2) + 'px');
    pista.style.setProperty('--carrusel-dur', dur.toFixed(2) + 's');
    pista.classList.add('auto');
  } else {
    dist = 0;
    dur = 0;
  }
  caja.classList.remove('carrusel-pausa');
}

const PAQ_CACHE = new Map();

function mostrarEsqueletoCategorias(seccion) {
  const catGrid = $('#seccionCategorias');
  if (!catGrid || seccion === 'tv') return;
  let html = '';
  for (let i = 0; i < 8; i++) html += '<div class="cat-tile esqueleto"><span class="esq-cuadro"></span><span class="esq-linea"></span></div>';
  catGrid.innerHTML = html;
  catGrid.hidden = false;
}

function quitarEsqueletoCategorias() {
  const catGrid = $('#seccionCategorias');
  if (!catGrid) return;
  catGrid.querySelectorAll('.esqueleto').forEach(function (e) { e.remove(); });
}

function mostrarEsqueletoItems(esTvLista) {
  const grid = $('#seccionItems');
  if (!grid) return;
  let html = '';
  if (esTvLista) {
    for (let i = 0; i < 8; i++) html += '<div class="tv-canal esqueleto"><span class="tvc-ico esq-cuadro"></span><span class="tvc-txt"><span class="esq-linea"></span><span class="esq-linea corta"></span></span></div>';
  } else {
    for (let i = 0; i < 12; i++) html += '<div class="card esqueleto"><span class="card-poster esq-cuadro"></span><span class="esq-linea"></span></div>';
  }
  grid.innerHTML = html;
}

function quitarEsqueletoItems() {
  const grid = $('#seccionItems');
  if (!grid) return;
  if (grid.querySelector('.esqueleto')) grid.innerHTML = '';
}

let GUARDADOS_URLS = {};

function alternarGuardadoItem(it, tipo, btn) {
  if (!window.ApCuenta || !window.ApCuenta.toggleLista) return;
  let url = it.stream_url || it.url || '';
  if (!url && (tipo === 'serie' || Array.isArray(it.temporadas))) url = 'serie:' + (it.titulo || '');
  if (!url) return;
  const meta = { url: url, titulo: it.titulo || '', caratula: it.caratula || '', tipo: tipo };
  if (btn) btn.classList.toggle('on');
  window.ApCuenta.toggleLista(meta, 'ver_despues').then(function (r) {
    const act = !!(r && r.activo);
    if (act) GUARDADOS_URLS[url] = true; else delete GUARDADOS_URLS[url];
    if (btn) btn.classList.toggle('on', act);
    pintarGuardados();
    pintarContinuar();
  }).catch(function () {
    if (btn) btn.classList.toggle('on');
  });
}

function resolverUrlBusqueda(item) {
  if (item.stream_url || item.url) return Promise.resolve({ url: item.stream_url || item.url, tipo: item.tipo || tipoPorCategoria(item.categoria), caratula: item.caratula || '', titulo: item.titulo || '' });
  if (!item.ruta_json) return Promise.resolve(null);
  const archivo = String(item.ruta_json).split('/').pop();
  const url = API + '/ficha/' + encodeURIComponent(item.categoria || 'peliculas') + '/' + encodeURIComponent(archivo) +
    (item.indice ? '?indice=' + item.indice : '');
  return fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (datos) {
    const norm = normalizarFicha(datos);
    const tipoCat = tipoPorCategoria(item.categoria);
    if (norm.temporadas) {
      return { url: 'serie:' + (norm.titulo || item.titulo || ''), tipo: 'serie', caratula: norm.caratula || item.caratula || '', titulo: norm.titulo || item.titulo || '' };
    }
    return { url: norm.url || '', tipo: tipoCat, caratula: norm.caratula || item.caratula || '', titulo: norm.titulo || item.titulo || '' };
  }).catch(function () { return null; });
}

function pintarCardsPaquete(lista, base, esTvLista) {
  const grid = $('#seccionItems');
  if (!grid || !lista.length) return;
  if (base === 0) {
    quitarEsqueletoItems();
    grid.classList.remove('aparecer'); void grid.offsetWidth; grid.classList.add('aparecer');
  }
  const frag = document.createDocumentFragment();
  lista.forEach(function (it, k) {
    const idx = base + k;
    const titulo = it.titulo || '';
    const card = document.createElement('div');
    card.dataset.i = String(idx);
    if (esTvLista) {
      card.className = 'tv-canal';
      const ico = document.createElement('span');
      ico.className = 'tvc-ico';
      ico.appendChild(imagenPaquete(it.caratula, titulo));
      const txt = document.createElement('span');
      txt.className = 'tvc-txt';
      const nomTv = document.createElement('b');
      nomTv.textContent = titulo;
      const vivoTv = document.createElement('span');
      vivoTv.className = 'tvc-vivo';
      vivoTv.innerHTML = '<i></i>En vivo · Toca para ver';
      txt.appendChild(nomTv);
      txt.appendChild(vivoTv);
      const urlTv = it.stream_url || it.url || '';
      const guardarTv = document.createElement('button');
      guardarTv.type = 'button';
      guardarTv.className = 'mini-guardar tvc-guardar' + (GUARDADOS_URLS[urlTv] ? ' on' : '');
      guardarTv.title = 'Guardar';
      guardarTv.innerHTML = ICO_ACC.favorito;
      guardarTv.addEventListener('click', function (ev) {
        ev.stopPropagation();
        alternarGuardadoItem({ stream_url: urlTv, titulo: it.titulo, caratula: it.caratula }, 'tv', guardarTv);
      });
      card.appendChild(ico);
      card.appendChild(txt);
      card.appendChild(guardarTv);
    } else {
      card.className = 'card';
      const poster = document.createElement('span');
      poster.className = 'card-poster';
      poster.appendChild(imagenPaquete(it.caratula, titulo));
      const nom = document.createElement('span');
      nom.className = 'card-nombre';
      nom.textContent = titulo;
      const tipoIt = Array.isArray(it.temporadas) ? 'serie' : tipoDeSeccion(estado.paq && estado.paq.seccion);
      const urlG = it.stream_url || it.url || (tipoIt === 'serie' ? ('serie:' + titulo) : '');
      const guardar = document.createElement('button');
      guardar.type = 'button';
      guardar.className = 'mini-guardar card-guardar' + (GUARDADOS_URLS[urlG] ? ' on' : '');
      guardar.title = 'Guardar';
      guardar.innerHTML = ICO_ACC.favorito;
      guardar.addEventListener('click', function (ev) {
        ev.stopPropagation();
        alternarGuardadoItem({ stream_url: urlG, titulo: it.titulo, caratula: it.caratula, temporadas: it.temporadas }, tipoIt, guardar);
      });
      card.appendChild(poster);
      card.appendChild(nom);
      card.appendChild(guardar);
    }
    frag.appendChild(card);
  });
  grid.appendChild(frag);
}

function verCategoriaSeccion(seccion, cat, sinHist) {
  if (!sinHist) empujarEstado({ vista: 'categoria', seccion: seccion, catId: cat.id, catNombre: cat.nombre || cat.id });
  estado.vistaGeneral = false;
  cortarPaquete();
  const cf = $('#contFila'); if (cf) cf.hidden = true;
  const rf = $('#recFila'); if (rf) rf.hidden = true;
  const gf = $('#guardFila'); if (gf) gf.hidden = true;
  const hero = $('#seccionHero'); if (hero) hero.hidden = true;
  const carrusel = $('#seccionCarrusel'); if (carrusel) carrusel.hidden = true;
  const catGrid = $('#seccionCategorias'); if (catGrid) catGrid.hidden = true;
  const itemsGrid = $('#seccionItems');
  if (!itemsGrid) return;
  itemsGrid.classList.toggle('tv-canales', seccion === 'tv');
  itemsGrid.hidden = false;
  itemsGrid.innerHTML = '';
  estado.paqItems = [];
  const cab = $('#catCabecera'); if (cab) cab.hidden = false;
  const t = $('#catTitulo'); if (t) t.textContent = cat.nombre || cat.id;
  const inf = $('#catInfo'); if (inf) inf.textContent = '';
  const sent = $('#seccionSentinel'); if (sent) sent.hidden = false;
  const clave = seccion + '|' + cat.id;
  estado.paq = { seccion: seccion, categoria: cat.id, nombre: cat.nombre || cat.id, desde: 0, total: 0, cargando: false, fin: false, gen: estado.paqGen, clave: clave };
  const cache = PAQ_CACHE.get(clave);
  if (cache && cache.items && cache.items.length) {
    estado.paqItems = cache.items.slice();
    pintarCardsPaquete(estado.paqItems, 0, seccion === 'tv');
    estado.paq.desde = estado.paqItems.length;
    estado.paq.total = cache.total || estado.paqItems.length;
    estado.paq.fin = !cache.hay_mas;
    if (inf) inf.textContent = fmtNum(estado.paq.desde) + ' de ' + fmtNum(estado.paq.total) + ' ítems';
  }
  if (!cache) mostrarEsqueletoItems(seccion === 'tv');
  observarPaquete();
  if (!estado.paq.fin) cargarMasPaquete();
}

function observarPaquete() {
  const sent = $('#seccionSentinel');
  if (!sent || !('IntersectionObserver' in window)) return;
  estado.paqObs = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) cargarMasPaquete(); });
  }, { rootMargin: '700px 0px' });
  estado.paqObs.observe(sent);
}

function cargarMasPaquete() {
  const p = estado.paq;
  if (!p || p.cargando || p.fin) return;
  const gen = p.gen;
  p.cargando = true;
  const url = API + '/paquete/items/' + encodeURIComponent(p.seccion) + '/' + encodeURIComponent(p.categoria) +
    '?desde=' + p.desde + '&limite=150';
  fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    if (!estado.paq || estado.paq.gen !== gen) return;
    const lista = d.items || [];
    p.total = Number(d.total || 0);
    p.desde += lista.length;
    p.fin = !d.hay_mas || !lista.length;
    const base = estado.paqItems.length;
    lista.forEach(function (it) { estado.paqItems.push(it); });
    const esTvLista = p.seccion === 'tv';
    if (lista.length) {
      try {
        if (PAQ_CACHE.size > 260) PAQ_CACHE.clear();
        const clave = p.clave || (p.seccion + '|' + p.categoria);
        const cache = PAQ_CACHE.get(clave) || { items: [], total: 0, hay_mas: true };
        lista.forEach(function (it) { cache.items.push(it); });
        cache.total = p.total;
        cache.hay_mas = !p.fin;
        PAQ_CACHE.set(clave, cache);
      } catch (e) {}
      pintarCardsPaquete(lista, base, esTvLista);
    }
    const inf = $('#catInfo');
    if (inf) inf.textContent = fmtNum(p.desde) + ' de ' + fmtNum(p.total) + ' ítems';
    p.cargando = false;
    const sent = $('#seccionSentinel');
    if (!p.fin && sent && sent.getBoundingClientRect().top < window.innerHeight + 700) setTimeout(cargarMasPaquete, 30);
  }).catch(function () {
    if (estado.paq && estado.paq.gen === gen) estado.paq.cargando = false;
    const inf = $('#catInfo'); if (inf) inf.textContent = 'sin conexión';
  });
}

const ICO_ACC = {
  favorito: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M6 3.5h12v17l-6-4.2-6 4.2z"/></svg>',
  me_gusta: '<svg viewBox="0 0 16 16" fill="none"><path d="M7 0L5 5V14H14L16 8V5H10V2C10 0.895431 9.10457 0 8 0H7Z" fill="currentColor"/><path d="M3 5H0V14H3V5Z" fill="currentColor"/></svg>',
  no_me_gusta: '<svg viewBox="0 0 16 16" fill="none"><path d="M7 16L5 11V2H14L16 8V11H10V14C10 15.1046 9.10457 16 8 16H7Z" fill="currentColor"/><path d="M3 11H0V2H3V11Z" fill="currentColor"/></svg>',
  ver_despues: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  eliminar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>',
  compartir: ICO.compartir
};

function pintarAccionesFicha(item) {
  const caja = $('#detAcciones');
  if (!caja) return;
  if (!item || !item.url) {
    caja.hidden = true;
    caja.innerHTML = '';
    estado.itemActual = null;
    estado.fichaPlay = null;
    return;
  }
  estado.itemActual = item;
  estado.fichaPlay = null;
  if (String(item.url).indexOf('serie:') !== 0) {
    estado.fichaPlay = function () { reproducir(item.url, item.titulo || '', 0, item.caratula || ''); };
  }
  caja.hidden = false;
  caja.innerHTML = '';
  const botones = {};
  [['ver_despues', 'Guardar', ICO_ACC.favorito], ['me_gusta', 'Me gusta', ICO_ACC.me_gusta], ['no_me_gusta', 'No me gusta', ICO_ACC.no_me_gusta]].forEach(function (c) {
    const lista = c[0];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'det-acc';
    b.title = c[1];
    b.innerHTML = c[2];
    b.addEventListener('click', function () {
      if (!window.ApCuenta || !window.ApCuenta.toggleLista) return;
      window.ApCuenta.toggleLista(item, lista).then(function (d) {
        if (!d || !d.estados) return;
        Object.keys(botones).forEach(function (k) {
          botones[k].classList.toggle('on', !!d.estados[k]);
          botones[k].classList.toggle('rojo', k === 'no_me_gusta' && !!d.estados[k]);
        });
      }).catch(function () {});
    });
    botones[lista] = b;
    caja.appendChild(b);
  });
  const bShare = document.createElement('button');
  bShare.type = 'button';
  bShare.className = 'det-acc compartir';
  bShare.title = 'Compartir';
  bShare.innerHTML = ICO_ACC.compartir;
  bShare.addEventListener('click', function () {
    const tipo = item.tipo === 'tv' ? 'tv' : (item.tipo === 'serie' ? 'serie' : 'pelicula');
    abrirCompartirModal({ url: item.url, titulo: item.titulo || '', caratula: item.caratula || '', tipo: tipo });
  });
  caja.appendChild(bShare);
  if (window.ApCuenta && window.ApCuenta.listasDe) {
    window.ApCuenta.listasDe(item.url).then(function (e) {
      Object.keys(botones).forEach(function (k) {
        botones[k].classList.toggle('on', !!e[k]);
        botones[k].classList.toggle('rojo', k === 'no_me_gusta' && !!e[k]);
      });
    }).catch(function () {});
  }
}

function anioDeTitulo(texto) {
  const m = String(texto || '').match(/(19|20)\d{2}/);
  return m ? m[0] : '';
}

function tituloLimpioPaquete(texto) {
  return String(texto || '')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\(\s*\d{4}\s*\)/g, ' ')
    .replace(/[._]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function mostrarCargaFicha() {
  const d = $('#detalle');
  if (!d) return;
  d.classList.remove('lista');
  d.classList.add('cargando');
}

function quitarCargaFicha() {
  const d = $('#detalle');
  if (!d || !d.classList.contains('cargando')) return;
  d.classList.remove('cargando');
  d.classList.add('lista');
}

function abrirFichaPaquete(item, sinHist) {
  if (!item) return;
  if (!sinHist) empujarEstado({ vista: 'ficha' });
  cerrarDetalle();
  mostrarCargaFicha();
  const token = ++estado.fichaToken;
  const titulo = item.titulo || '';
  const anio = anioDeTitulo(titulo);
  const esSerie = Array.isArray(item.temporadas);
  const poster = $('#detPoster');
  poster.onerror = function () { poster.onerror = null; poster.src = placeholder(titulo); };
  poster.src = item.caratula || placeholder(titulo);
  poster.onclick = null;
  if (!esSerie && item.stream_url) {
    poster.style.cursor = 'pointer';
    poster.onclick = function () { reproducir(item.stream_url, titulo, 0, item.caratula || ''); };
  } else {
    poster.style.cursor = '';
  }
  estado.caratulaActual = item.caratula || '';
  $('#detTitulo').textContent = titulo;
  $('#detTipo').textContent = esSerie ? 'Serie' : etiquetaTipo(tipoDeSeccion(estado.seccionActual));
  $('#detMeta').textContent = anio || '';
  pintarAccionesFicha({
    url: esSerie ? ('serie:' + (item.id || titulo)) : (item.stream_url || ''),
    tipo: esSerie ? 'serie' : tipoDeSeccion(estado.seccionActual),
    titulo: titulo,
    caratula: item.caratula || ''
  });
  pintarHeroTrailer(null);
  $('#detTmdb').innerHTML = '<div class="det-cargando">Cargando ficha…</div>';
  const caja = $('#detTemporadas');
  caja.innerHTML = '';

  tmdbBuscar(tituloLimpioPaquete(titulo), anio).then(function (info) {
    if (token !== estado.fichaToken) return;
    if (!info) {
      pintarTmdb(null);
      quitarCargaFicha();
      return;
    }
    pintarTmdb(info);
    quitarCargaFicha();
  }).catch(function () {
    if (token !== estado.fichaToken) return;
    pintarTmdb(null);
    quitarCargaFicha();
  });

  if (esSerie) {
    const t0 = (item.temporadas || [])[0];
    const ep0 = ((t0 && t0.episodios) || []).filter(function (e) { return e && e.stream_url; })[0];
    estado.fichaPlay = ep0 ? function () { reproducir(ep0.stream_url, ep0.titulo || titulo, 0, item.caratula || ''); } : null;
  }
  if (esSerie && item.temporadas.length) {
    item.temporadas.forEach(function (t) {
      const det = document.createElement('details');
      det.className = 'temp';
      const eps = t.episodios || [];
      const sum = document.createElement('summary');
      sum.textContent = 'Temporada ' + t.temporada + ' · ' + eps.length + ' episodios';
      det.appendChild(sum);
      const ol = document.createElement('ol');
      eps.forEach(function (ep, i) {
        const li = document.createElement('li');
        li.textContent = ep.titulo || ('Episodio ' + (i + 1));
        if (ep.stream_url) {
          li.className = 'jugable';
          li.addEventListener('click', function () { reproducir(ep.stream_url, ep.titulo || titulo, 0, item.caratula || ''); });
        }
        ol.appendChild(li);
      });
      det.appendChild(ol);
      caja.appendChild(det);
    });
  } else if (item.stream_url) {
    const btn = document.createElement('button');
    btn.className = 'chip activo';
    btn.textContent = 'Reproducir';
    btn.addEventListener('click', function () { reproducir(item.stream_url, titulo, 0, item.caratula || ''); });
    caja.appendChild(btn);
  }

  $('#detalle').hidden = false;
}

function abrirBuscar(sinHist) {
  if (!sinHist) empujarEstado({ vista: 'buscar' });
  estado.vistaBuscar = true;
  $('#vistaSeccion').hidden = true;
  $('#vistaBuscar').hidden = false;
  document.querySelectorAll('.tab').forEach(function (b) { b.classList.remove('activo'); });
  if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) $('#q').focus();
}

function cerrarBuscar() {
  estado.vistaBuscar = false;
  $('#vistaBuscar').hidden = true;
  $('#vistaSeccion').hidden = false;
  cancelarIA();
}

function cancelarIA() {
  if (estado.timerIA) { clearTimeout(estado.timerIA); estado.timerIA = null; }
  if (estado.controlIA) { try { estado.controlIA.abort(); } catch (e) {} estado.controlIA = null; }
}

function soportaVoz() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
}

const FRASES_BUSQUEDA = [
  'Toca 🎤 o escribe como quieras…',
  'recomiéndame algo de acción de los 90…',
  'películas parecidas a Interestelar…',
  'series coreanas de terror…',
  'algo ligero para ver con mi novia…',
  'películas de 1999 para llorar…',
  'anime bueno que no haya visto…'
];

const SUGERENCIAS_BUSQUEDA = [
  { icono: '✨', texto: 'Recomiéndame algo épico', consulta: 'Recomiéndame una película épica de aventura' },
  { icono: '😂', texto: 'Comedia de los 2000', consulta: 'Comedia de los años 2000' },
  { icono: '😱', texto: 'Terror asiático', consulta: 'Películas de terror asiático' },
  { icono: '💔', texto: 'Para llorar', consulta: 'Películas tristes para llorar' },
  { icono: '🐉', texto: 'Anime del bueno', consulta: 'Series y películas de anime recomendadas' },
  { icono: '🔪', texto: 'Series de asesinos', consulta: 'Series de asesinos en serie' },
  { icono: '🚀', texto: 'Ciencia ficción', consulta: 'Películas de ciencia ficción modernas' }
];

const PLATAFORMAS_POPULARES = [
  'netflix', 'disney', 'prime video', 'max', 'hbo', 'paramount', 'apple tv', 'star+',
  'star plus', 'crunchyroll', 'vix', 'peacock', 'hulu', 'pluto', 'plex', 'tubi',
  'claro video', 'movistar', 'filmin', 'canal+'
];

const COLORES_PLATAFORMA = [
  ['netflix', '#e50914'],
  ['disney', '#0f3fd6'],
  ['prime video', '#00a8e1'],
  ['max', '#5b2be0'],
  ['hbo', '#7b2bf9'],
  ['paramount', '#0064ff'],
  ['apple tv', '#48484a'],
  ['star+', '#e0245e'],
  ['star plus', '#e0245e'],
  ['crunchyroll', '#f47521'],
  ['vix', '#ff5a1f'],
  ['peacock', '#6f2c91'],
  ['hulu', '#1ce783'],
  ['pluto', '#d4b900'],
  ['plex', '#e5a00d'],
  ['tubi', '#fa382f'],
  ['claro video', '#e30613'],
  ['movistar', '#019df4'],
  ['filmin', '#00b3a4'],
  ['canal+', '#1a1a1a']
];

function colorPlataforma(nombre) {
  const n = norm(nombre);
  for (let i = 0; i < COLORES_PLATAFORMA.length; i++) {
    if (n.indexOf(COLORES_PLATAFORMA[i][0]) >= 0) return COLORES_PLATAFORMA[i][1];
  }
  return '#38bdf8';
}

let indiceFrase = 0;
let posFrase = 0;
let borrandoFrase = false;

function animarFrase() {
  const entrada = $('#q');
  if (!entrada) return;
  if (entrada.value) {
    entrada.placeholder = FRASES_BUSQUEDA[0];
    setTimeout(animarFrase, 900);
    return;
  }
  const frase = FRASES_BUSQUEDA[indiceFrase % FRASES_BUSQUEDA.length];
  if (borrandoFrase) {
    posFrase = Math.max(0, posFrase - 3);
    entrada.placeholder = frase.slice(0, posFrase);
    if (posFrase === 0) {
      borrandoFrase = false;
      indiceFrase += 1;
      setTimeout(animarFrase, 320);
      return;
    }
    setTimeout(animarFrase, 18);
    return;
  }
  posFrase += 1;
  entrada.placeholder = frase.slice(0, posFrase) + '▏';
  if (posFrase >= frase.length) {
    borrandoFrase = true;
    setTimeout(animarFrase, 2000);
    return;
  }
  setTimeout(animarFrase, 55);
}

function pintarEscenaVoz() {
  const cont = $('#escenaOndas');
  if (!cont || cont.children.length) return;
  let html = '';
  for (let i = 0; i < 28; i++) {
    const dur = (0.6 + Math.random() * 0.8).toFixed(2);
    const delay = (Math.random() * 0.9).toFixed(2);
    html += '<i style="animation-duration:' + dur + 's;animation-delay:-' + delay + 's"></i>';
  }
  cont.innerHTML = html;
}

function pintarSugerencias() {
  const cont = $('#sugerencias');
  cont.innerHTML = SUGERENCIAS_BUSQUEDA.map(function (s, i) {
    return '<button class="sug" type="button" data-i="' + i + '"><b>' + s.icono + '</b>' + escapar(s.texto) + '</button>';
  }).join('');
  cont.querySelectorAll('.sug').forEach(function (b) {
    b.addEventListener('click', function () {
      const s = SUGERENCIAS_BUSQUEDA[Number(b.dataset.i)];
      if (!s) return;
      $('#q').value = s.consulta;
      ejecutarBusqueda(true);
    });
  });
}

function asistenteVisible() {
  return !$('#vozCapsula').hidden;
}

function pintarAsistente(clase, textoEstado, textoCuerpo) {
  const cap = $('#vozCapsula');
  const boton = $('#btnVoz');
  const vista = $('#vistaBuscar');
  cap.classList.remove('grabando', 'listo', 'error', 'procesando');
  boton.classList.remove('voz-grabando', 'voz-procesando', 'voz-listo', 'voz-error');
  vista.classList.toggle('voz-on', !!clase);
  const sugs = $('#sugerencias');
  if (sugs) sugs.hidden = !!clase || !!$('#q').value.trim();
  if (!clase) {
    cap.hidden = true;
    if (textoEstado != null) $('#estado').textContent = textoEstado;
    return;
  }
  cap.hidden = false;
  cap.classList.add(clase);
  if (clase === 'grabando') boton.classList.add('voz-grabando');
  if (clase === 'procesando') boton.classList.add('voz-procesando');
  if (clase === 'listo') boton.classList.add('voz-listo');
  if (clase === 'error') boton.classList.add('voz-error');
  let texto = textoEstado || '';
  if (clase === 'listo' && textoCuerpo) texto = textoCuerpo;
  $('#vozEstado').textContent = texto;
  const esc = $('#vozEscena');
  if (esc) {
    esc.classList.remove('grabando', 'procesando', 'listo', 'error');
    if (clase) esc.classList.add(clase);
    $('#escenaEstado').textContent = texto;
    let pista = '';
    if (clase === 'grabando') pista = 'Suelta o toca el micrófono para enviar';
    else if (clase === 'procesando') pista = 'Un momento…';
    else if (clase === 'listo') pista = 'Listo, buscando…';
    else if (clase === 'error') pista = 'Toca el micrófono para intentar de nuevo';
    $('#escenaPista').textContent = pista;
  }
}

function abrirAsistente() {
  estado.vozSello += 1;
  estado.asistente = { modo: '', inicio: 0, ultimoRuido: 0, y0: 0, f0s: [], hablo: false, ruido: 0 };
  estado.generoVoz = '';
  pintarAsistente('', null, null);
}

function limpiarAudioVoz() {
  if (estado.limiteVoz) { clearTimeout(estado.limiteVoz); estado.limiteVoz = null; }
  if (estado.vigilanciaVoz) { clearInterval(estado.vigilanciaVoz); estado.vigilanciaVoz = null; }
  if (estado.contextoVoz) { try { estado.contextoVoz.close(); } catch (e) {} estado.contextoVoz = null; }
  if (estado.flujo) {
    estado.flujo.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
    estado.flujo = null;
  }
}

function cancelarGrabacionVoz() {
  estado.enviarAlParar = false;
  if (estado.media && estado.media.state === 'recording') {
    try { estado.media.stop(); } catch (e) {}
  }
}

function cerrarAsistente() {
  estado.vozSello += 1;
  cancelarGrabacionVoz();
  limpiarAudioVoz();
  pintarAsistente('', null, null);
}

function iniciarVigilanciaVoz(flujo) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const contexto = new Ctx();
    const fuente = contexto.createMediaStreamSource(flujo);
    const analizador = contexto.createAnalyser();
    analizador.fftSize = 2048;
    fuente.connect(analizador);
    estado.contextoVoz = contexto;
    const sr = contexto.sampleRate || 48000;
    const datosF = new Uint8Array(analizador.frequencyBinCount);
    const datosT = new Float32Array(analizador.fftSize);
    const minLag = Math.floor(sr / 340);
    const maxLag = Math.floor(sr / 70);
    estado.vigilanciaVoz = setInterval(function () {
      if (!estado.media || estado.media.state !== 'recording' || !estado.asistente) return;
      const a = estado.asistente;
      analizador.getByteFrequencyData(datosF);
      let suma = 0;
      for (let i = 0; i < datosF.length; i++) suma += datosF[i];
      const nivel = suma / datosF.length;
      analizador.getFloatTimeDomainData(datosT);
      let cuadrados = 0;
      for (let j = 0; j < datosT.length; j++) cuadrados += datosT[j] * datosT[j];
      const rms = Math.sqrt(cuadrados / datosT.length);
      const fuerte = nivel > 10 || rms > 0.012;
      if (fuerte) {
        a.ultimoRuido = Date.now();
        a.ruido += 1;
        if (a.ruido >= 3) a.hablo = true;
        let mejor = 0;
        let mejorPunt = 0;
        for (let lag = minLag; lag <= maxLag; lag++) {
          let acumulado = 0;
          for (let j = 0; j < datosT.length - lag; j += 2) acumulado += datosT[j] * datosT[j + lag];
          if (acumulado > mejorPunt) { mejorPunt = acumulado; mejor = lag; }
        }
        if (mejor > 0 && mejorPunt > 0 && a.f0s.length < 120) a.f0s.push(sr / mejor);
      }
      const ahora = Date.now();
      if (ahora - a.inicio > 3200 && ahora - a.ultimoRuido > 2600) {
        if (a.hablo) detenerYEnviar();
        else cancelarSinVoz();
      }
    }, 120);
  } catch (e) {}
}

function cancelarSinVoz() {
  estado.vozSello += 1;
  cancelarGrabacionVoz();
  limpiarAudioVoz();
  pintarAsistente('error', 'No detecté voz', '');
  setTimeout(function () {
    if (asistenteVisible()) pintarAsistente('', null, null);
  }, 1400);
}

function clasificarVoz() {
  const a = estado.asistente;
  if (!a || !a.f0s || a.f0s.length < 5) return '';
  const orden = a.f0s.slice().sort(function (x, y) { return x - y; });
  const mediana = orden[Math.floor(orden.length / 2)];
  if (mediana < 165) return 'hombre';
  return 'mujer';
}

function iniciarGrabacionVoz() {
  if (!soportaVoz()) {
    pintarAsistente('error', 'Este navegador no permite grabar audio', '');
    return;
  }
  const sello = estado.vozSello;
  pintarAsistente('grabando', 'Pidiendo micrófono…', '');
  navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
  }).then(function (flujo) {
    if (sello !== estado.vozSello || !asistenteVisible()) {
      flujo.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      return;
    }
    const tipos = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    const opciones = {};
    for (let i = 0; i < tipos.length; i++) {
      if (window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(tipos[i])) {
        opciones.mimeType = tipos[i];
        break;
      }
    }
    const rec = new window.MediaRecorder(flujo, opciones);
    estado.trozos = [];
    estado.flujo = flujo;
    estado.enviarAlParar = true;
    estado.asistente.inicio = Date.now();
    estado.asistente.ultimoRuido = Date.now();
    estado.asistente.modo = 'presionado';
    rec.addEventListener('dataavailable', function (e) {
      if (e.data && e.data.size) estado.trozos.push(e.data);
    });
    rec.addEventListener('stop', function () {
      const hablado = estado.asistente && estado.asistente.hablo;
      const tipo = rec.mimeType || 'audio/webm';
      const blob = new Blob(estado.trozos, { type: tipo });
      const enviar = estado.enviarAlParar;
      estado.trozos = [];
      estado.media = null;
      estado.enviarAlParar = false;
      limpiarAudioVoz();
      $('#btnVoz').classList.remove('voz-grabando');
      if (enviar && !hablado) {
        pintarAsistente('error', 'No detecté voz', '');
        setTimeout(function () { if (asistenteVisible()) pintarAsistente('', null, null); }, 1400);
      }
      else if (enviar && blob.size) enviarVoz(blob);
      else if (enviar) pintarAsistente('error', 'No se grabó audio, intenta de nuevo', '');
      else if (asistenteVisible()) pintarAsistente('', null, null);
    });
    rec.start();
    estado.media = rec;
    pintarAsistente('grabando', 'Escuchando…', '');
    iniciarVigilanciaVoz(flujo);
    estado.limiteVoz = setTimeout(function () {
      if (estado.media && estado.media.state === 'recording') detenerYEnviar();
    }, 15000);
  }).catch(function () {
    pintarAsistente('error', 'Permiso de micrófono denegado', '');
  });
}

function detenerYEnviar() {
  estado.enviarAlParar = true;
  estado.generoVoz = clasificarVoz();
  if (estado.media && estado.media.state === 'recording') {
    try { estado.media.stop(); } catch (e) {}
  }
  pintarAsistente('procesando', 'Procesando…', '');
}

function aplicarTextoVoz(texto) {
  let etiqueta = texto;
  if (estado.generoVoz) etiqueta = (estado.generoVoz === 'mujer' ? 'Voz de mujer · ' : 'Voz de hombre · ') + texto;
  if (asistenteVisible()) {
    pintarAsistente('listo', 'Listo', etiqueta);
    setTimeout(function () {
      if (!asistenteVisible()) return;
      pintarAsistente('', null, null);
      $('#q').value = texto;
      ejecutarBusqueda(true);
    }, 650);
  } else {
    $('#q').value = texto;
    ejecutarBusqueda(true);
  }
}

function enviarVoz(blob) {
  const sello = estado.vozSello;
  pintarAsistente('procesando', 'Procesando…', '');
  const form = new FormData();
  form.append('audio', blob, 'voz.webm');
  fetch(API + '/transcribir', { method: 'POST', body: form })
    .then(function (r) {
      if (!r.ok) throw new Error('sin motor');
      return r.json();
    })
    .then(function (d) {
      if (sello !== estado.vozSello) return;
      const texto = String((d && d.texto) || '').trim();
      if (!texto) {
        if (asistenteVisible()) pintarAsistente('error', 'No se entendió el audio', 'Intenta hablar más cerca del micrófono');
        else $('#estado').textContent = 'No se entendió el audio, intenta de nuevo';
        return;
      }
      aplicarTextoVoz(texto);
    })
    .catch(function () {
      if (sello !== estado.vozSello) return;
      vozNativa();
    });
}

function vozNativa() {
  const Motor = window.SpeechRecognition || window.webkitSpeechRecognition;
  const enAsistente = asistenteVisible();
  const fallo = function (mensaje) {
    if (enAsistente) pintarAsistente('error', mensaje, '');
    else $('#estado').textContent = mensaje;
  };
  if (!Motor) {
    fallo('No se pudo transcribir el audio');
    return;
  }
  if (enAsistente) pintarAsistente('grabando', 'Usando micrófono nativo… habla ahora', '');
  else $('#estado').textContent = 'Usando micrófono nativo… habla ahora';
  try {
    const rec = new Motor();
    rec.lang = 'es-MX';
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    rec.onresult = function (e) {
      const texto = String((e.results && e.results[0] && e.results[0][0] && e.results[0][0].transcript) || '').trim();
      if (!texto) { fallo('No se entendió el audio'); return; }
      aplicarTextoVoz(texto);
    };
    rec.onerror = function () { fallo('No se pudo transcribir el audio'); };
    rec.start();
  } catch (e) {
    fallo('No se pudo transcribir el audio');
  }
}

function prepararAsistente() {
  const mic = $('#btnVoz');
  mic.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if (e.target && e.target.closest && e.target.closest('#asCerrar')) return;
    if (document.activeElement && document.activeElement.blur) { try { document.activeElement.blur(); } catch (err) {} }
    if (estado.media && estado.media.state === 'recording') {
      detenerYEnviar();
      return;
    }
    abrirAsistente();
    estado.asistente.y0 = e.clientY || 0;
    try { mic.setPointerCapture(e.pointerId); } catch (err) {}
    iniciarGrabacionVoz();
  });
  mic.addEventListener('pointerup', function () {
    if (!estado.media || estado.media.state !== 'recording') return;
    if (!estado.asistente) return;
    if (estado.asistente.modo === 'tocar') return;
    if (Date.now() - estado.asistente.inicio >= 400) {
      detenerYEnviar();
      return;
    }
    estado.asistente.modo = 'tocar';
    pintarAsistente('grabando', 'Escuchando… toca ⏹ para enviar', '');
  });
  mic.addEventListener('pointermove', function (e) {
    if (!estado.asistente) return;
    if (!estado.media || estado.media.state !== 'recording' || estado.asistente.modo === 'tocar') return;
    if ((estado.asistente.y0 || 0) - (e.clientY || 0) > 70) {
      estado.vozSello += 1;
      cancelarGrabacionVoz();
      limpiarAudioVoz();
      pintarAsistente('', null, null);
    }
  });
  mic.addEventListener('pointercancel', function () {
    if (estado.media && estado.media.state === 'recording' && estado.asistente && estado.asistente.modo !== 'tocar') {
      cancelarGrabacionVoz();
    }
  });
  var micMouse = $('#btnVoz');
  if (micMouse) {
    micMouse.addEventListener('mousedown', function (e) { e.preventDefault(); });
    micMouse.addEventListener('touchstart', function (e) { if (document.activeElement && document.activeElement.blur) { try { document.activeElement.blur(); } catch (err) {} } }, { passive: true });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('#cine').hidden) { cerrarCine(); return; }
    if (document.body.classList.contains('trailer-grande')) { document.body.classList.remove('trailer-grande'); if (!estado.heroSilencio) alternarSonidoHero(); return; }
    if (asistenteVisible()) cerrarAsistente();
  });
}

function buscarPeticion(texto, profundo, signal) {
  const params = new URLSearchParams({ q: texto, limite: '30', profundo: profundo ? '1' : '0' });
  if (estado.filtro !== 'todo') params.append('categoria', estado.filtro);
  return fetch(API + '/buscar?' + params.toString(), signal ? { signal: signal } : undefined)
    .then(function (r) { return r.json(); });
}

function pintarResultados(data, etiqueta) {
  const estadoEl = $('#estado');
  const grid = $('#resultados');

  if (data.encabezado) {
    estadoEl.innerHTML = '<span class="enc">' + escapar(data.encabezado) + '</span>' +
      '<b>' + data.total + '</b> resultados · ' + escapar(etiqueta) + ' · ' + data.tiempo_ms + ' ms';
  } else {
    estadoEl.innerHTML = '<b>' + data.total + '</b> resultados · ' + escapar(etiqueta) + ' · ' + data.tiempo_ms + ' ms';
  }

  const lista = data.resultados || [];
  if (!lista.length) {
    grid.innerHTML = '';
    return;
  }

  grid.innerHTML = lista.map(function (item, i) {
    const tag = item.categoria ? item.categoria : '';
    const urlG = item.stream_url || item.url || '';
    return '<div class="card" data-i="' + i + '">' +
      '<span class="card-poster">' +
      '<img loading="lazy" alt="' + escapar(item.titulo) + '" src="' + escapar(item.caratula || '') + '" onerror="this.onerror=null;this.src=\'' + placeholder(item.titulo) + '\'">' +
      (tag ? '<span class="card-tag">' + escapar(tag) + '</span>' : '') +
      '</span>' +
      '<button type="button" class="mini-guardar card-guardar' + (GUARDADOS_URLS[urlG] ? ' on' : '') + '" title="Guardar">' + ICO_ACC.favorito + '</button>' +
      '<span class="card-nombre">' + escapar(item.titulo) + '</span>' +
      (item.anio ? '<span class="card-anio">' + escapar(item.anio) + '</span>' : '') +
      '</div>';
  }).join('');

  grid.querySelectorAll('.card').forEach(function (b) {
    b.addEventListener('click', function (ev) {
      const item = estado.resultados[Number(b.dataset.i)];
      if (!item) return;
      if (ev.target && ev.target.closest && ev.target.closest('.mini-guardar')) {
        const btn = ev.target.closest('.mini-guardar');
        const tipoG = item.tipo || tipoPorCategoria(item.categoria);
        if (item.stream_url || item.url) {
          alternarGuardadoItem({ stream_url: item.stream_url || item.url, titulo: item.titulo, caratula: item.caratula, tipo: tipoG }, tipoG, btn);
          return;
        }
        if (btn.dataset.cargando) return;
        btn.dataset.cargando = '1';
        resolverUrlBusqueda(item).then(function (res) {
          delete btn.dataset.cargando;
          if (!res || !res.url) return;
          alternarGuardadoItem({ stream_url: res.url, titulo: res.titulo, caratula: res.caratula, tipo: res.tipo }, res.tipo, btn);
        }).catch(function () { delete btn.dataset.cargando; });
        return;
      }
      const esTvItem = item.tipo === 'tv' || String(item.categoria || '').toLowerCase() === 'tv' || /\/live\//i.test(String(item.stream_url || item.url || ''));
      if (esTvItem) {
        if (item.stream_url || item.url) {
          reproducir(item.stream_url || item.url, item.titulo || '', 0, item.caratula || '');
          return;
        }
        if (item.ruta_json) {
          resolverUrlBusqueda(item).then(function (res) {
            if (res && res.url) reproducir(res.url, res.titulo || item.titulo || '', 0, res.caratula || item.caratula || '');
          }).catch(function () {});
          return;
        }
      }
      abrirFicha(item);
    });
  });
}

function ejecutarBusqueda(forzarIA) {
  const texto = $('#q').value.trim();
  estado.texto = texto;
  $('#sugerencias').hidden = !!texto;
  cancelarIA();
  const sello = ++estado.sello;

  if (!texto) {
    estado.resultados = [];
    estado.respaldo = null;
    $('#resultados').innerHTML = '';
    $('#estado').textContent = 'Dime qué quieres ver — entiendo lenguaje natural';
    return;
  }

  $('#estado').textContent = 'Buscando…';

  buscarPeticion(texto, false, null).then(function (data) {
    if (sello !== estado.sello) return;
    estado.resultados = data.resultados || [];
    estado.respaldo = data;
    pintarResultados(data, 'Local');

    const palabras = texto.split(/\s+/).filter(Boolean).length;
    const lanzar = data.total === 0 || palabras >= 4 || forzarIA;
    if (!lanzar || texto.length < 2) return;

    estado.timerIA = setTimeout(function () {
      estado.timerIA = null;
      if (sello !== estado.sello) return;
      estado.controlIA = new AbortController();
      const respaldo = estado.respaldo;
      $('#estado').textContent = 'Consultando IA…';
      buscarPeticion(texto, true, estado.controlIA.signal).then(function (ia) {
        if (sello !== estado.sello) return;
        const final = (ia.total > 0) ? ia : respaldo;
        estado.resultados = final.resultados || [];
        pintarResultados(final, (ia.total > 0) ? 'IA' : 'Local');
      }).catch(function (e) {
        if (e && e.name === 'AbortError') return;
        $('#estado').textContent = 'IA no disponible';
      }).finally(function () {
        estado.controlIA = null;
      });
    }, 1300);
  }).catch(function () {
    if (sello !== estado.sello) return;
    $('#estado').textContent = 'Sin conexión con el servidor';
  });
}

function nombreTrailerLatino(v) {
  const t = String((v && v.name) || '') + ' ' + String((v && v.title) || '');
  return /latino|latam|latinoam|m[eé]xico|mexico|doblaje|spanish\s*latin/i.test(t);
}

function tmdbBuscar(titulo, anio) {
  const clave = norm(titulo) + '|' + (anio || '');
  if (tmdbCache.has(clave)) return tmdbCache.get(clave);

  const consulta = String(titulo || '').replace(/\(\s*\d{4}\s*\)/g, ' ').replace(/\s{2,}/g, ' ').trim();
  let rutaTitulo = '';
  const promesa = tmdbGet('/search/multi', { query: consulta, include_adult: 'false' }).then(function (r) {
    if (!r || !r.results) return null;
    const objetivo = norm(consulta);
    const candidatos = r.results.filter(function (x) {
      return x.media_type === 'movie' || x.media_type === 'tv';
    }).map(function (x) {
      const nombres = [x.title, x.name, x.original_title, x.original_name].map(norm).filter(Boolean);
      const anioR = (x.release_date || x.first_air_date || '').slice(0, 4);
      let base = 0;
      if (nombres.indexOf(objetivo) >= 0) base = 100;
      else if (nombres.some(function (n) { return n.indexOf(objetivo) === 0; })) base = 60;
      else if (nombres.some(function (n) { return objetivo.indexOf(n) === 0 && n.length > 3; })) base = 40;
      if (!base) return null;
      let extra = 0;
      if (anio && anioR) {
        if (String(anioR) === String(anio)) extra = 50;
        else if (Math.abs(Number(anioR) - Number(anio)) <= 1) extra = 20;
        else if (base < 100) return null;
      }
      return { x: x, puntos: base + extra };
    }).filter(Boolean).sort(function (a, b) { return b.puntos - a.puntos; });
    if (!candidatos.length) return null;
    return candidatos[0].x;
  }).then(function (elegido) {
    if (!elegido) return null;
    const tipo = elegido.media_type === 'movie' ? 'movie' : 'tv';
    const ruta = '/' + tipo + '/' + elegido.id;
    rutaTitulo = ruta;
    return Promise.all([
      tmdbGet(ruta, { append_to_response: 'credits,watch/providers,images,videos', include_video_language: 'es,en' }),
      tmdbGet(ruta + '/videos', { include_video_language: 'es,en' })
    ]).then(function (par) {
      const d = par[0];
      if (!d) return null;
      const vistos = {};
      const videosBase = [];
      const juntar = function (lista) {
        (lista || []).forEach(function (v) {
          if (!v || !v.key || vistos[v.key]) return;
          vistos[v.key] = 1;
          videosBase.push(v);
        });
      };
      juntar((d.videos && d.videos.results) || []);
      juntar((par[1] && par[1].results) || []);
      d.videos = { results: videosBase };
      const hayTrailer = videosBase.some(function (v) {
        return v && v.key && (v.site === 'YouTube' || v.site === 'Vimeo');
      });
      const faltaSinopsis = !d.overview;
      if (hayTrailer && !faltaSinopsis) return d;
      return tmdbGet(ruta, { append_to_response: 'credits,watch/providers,images,videos', language: 'en-US' }).then(function (d2) {
        if (!d2) return d;
        const mezcla = Object.assign({}, d);
        if (faltaSinopsis && d2.overview) mezcla.overview = d2.overview;
        if (!hayTrailer) {
          juntar((d2.videos && d2.videos.results) || []);
          mezcla.videos = { results: videosBase };
        }
        return mezcla;
      });
    });
  }).then(function (d) {
    if (!d) return null;
    const info = {
      sinopsis: d.overview || '',
      nota: d.vote_average ? d.vote_average.toFixed(1) : '',
      generos: (d.genres || []).map(function (g) { return g.name; }).join(' · '),
      reparto: [],
      plataformas: [],
      plataforma: null,
      imagenes: [],
      trailer: '',
      trailerSitio: '',
      trailerNombre: ''
    };
    const videos = (d.videos && d.videos.results) ? d.videos.results : [];
    let candidatos = videos.filter(function (v) {
      return v && v.key && (v.site === 'YouTube' || v.site === 'Vimeo');
    }).map(function (v) {
      let puntos = 0;
      if (v.type === 'Trailer') puntos += 40;
      else if (v.type === 'Teaser') puntos += 20;
      else if (v.type === 'Clip') puntos += 5;
      if (v.official) puntos += 20;
      const idioma = String(v.iso_639_1 || '').toLowerCase().slice(0, 2);
      const nombreV = String(v.name || '') + ' ' + String(v.title || '');
      const latino = nombreTrailerLatino(v);
      const castellano = /castellano|espa[ñn]a|spain/i.test(nombreV);
      if (idioma === 'es') puntos += 100;
      else if (latino) puntos += 90;
      else if (idioma === 'en') puntos += 10;
      if (latino) puntos += 130;
      if (castellano) puntos -= 70;
      if (v.site === 'YouTube') puntos += 3;
      return { v: v, puntos: puntos };
    }).sort(function (a, b) { return b.puntos - a.puntos; });
    const esLatino = candidatos.filter(function (c) { return nombreTrailerLatino(c.v); });
    const enEspanol = candidatos.filter(function (c) {
      return String(c.v.iso_639_1 || '').toLowerCase().slice(0, 2) === 'es' || nombreTrailerLatino(c.v);
    });
    if (esLatino.length) {
      candidatos = esLatino;
    } else if (enEspanol.length) {
      candidatos = enEspanol;
    } else {
      const enIngles = candidatos.filter(function (c) { return String(c.v.iso_639_1 || '').toLowerCase().slice(0, 2) === 'en'; });
      if (enIngles.length) candidatos = enIngles;
    }
    if (candidatos.length) {
      info.trailer = candidatos[0].v.key;
      info.trailerSitio = candidatos[0].v.site === 'Vimeo' ? 'vimeo' : 'youtube';
      info.trailerNombre = candidatos[0].v.name || 'Tráiler';
    }
    ((d.credits && d.credits.cast) || []).slice(0, 12).forEach(function (a) {
      info.reparto.push({
        nombre: a.name || '',
        personaje: a.character || '',
        foto: a.profile_path ? TMDB_IMG_CHICO + a.profile_path : ''
      });
    });
    const prov = (d['watch/providers'] && d['watch/providers'].results) ? d['watch/providers'].results : {};
    const llaves = Object.keys(prov);
    const reg = prov.MX || prov.US || (llaves.length ? prov[llaves[0]] : null);
    if (reg) {
      const vistos = {};
      ['flatrate', 'free', 'ads', 'rent', 'buy'].forEach(function (tp) {
        (reg[tp] || []).forEach(function (p) {
          if (vistos[p.provider_name]) return;
          vistos[p.provider_name] = 1;
          info.plataformas.push({
            nombre: p.provider_name,
            logo: p.logo_path ? TMDB_IMG_CHICO + p.logo_path : '',
            tipo: tp
          });
        });
      });
      const enStreaming = info.plataformas.filter(function (p) {
        return p.tipo === 'flatrate' || p.tipo === 'free' || p.tipo === 'ads';
      });
      const base = enStreaming.length ? enStreaming : info.plataformas;
      let mejor = null;
      let mejorPunt = -9999;
      base.forEach(function (p, i) {
        const n = norm(p.nombre);
        let r = -1;
        for (let k = 0; k < PLATAFORMAS_POPULARES.length; k++) {
          if (n.indexOf(PLATAFORMAS_POPULARES[k]) >= 0) { r = k; break; }
        }
        let punt = (r < 0 ? 60 : r * 5);
        if (p.tipo === 'flatrate') punt -= 15;
        else if (p.tipo === 'free' || p.tipo === 'ads') punt -= 6;
        punt += i * 0.05;
        if (punt < mejorPunt || mejorPunt === -9999) { mejorPunt = punt; mejor = p; }
      });
      if (mejor) {
        info.plataforma = {
          nombre: mejor.nombre,
          logo: mejor.logo,
          color: colorPlataforma(mejor.nombre)
        };
      }
    }
    ((d.images && d.images.backdrops) || []).slice(0, 8).forEach(function (b) {
      info.imagenes.push(TMDB_IMG + b.file_path);
    });
    return info;
  }).catch(function () { return null; });

  tmdbCache.set(clave, promesa);
  return promesa;
}

function pintarTmdb(info) {
  const caja = $('#detTmdb');
  if (!caja) return;
  if (!info) {
    caja.innerHTML = '';
    pintarFondoTrailer(null);
    pintarHeroTrailer(null);
    return;
  }

  pintarFondoTrailer(null);
  pintarHeroTrailer(info);

  let html = '';
  const linea = [];
  if (info.nota) linea.push('<b>' + escapar(info.nota) + '</b> / 10');
  if (info.generos) linea.push(escapar(info.generos));
  if (linea.length) html += '<div class="tmdb-linea">' + linea.join(' · ') + '</div>';
  if (info.sinopsis) html += '<p class="tmdb-sinopsis">' + escapar(info.sinopsis) + '</p>';

  const hayPlay = typeof estado.fichaPlay === 'function';
  if (info.plataforma || hayPlay) {
    html += '<div class="plat-hero" style="--pc:' + escapar(info.plataforma ? info.plataforma.color : '#38bdf8') + '">' +
      '<span class="plat-hero-izq">' +
      (info.plataforma ? (
        '<span class="plat-hero-tag">MÁS POPULAR EN</span>' +
        '<span class="plat-hero-info">' +
        (info.plataforma.logo ? '<img class="plat-hero-logo" src="' + escapar(info.plataforma.logo) + '" alt="">' : '') +
        '<span class="plat-hero-nombre">' + escapar(info.plataforma.nombre) + '</span>' +
        '</span>'
      ) : '<span class="plat-hero-tag">DISPONIBLE</span>') +
      '</span>' +
      (hayPlay ? '<button type="button" class="plat-hero-play" id="platHeroPlay">' + ICO.play + '<span>Reproducir</span></button>' : '') +
      '</div>';
  }

  const otrasPlats = info.plataformas.filter(function (p) {
    return !info.plataforma || p.nombre !== info.plataforma.nombre;
  });
  if (otrasPlats.length) {
    html += '<div><p class="tmdb-titulo">' + (info.plataforma ? 'También en' : 'Plataformas') + '</p><div class="plats">' +
      otrasPlats.map(function (p) {
        return '<span class="plat">' + (p.logo ? '<img src="' + escapar(p.logo) + '" alt="">' : '') + escapar(p.nombre) + '</span>';
      }).join('') + '</div></div>';
  }

  if (info.reparto.length) {
    html += '<div><p class="tmdb-titulo">Reparto</p><div class="tmdb-scroll">' +
      info.reparto.map(function (r) {
        const foto = r.foto
          ? '<img src="' + escapar(r.foto) + '" alt="' + escapar(r.nombre) + '" loading="lazy">'
          : '<img class="sin" src="' + placeholder(r.nombre) + '" alt="">';
        return '<div class="rep">' + foto +
          '<div class="rep-nombre">' + escapar(r.nombre) + '</div>' +
          (r.personaje ? '<div class="rep-personaje">' + escapar(r.personaje) + '</div>' : '') +
          '</div>';
      }).join('') + '</div></div>';
  }

  if (info.imagenes.length) {
    html += '<div><p class="tmdb-titulo">Imágenes</p><div class="tmdb-scroll">' +
      info.imagenes.map(function (url) {
        return '<div class="gal"><img src="' + escapar(url) + '" alt="" loading="lazy"></div>';
      }).join('') + '</div></div>';
  }

  caja.innerHTML = html;

  const botonPlay = caja.querySelector('#platHeroPlay');
  if (botonPlay && typeof estado.fichaPlay === 'function') {
    botonPlay.addEventListener('click', function () { estado.fichaPlay(); });
  }
  const botonTrailer = caja.querySelector('#miniTrailer');
  if (botonTrailer && info.trailer) {
    botonTrailer.addEventListener('click', function () {
      abrirCine(info.trailer, info.trailerNombre || 'Tráiler', info.trailerSitio || 'youtube');
    });
  }
}

function pintarHeroTrailer(info) {
  const arte = $('#detHeroArte');
  if (!arte) return;
  if (estado.timerHeroSonido) { clearTimeout(estado.timerHeroSonido); estado.timerHeroSonido = null; }
  if (estado.timerHeroFallback) { clearTimeout(estado.timerHeroFallback); estado.timerHeroFallback = null; }
  if (estado.heroPlayer && estado.heroPlayer.destroy) { try { estado.heroPlayer.destroy(); } catch (e) {} }
  estado.heroPlayer = null;
  estado.heroListo = false;
  estado.trailerActual = null;
  arte.classList.remove('limpio', 'listo', 'con-trailer');
  document.body.classList.remove('trailer-grande');
  if (estado.limpiaTrailer) { try { estado.limpiaTrailer(); } catch (e) {} estado.limpiaTrailer = null; }
  if (info && info.trailer) {
    const sitio = info.trailerSitio || 'youtube';
    estado.trailerActual = {
      clave: info.trailer,
      titulo: info.trailerNombre || 'Tráiler',
      sitio: sitio
    };
    arte.classList.remove('sin-arte');
    arte.classList.add('con-trailer');
    estado.heroSilencio = true;
    arte.innerHTML = '<span class="mini-tag">TRÁILER</span>' +
      '<button class="hero-sonido" id="heroSonido" type="button" aria-label="Sonido">' + ICO.mudo + '</button>';
    const espera = document.createElement('img');
    espera.className = 'trailer-espera';
    espera.alt = '';
    if (sitio === 'youtube') {
      espera.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(info.trailer) + '/hqdefault.jpg';
    } else if (info.imagenes && info.imagenes.length) {
      espera.src = info.imagenes[0];
    }
    espera.onerror = function () {
      espera.onerror = null;
      espera.src = (info.imagenes && info.imagenes[0]) || placeholder(info.trailerNombre || 'Tráiler');
    };
    arte.insertBefore(espera, arte.firstChild);
    const marco = document.createElement('iframe');
    marco.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
    marco.setAttribute('allowfullscreen', '');
    let listo = false;
    let tFallo = null;
    let tCarga = null;
    const revelar = function () {
      if (listo) return;
      listo = true;
      if (tFallo) { clearTimeout(tFallo); tFallo = null; }
      if (tCarga) { clearTimeout(tCarga); tCarga = null; }
      marco.classList.add('listo');
    };
    const enMensaje = function (ev) {
      if (!marco.contentWindow || ev.source !== marco.contentWindow) return;
      revelar();
    };
    window.addEventListener('message', enMensaje);
    estado.limpiaTrailer = function () {
      window.removeEventListener('message', enMensaje);
      if (tFallo) { clearTimeout(tFallo); tFallo = null; }
      if (tCarga) { clearTimeout(tCarga); tCarga = null; }
    };
    tFallo = setTimeout(revelar, 8000);
    marco.addEventListener('load', function () {
      if (tCarga) clearTimeout(tCarga);
      tCarga = setTimeout(revelar, 900);
    });
    marco.src = urlTrailer(info.trailer, sitio, 'cine', true);
    arte.insertBefore(marco, arte.firstChild);
    const botonSonido = arte.querySelector('#heroSonido');
    if (botonSonido) botonSonido.addEventListener('click', alternarSonidoHero);
  } else if (info && info.imagenes && info.imagenes.length) {
    arte.innerHTML = '<img src="' + escapar(info.imagenes[0]) + '" alt="">';
    arte.classList.remove('sin-arte');
  } else {
    arte.innerHTML = '';
    arte.classList.add('sin-arte');
  }
}

const ytListos = [];
window.onYouTubeIframeAPIReady = function () {
  while (ytListos.length) {
    try { ytListos.shift()(); } catch (e) {}
  }
};

function cuandoYouTubeListo(fn) {
  if (window.YT && window.YT.Player) { fn(); return; }
  ytListos.push(fn);
}

function crearHeroYouTube(arte, clave) {
  const cont = document.createElement('div');
  cont.className = 'hero-youtube';
  const hueco = document.createElement('div');
  cont.appendChild(hueco);
  arte.insertBefore(cont, arte.firstChild);
  cuandoYouTubeListo(function () {
    const t = estado.trailerActual;
    if (!t || t.clave !== clave) return;
    if (!document.body.contains(cont)) return;
    try {
      estado.heroPlayer = new window.YT.Player(hueco, {
        width: '100%',
        height: '100%',
        videoId: clave,
        playerVars: {
          autoplay: 1, controls: 0, loop: 1, playlist: clave, playsinline: 1, rel: 0,
          hl: 'es', cc_lang_pref: 'es', iv_load_policy: 3, disablekb: 1, fs: 0, cc_load_policy: 0
        },
        events: {
          onReady: function (ev) {
            if (!estado.trailerActual || estado.trailerActual.clave !== clave) return;
            estado.heroListo = true;
            try {
              ev.target.mute();
              ev.target.playVideo();
            } catch (e) {}
          },
          onStateChange: function (ev) {
            if (ev.data === 1) {
              const arteActual = $('#detHeroArte');
              if (arteActual) arteActual.classList.add('listo');
              if (!estado.heroDesmuteado) {
                estado.heroDesmuteado = true;
                try {
                  if (!estado.heroSilencio) {
                    ev.target.unMute();
                    ev.target.setVolume(100);
                  }
                  setTimeout(function () {
                    try {
                      const art = $('#detHeroArte');
                      if (!estado.heroSilencio && ev.target.isMuted && ev.target.isMuted()) {
                        estado.heroSilencio = true;
                        const b = $('#heroSonido');
                        if (b) b.innerHTML = ICO.mudo;
                        const bc = $('#cineMute');
                        if (bc) bc.innerHTML = ICO.mudo;
                      }
                      if (art && ev.target.isMuted && !ev.target.isMuted()) {
                        const b2 = $('#heroSonido');
                        if (b2) b2.innerHTML = ICO.sonido;
                      }
                    } catch (e) {}
                  }, 450);
                } catch (e) {}
              }
            } else if (ev.data === 3) {
              const arteActual = $('#detHeroArte');
              if (arteActual && !arteActual.classList.contains('listo')) {
                arteActual.classList.remove('listo');
              }
            }
          }
        }
      });
    } catch (e) {}
  });
}

function mandarComandoHero(mensaje) {
  const arte = $('#detHeroArte');
  if (!arte) return;
  const marco = arte.querySelector('iframe');
  if (!marco || !marco.contentWindow) return;
  try { marco.contentWindow.postMessage(JSON.stringify(mensaje), '*'); } catch (e) {}
}

function aplicarSonidoHero() {
  const t = estado.trailerActual;
  if (!t) return;
  if (t.sitio === 'vimeo') {
    mandarComandoHero({ method: 'setMuted', value: [!!estado.heroSilencio] });
    if (!estado.heroSilencio) mandarComandoHero({ method: 'setVolume', value: [1] });
    mandarComandoHero({ method: 'play' });
    return;
  }
  if (estado.heroSilencio) {
    mandarComandoHero({ event: 'command', func: 'mute', args: [] });
  } else {
    mandarComandoHero({ event: 'command', func: 'unMute', args: [] });
    mandarComandoHero({ event: 'command', func: 'playVideo', args: [] });
  }
}

function alternarSonidoHero(e) {
  if (e) { e.stopPropagation(); e.preventDefault(); }
  estado.heroSilencio = !estado.heroSilencio;
  const boton = $('#heroSonido');
  if (boton) boton.innerHTML = estado.heroSilencio ? ICO.mudo : ICO.sonido;
  const botonCine = $('#cineMute');
  if (botonCine) botonCine.innerHTML = estado.heroSilencio ? ICO.mudo : ICO.sonido;
  const t = estado.trailerActual;
  if (!t) return;
  if (estado.heroPlayer && estado.heroListo) {
    try {
      if (estado.heroSilencio) estado.heroPlayer.mute();
      else { estado.heroPlayer.unMute(); estado.heroPlayer.setVolume(100); }
    } catch (err) {}
    return;
  }
  if (t.sitio === 'vimeo') {
    mandarComandoHero({ method: 'setMuted', value: [!!estado.heroSilencio] });
    if (!estado.heroSilencio) mandarComandoHero({ method: 'setVolume', value: [1] });
    mandarComandoHero({ method: 'play' });
  } else if (estado.heroSilencio) {
    mandarComandoHero({ event: 'command', func: 'mute', args: [] });
  } else {
    mandarComandoHero({ event: 'command', func: 'unMute', args: [] });
    mandarComandoHero({ event: 'command', func: 'playVideo', args: [] });
  }
}

function urlTrailer(clave, sitio, modo, mudo) {
  if (sitio === 'vimeo') {
    if (modo === 'fondo') {
      return 'https://player.vimeo.com/video/' + encodeURIComponent(clave) +
        '?autoplay=1&loop=1' + (mudo ? '&muted=1' : '&muted=0') + '&background=' + (mudo ? '0' : '1');
    }
    return 'https://player.vimeo.com/video/' + encodeURIComponent(clave) + '?autoplay=1' + (mudo ? '&muted=1' : '');
  }
  if (modo === 'fondo') {
    return 'https://www.youtube.com/embed/' + encodeURIComponent(clave) +
      '?autoplay=1' + (mudo ? '&mute=1' : '') + '&controls=0&loop=1&playlist=' + encodeURIComponent(clave) +
      '&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&fs=0&cc_load_policy=0&enablejsapi=1&hl=es&cc_lang_pref=es';
  }
  return 'https://www.youtube.com/embed/' + encodeURIComponent(clave) +
    '?autoplay=1' + (mudo ? '&mute=1' : '') + '&rel=0&playsinline=1&controls=1&enablejsapi=1&hl=es&cc_lang_pref=es';
}

function pintarFondoTrailer(info) {
  const fondo = $('#trailerFondo');
  if (!fondo) return;
  const marco = $('#trailerFondoFrame');
  const imagen = $('#trailerFondoImg');
  const detalle = $('#detalle');
  const trailer = info && info.trailer ? info.trailer : '';
  const imagenFondo = info && info.imagenes && info.imagenes.length ? info.imagenes[0] : '';
  if (!trailer && !imagenFondo) {
    marco.src = 'about:blank';
    marco.hidden = true;
    imagen.hidden = true;
    imagen.removeAttribute('src');
    fondo.hidden = true;
    detalle.classList.remove('con-fondo');
    return;
  }
  if (trailer) {
    imagen.hidden = true;
    imagen.removeAttribute('src');
    marco.hidden = false;
    marco.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(trailer) +
      '?autoplay=1&mute=1&controls=0&loop=1&playlist=' + encodeURIComponent(trailer) +
      '&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&fs=0&cc_load_policy=0';
  } else {
    marco.src = 'about:blank';
    marco.hidden = true;
    imagen.hidden = false;
    imagen.src = imagenFondo;
  }
  fondo.hidden = false;
  detalle.classList.add('con-fondo');
}

function cerrarFondoTrailer() {
  const fondo = $('#trailerFondo');
  if (!fondo) return;
  $('#trailerFondoFrame').src = 'about:blank';
  $('#trailerFondoFrame').hidden = true;
  $('#trailerFondoImg').hidden = true;
  $('#trailerFondoImg').removeAttribute('src');
  fondo.hidden = true;
  $('#detalle').classList.remove('con-fondo');
}

function abrirCine(clave, titulo, sitio) {
  $('#cineTitulo').textContent = titulo || 'Tráiler';
  $('#cine').classList.remove('solo-ui');
  document.body.classList.remove('cine-hero');
  $('#cineControles').hidden = true;
  $('#cineFrame').hidden = false;
  $('#cineFrame').src = urlTrailer(clave, sitio || 'youtube', 'cine');
  $('#cine').hidden = false;
}

function abrirCineHero() {
  const t = estado.trailerActual;
  if (!t) return;
  const arte = $('#detHeroArte');
  const esYouTube = t.sitio === 'youtube' && arte && arte.querySelector('.hero-youtube');
  if (!esYouTube) {
    abrirCine(t.clave, t.titulo, t.sitio);
    return;
  }
  $('#cineTitulo').textContent = t.titulo || 'Tráiler';
  $('#cineFrame').hidden = true;
  $('#cineFrame').src = 'about:blank';
  $('#cine').classList.add('solo-ui');
  document.body.classList.add('cine-hero');
  $('#cineControles').hidden = false;
  $('#cineMute').innerHTML = estado.heroSilencio ? ICO.mudo : ICO.sonido;
  $('#cine').hidden = false;
  estado.cineConHero = true;
  if (estado.timerCine) clearInterval(estado.timerCine);
  estado.timerCine = setInterval(actualizarCine, 250);
  actualizarCine();
}

function actualizarCine() {
  if (!estado.cineConHero) return;
  const p = estado.heroPlayer;
  if (!p || !estado.heroListo) return;
  try {
    const t = p.getCurrentTime ? p.getCurrentTime() : 0;
    const d = p.getDuration ? p.getDuration() : 0;
    const barra = $('#cineBarra');
    if (barra && !barra.dataset.toca) barra.value = d > 0 ? Math.round((t / d) * 1000) : 0;
    $('#cineActual').textContent = fmtTiempo(t);
    $('#cineTotal').textContent = fmtTiempo(d);
    const st = p.getPlayerState ? p.getPlayerState() : 0;
    $('#cinePlay').innerHTML = (st === 1) ? ICO.pausa : ICO.play;
  } catch (e) {}
}

function cerrarCine() {
  if ($('#cine').hidden) return;
  document.body.classList.remove('cine-hero');
  $('#cine').classList.remove('solo-ui');
  estado.cineConHero = false;
  if (estado.timerCine) { clearInterval(estado.timerCine); estado.timerCine = null; }
  $('#cineFrame').src = 'about:blank';
  $('#cineFrame').hidden = false;
  $('#cineControles').hidden = true;
  $('#cine').hidden = true;
}

function normalizarFicha(d) {
  const item = { titulo: d.titulo || '', caratula: d.caratula || '', anio: d.anio || '' };
  if (Array.isArray(d.temporadas) && d.temporadas.length) {
    item.temporadas = d.temporadas.map(function (t) {
      const eps = (t.episodios || []).map(function (e, i) {
        return {
          episodio: e.episodio != null ? e.episodio : (i + 1),
          titulo: e.titulo || ('Episodio ' + (i + 1)),
          url: e.stream_url || e.url || ''
        };
      });
      return { temporada: t.temporada, episodios: eps };
    });
    return item;
  }
  let url = d.stream_url || d.url || '';
  if (!url && Array.isArray(d.calidades) && d.calidades.length) {
    const c0 = d.calidades[0];
    url = c0.stream_url || c0.url || '';
  }
  item.url = url;
  return item;
}

function abrirFicha(res) {
  empujarEstado({ vista: 'ficha' });
  if (!res.ruta_json) return;
  const archivo = String(res.ruta_json).split('/').pop();
  const token = ++estado.fichaToken;
  const url = API + '/ficha/' + encodeURIComponent(res.categoria) + '/' + encodeURIComponent(archivo) +
    (res.indice ? '?indice=' + res.indice : '');

  const poster = $('#detPoster');
  poster.onerror = function () { poster.onerror = null; poster.src = placeholder(res.titulo); };
  poster.src = res.caratula || placeholder(res.titulo);
  $('#detTitulo').textContent = res.titulo || '';
  $('#detMeta').textContent = [res.anio, res.categoria].filter(Boolean).join(' · ');
  $('#detTipo').textContent = '';
  estado.caratulaActual = res.caratula || '';
  $('#detTemporadas').innerHTML = '';
  $('#detTmdb').innerHTML = '<div class="det-cargando">Cargando ficha…</div>';
  pintarHeroTrailer(null);
  mostrarCargaFicha();
  $('#detalle').hidden = false;

  tmdbBuscar(res.titulo, res.anio).then(function (info) {
    if (token !== estado.fichaToken) return;
    pintarTmdb(info);
    quitarCargaFicha();
  }).catch(function () { if (token === estado.fichaToken) quitarCargaFicha(); });

  fetch(url).then(function (r) { return r.json(); }).then(function (datos) {
    if (token !== estado.fichaToken) return;
    const item = normalizarFicha(datos);

    $('#detTitulo').textContent = item.titulo || res.titulo || '';
    $('#detMeta').textContent = [item.anio, res.categoria].filter(Boolean).join(' · ');
    $('#detTipo').textContent = item.temporadas ? 'Serie' : 'Título';
    pintarAccionesFicha({
      url: item.url || item.temporadas ? (item.url || ('serie:' + (item.titulo || res.titulo || ''))) : '',
      tipo: item.temporadas ? 'serie' : tipoDeSeccion(estado.seccionActual),
      titulo: item.titulo || res.titulo || '',
      caratula: item.caratula || res.caratula || ''
    });

    if (item.caratula) poster.src = item.caratula;

    const caja = $('#detTemporadas');
    caja.innerHTML = '';

    if (item.temporadas) {
      item.temporadas.forEach(function (t) {
        const det = document.createElement('details');
        det.className = 'temp';
        const sum = document.createElement('summary');
        sum.textContent = 'Temporada ' + t.temporada + ' · ' + t.episodios.length + ' episodios';
        det.appendChild(sum);
        const ol = document.createElement('ol');
        t.episodios.forEach(function (ep) {
          const li = document.createElement('li');
          li.textContent = ep.titulo;
          if (ep.url) {
            li.className = 'jugable';
            li.addEventListener('click', function () { reproducir(ep.url, ep.titulo, 0, item.caratula || ''); });
          }
          ol.appendChild(li);
        });
        det.appendChild(ol);
        caja.appendChild(det);
      });
    } else if (item.url) {
      const btn = document.createElement('button');
      btn.className = 'chip activo';
      btn.textContent = 'Reproducir';
      btn.addEventListener('click', function () { reproducir(item.url, item.titulo, 0, item.caratula || ''); });
      caja.appendChild(btn);
    }
  }).catch(function () {});
}

function cerrarDetalle() {
  const acc = $('#detAcciones');
  if (acc) { acc.hidden = true; acc.innerHTML = ''; }
  estado.itemActual = null;
  cerrarCine();
  const det = $('#detalle');
  if (det) { det.hidden = true; det.classList.remove('cargando', 'lista'); }
  $('#detTmdb').innerHTML = '';
  cerrarFondoTrailer();
  pintarHeroTrailer(null);
}

function urlReproducible(url) {
  const baja = url.toLowerCase();
  if (baja.indexOf('/live/') >= 0 && baja.slice(-3) === '.ts') return url.slice(0, -3) + '.m3u8';
  return url;
}

function limpiarMotorPlayback() {
  const video = $('#video');
  if (estado.hls) { try { estado.hls.destroy(); } catch (e) {} estado.hls = null; }
  if (estado.ts) { try { estado.ts.destroy(); } catch (e) {} estado.ts = null; }
  estado.hlsNiveles = [];
  if (estado.playTimer) { clearTimeout(estado.playTimer); estado.playTimer = null; }
  estado.playFallo = null;
  const cal = $('#plCalidad'); if (cal) cal.hidden = true;
  try { video.pause(); } catch (e) {}
  video.removeAttribute('src');
  try { video.load(); } catch (e) {}
}

function limpiarReproductor() {
  estado.playToken = (estado.playToken || 0) + 1;
  estado.intentoActual = null;
  limpiarMotorPlayback();
}

function urlM3u8(u) {
  const s = String(u || '');
  if (/\.m3u8(\?|$)/i.test(s)) return s;
  const q = s.indexOf('?');
  const base = q >= 0 ? s.slice(0, q) : s;
  const cola = q >= 0 ? s.slice(q) : '';
  return base + '.m3u8' + cola;
}

function intentosReproduccion(url) {
  const baja = String(url || '').toLowerCase();
  const lista = [];
  const meter = function (tipo, u) {
    if (!u) return;
    for (let i = 0; i < lista.length; i++) if (lista[i].tipo === tipo && lista[i].url === u) return;
    lista.push({ tipo: tipo, url: u });
  };
  const video = $('#video');
  const hlsJs = !!(window.Hls && window.Hls.isSupported());
  const nativoHls = !!(video && video.canPlayType && video.canPlayType('application/vnd.apple.mpegurl'));
  const mpegtsOk = !!(window.mpegts && window.mpegts.isSupported());
  const esM3u8 = /\.m3u8(\?|$)/i.test(baja) || baja.indexOf('format=m3u8') >= 0;
  const esDirecto = /\.(mp4|m4v|webm|mkv|mov|mp3|aac|ogg|m4a|flac)(\?|$)/i.test(baja);
  const proxyUrl = API + '/hls/playlist?url=' + encodeURIComponent(urlM3u8(url));
  const esSafari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent || '');
  if (esM3u8) {
    if (esSafari) meter('proxy', proxyUrl);
    if (hlsJs) meter('hls', url);
    if (!esSafari) meter('proxy', proxyUrl);
    if (!hlsJs && nativoHls) meter('directo', url);
    return lista;
  }
  if (esDirecto) {
    meter('directo', url);
    if (hlsJs) meter('hls', url);
    return lista;
  }
  if (/\.ts(\?|$)/i.test(baja)) {
    if (mpegtsOk) meter('ts', url);
    if (esSafari) meter('proxy', proxyUrl);
    if (hlsJs) meter('hls', urlM3u8(url));
    if (!esSafari) meter('proxy', proxyUrl);
  } else {
    if (esSafari) {
      meter('proxy', proxyUrl);
      if (hlsJs) meter('hls', urlM3u8(url));
    } else {
      if (hlsJs) meter('hls', urlM3u8(url));
      if (mpegtsOk) meter('ts', url);
      meter('proxy', proxyUrl);
    }
  }
  meter('directo', url);
  return lista;
}

function reescribirM3u8(texto, urlFinal) {
  let u = null;
  try { u = new URL(urlFinal); } catch (e) { return texto; }
  const token = u.search || '';
  const lineas = String(texto || '').split(/\r?\n/);
  for (let i = 0; i < lineas.length; i++) {
    const l = lineas[i].trim();
    if (!l || l.charAt(0) === '#') continue;
    let abs = null;
    try { abs = new URL(l, urlFinal); } catch (e) { continue; }
    if (!abs.search && token) abs.search = token;
    lineas[i] = abs.toString();
  }
  return lineas.join('\n');
}

function crearCargadorHls() {
  if (!window.Hls || !window.Hls.DefaultConfig || !window.Hls.DefaultConfig.loader) return null;
  const Base = window.Hls.DefaultConfig.loader;
  class Cargador extends Base {
    load(context, config, callbacks) {
      const url = String((context && context.url) || '');
      if (url.indexOf('/hls/playlist') >= 0 || !/\.m3u8(\?|$)/i.test(url)) {
        super.load(context, config, callbacks);
        return;
      }
      const stats = { aborted: false, loaded: 0, total: 0, retry: 0, trequest: performance.now(), tfirst: 0, tload: 0 };
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      this.context = context;
      this.stats = stats;
      if (ctrl) this.abort = function () { try { ctrl.abort(); } catch (e) {} };
      fetch(url, { signal: ctrl ? ctrl.signal : undefined, cache: 'no-store' })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.text().then(function (t) { return { t: t, u: r.url || url }; });
        })
        .then(function (res) {
          const texto = reescribirM3u8(res.t, res.u);
          stats.tfirst = stats.tload = performance.now();
          stats.loaded = stats.total = texto.length;
          callbacks.onSuccess({ url: res.u, data: texto }, stats, context, null);
        })
        .catch(function (e) {
          if (stats.aborted) return;
          stats.tload = performance.now();
          callbacks.onError({ code: 0, text: String((e && e.message) || e) }, context, null, stats);
        });
    }
  }
  return Cargador;
}

function reproducirConCadena(url, inicio) {
  estado.playToken = (estado.playToken || 0) + 1;
  estado.playIntentos = intentosReproduccion(url);
  estado.playIntento = -1;
  estado.inicioVideo = inicio || 0;
  siguienteIntentoPlay(estado.playToken);
}

function siguienteIntentoPlay(token) {
  if (token !== estado.playToken) return;
  const video = $('#video');
  const cont = $('#player');
  const intentos = estado.playIntentos || [];
  estado.playIntento++;
  estado.intentoActual = null;
  if (estado.playIntento >= intentos.length) {
    limpiarMotorPlayback();
    cont.classList.remove('cargando');
    mostrarAvisoPlayer('No se pudo reproducir');
    return;
  }
  const it = intentos[estado.playIntento];
  limpiarMotorPlayback();
  estado.intentoActual = it;
  cont.classList.add('cargando');
  let cerrado = false;
  const listo = function () {
    if (cerrado) return;
    cerrado = true;
    if (estado.playTimer) { clearTimeout(estado.playTimer); estado.playTimer = null; }
    video.removeEventListener('playing', listo);
    estado.playFallo = null;
    cont.classList.remove('cargando');
  };
  const fallar = function () {
    if (cerrado) return;
    if (token !== estado.playToken) return;
    cerrado = true;
    if (estado.playTimer) { clearTimeout(estado.playTimer); estado.playTimer = null; }
    video.removeEventListener('playing', listo);
    estado.playFallo = null;
    estado.intentoActual = null;
    limpiarMotorPlayback();
    setTimeout(function () { siguienteIntentoPlay(token); }, 120);
  };
  estado.playFallo = fallar;
  estado.playTimer = setTimeout(fallar, 15000);
  video.addEventListener('playing', listo);
  const arrancar = function () {
    if (!estado.quererPlay) return;
    const p = video.play();
    if (p && p.catch) p.catch(function () {
      if (token !== estado.playToken) return;
      try { video.muted = true; } catch (e) {}
      const p2 = video.play();
      if (p2 && p2.catch) p2.catch(function () { pintarBotonPlay(); mostrarControles(); });
    });
  };
  if (it.tipo === 'hls' || it.tipo === 'proxy') {
    if (window.Hls && window.Hls.isSupported()) {
      try {
        const CargadorHls = crearCargadorHls();
        estado.hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 30,
          maxBufferLength: 30,
          manifestLoadingTimeOut: 6000,
          manifestLoadingMaxRetry: 1,
          levelLoadingTimeOut: 6000,
          levelLoadingMaxRetry: 1,
          fragLoadingTimeOut: 14000,
          fragLoadingMaxRetry: 2,
          loader: CargadorHls || undefined,
          pLoader: CargadorHls || undefined
        });
        estado.hls.on(window.Hls.Events.MANIFEST_PARSED, function (evt, data) {
          if (token !== estado.playToken) return;
          try {
            const lv = (data && data.levels) || estado.hls.levels || [];
            estado.hlsNiveles = lv.map(function (l) { return { height: l.height || 0, bitrate: l.bitrate || 0 }; });
            estado.hls.currentLevel = -1;
          } catch (e) { estado.hlsNiveles = []; }
          arrancar();
        });
        estado.hls.on(window.Hls.Events.ERROR, function (evt, data) {
          if (token !== estado.playToken) return;
          if (data && data.fatal) fallar();
        });
        estado.hls.loadSource(it.url);
        estado.hls.attachMedia(video);
      } catch (e) { fallar(); }
    } else {
      video.src = it.url;
      arrancar();
    }
  } else if (it.tipo === 'ts') {
    if (window.mpegts && window.mpegts.isSupported()) {
      try {
        estado.ts = window.mpegts.createPlayer({ type: 'mpegts', isLive: true, url: it.url }, {
          enableWorker: true,
          enableStashBuffer: false,
          stashInitialSize: 128,
          lazyLoad: false,
          autoCleanupSourceBuffer: true,
          liveBufferLatencyChasing: true
        });
        estado.ts.attachMediaElement(video);
        estado.ts.on(window.mpegts.Events.ERROR, function () { if (token === estado.playToken) fallar(); });
        estado.ts.load();
        arrancar();
      } catch (e) { fallar(); }
    } else {
      fallar();
    }
  } else {
    video.src = it.url;
    arrancar();
  }
}

function fmtTiempo(seg) {
  if (!isFinite(seg) || seg < 0) seg = 0;
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = Math.floor(seg % 60);
  const d = function (n) { return n < 10 ? '0' + n : String(n); };
  return (h ? h + ':' + d(m) : String(m)) + ':' + d(s);
}

let temporizadorUi = null;

function mostrarControles() {
  const cont = $('#player');
  cont.classList.remove('oculto');
  if (temporizadorUi) clearTimeout(temporizadorUi);
  temporizadorUi = setTimeout(function () {
    if (!$('#video').paused && !cont.classList.contains('cargando')) cont.classList.add('oculto');
  }, 3200);
}

function pintarBotonPlay() {
  const v = $('#video');
  $('#plPlay').innerHTML = v.paused ? ICO.play : ICO.pausa;
  $('#player').classList.toggle('detenido', v.paused);
}

const USUARIO_PROVEEDOR_BASE = 'Yafet629U';
const CLAVE_PROVEEDOR_BASE = '1fd85ec2';

function conCredenciales(url) {
  const c = window.ApCuenta && window.ApCuenta.credenciales ? window.ApCuenta.credenciales() : null;
  if (!c || !c.usuario || !c.clave) return url;
  let u = String(url || '');
  const ue = encodeURIComponent(c.usuario);
  const ce = encodeURIComponent(c.clave);
  u = u.split('/' + USUARIO_PROVEEDOR_BASE + '/' + CLAVE_PROVEEDOR_BASE + '/').join('/' + ue + '/' + ce + '/');
  u = u.split('username=' + USUARIO_PROVEEDOR_BASE).join('username=' + ue);
  u = u.split('password=' + CLAVE_PROVEEDOR_BASE).join('password=' + ce);
  u = u.replace(/([?&])username=[^&]*/g, '$1username=' + ue);
  u = u.replace(/([?&])password=[^&]*/g, '$1password=' + ce);
  return u;
}

function tipoReproduccion(url) {
  const baja = String(url || '').toLowerCase();
  if (baja.indexOf('/live/') >= 0 || /\.ts(\?|$)/.test(baja) || estado.seccionActual === 'tv') return 'tv';
  if (estado.seccionActual === 'series') return 'serie';
  return 'pelicula';
}

function tipoDeSeccion(sec) {
  const k = String(sec || '').toLowerCase();
  if (k === 'series') return 'serie';
  if (k === 'tv' || k === 'tv_en_vivo') return 'tv';
  if (k === 'karaoke') return 'karaoke';
  if (k === 'adultos') return 'adultos';
  return 'pelicula';
}

function tipoPorCategoria(cat) {
  const k = String(cat || '').toLowerCase();
  if (k.indexOf('karaoke') >= 0) return 'karaoke';
  if (k.indexOf('adulto') >= 0) return 'adultos';
  if (k.indexOf('serie') >= 0) return 'serie';
  if (k === 'tv' || k.indexOf('tv_') >= 0 || k.indexOf('canal') >= 0) return 'tv';
  return 'pelicula';
}

function etiquetaTipo(t) {
  const k = String(t || '').toLowerCase();
  if (k === 'tv') return 'TV';
  if (k === 'serie') return 'Serie';
  if (k === 'karaoke') return 'Karaoke';
  if (k === 'adultos') return 'Adultos';
  if (k === 'pelicula') return 'Película';
  return k ? k.charAt(0).toUpperCase() + k.slice(1) : 'Película';
}

function reportarFinal(accion) {
  if (!estado.metaVideo || !window.ApCuenta || !window.ApCuenta.reportar) return;
  const video = $('#video');
  if (!video) return;
  const dur = isFinite(video.duration) ? video.duration : 0;
  const pos = video.currentTime || 0;
  window.ApCuenta.reportar({
    tipo: estado.metaVideo.tipo,
    titulo: estado.metaVideo.titulo,
    url: estado.metaVideo.url,
    caratula: estado.metaVideo.caratula,
    posicion: pos,
    duracion: dur,
    delta: 0,
    accion: accion || 'cierre',
    keepalive: true
  });
}

function reproducir(url, titulo, inicio, caratula, sinHist) {
  if (!url) return;
  const video = $('#video');
  const cont = $('#player');
  if (!sinHist) empujarEstado({ vista: 'player' });
  estado.quererPlay = true;
  if (caratula) estado.caratulaActual = caratula;
  if (estado.metaVideo) {
    reportarFinal('cierre');
    estado.metaVideo = null;
  }
  cerrarDetalle();
  cont.hidden = false;
  cont.classList.add('detenido');
  cont.classList.remove('oculto');
  limpiarReproductor();

  $('#plTitulo').textContent = titulo || '';
  $('#plActual').textContent = '0:00';
  $('#plTotal').textContent = '0:00';
  $('#plBarra').value = 0;

  if (cont.requestFullscreen) {
    cont.requestFullscreen().catch(function () {});
  } else if (cont.webkitRequestFullscreen) {
    try { cont.webkitRequestFullscreen(); } catch (e) {}
  } else if (video.webkitEnterFullscreen) {
    try { video.webkitEnterFullscreen(); } catch (e) {}
  }

  const destino = urlReproducible(conCredenciales(url));
  estado.urlActual = destino;
  estado.metaVideo = {
    tipo: tipoReproduccion(url),
    titulo: titulo || '',
    url: url,
    caratula: caratula || estado.caratulaActual || ''
  };
  estado.ultimoReporte = performance.now();
  estado.inicioVideo = inicio || 0;
  const esTvVideo = tipoReproduccion(url) === 'tv';
  cont.classList.toggle('tv-player', esTvVideo);
  const cal = $('#plCalidad'); if (cal) cal.hidden = true;
  const av = $('#plAviso'); if (av) av.hidden = true;
  const lk = $('#plLike'); if (lk) lk.classList.remove('on');
  const dk = $('#plDislike'); if (dk) dk.classList.remove('on', 'dis');
  estado.hlsNiveles = [];
  if (window.ApCuenta && window.ApCuenta.reportar) {
    window.ApCuenta.reportar({
      tipo: estado.metaVideo.tipo,
      titulo: estado.metaVideo.titulo,
      url: estado.metaVideo.url,
      caratula: estado.metaVideo.caratula,
      posicion: inicio || 0,
      duracion: 0,
      delta: 0,
      accion: 'inicio'
    });
  }
  reproducirConCadena(destino, inicio || 0);
  mostrarControles();
  if (!esTvVideo) actualizarAccionesPlayer();
  if (window.ApCuenta && window.ApCuenta.revisar) window.ApCuenta.revisar();
}

function cerrarPlayer() {
  estado.quererPlay = false;
  reportarFinal('cierre');
  estado.metaVideo = null;
  limpiarReproductor();
  const cont = $('#player');
  cont.classList.remove('tv-player');
  cont.hidden = true;
  cont.classList.remove('cargando', 'oculto', 'detenido');
  if (document.fullscreenElement === cont && document.exitFullscreen) {
    document.exitFullscreen().catch(function () {});
  } else if (document.webkitFullscreenElement === cont && document.webkitExitFullscreen) {
    try { document.webkitExitFullscreen(); } catch (e) {}
  }
  setTimeout(pintarContinuar, 600);
}

let avisoPlayerTimer = null;

function mostrarAvisoDetalle(texto) {
  const av = $('#detAviso');
  if (!av) return;
  av.textContent = texto;
  av.hidden = false;
  if (avisoPlayerTimer) clearTimeout(avisoPlayerTimer);
  avisoPlayerTimer = setTimeout(function () { av.hidden = true; }, 1900);
}

function mostrarAvisoPlayer(texto) {
  const av = $('#plAviso');
  if (!av) return;
  av.textContent = texto;
  av.hidden = false;
  if (avisoPlayerTimer) clearTimeout(avisoPlayerTimer);
  avisoPlayerTimer = setTimeout(function () { av.hidden = true; }, 1900);
}

function actualizarAccionesPlayer() {
  if (!estado.metaVideo || !window.ApCuenta || !window.ApCuenta.listasDe) return;
  const url = estado.metaVideo.url;
  window.ApCuenta.listasDe(url).then(function (e) {
    if (!estado.metaVideo || estado.metaVideo.url !== url) return;
    const lk = $('#plLike');
    const dk = $('#plDislike');
    if (lk) lk.classList.toggle('on', !!(e && e.me_gusta));
    if (dk) { dk.classList.toggle('on', !!(e && e.no_me_gusta)); dk.classList.toggle('dis', !!(e && e.no_me_gusta)); }
  }).catch(function () {});
}

function alternarAccionPlayer(lista) {
  if (!estado.metaVideo) return;
  if (!window.ApCuenta || !window.ApCuenta.toggleLista || !window.ApCuenta.sesion || !window.ApCuenta.sesion()) {
    mostrarAvisoPlayer('Inicia sesión para guardar');
    return;
  }
  const meta = {
    url: estado.metaVideo.url,
    titulo: estado.metaVideo.titulo,
    caratula: estado.metaVideo.caratula,
    tipo: estado.metaVideo.tipo
  };
  window.ApCuenta.toggleLista(meta, lista).then(function (r) {
    if (!r || !r.estados) return;
    const lk = $('#plLike');
    const dk = $('#plDislike');
    if (lk) lk.classList.toggle('on', !!r.estados.me_gusta);
    if (dk) { dk.classList.toggle('on', !!r.estados.no_me_gusta); dk.classList.toggle('dis', !!r.estados.no_me_gusta); }
    if (lista === 'me_gusta') mostrarAvisoPlayer(r.estados.me_gusta ? 'Te gusta ✓' : 'Me gusta quitado');
    else mostrarAvisoPlayer(r.estados.no_me_gusta ? 'No te gusta registrado' : 'No me gusta quitado');
  }).catch(function () { mostrarAvisoPlayer('Inicia sesión para guardar'); });
}

function pintarCalidad() {
  const caja = $('#plCalidad');
  if (!caja) return;
  caja.innerHTML = '';
  const crear = function (etiqueta, sub, nivel, activo) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pl-cal-item' + (activo ? ' on' : '');
    b.innerHTML = '<span>' + escapar(etiqueta) + '</span>' + (sub ? '<small>' + escapar(sub) + '</small>' : '');
    b.addEventListener('click', function () {
      if (estado.hls) {
        try { estado.hls.currentLevel = nivel; if (nivel >= 0) estado.hls.loadLevel = nivel; } catch (e) {}
      }
      caja.hidden = true;
      mostrarAvisoPlayer('Calidad: ' + etiqueta);
    });
    caja.appendChild(b);
  };
  const niveles = estado.hlsNiveles || [];
  if (estado.hls && niveles.length) {
    const actual = typeof estado.hls.currentLevel === 'number' && estado.hls.currentLevel >= -1 ? estado.hls.currentLevel : -1;
    crear('Automática', 'Máxima · 100%', -1, actual === -1);
    niveles.map(function (n, i) { return { n: n, i: i }; })
      .sort(function (a, b) { return (b.n.height || b.n.bitrate || 0) - (a.n.height || a.n.bitrate || 0); })
      .forEach(function (o) {
        const alto = o.n.height || 0;
        const et = alto ? (alto + 'p') : (Math.round((o.n.bitrate || 0) / 1000) + ' kbps');
        crear(et, alto ? '100%' : '', o.i, actual === o.i);
      });
  } else {
    const info = document.createElement('div');
    info.className = 'pl-cal-item on';
    info.innerHTML = '<span>Calidad original</span><small>100%</small>';
    caja.appendChild(info);
  }
}

function prepararPlayer() {
  const video = $('#video');
  const cont = $('#player');
  const barra = $('#plBarra');

  $('#plPlay').addEventListener('click', function () {
    if (video.paused) {
      estado.quererPlay = true;
      const p = video.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      estado.quererPlay = false;
      video.pause();
    }
    mostrarControles();
  });

  video.addEventListener('click', mostrarControles);
  video.addEventListener('play', function () { pintarBotonPlay(); mostrarControles(); });
  video.addEventListener('pause', function () { pintarBotonPlay(); mostrarControles(); });
  video.addEventListener('ended', function () { estado.quererPlay = false; pintarBotonPlay(); mostrarControles(); });
  const reintentarPlay = function () {
    if (estado.quererPlay && video.paused && !video.ended) {
      const p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
  };
  video.addEventListener('loadeddata', reintentarPlay);
  video.addEventListener('canplay', reintentarPlay);
  video.addEventListener('loadedmetadata', reintentarPlay);
  video.addEventListener('waiting', function () { cont.classList.add('cargando'); });
  video.addEventListener('playing', function () { cont.classList.remove('cargando'); pintarBotonPlay(); mostrarControles(); });
  video.addEventListener('canplay', function () { cont.classList.remove('cargando'); });
  video.addEventListener('loadedmetadata', function () {
    $('#plTotal').textContent = isFinite(video.duration) ? fmtTiempo(video.duration) : 'EN VIVO';
  });
  video.addEventListener('timeupdate', function () {
    $('#plActual').textContent = fmtTiempo(video.currentTime);
    if (!video.duration || !isFinite(video.duration)) return;
    if (!barra.dataset.toca) barra.value = Math.round((video.currentTime / video.duration) * 1000);
  });

  const soltar = function () { delete barra.dataset.toca; };
  barra.addEventListener('input', function () {
    barra.dataset.toca = '1';
    if (video.duration && isFinite(video.duration)) {
      const t = (barra.value / 1000) * video.duration;
      video.currentTime = t;
      $('#plActual').textContent = fmtTiempo(t);
    }
  });
  barra.addEventListener('change', function () {
    soltar();
    if (estado.metaVideo) reportarAvance('salto');
  });
  barra.addEventListener('touchend', soltar);

  $('#plSonido').addEventListener('click', function () {
    video.muted = !video.muted;
    $('#plSonido').innerHTML = video.muted ? ICO.mudo : ICO.sonido;
    mostrarControles();
  });

  const reportarAvance = function (accion) {
    if (!estado.metaVideo || !window.ApCuenta || !window.ApCuenta.reportar) return;
    const ahora = performance.now();
    const delta = (ahora - (estado.ultimoReporte || ahora)) / 1000;
    const act = accion || 'progreso';
    if (act === 'progreso' && delta < 3) return;
    estado.ultimoReporte = ahora;
    window.ApCuenta.reportar({
      tipo: estado.metaVideo.tipo,
      titulo: estado.metaVideo.titulo,
      url: estado.metaVideo.url,
      caratula: estado.metaVideo.caratula,
      posicion: video.currentTime || 0,
      duracion: isFinite(video.duration) ? video.duration : 0,
      delta: Math.max(0, Math.min(120, delta)),
      accion: act,
      keepalive: act !== 'progreso'
    });
  };
  setInterval(function () {
    if (video && !video.paused && !video.ended) reportarAvance('progreso');
  }, 12000);
  video.addEventListener('pause', function () { reportarAvance('pausa'); });
  video.addEventListener('ended', function () { reportarAvance('fin'); });
  video.addEventListener('loadedmetadata', function () {
    if (estado.inicioVideo > 5 && isFinite(video.duration)) {
      try { video.currentTime = Math.min(estado.inicioVideo, Math.max(0, video.duration - 5)); } catch (e) {}
    }
    estado.inicioVideo = 0;
  });

  $('#plPantalla').addEventListener('click', function () {
    if (document.fullscreenElement === cont) {
      if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
      return;
    }
    if (cont.requestFullscreen) cont.requestFullscreen().catch(function () {});
  });
}

function configurarInstalacion() {
  const boton = $('#btnInstalar');
  let prompt = null;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    prompt = e;
    boton.hidden = false;
  });

  boton.addEventListener('click', function () {
    if (!prompt) return;
    prompt.prompt();
    prompt.userChoice.then(function () {
      prompt = null;
      boton.hidden = true;
    });
  });

  window.addEventListener('appinstalled', function () {
    boton.hidden = true;
    prompt = null;
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      reg.update().catch(function () {});
      setInterval(function () { reg.update().catch(function () {}); }, 60000);
    }).catch(function () {});
    let recargando = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (recargando) return;
      recargando = true;
      location.reload();
    });
  }
}

function tiposContinuarDeSeccion(sec) {
  if (sec === 'peliculas') return ['pelicula'];
  if (sec === 'series') return ['serie'];
  return [];
}

const SECCION_FILAS = {};

function guardarFilaCache(sec, key, nodos, firma, oculta, pista, fila) {
  const mapa = SECCION_FILAS[sec] || (SECCION_FILAS[sec] = {});
  mapa[key] = { nodos: nodos, firma: firma, hidden: oculta };
  pista.replaceChildren();
  nodos.forEach(function (n) { pista.appendChild(n); });
  pista.dataset.firma = firma;
  pista.dataset.seccion = sec;
  fila.hidden = oculta;
}

function aplicarFilaCache(sec, key, pista, fila) {
  const mapa = SECCION_FILAS[sec];
  const s = mapa && mapa[key];
  if (!s) return false;
  pista.replaceChildren();
  s.nodos.forEach(function (n) { pista.appendChild(n); });
  pista.dataset.firma = s.firma;
  pista.dataset.seccion = sec;
  fila.hidden = s.hidden;
  return true;
}

function restaurarFilasSeccion(sec) {
  [['cont', '#contFila', '#contPista'], ['rec', '#recFila', '#recPista'], ['guard', '#guardFila', '#guardPista']].forEach(function (c) {
    const fila = $(c[1]);
    const pista = $(c[2]);
    if (!fila || !pista) return;
    if (!aplicarFilaCache(sec, c[0], pista, fila)) {
      pista.replaceChildren();
      pista.dataset.firma = '';
      pista.dataset.seccion = sec;
      fila.hidden = true;
    }
  });
}

function esVistaFicha() {
  return estado.seccionActual === 'peliculas' || estado.seccionActual === 'series';
}

function abrirFichaItem(it) {
  if (!it || !it.titulo) return false;
  if (it.tipo === 'tv') return false;
  const esSerie = it.tipo === 'serie' || String(it.url || '').indexOf('serie:') === 0;
  const stream = String(it.url || '').indexOf('serie:') === 0 ? '' : (it.stream_url || it.url || '');
  abrirFichaPaquete({
    id: it.titulo,
    titulo: it.titulo,
    caratula: it.caratula || '',
    stream_url: esSerie ? '' : stream,
    temporadas: esSerie ? [] : undefined
  });
  return true;
}

function pintarContinuar() {
  const fila = $('#contFila');
  const pista = $('#contPista');
  if (!fila || !pista) return;
  if (!window.ApCuenta || !window.ApCuenta.continuar) { fila.hidden = true; return; }
  const cabCont = $('#catCabecera');
  if (cabCont && !cabCont.hidden) { if (!fila.hidden) fila.hidden = true; return; }
  const seccionPedida = estado.seccionActual || 'tv';
  window.ApCuenta.continuar().then(function (d) {
    if (seccionPedida !== estado.seccionActual) { pintarContinuar(); return; }
    let items;
    if (seccionPedida === 'tv' || seccionPedida === 'tv_en_vivo') {
      items = (d && d.continuar_tv) || [];
    } else {
      const permitidos = tiposContinuarDeSeccion(seccionPedida);
      items = ((d && d.continuar) || []).filter(function (it) { return permitidos.indexOf(it.tipo) >= 0; });
    }
    const perfil = d && d.perfil;
    const etiqueta = $('#contPerfil');
    if (etiqueta) etiqueta.textContent = perfil ? (perfil.tipo === 'dueno' ? 'Tu cuenta' : perfil.nombre) : '';
    const guardadosUrls = {};
    (((d && d.listas) || {}).ver_despues || []).forEach(function (x) { guardadosUrls[x.url] = true; });
    if (!items.length) { guardarFilaCache(seccionPedida, 'cont', [], '', true, pista, fila); return; }
    const firma = items.map(function (x) { return (x.url || '') + '|' + (x.titulo || '') + '|' + (x.caratula || '') + '|' + (x.posicion ? Math.round(x.posicion / 5) : '') + '|' + (x.de || ''); }).join('~');
    const mapaF = SECCION_FILAS[seccionPedida] || {};
    const snapF = mapaF['cont'];
    if (snapF && snapF.firma === firma) {
      if (pista.dataset.seccion !== seccionPedida || pista.dataset.firma !== firma || fila.hidden !== snapF.hidden) aplicarFilaCache(seccionPedida, 'cont', pista, fila);
      return;
    }
    const frag = document.createDocumentFragment();
    items.slice(0, 15).forEach(function (it) {
      const esTv = it.tipo === 'tv' || it.vivo;
      const dur = Number(it.duracion || 0);
      const pos = Number(it.posicion || 0);
      const pct = dur > 0 ? Math.max(3, Math.min(100, Math.round((pos / dur) * 100))) : 0;
      const rest = Number(it.restante || 0);
      const restTxt = esTv ? 'Último canal visto' : (rest >= 1 ? ('Quedan ' + Math.round(rest) + ' min') : 'Casi al final');
      const tipo = esTv ? 'En vivo' : (it.tipo === 'serie' ? 'Serie' : 'Película');
      const card = document.createElement('div');
      card.className = 'cont-card' + (esTv ? ' vivo' : '');
      card.innerHTML =
        '<button type="button" class="cont-abrir">' +
          '<span class="cont-art">' +
            '<img loading="lazy" decoding="async" alt="" src="' + escapar(it.caratula || placeholder(it.titulo || '')) + '">' +
            '<span class="cont-velo"></span>' +
            '<span class="cont-tipo' + (esTv ? ' vivo' : '') + '">' + escapar(tipo) + '</span>' +
            (esTv ? '' : '<span class="cont-pos">' + escapar(fmtTiempo(pos)) + '</span>') +
          '</span>' +
          '<span class="cont-info">' +
            '<b class="cont-titulo">' + escapar(it.titulo || 'Sin título') + '</b>' +
            '<span class="cont-meta">' + escapar(restTxt) + '</span>' +
            (esTv ? '<span class="cont-barra vivo"><i style="width:100%"></i></span>' : '<span class="cont-barra"><i style="width:' + pct + '%"></i></span>') +
          '</span>' +
        '</button>' +
        '<button type="button" class="mini-guardar' + (guardadosUrls[it.url] ? ' on' : '') + '" title="Guardar">' + ICO_ACC.favorito + '</button>';
      const img = card.querySelector('img');
      if (img) img.onerror = function () { img.onerror = null; img.src = placeholder(it.titulo || ''); };
      card.querySelector('.cont-abrir').addEventListener('click', function () {
        if (esVistaFicha() && abrirFichaItem(it)) return;
        reproducir(it.stream_url || it.url, it.titulo, esTv ? 0 : pos, it.caratula || '');
      });
      const bGuardar = card.querySelector('.mini-guardar');
      bGuardar.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (!window.ApCuenta || !window.ApCuenta.toggleLista) return;
        window.ApCuenta.toggleLista({ url: it.url, titulo: it.titulo, caratula: it.caratula || '', tipo: it.tipo || 'pelicula' }, 'ver_despues').then(function (r) {
          bGuardar.classList.toggle('on', !!(r && r.activo));
          pintarGuardados();
        }).catch(function () {});
      });
      attachLongPress(card.querySelector('.cont-abrir'), card);
      const quitarCont = document.createElement('button');
      quitarCont.type = 'button';
      quitarCont.className = 'mini-guardar rec-borrar';
      quitarCont.title = 'Quitar de continuar';
      quitarCont.innerHTML = ICO_ACC.eliminar;
      quitarCont.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (quitarCont.disabled) return;
        quitarCont.disabled = true;
        card.classList.add('quitando');
        setTimeout(function () { card.remove(); }, 160);
        if (!window.ApCuenta || !window.ApCuenta.eliminarHistorial) return;
        window.ApCuenta.eliminarHistorial(it.url).then(function () { pintarContinuar(); }).catch(function () { pintarContinuar(); });
      });
      card.appendChild(quitarCont);
      frag.appendChild(card);
    });
    const nodosFila = [];
    while (frag.firstChild) nodosFila.push(frag.removeChild(frag.firstChild));
    guardarFilaCache(seccionPedida, 'cont', nodosFila, firma, false, pista, fila);
  }).catch(function () { fila.hidden = true; });
}

function tiposCompartidosDeSeccion(sec) {
  if (sec === 'peliculas') return ['pelicula'];
  if (sec === 'series') return ['serie'];
  if (sec === 'tv' || sec === 'tv_en_vivo') return ['tv'];
  return ['pelicula', 'serie', 'tv'];
}

const EMOJIS_COMP = ['👍', '❤️', '😂', '😮', '😢', '😡', '🔥', '👏'];
let compartirPendiente = null;

function abrirCompartirModal(item) {
  if (!item || !item.url) return;
  if (!window.ApCuenta || !window.ApCuenta.sesion || !window.ApCuenta.sesion()) {
    mostrarAvisoDetalle('Inicia sesión para compartir');
    return;
  }
  const m = $('#compartirModal');
  if (!m) return;
  const pl = $('#player');
  const contenedor = document.fullscreenElement || document.webkitFullscreenElement || (pl && !pl.hidden ? pl : null);
  if (contenedor && m.parentNode !== contenedor) contenedor.appendChild(m);
  else if (!contenedor && m.parentNode !== document.body) document.body.appendChild(m);
  compartirPendiente = item;
  const caja = $('#compItem');
  if (caja) {
    caja.innerHTML = '<img loading="lazy" decoding="async" alt="" src="' + escapar(item.caratula || placeholder(item.titulo || '')) + '"><b>' + escapar(item.titulo || 'Sin título') + '</b>';
    const im = caja.querySelector('img');
    if (im) im.onerror = function () { im.onerror = null; im.src = placeholder(item.titulo || ''); };
  }
  const em = $('#compEmojis');
  if (em) {
    em.innerHTML = '<div class="comp-cargando">Cargando perfiles…</div>';
    const yo = (window.ApCuenta.sesion() || {}).perfil || {};
    window.ApCuenta.perfiles().then(function (lista) {
      if (compartirPendiente !== item) return;
      const otros = (lista || []).filter(function (p) { return p.id !== yo.id; });
      em.innerHTML = '';
      if (!otros.length) { em.innerHTML = '<div class="comp-cargando">No hay otros perfiles para compartir</div>'; return; }
      otros.forEach(function (p) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'comp-perfil';
        b.dataset.id = String(p.id);
        const ini = String(p.nombre || '?').trim().charAt(0).toUpperCase();
        b.innerHTML = '<span class="comp-avatar">' + escapar(ini) + '</span><span class="comp-nombre">' + escapar(p.nombre || '') + '</span><span class="comp-rol">' + (p.tipo === 'dueno' ? 'Principal' : 'Invitado') + '</span><span class="comp-check">✓</span>';
        b.addEventListener('click', function () { b.classList.toggle('on'); });
        em.appendChild(b);
      });
    }).catch(function () { em.innerHTML = '<div class="comp-cargando">Error al cargar perfiles</div>'; });
  }
  m.hidden = false;
}

function cerrarCompartirModal() {
  const m = $('#compartirModal');
  if (m) { m.hidden = true; if (m.parentNode !== document.body) document.body.appendChild(m); }
  compartirPendiente = null;
}

function enviarCompartirModal() {
  if (!compartirPendiente) { cerrarCompartirModal(); return; }
  const destinos = [];
  document.querySelectorAll('#compEmojis .comp-perfil.on').forEach(function (b) { destinos.push(Number(b.dataset.id)); });
  const item = compartirPendiente;
  if (!destinos.length) {
    const em = $('#compEmojis');
    if (em) {
      let aviso = em.querySelector('.comp-cargando');
      if (!aviso) { aviso = document.createElement('div'); aviso.className = 'comp-cargando'; em.appendChild(aviso); }
      aviso.textContent = 'Elige al menos un perfil';
    }
    return;
  }
  cerrarCompartirModal();
  window.ApCuenta.recomendar({
    url: item.url, titulo: item.titulo || '', caratula: item.caratula || '',
    tipo: item.tipo === 'tv' ? 'tv' : (item.tipo === 'serie' ? 'serie' : 'pelicula'),
    destinos: destinos
  }).then(function () {
    if (estado.metaVideo) mostrarAvisoPlayer('Compartido con los demás ✓');
    mostrarAvisoDetalle('Compartido con los demás ✓');
    pintarRecomendadas();
  }).catch(function () {
    mostrarAvisoDetalle('Inicia sesión para compartir');
  });
}

function reaccionarCompartido(it, emoji, btn) {
  if (!window.ApCuenta || !window.ApCuenta.reaccionar) return;
  const card = btn && btn.closest ? btn.closest('.rec-card') : null;
  if (card) {
    const eraMio = btn.classList.contains('mio');
    card.querySelectorAll('.rec-pill.mio').forEach(function (x) { x.classList.remove('mio', 'pop'); });
    if (!eraMio) {
      btn.classList.add('mio', 'pop');
      setTimeout(function () { btn.classList.remove('pop'); }, 320);
    }
  }
  window.ApCuenta.reaccionar(it.id, emoji).then(function () { pintarRecomendadas(); }).catch(function () { pintarRecomendadas(); });
}

function ocultarBasuras() {
  document.querySelectorAll('.rec-card.acciones, .cont-card.acciones').forEach(function (c) { c.classList.remove('acciones'); });
}

function attachLongPress(el, card, onLong) {
  let timer = null;
  let disparado = false;
  const cancelar = function () { if (timer) { clearTimeout(timer); timer = null; } el.classList.remove('manteniendo'); };
  el.addEventListener('pointerdown', function (ev) {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    cancelar();
    disparado = false;
    ocultarBasuras();
    el.classList.add('manteniendo');
    timer = setTimeout(function () {
      timer = null;
      disparado = true;
      el.classList.remove('manteniendo');
      try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) {}
      if (card) card.classList.add('acciones');
      if (onLong) onLong();
    }, 1000);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { el.addEventListener(n, cancelar); });
  el.addEventListener('click', function (ev) {
    if (!disparado) return;
    disparado = false;
    ev.preventDefault();
    ev.stopImmediatePropagation();
  }, true);
  el.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
}

function pintarRecomendadas() {
  const fila = $('#recFila');
  const pista = $('#recPista');
  if (!fila || !pista) return;
  if (!window.ApCuenta || !window.ApCuenta.recomendadas) { fila.hidden = true; return; }
  const cabRec = $('#catCabecera');
  if (cabRec && !cabRec.hidden) { if (!fila.hidden) fila.hidden = true; return; }
  const sec = estado.seccionActual || 'tv';
  const permitidos = tiposCompartidosDeSeccion(sec);
  window.ApCuenta.recomendadas().then(function (d) {
    if (sec !== estado.seccionActual) return;
    const todas = (d && d.recomendadas) || [];
    let items = todas.filter(function (it) {
      return permitidos.indexOf(it.tipo) >= 0;
    });
    if (!items.length) items = todas.slice();
    if (!items.length) { guardarFilaCache(sec, 'rec', [], '', true, pista, fila); return; }
    const yoNombre = ((window.ApCuenta.sesion() || {}).perfil || {}).nombre || 'Tú';
    const firma = items.map(function (x) { return (x.url || '') + '|' + (x.titulo || '') + '|' + (x.caratula || '') + '|' + (x.posicion ? Math.round(x.posicion / 5) : '') + '|' + (x.de || '') + '|' + (x.mio ? '1' : '0') + '|' + (x.destinos || []).join('/') + '|' + yoNombre + '|' + (x.reaccion || '') + '|' + (x.reacciones || []).map(function (r) { return r.emoji + r.total + (r.mio ? 'm' : '') + (r.nombres || []).join('/'); }).join(','); }).join('~');
    const mapaF = SECCION_FILAS[sec] || {};
    const snapF = mapaF['rec'];
    if (snapF && snapF.firma === firma) {
      if (pista.dataset.seccion !== sec || pista.dataset.firma !== firma || fila.hidden !== snapF.hidden) aplicarFilaCache(sec, 'rec', pista, fila);
      return;
    }
    const frag = document.createDocumentFragment();
    items.slice(0, 15).forEach(function (it) {
      const card = document.createElement('div');
      card.className = 'rec-card';
      const esMio = !!it.mio;
      const tipo = etiquetaTipo(it.tipo);
      const abrir = document.createElement('button');
      abrir.type = 'button';
      abrir.className = 'rec-abrir';
      abrir.innerHTML =
        '<span class="rec-art">' +
          '<img loading="lazy" decoding="async" alt="" src="' + escapar(it.caratula || placeholder(it.titulo || '')) + '">' +
          '<span class="rec-velo"></span>' +
          '<span class="rec-reac-ico" title="Reaccionar"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M8.3 14.6c1 1.5 2.2 2.2 3.7 2.2s2.7-.7 3.7-2.2"/><circle cx="9" cy="9.6" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="9.6" r="1" fill="currentColor" stroke="none"/></svg></span>' +
          '<span class="rec-tipo">' + tipo + '</span>' +
          '<span class="rec-de' + (esMio ? ' mio' : '') + '">' + 'De ' + escapar(esMio ? yoNombre : (it.de || 'AnnyPlay')) + ' · Para ' + escapar((it.destinos && it.destinos.length) ? it.destinos.join(', ') : 'todos') + '</span>' +
        '</span>' +
        '<span class="rec-info"><b class="rec-titulo">' + escapar(it.titulo || 'Sin título') + '</b></span>';
      const img = abrir.querySelector('img');
      if (img) img.onerror = function () { img.onerror = null; img.src = placeholder(it.titulo || ''); };
      abrir.addEventListener('click', function () {
        if (esVistaFicha() && abrirFichaItem(it)) return;
        reproducir(it.url, it.titulo, 0, it.caratula || '');
      });
      const guardar = document.createElement('button');
      guardar.type = 'button';
      guardar.className = 'mini-guardar';
      guardar.title = 'Guardar';
      guardar.innerHTML = ICO_ACC.favorito;
      guardar.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (!window.ApCuenta || !window.ApCuenta.toggleLista) return;
        window.ApCuenta.toggleLista({ url: it.url, titulo: it.titulo, caratula: it.caratula || '', tipo: it.tipo || 'pelicula' }, 'ver_despues').then(function (r) {
          guardar.classList.toggle('on', !!(r && r.activo));
          pintarGuardados();
        }).catch(function () {});
      });
      card.appendChild(abrir);
      attachLongPress(abrir, card);
      const quitar = document.createElement('button');
      quitar.type = 'button';
      quitar.className = 'mini-guardar rec-borrar';
      quitar.title = esMio ? 'Eliminar mi compartido' : 'Eliminar compartido';
      quitar.innerHTML = ICO_ACC.eliminar;
      quitar.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (quitar.disabled) return;
        quitar.disabled = true;
        card.classList.add('quitando');
        setTimeout(function () { card.remove(); }, 160);
        if (!window.ApCuenta || !window.ApCuenta.eliminarRecomendacion) return;
        if (esMio) {
          window.ApCuenta.eliminarRecomendacion(it.url).then(function () { pintarRecomendadas(); }).catch(function () { pintarRecomendadas(); });
        } else {
          const ids = (it.ids && it.ids.length) ? it.ids : [it.id];
          Promise.all(ids.map(function (id) { return window.ApCuenta.eliminarRecomendacion(id); })).then(function () { pintarRecomendadas(); }).catch(function () { pintarRecomendadas(); });
        }
      });
      card.appendChild(quitar);
      const wrapReac = document.createElement('span');
      wrapReac.className = 'rec-reacs';
      (it.reacciones || []).forEach(function (rx) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'rec-pill' + (rx.mio ? ' mio' : '');
        pill.innerHTML = escapar(rx.emoji) + ' <b>' + escapar(rx.total) + '</b>';
        const nombres = (rx.nombres || []).join(', ');
        pill.title = nombres || (rx.mio ? 'Tú' : '');
        pill.addEventListener('click', function (ev) { ev.stopPropagation(); reaccionarCompartido(it, rx.emoji, pill); });
        wrapReac.appendChild(pill);
      });
      const picker = document.createElement('div');
      picker.className = 'rec-picker';
      picker.hidden = true;
      EMOJIS_COMP.forEach(function (em) {
        const eb = document.createElement('button');
        eb.type = 'button';
        eb.className = 'rec-emoji';
        eb.textContent = em;
        eb.addEventListener('click', function (ev) { ev.stopPropagation(); reaccionarCompartido(it, em, eb); });
        picker.appendChild(eb);
      });
      const ico = abrir.querySelector('.rec-reac-ico');
      if (ico) {
        ico.addEventListener('click', function (ev) {
          ev.stopPropagation();
          picker.hidden = !picker.hidden;
        });
      }
      card.appendChild(wrapReac);
      card.appendChild(picker);
      frag.appendChild(card);
    });
    const nodosFila = [];
    while (frag.firstChild) nodosFila.push(frag.removeChild(frag.firstChild));
    guardarFilaCache(sec, 'rec', nodosFila, firma, false, pista, fila);
  }).catch(function () { fila.hidden = true; });
}

function pintarGuardados() {
  const fila = $('#guardFila');
  const pista = $('#guardPista');
  if (!fila || !pista) return;
  if (!window.ApCuenta || !window.ApCuenta.guardados) { fila.hidden = true; return; }
  const cabGuard = $('#catCabecera');
  if (cabGuard && !cabGuard.hidden) { if (!fila.hidden) fila.hidden = true; return; }
  const sec = estado.seccionActual || 'tv';
  window.ApCuenta.guardados().then(function (lista) {
    if (sec !== estado.seccionActual) return;
    GUARDADOS_URLS = {};
    (lista || []).forEach(function (x) { if (x && x.url) GUARDADOS_URLS[x.url] = true; });
    const tipoSec = tipoDeSeccion(sec);
    const items = (lista || []).filter(function (x) { return String((x && x.tipo) || 'pelicula').toLowerCase() === tipoSec; });
    if (!items.length) { guardarFilaCache(sec, 'guard', [], '', true, pista, fila); return; }
    const firma = items.map(function (x) { return (x.url || '') + '|' + (x.titulo || '') + '|' + (x.caratula || '') + '|' + (x.posicion ? Math.round(x.posicion / 5) : '') + '|' + (x.de || ''); }).join('~');
    const mapaF = SECCION_FILAS[sec] || {};
    const snapF = mapaF['guard'];
    if (snapF && snapF.firma === firma) {
      if (pista.dataset.seccion !== sec || pista.dataset.firma !== firma || fila.hidden !== snapF.hidden) aplicarFilaCache(sec, 'guard', pista, fila);
      return;
    }
    const frag = document.createDocumentFragment();
    items.slice(0, 15).forEach(function (it) {
      const card = document.createElement('div');
      card.className = 'rec-card';
      const tipo = etiquetaTipo(it.tipo);
      const abrir = document.createElement('button');
      abrir.type = 'button';
      abrir.className = 'rec-abrir';
      abrir.innerHTML =
        '<span class="rec-art">' +
          '<img loading="lazy" decoding="async" alt="" src="' + escapar(it.caratula || placeholder(it.titulo || '')) + '">' +
          '<span class="rec-velo"></span>' +
          '<span class="rec-tipo">' + tipo + '</span>' +
        '</span>' +
        '<span class="rec-info"><b class="rec-titulo">' + escapar(it.titulo || 'Sin título') + '</b></span>';
      const img = abrir.querySelector('img');
      if (img) img.onerror = function () { img.onerror = null; img.src = placeholder(it.titulo || ''); };
      abrir.addEventListener('click', function () {
        if (esVistaFicha() && abrirFichaItem(it)) return;
        if (String(it.url || '').indexOf('serie:') === 0) { mostrarAvisoDetalle('Serie guardada en tu perfil'); return; }
        reproducir(it.url, it.titulo, 0, it.caratula || '');
      });
      attachLongPress(abrir, card);
      const quitar = document.createElement('button');
      quitar.type = 'button';
      quitar.className = 'mini-guardar rec-borrar';
      quitar.title = 'Quitar de guardados';
      quitar.innerHTML = ICO_ACC.eliminar;
      quitar.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (!window.ApCuenta || !window.ApCuenta.toggleLista) return;
        window.ApCuenta.toggleLista({ url: it.url, titulo: it.titulo, caratula: it.caratula || '', tipo: it.tipo || 'pelicula' }, 'ver_despues').then(function () {
          pintarGuardados();
          pintarContinuar();
        }).catch(function () {});
      });
      card.appendChild(abrir);
      card.appendChild(quitar);
      frag.appendChild(card);
    });
    const nodosFila = [];
    while (frag.firstChild) nodosFila.push(frag.removeChild(frag.firstChild));
    guardarFilaCache(sec, 'guard', nodosFila, firma, false, pista, fila);
  }).catch(function () { fila.hidden = true; });
}

function precargarVistas() {
  seccionesPaquete().then(function (d) {
    const tareas = [];
    (d.secciones || []).forEach(function (sec) {
      (sec.categorias || []).forEach(function (cat) {
        const clave = sec.seccion + '|' + cat.id;
        if (!PAQ_CACHE.has(clave)) tareas.push({ seccion: sec.seccion, cat: cat, clave: clave });
      });
    });
    const LIMITE = 140;
    let i = 0;
    const programar = function () {
      if (i >= tareas.length || i >= LIMITE) return;
      if (window.requestIdleCallback) window.requestIdleCallback(siguiente, { timeout: 900 });
      else setTimeout(siguiente, 80);
    };
    const siguiente = function () {
      if (i >= tareas.length || i >= LIMITE) return;
      const t = tareas[i++];
      if (PAQ_CACHE.has(t.clave)) { programar(); return; }
      fetch(API + '/paquete/items/' + encodeURIComponent(t.seccion) + '/' + encodeURIComponent(t.cat.id) + '?desde=0&limite=150', { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (dd) {
          const items = (dd && dd.items) || [];
          if (items.length && !PAQ_CACHE.has(t.clave)) {
            if (PAQ_CACHE.size > 260) PAQ_CACHE.clear();
            PAQ_CACHE.set(t.clave, { items: items, total: Number(dd.total || items.length), hay_mas: !!dd.hay_mas });
          }
        }).catch(function () {}).then(programar);
    };
    setTimeout(programar, 1400);
  }).catch(function () {});
}

function iniciar() {
  pintarTabs();
  pintarFiltros();
  pintarSugerencias();
  pintarEscenaVoz();
  animarFrase();
  try { history.replaceState({ vista: 'inicio' }, ''); history.pushState({ vista: 'inicio' }, ''); } catch (e) {}
  window.addEventListener('popstate', function (ev) {
    const st = ev.state;
    if (!st) {
      if (permitirSalida) return;
      try { history.pushState({ vista: 'inicio' }, ''); } catch (e2) {}
      preguntarSalir();
      return;
    }
    irA(st);
  });
  abrirSeccion('tv', true);
  pintarContinuar();
  pintarRecomendadas();
  pintarGuardados();
  window.addEventListener('annyplay:perfil', function () { pintarContinuar(); pintarRecomendadas(); pintarGuardados(); if (window.ApCuenta && window.ApCuenta.sincronizar) window.ApCuenta.sincronizar(); });
  let refrescoPendiente = null;
  let refrescoTipo = '';
  window.addEventListener('annyplay:cambio', function (ev) {
    refrescoTipo = String((ev && ev.detail) || '');
    if (refrescoPendiente) return;
    refrescoPendiente = setTimeout(function () {
      refrescoPendiente = null;
      const tipo = refrescoTipo;
      if (tipo.indexOf('viendo') === 0 || tipo === 'historial_eliminado') pintarContinuar();
      else if (tipo === 'recomendado' || tipo === 'recomendada_quitar') pintarRecomendadas();
      else if (tipo === 'ver_despues' || tipo === 'favorito') pintarGuardados();
      else if (tipo === 'me_gusta' || tipo === 'no_me_gusta') pintarGuardados();
      else { pintarContinuar(); pintarRecomendadas(); pintarGuardados(); }
    }, 30);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) reportarFinal('cierre');
    else { pintarContinuar(); pintarRecomendadas(); pintarGuardados(); if (window.ApCuenta && window.ApCuenta.sincronizar) window.ApCuenta.sincronizar(); }
  });
  window.addEventListener('pagehide', function () { reportarFinal('cierre'); });
  setInterval(function () { if (!document.hidden) { pintarRecomendadas(); pintarGuardados(); } }, 60000);
  configurarInstalacion();
  prepararPlayer();
  prepararAsistente();
  setTimeout(precargarVistas, 900);
  ajustarEscalaHorizontal();
  window.addEventListener('resize', ajustarEscalaHorizontal);
  window.addEventListener('orientationchange', function () { setTimeout(ajustarEscalaHorizontal, 120); });

  $('#btnBuscar').addEventListener('click', abrirBuscar);
  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
    const raiz = document.documentElement;
    document.addEventListener('click', function () {
      if (!document.fullscreenElement && raiz.requestFullscreen) raiz.requestFullscreen().catch(function () {});
    }, true);
  }
  $('#btnCerrarBuscar').addEventListener('click', function () { retroceder('buscar', function () { cerrarBuscar(true); }); });
  $('#catVolver').addEventListener('click', function () { retroceder('categoria', function () { verCategoriasSeccion(estado.seccionActual); }); });
  document.addEventListener('pointerdown', function (ev) {
    const t = ev.target;
    if (t && t.closest && (t.closest('.rec-borrar') || t.closest('.acciones'))) return;
    ocultarBasuras();
  }, true);
  const salirNoBtn = $('#salirNo');
  if (salirNoBtn) salirNoBtn.addEventListener('click', function () { const m = $('#salirModal'); if (m) m.hidden = true; });
  const compCancelar = $('#compCancelar');
  if (compCancelar) compCancelar.addEventListener('click', cerrarCompartirModal);
  const compEnviar = $('#compEnviar');
  if (compEnviar) compEnviar.addEventListener('click', enviarCompartirModal);
  const compModal = $('#compartirModal');
  if (compModal) compModal.addEventListener('click', function (ev) { if (ev.target === compModal) cerrarCompartirModal(); });
  const salirSiBtn = $('#salirSi');
  if (salirSiBtn) salirSiBtn.addEventListener('click', function () {
    const m = $('#salirModal'); if (m) m.hidden = true;
    permitirSalida = true;
    try { window.close(); } catch (e) {}
    setTimeout(function () { try { history.back(); } catch (e) {} }, 60);
  });
  $('#seccionItems').addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('.card, .tv-canal') : null;
    if (!b) return;
    const item = (estado.paqItems || [])[Number(b.dataset.i)];
    if (!item) return;
    const esTvDirecto = (estado.paq && estado.paq.seccion === 'tv') || estado.seccionActual === 'tv';
    if (esTvDirecto) { reproducir(item.stream_url || item.url, item.titulo, 0, item.caratula || ''); return; }
    abrirFichaPaquete(item);
  });
  $('#q').addEventListener('input', function () { ejecutarBusqueda(false); });
  $('#q').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const texto = $('#q').value.trim();
    if (!texto) return;
    cancelarIA();
    const sello = ++estado.sello;
    estado.controlIA = new AbortController();
    $('#estado').textContent = 'Consultando IA…';
    buscarPeticion(texto, true, estado.controlIA.signal).then(function (ia) {
      if (sello !== estado.sello) return;
      const final = (ia.total > 0) ? ia : estado.respaldo;
      if (!final) return;
      estado.resultados = final.resultados || [];
      pintarResultados(final, (ia.total > 0) ? 'IA' : 'Local');
    }).catch(function () {}).finally(function () { estado.controlIA = null; });
  });
  $('#cerrarDetalle').addEventListener('click', function () { retroceder('ficha', function () { cerrarDetalle(true); }); });
  $('#detalle').addEventListener('click', function (e) {
    if (e.target === $('#detalle')) retroceder('ficha', function () { cerrarDetalle(true); });
  });
  $('#cerrarPlayer').addEventListener('click', function () { retroceder('player', function () { cerrarPlayer(true); }); });
  const plLike = $('#plLike');
  if (plLike) plLike.addEventListener('click', function () { alternarAccionPlayer('me_gusta'); });
  const plDislike = $('#plDislike');
  if (plDislike) plDislike.addEventListener('click', function () { alternarAccionPlayer('no_me_gusta'); });
  const plCompartir = $('#plCompartir');
  if (plCompartir) plCompartir.addEventListener('click', function () {
    if (!estado.metaVideo) return;
    if (!window.ApCuenta || !window.ApCuenta.recomendar) return;
    const tipoRec = estado.metaVideo.tipo === 'tv' ? 'tv' : (estado.metaVideo.tipo === 'serie' ? 'serie' : 'pelicula');
    abrirCompartirModal({
      url: estado.metaVideo.url,
      titulo: estado.metaVideo.titulo,
      caratula: estado.metaVideo.caratula,
      tipo: tipoRec
    });
  });
  const plAjustes = $('#plAjustes');
  if (plAjustes) plAjustes.addEventListener('click', function () {
    const p = $('#plCalidad');
    if (!p) return;
    if (p.hidden) { pintarCalidad(); p.hidden = false; } else p.hidden = true;
  });
  $('#cineCerrar').addEventListener('click', cerrarCine);
  $('#cineCerrar').innerHTML = ICO.cerrar;
  const plCompartirIcono = $('#plCompartir');
  if (plCompartirIcono) plCompartirIcono.innerHTML = ICO.compartir;
  const plLikeIcono = $('#plLike');
  if (plLikeIcono) plLikeIcono.innerHTML = ICO_ACC.me_gusta;
  const plDislikeIcono = $('#plDislike');
  if (plDislikeIcono) plDislikeIcono.innerHTML = ICO_ACC.no_me_gusta;
  $('#plPantalla').innerHTML = ICO.ampliar;
  $('#cerrarPlayer').innerHTML = ICO.cerrar;
  $('#cerrarDetalle').innerHTML = ICO.cerrar;
  $('#plSonido').innerHTML = ICO.sonido;
  $('#plPlay').innerHTML = ICO.play;
  $('#cinePlay').innerHTML = ICO.pausa;
  $('#cineMute').innerHTML = ICO.sonido;
  $('#cinePlay').addEventListener('click', function () {
    const p = estado.heroPlayer;
    if (!p || !estado.heroListo) return;
    try {
      const st = p.getPlayerState ? p.getPlayerState() : 0;
      if (st === 1) p.pauseVideo(); else p.playVideo();
    } catch (e) {}
    setTimeout(actualizarCine, 120);
  });
  $('#cineMute').addEventListener('click', alternarSonidoHero);
  const barraCine = $('#cineBarra');
  barraCine.addEventListener('input', function () {
    barraCine.dataset.toca = '1';
    const p = estado.heroPlayer;
    if (!p || !estado.heroListo) return;
    try {
      const d = p.getDuration ? p.getDuration() : 0;
      if (d > 0) {
        const seg = (barraCine.value / 1000) * d;
        p.seekTo(seg, true);
        $('#cineActual').textContent = fmtTiempo(seg);
      }
    } catch (e) {}
  });
  barraCine.addEventListener('change', function () { delete barraCine.dataset.toca; });
  barraCine.addEventListener('touchend', function () { delete barraCine.dataset.toca; });
  $('#video').addEventListener('error', function () {
    if (!estado.playFallo) return;
    const f = estado.playFallo;
    f();
  });
}

document.addEventListener('DOMContentLoaded', iniciar);
