(function () {
  const API = 'https://desktop-ba3jcrh.tailb9a9b1.ts.net';
  const $ = function (s) { return document.querySelector(s); };
  const CLAVE = 'annyplay.sesion';
  let sesion = null;
  let latido = null;
  let perfilesCache = [];
  try { sesion = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { sesion = null; }
  if (!sesion || !sesion.token) sesion = null;

  function api(ruta, metodo, cuerpo, query) {
    let url = API + ruta;
    if (query) url += '?' + new URLSearchParams(query).toString();
    const opt = { method: metodo || 'GET', cache: 'no-store' };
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
      tipo.textContent = p.bloqueado ? 'bloqueado' : (p.tipo === 'dueno' ? 'dueño' : 'invitado');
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
    api('/cuenta/m3u', 'POST', { url: url, dispositivo: dispositivoId() }).then(function (d) {
      try { localStorage.setItem('annyplay.m3u', url); } catch (e) {}
      sesion = { token: d.token, perfil: null, max_dispositivos: d.max_dispositivos };
      perfilesCache = d.perfiles || [];
      guardar();
      msg.textContent = '';
      if (perfilesCache.length === 1) { elegirPerfil(perfilesCache[0]); return; }
      pintarPerfiles(perfilesCache, $('#cuentaPerfilesLista'), elegirPerfil, false);
      mostrarOverlay('perfiles');
    }).catch(function (err) { msg.textContent = (err && err.message) || 'URL M3U no válida'; });
  }

  function entrar() {
    const usuario = ($('#cuentaUsuario').value || '').trim();
    const clave = $('#cuentaClave').value || '';
    const msg = $('#cuentaMsg');
    if (!usuario || !clave) { msg.textContent = 'Escribe usuario y contraseña'; return; }
    msg.textContent = 'Verificando cuenta…';
    api('/cuenta/iptv/entrar', 'POST', { usuario: usuario, clave: clave, dispositivo: dispositivoId() }).then(function (d) {
      sesion = { token: d.token, perfil: null, max_dispositivos: d.max_dispositivos, credenciales: { usuario: usuario, clave: clave } };
      perfilesCache = d.perfiles || [];
      guardar();
      msg.textContent = '';
      if (perfilesCache.length === 1) { elegirPerfil(perfilesCache[0]); return; }
      pintarPerfiles(perfilesCache, $('#cuentaPerfilesLista'), elegirPerfil, false);
      mostrarOverlay('perfiles');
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
    }).catch(function (err) {
      $('#cuentaMsg').textContent = (err && err.message) || 'No se pudo seleccionar';
      mostrarOverlay('entrar');
    });
  }

  function activarLatido() {
    if (latido) clearInterval(latido);
    latido = setInterval(function () {
      if (!sesion) return;
      api('/cuenta/latido', 'POST', { token: sesion.token }).then(function (d) {
        if (d && d.perfil_id === null && sesion.perfil) { sesion.perfil = null; guardar(); mostrarOverlay('entrar'); }
      }).catch(function (err) {
        if (err && /Sesión no válida/.test(err.message)) { sesion = null; guardar(); mostrarOverlay('entrar'); }
      });
    }, 40000);
  }

  function reportar(meta) {
    if (!sesion || !sesion.token || !sesion.perfil || !meta) return;
    api('/historial', 'POST', {
      token: sesion.token, tipo: meta.tipo || 'pelicula', titulo: meta.titulo || '', url: meta.url || '',
      caratula: meta.caratula || '', posicion: meta.posicion || 0, duracion: meta.duracion || 0, delta: meta.delta || 0
    }).catch(function () {});
  }

  window.ApCuenta = {
    sesion: function () { return sesion; },
    credenciales: function () { return sesion && sesion.credenciales ? sesion.credenciales : null; },
    reportar: reportar,
    api: api
  };
  function cerrarSesion() {
    const tok = sesion && sesion.token;
    sesion = null;
    guardar();
    if (latido) { clearInterval(latido); latido = null; }
    if (tok) api('/cuenta/salir', 'POST', { token: tok }).catch(function () {});
    const sh = $('#perfilSheet'); if (sh) sh.hidden = true;
    mostrarOverlay('entrar');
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
      nom.textContent = p.nombre + (p.bloqueado ? ' (bloqueado)' : '');
      const info = document.createElement('small');
      info.textContent = (p.minutos || 0) + ' min · ' + (p.vistos || 0) + ' vistos';
      const bEd = document.createElement('button');
      bEd.type = 'button'; bEd.textContent = '✎'; bEd.title = 'Renombrar';
      bEd.addEventListener('click', function () { renombrarInvitado(p); });
      const bBl = document.createElement('button');
      bBl.type = 'button'; bBl.textContent = p.bloqueado ? '🔓' : '🔒'; bBl.title = p.bloqueado ? 'Desbloquear' : 'Bloquear';
      bBl.addEventListener('click', function () { alternarBloqueo(p); });
      const bDel = document.createElement('button');
      bDel.type = 'button'; bDel.textContent = '🗑'; bDel.title = 'Eliminar';
      bDel.addEventListener('click', function () { eliminarInvitado(p); });
      fila.appendChild(nom); fila.appendChild(info); fila.appendChild(bEd); fila.appendChild(bBl); fila.appendChild(bDel);
      caja.appendChild(fila);
    });
    if (!caja.children.length) {
      const vacio = document.createElement('p');
      vacio.className = 'det-cargando';
      vacio.textContent = 'Sin invitados todavía.';
      caja.appendChild(vacio);
    }
  }
  function pintarHistorial(d) {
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
    const titulo = document.createElement('p');
    titulo.className = 'tmdb-titulo';
    titulo.textContent = 'Últimos vistos';
    caja.appendChild(titulo);
    (d && d.ultimos ? d.ultimos : []).slice(0, 12).forEach(function (h) {
      const it = document.createElement('div');
      it.className = 'perfil-hist-item';
      const img = document.createElement('img');
      img.loading = 'lazy';
      img.alt = '';
      img.src = h.caratula || '';
      img.addEventListener('error', function () { if (img.dataset.fb) return; img.dataset.fb = '1'; img.src = 'data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2234%22 height=%2250%22%3E%3Crect width=%2234%22 height=%2250%22 fill=%22%23151b26%22/%3E%3C/svg%3E'; });
      const txt = document.createElement('div');
      const t = document.createElement('div');
      t.className = 'ph-t';
      t.textContent = h.titulo || 'Sin título';
      const m = document.createElement('div');
      m.className = 'ph-m';
      m.textContent = (h.tipo === 'tv' ? 'TV' : h.tipo === 'serie' ? 'Serie' : 'Película') + ' · ' + Math.round((h.segundos || 0) / 60) + ' min';
      txt.appendChild(t); txt.appendChild(m);
      it.appendChild(img); it.appendChild(txt);
      caja.appendChild(it);
    });
  }

  function abrirPerfil() {
    if (!sesion || !sesion.perfil) { mostrarOverlay('entrar'); return; }
    const sh = $('#perfilSheet');
    if (!sh) return;
    sh.hidden = false;
    $('#perfilTitulo').textContent = sesion.perfil.tipo === 'dueno' ? 'Perfil dueño' : 'Mi perfil';
    $('#perfilNombreInput').value = sesion.perfil.nombre || '';
    $('#perfilNombreInput').disabled = sesion.perfil.tipo === 'dueno';
    $('#perfilOwner').hidden = sesion.perfil.tipo !== 'dueno';
    $('#perfilMsg').textContent = '';
    $('#perfilHistorial').innerHTML = '<div class="det-cargando">Cargando historial…</div>';
    api('/cuenta/perfiles', 'GET', null, { token: sesion.token }).then(function (d) {
      if (sesion.perfil.tipo === 'dueno') pintarInvitados(d.perfiles || []);
    }).catch(function () {});
    api('/historial', 'GET', null, { token: sesion.token }).then(function (d) { pintarHistorial(d); })
      .catch(function () { $('#perfilHistorial').innerHTML = '<div class="det-cargando">Sin historial</div>'; });
  }

  function iniciarCuenta() {
    const btn = $('#btnPerfil');
    if (btn) btn.addEventListener('click', function () {
      if (!sesion) mostrarOverlay('entrar');
      else abrirPerfil();
    });
    const bEntrar = $('#cuentaEntrarBtn'); if (bEntrar) bEntrar.addEventListener('click', entrar);
    const bUsuario = $('#cuentaUsuarioBtn'); if (bUsuario) bUsuario.addEventListener('click', entrar);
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
    if (sesion && sesion.token && sesion.perfil) {
      api('/cuenta/latido', 'POST', { token: sesion.token }).then(function (d) {
        if (d && d.perfil_id === null) mostrarOverlay('entrar');
        else activarLatido();
      }).catch(function () { mostrarOverlay('entrar'); });
    } else {
      mostrarOverlay('entrar');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciarCuenta);
  else iniciarCuenta();
})();