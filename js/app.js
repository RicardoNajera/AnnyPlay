const API = 'https://desktop-ba3jcrh.tailb9a9b1.ts.net';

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
  urlActual: ''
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

function abrirSeccion(id) {
  estado.vistaBuscar = false;
  $('#vistaBuscar').hidden = true;
  $('#vistaSeccion').hidden = false;
  document.querySelectorAll('.tab').forEach(function (b) {
    b.classList.toggle('activo', b.dataset.seccion === id);
  });
  const sec = SECCIONES.find(function (s) { return s.id === id; }) || SECCIONES[0];
  $('#seccionTitulo').textContent = sec.nombre;
}

function abrirBuscar() {
  estado.vistaBuscar = true;
  $('#vistaSeccion').hidden = true;
  $('#vistaBuscar').hidden = false;
  document.querySelectorAll('.tab').forEach(function (b) { b.classList.remove('activo'); });
  $('#q').focus();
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
    return '<button class="card" data-i="' + i + '">' +
      '<span class="card-poster">' +
      '<img loading="lazy" alt="' + escapar(item.titulo) + '" src="' + escapar(item.caratula || '') + '" onerror="this.onerror=null;this.src=\'' + placeholder(item.titulo) + '\'">' +
      (tag ? '<span class="card-tag">' + escapar(tag) + '</span>' : '') +
      '</span>' +
      '<span class="card-nombre">' + escapar(item.titulo) + '</span>' +
      (item.anio ? '<span class="card-anio">' + escapar(item.anio) + '</span>' : '') +
      '</button>';
  }).join('');

  grid.querySelectorAll('.card').forEach(function (b) {
    b.addEventListener('click', function () {
      const item = estado.resultados[Number(b.dataset.i)];
      if (item) abrirFicha(item);
    });
  });
}

function ejecutarBusqueda(forzarIA) {
  const texto = $('#q').value.trim();
  estado.texto = texto;
  cancelarIA();
  const sello = ++estado.sello;

  if (!texto) {
    estado.resultados = [];
    estado.respaldo = null;
    $('#resultados').innerHTML = '';
    $('#estado').textContent = 'Escribe para buscar';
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
  if (!res.ruta_json) return;
  const archivo = String(res.ruta_json).split('/').pop();
  const token = ++estado.fichaToken;
  const url = API + '/ficha/' + encodeURIComponent(res.categoria) + '/' + encodeURIComponent(archivo) +
    (res.indice ? '?indice=' + res.indice : '');

  fetch(url).then(function (r) { return r.json(); }).then(function (datos) {
    if (token !== estado.fichaToken) return;
    const item = normalizarFicha(datos);

    $('#detTitulo').textContent = item.titulo || res.titulo || '';
    $('#detMeta').textContent = [item.anio, res.categoria].filter(Boolean).join(' · ');
    $('#detTipo').textContent = item.temporadas ? 'Serie' : 'Título';

    const poster = $('#detPoster');
    poster.onerror = function () { poster.onerror = null; poster.src = placeholder(item.titulo || res.titulo); };
    poster.src = item.caratula || res.caratula || placeholder(item.titulo || res.titulo);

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
            li.addEventListener('click', function () { reproducir(ep.url, ep.titulo); });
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
      btn.addEventListener('click', function () { reproducir(item.url, item.titulo); });
      caja.appendChild(btn);
    }

    $('#detalle').hidden = false;
  }).catch(function () {});
}

function cerrarDetalle() {
  $('#detalle').hidden = true;
}

function urlReproducible(url) {
  const baja = url.toLowerCase();
  if (baja.indexOf('/live/') >= 0 && baja.slice(-3) === '.ts') return url.slice(0, -3) + '.m3u8';
  return url;
}

function limpiarReproductor() {
  const video = $('#video');
  if (estado.hls) { try { estado.hls.destroy(); } catch (e) {} estado.hls = null; }
  if (estado.ts) { try { estado.ts.destroy(); } catch (e) {} estado.ts = null; }
  video.pause();
  video.removeAttribute('src');
  video.load();
}

function abrirHls(url) {
  const video = $('#video');
  if (window.Hls && window.Hls.isSupported()) {
    estado.hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
    estado.hls.loadSource(url);
    estado.hls.attachMedia(video);
    estado.hls.on(window.Hls.Events.ERROR, function (evt, data) {
      if (data && data.fatal) {
        estado.hls.destroy();
        estado.hls = null;
        video.src = url;
      }
    });
  } else {
    video.src = url;
  }
}

