(function () {
  const API = 'https://desktop-ba3jcrh.tailb9a9b1.ts.net';
  const $ = function (s) { return document.querySelector(s); };
  const CLAVE = 'annyplay.sesion';
  let sesion = null;
  let latido = null;
  let perfilesCache = [];
  let modo = 'dueno';
  try { sesion = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { sesion = null; }
  if (!sesion || !sesion.token) sesion = null;

  function api(ruta, metodo, cuerpo, query, extra) {
    let url = API + ruta;
    if (query) url += '?' + new URLSearchParams(query).toString();
    const opt = { method: metodo || 'GET', cache: 'no-store' };
    if (extra) { Object.keys(extra).forEach(function (k) { opt[k] = extra[k]; }); }
    if (cuerpo) { opt.headers = { 'Content-Type': 'application/json' }; opt.body = JSON.stringify(cuerpo); }
    return fetch(url, opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) throw new Error((d && (d.detail || d.error)) || ('HTTP ' + r.status));
        return d;
      });
    });
  }

  function dispositivoId() {
    let id = '';
    try { id = localStorage.getItem('annyplay.dispositivo') || ''; } catch (e) {}
    if (!id) {
      id = 'dev-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      try { localStorage.setItem('annyplay.dispositivo', id); } catch (e) {}
    }
    return id;
  }

  function infoDispositivo() {
    const nav = window.navigator || {};
    const ua = nav.userAgent || '';
    let navegador = '';
    let version = '';
    let plataforma = '';
    let movil = false;
    try {
      const uad = nav.userAgentData;
      if (uad) {
        plataforma = uad.platform || '';
        movil = !!uad.mobile;
        const marcas = uad.brands || [];
        if (marcas.length) {
          navegador = String(marcas[marcas.length - 1].brand || '').split(' ')[0];
          version = String(marcas[marcas.length - 1].version || '');
        }
      }
    } catch (e) {}
    if (!navegador) {
      if (/Edg\//.test(ua)) navegador = 'Edge';
      else if (/OPR\//.test(ua)) navegador = 'Opera';
      else if (/SamsungBrowser\//.test(ua)) navegador = 'Samsung Internet';
      else if (/Firefox\//.test(ua) || /FxiOS\//.test(ua)) navegador = 'Firefox';
      else if (/Chrome\//.test(ua) || /CriOS\//.test(ua)) navegador = 'Chrome';
      else if (/Safari\//.test(ua)) navegador = 'Safari';
    }
    if (!plataforma) plataforma = nav.platform || '';
    if (!movil) movil = /Mobi|Android|iPhone|iPad/i.test(ua);
    let sistema = '';
    if (/Android/i.test(ua)) sistema = 'Android';
    else if (/iPhone|iPad|iPod/i.test(ua)) sistema = 'iOS';
    else if (/Windows/i.test(ua)) sistema = 'Windows';
    else if (/Mac OS X|Macintosh/i.test(ua)) sistema = 'macOS';
    else if (/CrOS/i.test(ua)) sistema = 'ChromeOS';
    else if (/Linux/i.test(ua)) sistema = 'Linux';
    let zona = '';
    try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    let red = '';
    try {
      const c = nav.connection || nav.mozConnection || nav.webkitConnection;
      if (c) red = c.effectiveType || c.type || '';
    } catch (e) {}
    let app = 'navegador';
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) app = 'instalada';
      else if (nav.standalone) app = 'instalada';
    } catch (e) {}
    const scr = window.screen || {};
    return {
      navegador: navegador,
      version: String(version || '').slice(0, 20),
      sistema: sistema,
      plataforma: String(plataforma || '').slice(0, 40),
      movil: !!movil,
      tactil: (nav.maxTouchPoints || 0) > 0,
      pantalla: { ancho: scr.width || 0, alto: scr.height || 0, dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100 },
      idioma: String(nav.language || '').slice(0, 20),
      zona: String(zona || '').slice(0, 50),
      memoria: Number(nav.deviceMemory || 0),
      nucleos: Number(nav.hardwareConcurrency || 0),
      red: String(red || '').slice(0, 20),
      app: app
    };
  }

  function guardar() {
    try {
      if (sesion) localStorage.setItem(CLAVE, JSON.stringify(sesion));
      else localStorage.removeItem(CLAVE);
    } catch (e) {}
  }

  function cerrarOverlay() { const o = $('#cuenta'); if (o) o.hidden = true; }

  function mostrarOverlay(vista) {
    const o = $('#cuenta');
    if (!o) return;
    o.hidden = false;
    const en = $('#cuentaEntrar');
    const pe = $('#cuentaPerfiles');
    if (en) en.hidden = vista !== 'entrar';
    if (pe) pe.hidden = vista !== 'perfiles';
  }

  function pintarPerfiles(lista, contenedor, alElegir, permitirBloqueados) {
    if (!contenedor) return;
    contenedor.innerHTML = '';
    (lista || []).forEach(function (p) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'perfil-opcion' + (p.bloqueado && !permitirBloqueados ? ' bloqueado' : '');
      const av = document.createElement('span');
      av.className = 'perfil-avatar';
      av.textContent = String(p.nombre || '?').trim().charAt(0).toUpperCase();
      const nom = document.createElement('span');
      nom.className = 'perfil-nombre';
      nom.textContent = p.nombre;
      const tipo = document.createElement('span');
      tipo.className = 'perfil-tipo';
      tipo.textContent = p.bloqueado ? 'bloqueado' : (p.tipo === 'dueno' ? 'principal' : 'invitado');
      b.appendChild(av); b.appendChild(nom); b.appendChild(tipo);
      if (p.bloqueado && !permitirBloqueados) b.disabled = true;
      else b.addEventListener('click', function () { alElegir(p); });
      contenedor.appendChild(b);
    });
  }

  function entrarUrl() {
    const url = ($('#cuentaUrl').value || '').trim();
    const msg = $('#cuentaMsg');
    if (url.length < 12) { msg.textContent = 'Pega la URL M3U completa'; return; }
    msg.textContent = 'Validando URL…';
    api('/cuenta/m3u', 'POST', { url: url, dispositivo: dispositivoId(), info: infoDispositivo() }).then(function (d) {
      try { localStorage.setItem('annyplay.m3u', url); } catch (e) {}
      sesion = { token: d.token, perfil: null, max_dispositivos: d.max_dispositivos };
      perfilesCache = d.perfiles || [];
      guardar();
      msg.textContent = '';
      const principal = perfilesCache.filter(function (p) { return p.tipo === 'dueno'; })[0]
        || perfilesCache.filter(function (p) { return !p.bloqueado; })[0];
      if (principal) { elegirPerfil(principal); return; }
      pintarPerfiles(perfilesCache, $('#cuentaPerfilesLista'), elegirPerfil, false);
      mostrarOverlay('perfiles');
    }).catch(function (err) { msg.textContent = (err && err.message) || 'URL M3U no válida'; });
  }

  function entrar() {
    if (modo === 'invitado') { entrarInvitado(); return; }
    const usuario = ($('#cuentaUsuario').value || '').trim();
    const clave = $('#cuentaClave').value || '';
    const msg = $('#cuentaMsg');
    if (!usuario || !clave) { msg.textContent = 'Escribe usuario y contraseña'; return; }
    msg.textContent = 'Verificando cuenta…';
    api('/cuenta/iptv/entrar', 'POST', { usuario: usuario, clave: clave, dispositivo: dispositivoId(), info: infoDispositivo() }).then(function (d) {
      try { localStorage.setItem('annyplay.usuario', usuario); } catch (e) {}
      sesion = { token: d.token, perfil: null, max_dispositivos: d.max_dispositivos, credenciales: (d.credenciales || { usuario: usuario, clave: clave }), modo: 'dueno' };
      perfilesCache = d.perfiles || [];
      guardar();
      msg.textContent = '';
      const principal = perfilesCache.filter(function (p) { return p.tipo === 'dueno'; })[0]
        || perfilesCache.filter(function (p) { return !p.bloqueado; })[0];
      if (principal) { elegirPerfil(principal); return; }
      pintarPerfiles(perfilesCache, $('#cuentaPerfilesLista'), elegirPerfil, false);
      mostrarOverlay('perfiles');
    }).catch(function (err) { msg.textContent = (err && err.message) || 'No se pudo entrar'; });
  }

  function entrarInvitado() {
    const nombre = ($('#cuentaInvitado').value || '').trim();
    const msg = $('#cuentaMsg');
    if (nombre.length < 2) { msg.textContent = 'Escribe tu nombre de invitado'; return; }
    msg.textContent = 'Buscando tu perfil…';
    api('/cuenta/invitado', 'POST', { nombre: nombre, dispositivo: dispositivoId(), info: infoDispositivo() }).then(function (d) {
      try { localStorage.setItem('annyplay.invitado', nombre); } catch (e) {}
      sesion = { token: d.token, perfil: d.perfil, max_dispositivos: d.max_dispositivos, credenciales: d.credenciales || { usuario: '', clave: '' }, modo: 'invitado' };
      guardar();
      msg.textContent = '';
      cerrarOverlay();
      activarLatido();
      avisarPerfil();
      conectarEventos();
      maybeMostrarIntro();
    }).catch(function (err) { msg.textContent = (err && err.message) || 'No se pudo entrar'; });
  }

  function crearCuenta() {
    const usuario = ($('#cuentaUsuario').value || '').trim();
    const clave = $('#cuentaClave').value || '';
    const msg = $('#cuentaMsg');
    if (!usuario || !clave) { msg.textContent = 'Elige un usuario y contraseña'; return; }
    msg.textContent = 'Creando cuenta…';
    api('/cuenta/crear', 'POST', { usuario: usuario, clave: clave, max_dispositivos: 3 }).then(function () { entrar(); })
      .catch(function (err) { msg.textContent = (err && err.message) || 'No se pudo crear'; });
  }

  function elegirPerfil(p) {
    if (!sesion) return;
    api('/perfil/seleccionar', 'POST', { token: sesion.token, perfil_id: p.id }).then(function (d) {
      sesion.perfil = d.perfil;
      guardar();
      cerrarOverlay();
      activarLatido();
      avisarPerfil();
      conectarEventos();
      maybeMostrarIntro();
    }).catch(function (err) {
      $('#cuentaMsg').textContent = (err && err.message) || 'No se pudo seleccionar';
      mostrarOverlay('entrar');
    });
  }

  const INTRO_SLIDES = [
    { ico: '🧠', titulo: 'No es un buscador común', texto: 'Entiende lo que pides como se lo dirías a un amigo: “películas de terror de los 90 que den miedo de verdad”.' },
    { ico: '🎤', titulo: 'Habla y listo', texto: 'Toca el micrófono, di lo que quieras ver y AnnyPlay lo transcribe y busca por ti. También funciona escribiendo.' },
    { ico: '🎬', titulo: 'Con tráiler y dónde verla', texto: 'Cada película o serie abre su ficha con tráiler en español, plataformas, reparto… y tu historial propio.' }
  ];
  let introTimer = null;

  function pararIntro() {
    if (introTimer) { clearInterval(introTimer); introTimer = null; }
    const box = $('#intro');
    if (box) box.hidden = true;
  }

  function pintarIntroSlide(indice) {
    const s = INTRO_SLIDES[indice % INTRO_SLIDES.length];
    const slide = $('#introSlide');
    if (!slide) return;
    $('#introIco').textContent = s.ico;
    $('#introTitulo').textContent = s.titulo;
    $('#introTexto').textContent = s.texto;
    slide.style.animation = 'none';
    void slide.offsetWidth;
    slide.style.animation = '';
    const puntos = $('#introPuntos');
    if (puntos) {
      for (let i = 0; i < puntos.children.length; i++) {
        puntos.children[i].classList.toggle('on', i === indice % INTRO_SLIDES.length);
      }
    }
  }

  function maybeMostrarIntro() {
    let visto = false;
    try { visto = localStorage.getItem('annyplay.intro') === '1'; } catch (e) {}
    if (visto) return;
    const box = $('#intro');
    if (!box || !sesion || !sesion.perfil) return;
    const puntos = $('#introPuntos');
    if (puntos && !puntos.children.length) {
      INTRO_SLIDES.forEach(function () {
        const p = document.createElement('i');
        puntos.appendChild(p);
      });
    }
    box.hidden = false;
    let idx = 0;
    pintarIntroSlide(0);
    if (introTimer) clearInterval(introTimer);
    introTimer = setInterval(function () { idx += 1; pintarIntroSlide(idx); }, 3600);
  }

  function cerrarIntro(abrirBuscador) {
    try { localStorage.setItem('annyplay.intro', '1'); } catch (e) {}
    pararIntro();
    if (abrirBuscador && typeof window.abrirBuscar === 'function') window.abrirBuscar();
  }

  function avisarPerfil() {
    try { window.dispatchEvent(new CustomEvent('annyplay:perfil')); } catch (e) {}
  }

  let cacheListas = null;
  let cacheListasTs = 0;
  let forzarRed = false;
  let cacheRecs = null;
  let cacheRecsTs = 0;
  let forzarRecs = false;
  let firmaRecs = '';
  let ultimaRev = 0;
  function claveDisco(pre) {
    const p = sesion && sesion.perfil ? (sesion.perfil.id || sesion.perfil.nombre || 'x') : '';
    return pre + (p || 'x');
  }
  function leerDisco(pre) {
    try { const t = localStorage.getItem(claveDisco(pre)); return t ? JSON.parse(t) : null; } catch (e) { return null; }
  }
  function escribirDisco(pre, obj) {
    try { localStorage.setItem(claveDisco(pre), JSON.stringify(obj)); } catch (e) {}
  }
  function invalidarListas() { cacheListas = null; cacheListasTs = 0; forzarRed = true; }
  function invalidarRecs() { cacheRecs = null; cacheRecsTs = 0; forzarRecs = true; }
  function invalidarTodo() { invalidarListas(); invalidarRecs(); }
  let cacheListasPromesa = null;
  let cacheRecsPromesa = null;
  let respaldoSinc = null;

  function listasCompartidas() {
    if (!sesion || !sesion.token || !sesion.perfil) return Promise.resolve({ continuar: [], perfil: null, listas: {} });
    const ahora = Date.now();
    if (cacheListas && (ahora - cacheListasTs) < 60000) return Promise.resolve(cacheListas);
    if (cacheListasPromesa) return cacheListasPromesa;
    cacheListasPromesa = api('/listas', 'GET', null, { token: sesion.token }).then(function (d) {
      cacheListas = d;
      cacheListasTs = Date.now();
      forzarRed = false;
      escribirDisco('annyplay.listas.', d);
      cacheListasPromesa = null;
      return d;
    }, function (err) { cacheListasPromesa = null; throw err; });
    if (!cacheListas && !forzarRed) {
      const disco = leerDisco('annyplay.listas.');
      if (disco && disco.listas) {
        cacheListas = disco;
        cacheListasTs = ahora;
        cacheListasPromesa.catch(function () {});
        return Promise.resolve(disco);
      }
    }
    return cacheListasPromesa;
  }
  function recomendadasCacheadas() {
    if (!sesion || !sesion.token || !sesion.perfil) return Promise.resolve({ recomendadas: [] });
    const ahora = Date.now();
    if (cacheRecs && (ahora - cacheRecsTs) < 60000) return Promise.resolve(cacheRecs);
    if (cacheRecsPromesa) return cacheRecsPromesa;
    cacheRecsPromesa = api('/recomendadas', 'GET', null, { token: sesion.token }).then(function (d) {
      const nueva = JSON.stringify((d && d.recomendadas) || []);
      const cambio = !!firmaRecs && nueva !== firmaRecs;
      firmaRecs = nueva;
      cacheRecs = d;
      cacheRecsTs = Date.now();
      forzarRecs = false;
      escribirDisco('annyplay.recs.', d);
      cacheRecsPromesa = null;
      if (cambio) { try { window.dispatchEvent(new CustomEvent('annyplay:cambio', { detail: 'recomendado' })); } catch (e) {} }
      return d;
    }, function (err) { cacheRecsPromesa = null; throw err; });
    if (!cacheRecs && !forzarRecs) {
      const disco = leerDisco('annyplay.recs.');
      if (disco && disco.recomendadas) {
        cacheRecs = disco;
        cacheRecsTs = ahora;
        firmaRecs = JSON.stringify(disco.recomendadas || []);
        cacheRecsPromesa.catch(function () {});
        return Promise.resolve(disco);
      }
    }
    return cacheRecsPromesa;
  }
  function sincronizar() {
    if (!sesion || !sesion.token || !sesion.perfil) return Promise.resolve();
    return api('/sinc', 'GET', null, { token: sesion.token, rev: ultimaRev }).then(function (d) {
      const rev = Number((d && d.rev) || 0);
      if (ultimaRev && rev !== ultimaRev) {
        invalidarTodo();
        try { window.dispatchEvent(new CustomEvent('annyplay:cambio', { detail: 'sync' })); } catch (e) {}
      }
      ultimaRev = rev;
    }).catch(function () {});
  }

  let fuenteEventos = null;
  function cerrarEventos() {
    if (fuenteEventos) { try { fuenteEventos.close(); } catch (e) {} fuenteEventos = null; }
    pararRespaldo();
    ultimaRev = 0;
    invalidarTodo();
  }
  function pararRespaldo() {
    if (respaldoSinc) { clearInterval(respaldoSinc); respaldoSinc = null; }
  }
  function iniciarRespaldo() {
    if (respaldoSinc) return;
    respaldoSinc = setInterval(function () { if (!document.hidden) sincronizar(); }, 3000);
  }
  function conectarEventos() {
    cerrarEventos();
    if (!sesion || !sesion.token || !sesion.perfil || !window.EventSource) { iniciarRespaldo(); return; }
    try {
      fuenteEventos = new EventSource(API + '/eventos?token=' + encodeURIComponent(sesion.token));
      fuenteEventos.addEventListener('open', function () { pararRespaldo(); });
      fuenteEventos.addEventListener('cambio', function (ev) {
        invalidarTodo();
        try { window.dispatchEvent(new CustomEvent('annyplay:cambio', { detail: ev.data || '' })); } catch (e) {}
      });
      fuenteEventos.addEventListener('error', function () { iniciarRespaldo(); });
      ultimaRev = 0;
      sincronizar();
    } catch (e) { fuenteEventos = null; iniciarRespaldo(); }
  }

  function obtenerContinuar() {
    return listasCompartidas();
  }

  function recomendar(item) {
    if (!sesion || !sesion.token || !sesion.perfil) return Promise.reject(new Error('Inicia sesión'));
    return api('/recomendar', 'POST', {
      token: sesion.token, url: item.url, titulo: item.titulo || '', caratula: item.caratula || '', tipo: item.tipo || 'pelicula',
      destinos: item.destinos || [], emojis: item.emojis || ['👍']
    }).then(function (r) { invalidarRecs(); return r; });
  }

  function listarPerfiles() {
    if (!sesion || !sesion.token || !sesion.perfil) return Promise.resolve([]);
    return api('/cuenta/perfiles', 'GET', null, { token: sesion.token }).then(function (r) {
      return (r && r.perfiles) || [];
    });
  }

  function reaccionar(id, emoji) {
    if (!sesion || !sesion.token || !sesion.perfil) return Promise.reject(new Error('Inicia sesión'));
    if (cacheRecs && cacheRecs.recomendadas) {
      cacheRecs.recomendadas.forEach(function (it) {
        if (!it || !(it.id === id || (it.ids || []).indexOf(id) >= 0)) return;
        const lista = it.reacciones || (it.reacciones = []);
        let propia = null;
        let actual = null;
        lista.forEach(function (r) { if (r.mio) propia = r; if (r.emoji === emoji) actual = r; });
        const misma = propia && propia.emoji === emoji;
        if (propia) {
          propia.mio = false;
          propia.total = Math.max(0, propia.total - 1);
          if (!propia.total) lista.splice(lista.indexOf(propia), 1);
        }
        if (!misma) {
          if (actual) { actual.mio = true; actual.total += 1; }
          else lista.push({ emoji: emoji, total: 1, mio: true, nombres: [] });
        }
      });
      cacheRecsTs = Date.now();
      escribirDisco('annyplay.recs.', cacheRecs);
      try { window.dispatchEvent(new CustomEvent('annyplay:cambio', { detail: 'recomendado' })); } catch (e) {}
    }
    return api('/reaccionar', 'POST', { token: sesion.token, recomendacion_id: id, emoji: emoji }).then(function (r) {
      invalidarRecs();
      return r;
    }, function (err) { invalidarRecs(); throw err; });
  }

  function eliminarRecomendacion(idOrUrl) {
    if (!sesion || !sesion.token || !sesion.perfil) return Promise.reject(new Error('Inicia sesión'));
    if (cacheRecs && cacheRecs.recomendadas) {
      cacheRecs.recomendadas = cacheRecs.recomendadas.filter(function (it) {
        if (!it) return false;
        if (typeof idOrUrl === 'string') return it.url !== idOrUrl;
        return it.id !== idOrUrl && (it.ids || []).indexOf(idOrUrl) < 0;
      });
      cacheRecsTs = Date.now();
      escribirDisco('annyplay.recs.', cacheRecs);
      try { window.dispatchEvent(new CustomEvent('annyplay:cambio', { detail: 'recomendado' })); } catch (e) {}
    }
    const cuerpo = typeof idOrUrl === 'string'
      ? { token: sesion.token, url: idOrUrl }
      : { token: sesion.token, recomendacion_id: idOrUrl };
    return api('/recomendacion/eliminar', 'POST', cuerpo).then(function (r) {
      invalidarRecs();
      return r;
    }, function (err) { invalidarRecs(); throw err; });
  }

  function obtenerRecomendadas() {
    return recomendadasCacheadas();
  }

  function obtenerGuardados() {
    return listasCompartidas().then(function (d) {
      return (((d && d.listas) || {}).ver_despues) || [];
    });
  }

  function toggleLista(item, lista) {
    if (!sesion || !sesion.token) return Promise.reject();
    return api('/lista', 'POST', {
      token: sesion.token, lista: lista, url: item.url, titulo: item.titulo || '',
      caratula: item.caratula || '', tipo: item.tipo || 'pelicula', accion: 'toggle'
    }).then(function (r) {
      if (r && r.estados && cacheListas && cacheListas.listas) {
        const arr = cacheListas.listas[lista] || (cacheListas.listas[lista] = []);
        const i = arr.findIndex(function (x) { return x.url === item.url; });
        if (r.activo && i < 0) {
          arr.unshift({ url: item.url, tipo: item.tipo || 'pelicula', titulo: item.titulo || '', caratula: item.caratula || '' });
        } else if (!r.activo && i >= 0) {
          arr.splice(i, 1);
        }
        cacheListasTs = Date.now();
        escribirDisco('annyplay.listas.', cacheListas);
      } else {
        invalidarListas();
      }
      try { window.dispatchEvent(new CustomEvent('annyplay:cambio', { detail: lista })); } catch (e) {}
      return r;
    }, function (err) {
      invalidarListas();
      throw err;
    });
  }

  function listasDe(url) {
    if (!sesion || !sesion.token) return Promise.resolve({});
    return api('/listas', 'GET', null, { token: sesion.token }).then(function (d) {
      const e = {};
      ['favorito', 'me_gusta', 'no_me_gusta', 'ver_despues'].forEach(function (l) {
        e[l] = (((d.listas || {})[l]) || []).some(function (x) { return x.url === url; });
      });
      return e;
    });
  }

  function eliminarHistorial(url) {
    if (!sesion || !sesion.token) return Promise.reject();
    invalidarListas();
    return api('/historial/eliminar', 'POST', { token: sesion.token, url: url }).then(function (r) { invalidarListas(); return r; });
  }

  let ultimoModoExp = 'dueno';
  let expulsionActiva = false;

  function expulsar(motivo) {
    if (expulsionActiva) return;
    expulsionActiva = true;
    const s = sesion;
    const eraInvitado = !!(s && (s.modo === 'invitado' || (s.perfil && s.perfil.tipo !== 'dueno')));
    if (s && s.modo) ultimoModoExp = s.modo;
    sesion = null;
    guardar();
    if (latido) { clearInterval(latido); latido = null; }
    cerrarEventos();
    avisarPerfil();
    try { if (typeof window.cerrarPlayer === 'function') window.cerrarPlayer(); } catch (e) {}
    try {
      const v = document.querySelector('#video');
      if (v) { v.pause(); v.removeAttribute('src'); try { v.load(); } catch (e) {} }
    } catch (e) {}
    try { if (typeof window.cerrarDetalle === 'function') window.cerrarDetalle(); } catch (e) {}
    try { cerrarOverlay(); } catch (e) {}
    const sh = $('#perfilSheet'); if (sh) sh.hidden = true;
    const textos = {
      bloqueado: ['⏸', 'Acceso en pausa', 'La cuenta principal suspendió tu acceso por ahora. Cuando te reactive podrás entrar de nuevo con tu nombre.'],
      eliminado: ['✦', 'Perfil retirado', 'La cuenta principal quitó este perfil. Si crees que es un error, pídele que te invite otra vez.'],
      perfil: ['✦', 'Elige tu perfil', 'Selecciona de nuevo quién está viendo para continuar.'],
      sesion: ['↺', 'Sesión cerrada', 'Tu sesión terminó. Vuelve a entrar para seguir disfrutando.']
    };
    const t = textos[motivo] || textos.sesion;
    if ($('#expIco')) $('#expIco').textContent = t[0];
    if ($('#expTitulo')) $('#expTitulo').textContent = t[1];
    if ($('#expTexto')) $('#expTexto').textContent = t[2];
    if ($('#expEtiqueta')) $('#expEtiqueta').textContent = eraInvitado ? 'Invitado · AnnyPlay' : 'AnnyPlay';
    const exp = $('#expulsion'); if (exp) exp.hidden = false;
    try { if (navigator.vibrate) navigator.vibrate([60, 40, 60]); } catch (e) {}
  }

  function latidoUnaVez() {
    if (!sesion || !sesion.token) return Promise.resolve('expulsado');
    return api('/cuenta/latido', 'POST', { token: sesion.token, dispositivo: dispositivoId(), info: infoDispositivo() }).then(function (d) {
      if (!sesion) return 'expulsado';
      if (d && (d.estado === 'bloqueado' || d.estado === 'eliminado')) { expulsar(d.estado); return 'expulsado'; }
      if (d && d.estado === 'sesion') { expulsar('sesion'); return 'expulsado'; }
      if (d && d.perfil_id === null && sesion.perfil) { expulsar('perfil'); return 'expulsado'; }
      if (d && d.perfil && sesion.perfil && d.perfil.nombre !== sesion.perfil.nombre) {
        sesion.perfil.nombre = d.perfil.nombre;
        guardar();
        const sh = $('#perfilSheet');
        if (sh && !sh.hidden) abrirPerfil();
      }
      return 'ok';
    }).catch(function (err) {
      if (err && /Sesión no válida/.test(err.message)) { expulsar('sesion'); return 'expulsado'; }
      return 'error';
    });
  }

  let latidoVisible = false;

  function activarLatido() {
    if (latido) clearInterval(latido);
    latido = setInterval(function () { latidoUnaVez(); }, 5000);
    if (!latidoVisible) {
      latidoVisible = true;
      document.addEventListener('visibilitychange', function () { if (!document.hidden) latidoUnaVez(); });
      window.addEventListener('focus', function () { latidoUnaVez(); });
    }
  }

  function reportar(meta) {
    if (!sesion || !sesion.token || !sesion.perfil || !meta) return;
    invalidarListas();
    const extra = meta.keepalive ? { keepalive: true } : undefined;
    api('/historial', 'POST', {
      token: sesion.token, tipo: meta.tipo || 'pelicula', titulo: meta.titulo || '', url: meta.url || '',
      caratula: meta.caratula || '', posicion: meta.posicion || 0, duracion: meta.duracion || 0, delta: meta.delta || 0,
      accion: meta.accion || 'progreso'
    }, null, extra).catch(function () {});
  }

  window.ApCuenta = {
    sesion: function () { return sesion; },
    credenciales: function () { return sesion && sesion.credenciales ? sesion.credenciales : null; },
    reportar: reportar,
    api: api,
    toggleLista: toggleLista,
    listasDe: listasDe,
    eliminarHistorial: eliminarHistorial,
    continuar: obtenerContinuar,
    recomendar: recomendar,
    perfiles: listarPerfiles,
    reaccionar: reaccionar,
    eliminarRecomendacion: eliminarRecomendacion,
    recomendadas: obtenerRecomendadas,
    guardados: obtenerGuardados,
    sincronizar: sincronizar,
    revisar: function () { return latidoUnaVez(); }
  };
  function cerrarSesion() {
    const tok = sesion && sesion.token;
    sesion = null;
    guardar();
    if (latido) { clearInterval(latido); latido = null; }
    cerrarEventos();
    if (tok) api('/cuenta/salir', 'POST', { token: tok }).catch(function () {});
    const sh = $('#perfilSheet'); if (sh) sh.hidden = true;
    mostrarOverlay('entrar');
    avisarPerfil();
  }

  function guardarNombrePerfil() {
    if (!sesion || !sesion.perfil) return;
    const nombre = ($('#perfilNombreInput').value || '').trim();
    const msg = $('#perfilMsg');
    if (nombre.length < 2) { msg.textContent = 'Nombre muy corto'; return; }
    api('/perfil/editar', 'POST', { token: sesion.token, perfil_id: sesion.perfil.id, nombre: nombre }).then(function (d) {
      sesion.perfil.nombre = d.perfil.nombre;
      guardar();
      msg.textContent = 'Guardado';
      avisarPerfil();
      abrirPerfil();
    }).catch(function (err) { msg.textContent = (err && err.message) || 'Error'; });
  }

  function crearInvitado() {
    const input = $('#perfilNuevoNombre');
    const nombre = (input.value || '').trim();
    const msg = $('#perfilMsg');
    if (nombre.length < 2) { msg.textContent = 'Nombre muy corto'; return; }
    api('/perfil/crear', 'POST', { token: sesion.token, nombre: nombre }).then(function () {
      input.value = '';
      msg.textContent = 'Invitado creado: ' + nombre;
      abrirPerfil();
    }).catch(function (err) { msg.textContent = (err && err.message) || 'Error'; });
  }

  function alternarBloqueo(p) {
    api('/perfil/bloquear', 'POST', { token: sesion.token, perfil_id: p.id, bloqueado: !p.bloqueado }).then(function () { abrirPerfil(); })
      .catch(function (err) { $('#perfilMsg').textContent = (err && err.message) || 'Error'; });
  }

  function eliminarInvitado(p) {
    if (!window.confirm('¿Eliminar al invitado ' + p.nombre + '?')) return;
    api('/perfil/eliminar', 'POST', { token: sesion.token, perfil_id: p.id }).then(function () { abrirPerfil(); })
      .catch(function (err) { $('#perfilMsg').textContent = (err && err.message) || 'Error'; });
  }

  function renombrarInvitado(p) {
    const nuevo = window.prompt('Nuevo nombre para ' + p.nombre, p.nombre);
    if (!nuevo || nuevo.trim().length < 2) return;
    api('/perfil/editar', 'POST', { token: sesion.token, perfil_id: p.id, nombre: nuevo.trim() }).then(function () { abrirPerfil(); })
      .catch(function (err) { $('#perfilMsg').textContent = (err && err.message) || 'Error'; });
  }

  function pintarInvitados(lista) {
    const caja = $('#perfilInvitados');
    if (!caja) return;
    caja.innerHTML = '';
    lista.filter(function (p) { return p.tipo !== 'dueno'; }).forEach(function (p) {
      const fila = document.createElement('div');
      fila.className = 'perfil-inv';
      const nom = document.createElement('span');
      nom.className = 'perfil-nombre';
      const hasta = Number(p.bloqueado_hasta || 0);
      nom.textContent = p.nombre + (p.bloqueado ? (hasta > Date.now() / 1000 ? ' (temporal)' : ' (bloqueado)') : '');
      const info = document.createElement('small');
      info.textContent = (p.minutos || 0) + ' min · ' + (p.vistos || 0) + ' vistos';
      const bTemp = document.createElement('button');
      bTemp.type = 'button'; bTemp.textContent = '⏳'; bTemp.title = 'Bloqueo temporal (horas)';
      bTemp.addEventListener('click', function () {
        const h = window.prompt('¿Cuántas horas bloquear a ' + p.nombre + '?', '24');
        if (!h) return;
        api('/perfil/bloquear', 'POST', { token: sesion.token, perfil_id: p.id, horas: Number(h) }).then(function () { abrirPerfil(); }).catch(function () {});
      });
      const bEd = document.createElement('button');
      bEd.type = 'button'; bEd.textContent = '✎'; bEd.title = 'Renombrar';
      bEd.addEventListener('click', function () { renombrarInvitado(p); });
      const bBl = document.createElement('button');
      bBl.type = 'button'; bBl.textContent = p.bloqueado ? '🔓' : '🔒'; bBl.title = p.bloqueado ? 'Desbloquear' : 'Bloquear';
      bBl.addEventListener('click', function () { alternarBloqueo(p); });
      const bDel = document.createElement('button');
      bDel.type = 'button'; bDel.textContent = '🗑'; bDel.title = 'Eliminar';
      bDel.addEventListener('click', function () { eliminarInvitado(p); });
      fila.appendChild(nom); fila.appendChild(info); fila.appendChild(bTemp); fila.appendChild(bEd); fila.appendChild(bBl); fila.appendChild(bDel);
      caja.appendChild(fila);
    });
    if (!caja.children.length) {
      const vacio = document.createElement('p');
      vacio.className = 'det-cargando';
      vacio.textContent = 'Sin invitados todavía.';
      caja.appendChild(vacio);
    }
  }
  function etiquetaTipo(tipo) {
    return tipo === 'tv' ? 'TV' : tipo === 'serie' ? 'Serie' : 'Película';
  }

  function filaPerfil(h, opciones) {
    const it = document.createElement('div');
    it.className = 'perfil-hist-item';
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.alt = '';
    img.src = h.caratula || '';
    img.addEventListener('error', function () {
      if (img.dataset.fb) return;
      img.dataset.fb = '1';
      img.src = 'data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2234%22 height=%2250%22%3E%3Crect width=%2234%22 height=%2250%22 fill=%22%23151b26%22/%3E%3C/svg%3E';
    });
    const txt = document.createElement('div');
    txt.style.flex = '1';
    txt.style.minWidth = '0';
    const t = document.createElement('div');
    t.className = 'ph-t';
    t.textContent = h.titulo || 'Sin título';
    const m = document.createElement('div');
    m.className = 'ph-m';
    m.textContent = opciones.meta || '';
    txt.appendChild(t);
    txt.appendChild(m);
    if (opciones.progreso != null) {
      const barra = document.createElement('div');
      barra.className = 'perfil-hist-barra';
      const relleno = document.createElement('i');
      relleno.style.width = Math.max(2, Math.min(100, opciones.progreso)) + '%';
      barra.appendChild(relleno);
      txt.appendChild(barra);
    }
    it.appendChild(img);
    it.appendChild(txt);
    if (opciones.play != null) {
      const bp = document.createElement('button');
      bp.type = 'button';
      bp.className = 'ph-play';
      bp.textContent = '▶';
      bp.title = 'Reproducir';
      bp.addEventListener('click', function () {
        const box = $('#perfilSheet');
        if (box) box.hidden = true;
        if (typeof window.reproducir === 'function') window.reproducir(h.url, h.titulo || '', opciones.play || 0);
      });
      it.appendChild(bp);
    }
    if (opciones.borrar) {
      const bd = document.createElement('button');
      bd.type = 'button';
      bd.className = 'ph-del';
      bd.textContent = '✕';
      bd.title = 'Quitar';
      bd.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (bd.disabled) return;
        bd.disabled = true;
        opciones.borrar().then(function () {
          invalidarListas();
          invalidarRecs();
          it.classList.add('quitando');
          setTimeout(function () { it.remove(); }, 170);
          try { window.dispatchEvent(new CustomEvent('annyplay:cambio', { detail: 'sync' })); } catch (e) {}
        }).catch(function () { bd.disabled = false; });
      });
      it.appendChild(bd);
    }
    return it;
  }

  function pintarHistorial(d, l) {
    const caja = $('#perfilHistorial');
    if (!caja) return;
    caja.innerHTML = '';
    const min = (d && d.minutos) || {};
    const tot = document.createElement('div');
    tot.className = 'perfil-hist-totales';
    [['Películas', 'pelicula'], ['Series', 'serie'], ['TV', 'tv']].forEach(function (par) {
      const chip = document.createElement('span');
      chip.className = 'perfil-hist-chip';
      chip.innerHTML = par[0] + ' <b>' + (min[par[1]] || 0) + '</b> min';
      tot.appendChild(chip);
    });
    caja.appendChild(tot);

    const continuar = (l && l.continuar) || [];
    if (continuar.length) {
      const titulo = document.createElement('p');
      titulo.className = 'tmdb-titulo';
      titulo.textContent = 'Continuar viendo';
      caja.appendChild(titulo);
      continuar.forEach(function (h) {
        const pct = h.duracion > 0 ? (h.posicion / h.duracion) * 100 : 0;
        caja.appendChild(filaPerfil(h, {
          meta: etiquetaTipo(h.tipo) + ' · faltan ' + h.restante + ' min',
          progreso: pct,
          play: h.posicion,
          borrar: function () { return api('/historial/eliminar', 'POST', { token: sesion.token, url: h.url }); }
        }));
      });
    }

    const grupos = [
      ['favorito', 'Favoritos'],
      ['me_gusta', 'Me gusta'],
      ['ver_despues', 'Ver después'],
      ['no_me_gusta', 'No me gusta']
    ];
    grupos.forEach(function (g) {
      const items = (l && l.listas && l.listas[g[0]]) || [];
      if (!items.length) return;
      const titulo = document.createElement('p');
      titulo.className = 'tmdb-titulo';
      titulo.textContent = g[1] + ' (' + items.length + ')';
      caja.appendChild(titulo);
      items.forEach(function (h) {
        caja.appendChild(filaPerfil(h, {
          meta: etiquetaTipo(h.tipo),
          play: 0,
          borrar: function () {
            return api('/lista', 'POST', { token: sesion.token, lista: g[0], url: h.url, accion: 'quitar' });
          }
        }));
      });
    });

    const ultimos = (d && d.ultimos) ? d.ultimos : [];
    if (ultimos.length) {
      const titulo = document.createElement('p');
      titulo.className = 'tmdb-titulo';
      titulo.textContent = 'Últimos vistos';
      caja.appendChild(titulo);
      ultimos.slice(0, 12).forEach(function (h) {
        caja.appendChild(filaPerfil(h, {
          meta: etiquetaTipo(h.tipo) + ' · ' + Math.round((h.segundos || 0) / 60) + ' min',
          play: (h.posicion > 15 ? h.posicion : 0),
          borrar: function () { return api('/historial/eliminar', 'POST', { token: sesion.token, url: h.url }); }
        }));
      });
    }
  }

  function abrirPerfil() {
    if (!sesion || !sesion.perfil) { mostrarOverlay('entrar'); return; }
    const sh = $('#perfilSheet');
    if (!sh) return;
    sh.hidden = false;
    $('#perfilTitulo').textContent = sesion.perfil.tipo === 'dueno' ? 'Cuenta principal' : 'Mi perfil';
    $('#perfilNombreInput').value = sesion.perfil.nombre || '';
    $('#perfilNombreInput').disabled = sesion.perfil.tipo === 'dueno';
    $('#perfilOwner').hidden = sesion.perfil.tipo !== 'dueno';
    $('#perfilMsg').textContent = '';
    $('#perfilHistorial').innerHTML = '<div class="det-cargando">Cargando historial…</div>';
    api('/cuenta/perfiles', 'GET', null, { token: sesion.token }).then(function (d) {
      if (sesion.perfil.tipo === 'dueno') pintarInvitados(d.perfiles || []);
    }).catch(function () {});
    api('/historial', 'GET', null, { token: sesion.token }).then(function (d) {
      api('/listas', 'GET', null, { token: sesion.token }).then(function (l) {
        pintarHistorial(d, l);
      }).catch(function () { pintarHistorial(d, null); });
    }).catch(function () { $('#perfilHistorial').innerHTML = '<div class="det-cargando">Sin historial</div>'; });
  }

  function iniciarCuenta() {
    const btn = $('#btnPerfil');
    if (btn) btn.addEventListener('click', function () {
      if (!sesion) mostrarOverlay('entrar');
      else abrirPerfil();
    });
    const bEntrar = $('#cuentaEntrarBtn'); if (bEntrar) bEntrar.addEventListener('click', entrar);
    const bUsuario = $('#cuentaUsuarioBtn'); if (bUsuario) bUsuario.addEventListener('click', entrar);
    const cambiarModo = function (nuevo) {
      modo = nuevo;
      const bd = $('#modoDueno'); const bi = $('#modoInvitado');
      if (bd) bd.classList.toggle('on', modo === 'dueno');
      if (bi) bi.classList.toggle('on', modo === 'invitado');
      const esInv = modo === 'invitado';
      const u = $('#cuentaUsuario'); if (u) u.hidden = esInv;
      const c = $('#cuentaClave'); if (c) c.hidden = esInv;
      const g = $('#cuentaInvitado'); if (g) g.hidden = !esInv;
      const btn = $('#cuentaEntrarBtn');
      if (btn) btn.textContent = esInv ? 'Entrar como invitado' : 'Entrar';
      const msg = $('#cuentaMsg'); if (msg) msg.textContent = '';
      if (esInv && g) { try { g.value = localStorage.getItem('annyplay.invitado') || ''; } catch (e) {} }
    };
    const btnDueno = $('#modoDueno'); if (btnDueno) btnDueno.addEventListener('click', function () { cambiarModo('dueno'); });
    const btnInvitado = $('#modoInvitado'); if (btnInvitado) btnInvitado.addEventListener('click', function () { cambiarModo('invitado'); });
    const usuarioInput = $('#cuentaUsuario');
    if (usuarioInput) {
      try { usuarioInput.value = localStorage.getItem('annyplay.usuario') || ''; } catch (e) {}
    }
    const invInput = $('#cuentaInvitado');
    if (invInput) invInput.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') entrar(); });
    const expBtn = $('#expBtn');
    if (expBtn) expBtn.addEventListener('click', function () {
      const exp = $('#expulsion'); if (exp) exp.hidden = true;
      expulsionActiva = false;
      cambiarModo(ultimoModoExp === 'invitado' ? 'invitado' : 'dueno');
      mostrarOverlay('entrar');
    });
    const urlInput = $('#cuentaUrl');
    if (urlInput) {
      try { urlInput.value = localStorage.getItem('annyplay.m3u') || ''; } catch (e) {}
      urlInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); entrarUrl(); }
      });
    }
    const bCrear = $('#cuentaCrearBtn'); if (bCrear) bCrear.addEventListener('click', crearCuenta);
    const bVolver = $('#cuentaVolver'); if (bVolver) bVolver.addEventListener('click', function () { mostrarOverlay('entrar'); });
    const claveInput = $('#cuentaClave');
    if (claveInput) claveInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); entrar(); }
    });
    const cerrar = $('#cerrarPerfil');
    if (cerrar) cerrar.addEventListener('click', function () { $('#perfilSheet').hidden = true; });
    const salir = $('#perfilSalir'); if (salir) salir.addEventListener('click', cerrarSesion);
    const guardarNom = $('#perfilGuardarNombre'); if (guardarNom) guardarNom.addEventListener('click', guardarNombrePerfil);
    const crearInv = $('#perfilCrearInvitado'); if (crearInv) crearInv.addEventListener('click', crearInvitado);
    const introProbar = $('#introProbar'); if (introProbar) introProbar.addEventListener('click', function () { cerrarIntro(true); });
    const introSaltar = $('#introSaltar'); if (introSaltar) introSaltar.addEventListener('click', function () { cerrarIntro(false); });
    if (sesion && sesion.token && sesion.perfil) {
      latidoUnaVez().then(function (res) {
        if (res === 'ok') { activarLatido(); conectarEventos(); maybeMostrarIntro(); }
        else if (res === 'error') mostrarOverlay('entrar');
      });
    } else {
      mostrarOverlay('entrar');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciarCuenta);
  else iniciarCuenta();
})();