function abrirTs(url) {
  const video = $('#video');
  estado.ts = window.mpegts.createPlayer({ type: 'mpegts', isLive: true, url: url });
  estado.ts.attachMediaElement(video);
  estado.ts.load();
  estado.ts.on(window.mpegts.Events.ERROR, function () {
    if (estado.ts) { estado.ts.destroy(); estado.ts = null; }
    video.src = url;
  });
}

function reproducir(url, titulo) {
  if (!url) return;
  const video = $('#video');
  const cont = $('#player');
  cerrarDetalle();
  cont.hidden = false;
  limpiarReproductor();

  if (cont.requestFullscreen) {
    cont.requestFullscreen().catch(function () {});
  } else if (cont.webkitRequestFullscreen) {
    try { cont.webkitRequestFullscreen(); } catch (e) {}
  } else if (video.webkitEnterFullscreen) {
    try { video.webkitEnterFullscreen(); } catch (e) {}
  }

  const destino = urlReproducible(url);
  estado.urlActual = destino;
  const baja = destino.toLowerCase();
  const esHls = baja.indexOf('.m3u8') >= 0 || baja.indexOf('format=m3u8') >= 0;
  const esTs = !esHls && (baja.indexOf('.ts') >= 0 || baja.indexOf('/live/') >= 0);

  if (esHls) {
    abrirHls(destino);
  } else if (esTs && window.mpegts && window.mpegts.isSupported()) {
    abrirTs(destino);
  } else {
    video.src = destino;
  }

  const p = video.play();
  if (p && p.catch) p.catch(function () {});
}

function cerrarPlayer() {
  limpiarReproductor();
  $('#player').hidden = true;
  if (document.fullscreenElement === $('#player') && document.exitFullscreen) {
    document.exitFullscreen().catch(function () {});
  } else if (document.webkitFullscreenElement === $('#player') && document.webkitExitFullscreen) {
    try { document.webkitExitFullscreen(); } catch (e) {}
  }
}

function pantallaCompletaSiempre() {
  const raiz = document.documentElement;
  const esPwa = window.matchMedia && (
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: standalone)').matches
  );
  const entrar = function () {
    if (document.fullscreenElement || document.webkitFullscreenElement) return;
    if (raiz.requestFullscreen) raiz.requestFullscreen().catch(function () {});
    else if (raiz.webkitRequestFullscreen) raiz.webkitRequestFullscreen();
  };
  if (esPwa) return;
  entrar();
  document.addEventListener('click', entrar, true);
  document.addEventListener('touchend', entrar, { capture: true, passive: true });
  document.addEventListener('keydown', entrar, true);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) entrar();
  });
  window.addEventListener('focus', entrar);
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
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
}

function iniciar() {
  pintarTabs();
  pintarFiltros();
  abrirSeccion('tv');
  configurarInstalacion();

  $('#btnBuscar').addEventListener('click', abrirBuscar);
  $('#btnPantalla').addEventListener('click', function () {
    const raiz = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      return;
    }
    if (raiz.requestFullscreen) raiz.requestFullscreen().catch(function () {});
    else if (raiz.webkitRequestFullscreen) raiz.webkitRequestFullscreen();
  });
  pantallaCompletaSiempre();
  $('#btnCerrarBuscar').addEventListener('click', function () { cerrarBuscar(); });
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
  $('#cerrarDetalle').addEventListener('click', cerrarDetalle);
  $('#detalle').addEventListener('click', function (e) {
    if (e.target === $('#detalle')) cerrarDetalle();
  });
  $('#cerrarPlayer').addEventListener('click', cerrarPlayer);
  $('#video').addEventListener('error', function () {
    const url = estado.urlActual;
    if (!url) return;
    const baja = url.toLowerCase();
    if (!estado.ts && window.mpegts && window.mpegts.isSupported() && (baja.indexOf('.ts') >= 0 || baja.indexOf('/live/') >= 0)) {
      abrirTs(url);
      const p = $('#video').play();
      if (p && p.catch) p.catch(function () {});
    } else if (!estado.hls && baja.indexOf('.m3u8') >= 0) {
      abrirHls(url);
      const p = $('#video').play();
      if (p && p.catch) p.catch(function () {});
    }
  });
}

document.addEventListener('DOMContentLoaded', iniciar);
