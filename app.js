/* Familia Mariposa · pantallas · v3.12.1 */
'use strict';

const API = (window.FM_CONFIG || {}).API_URL;
const S = { user: null, pin: '', d: null, tab: 'hoy', users: [], buf: '', pend: null, cal: null, calVista: 'semana', calFecha: null, mas: 'menu' };
const COLORES = ['#8E2A4B', '#7C5CFF', '#3FA556', '#7BD389', '#4D8DF7', '#2EC4B6', '#E85D9A', '#FF7A59', '#FFC23D', '#1F1B3A'];
const TIPOS_EV = [['trabajo', 'Trabajo', '#8E2A4B'], ['reunion', 'Reunión', '#7C5CFF'], ['cita', 'Médico o cita', '#E85D9A'], ['salida', 'Salida o plan', '#3FA556'], ['cole', 'Cole o extraescolar', '#E0A000'], ['otro', 'Otro', '#4D8DF7']];
const TIPOS_FORM = TIPOS_EV;
const STAR = '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill="#FFC23D" stroke="#E0A000" stroke-width="1"/></svg>';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function toast(t) { const e = $('toast'); e.textContent = t; e.className = 'show'; clearTimeout(e._t); e._t = setTimeout(() => { e.className = ''; }, 2800); }
function barra(on) { $('barra').style.width = on ? '75%' : '0'; }
function oscuro(hex) { const n = parseInt(String(hex).slice(1), 16); if (isNaN(n)) return '#1F1B3A'; return `rgb(${Math.round(((n >> 16) & 255) * .58)},${Math.round(((n >> 8) & 255) * .58)},${Math.round((n & 255) * .58)})`; }
const claro = (hex) => String(hex) + '22';
const euros = (n) => (Math.round(n * 100) / 100).toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' €';
const aMin = (h) => { const m = /^(\d{1,2})(?::(\d{2}))?$/.exec(String(h || '').trim()); return m ? (+m[1]) * 60 + (+(m[2] || 0)) : -1; };
const hoyISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fD = (f) => new Date(f + 'T12:00:00');
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const masDias = (f, n) => { const d = fD(f); d.setDate(d.getDate() + n); return iso(d); };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const diaCorto = (f) => { const d = fD(f); return DIAS[d.getDay()].slice(0, 3) + ' ' + d.getDate(); };
const diaLargo = (f) => { const d = fD(f); const t = DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()]; return t[0].toUpperCase() + t.slice(1); };
function nombreDe(id) {
  if (!S.d) return id;
  if (S.d.yo && S.d.yo.id === id) return 'ti';
  if (S.d.otro && S.d.otro.id === id) return S.d.otro.nombre;
  const ap = ((S.d.avaExtra || {}).apoyos || []).find((x) => x.id === id); if (ap) return ap.nombre;
  return { cuidadora: 'la cuidadora', juntos: 'los dos', familia: 'Familia', ava: 'Ava', reparto: 'sin asignar' }[id] || id;
}
function quienTxt(id) { if (!S.d || !S.d.yo) return id; if (id === S.d.yo.id) return S.d.yo.nombre; return nombreDe(id); }

/* ---------- sesión y servidor ---------- */
const SERVIDOR_ESPERADO = '3.64';
const VERSION_APP = '3.81';
function versionMenor(a, b) { const x = String(a || '0').split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) < (y[i] || 0)) return true; if ((x[i] || 0) > (y[i] || 0)) return false; } return false; }
/* ---------- seguridad: sesión con llave (token) en vez de guardar el PIN ---------- */
function nombreDispositivo() {
  const u = navigator.userAgent;
  const so = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? (/Mobile/.test(u) ? 'Móvil Android' : 'Tablet Android') : /Windows/.test(u) ? 'Ordenador Windows' : /Mac/.test(u) ? 'Mac' : 'Dispositivo';
  const nav = /Edg\//.test(u) ? 'Edge' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Safari/.test(u) ? 'Safari' : '';
  return so + (nav ? ' · ' + nav : '');
}
function guardarSesion() { try { localStorage.setItem('fm_user', S.user); if (S.token) { localStorage.setItem('fm_token', S.token); localStorage.removeItem('fm_pin'); } else localStorage.setItem('fm_pin', S.pin || ''); } catch (e) {} }
function leerSesion() { try { S.user = localStorage.getItem('fm_user'); S.token = localStorage.getItem('fm_token') || ''; S.pin = S.token ? '' : localStorage.getItem('fm_pin') || ''; } catch (e) {} }
function borrarSesionLocal() { try { ['fm_user', 'fm_pin', 'fm_token'].forEach((k) => localStorage.removeItem(k)); } catch (e) {} S.user = null; S.pin = ''; S.token = ''; S.d = null; }
function salir() {
  if (S.token && S.user) fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'logout', user: S.user, token: S.token }) }).catch(() => {});
  borrarSesionLocal(); cerrarModal(); pantallaQuien();
}
function cuerpo(action, p) { const b = { action, user: S.user, p: p || {}, disp: nombreDispositivo() }; if (S.token) b.token = S.token; else if (S.pin) b.pin = S.pin; if (S.pinAdulto) b.pinAdulto = S.pinAdulto; return JSON.stringify(b); }
/* Si el servidor dice que la sesión no vale: volver a pedir el PIN (o vincular la tablet de Ava) */
function errorAcceso(r, action) {
  if (r.vincular) { S.msgPin = r.error; S.buf = ''; S.pinAdulto = ''; pantallaVincular(); return true; }
  if (!r.badPin) return false;
  const u = (S.users || []).find((x) => x.id === S.user);
  S.token = ''; S.pin = ''; try { localStorage.removeItem('fm_token'); localStorage.removeItem('fm_pin'); Object.keys(localStorage).filter((k) => (k.indexOf('fm_ultimo_') === 0 || k.indexOf('fm_cal_') === 0)).forEach((k) => localStorage.removeItem(k)); } catch (e) {}
  if (u && u.rol !== 'nina') { S.elegido = u.id; S.buf = ''; S.msgPin = r.error; S.d = null; cerrarModal(); pantallaPin(); return true; }
  toast(r.error); borrarSesionLocal(); pantallaQuien(); return true;
}

/* Mientras escribes en una casilla, la app no se refresca sola (antes se borraba lo que escribías) */
let ULT_TECLA = 0;
document.addEventListener('input', () => { ULT_TECLA = Date.now(); }, true);
document.addEventListener('focusin', (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) ULT_TECLA = Date.now(); }, true);
document.addEventListener('focusout', () => { setTimeout(() => { if (S.renderPend && !editando()) { S.renderPend = false; if (!$('modal').classList.contains('show') && !document.querySelector('.pizarra')) render(); } }, 9000); }, true);
function editando() {
  const a = document.activeElement;
  return (a && (a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || (a.tagName === 'INPUT' && !/button|checkbox|radio|file/.test(a.type)))) || Date.now() - ULT_TECLA < 8000;
}
/* Aviso de guardado: "Guardando…" y luego "✓ Guardado" */
function pildora(t, ok) {
  let e = $('guardando'); if (!e) { e = document.createElement('div'); e.id = 'guardando'; document.body.appendChild(e); }
  e.textContent = t; e.className = 'show' + (ok ? ' ok' : ''); clearTimeout(e._t);
  if (ok) e._t = setTimeout(() => { e.className = ''; }, 1600);
}
const SIN_PILDORA = ['estado', 'usuarios', 'cal', 'voz', 'ahora', 'leerExtracto', 'asesor', 'lumi', 'avisosLeidos', 'novedadesVistas', 'probarIA', 'dinMes'];
S.envios = {};
let FM350_BUSY = 0;
function call(action, p, cb, silencioso) {
  if (S.comoAva) {
    if (action === 'estado') action = 'verComoAva';
    else if (['voz', 'verComoAva'].indexOf(action) < 0) { if (action !== 'ahora') toast('👀 Modo prueba: no se guarda nada'); if (cb && action !== 'lumi') setTimeout(() => cb(S.d), 0); return; }
  }
  const firma = action + JSON.stringify(p || {});
  if (!silencioso && SIN_PILDORA.indexOf(action) < 0) {
    if (S.envios[firma] && Date.now() - S.envios[firma] < 2500) return; /* doble toque: no se envía dos veces */
    S.envios[firma] = Date.now(); pildora('Guardando…');
  }
  if (!API || API === 'PENDIENTE') { $('app').innerHTML = '<div class="logo">' + logoSvg(120) + tituloLogo() + '<p class="nota">Falta conectar el servidor.</p></div>'; return; }
  if (!silencioso) barra(true);
  FM350_BUSY++;
  /* 3.64: si la cobertura es mala, no se queda colgado: a los 25 s corta (las lecturas) y se reintenta */
  const ctl = window.AbortController && ['estado', 'usuarios', 'cal', 'ahora'].indexOf(action) >= 0 ? new AbortController() : null;
  const corte = ctl ? setTimeout(() => ctl.abort(), 25000) : 0;
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: cuerpo(action, p), signal: ctl ? ctl.signal : undefined })
    .then((r) => { clearTimeout(corte); return r.json(); })
    .then((r) => {
      barra(false); delete S.envios[firma];
      if (r && r.error) {
        if ($('guardando')) $('guardando').className = '';
        if (errorAcceso(r, action)) return;
        const lento = /servicio|service|timed out|tiempo|spreadsheet|hojas de c|internal|interno|bloqueo|lock/i.test(r.error);
        toast(lento ? 'Google ha tardado un poco. Comprobando que se ha guardado…' : r.error);
        if (action !== 'estado' && action !== 'usuarios' && action !== 'cal') refrescar(true);
        return;
      }
      if (r && r.token) { S.token = r.token; S.pin = ''; S.pinAdulto = ''; guardarSesion(); }
      if (!silencioso && SIN_PILDORA.indexOf(action) < 0) pildora('✓ Guardado', true);
      if (r && (r.yo || r.modo === 'ava')) arreglarNombresTareas(r);
      if (r && (r.yo || r.modo === 'ava')) normFichas(r);
      if (r && (r.yo || r.modo === 'ava') && !S.comoAva) guardarUltimo(r);
      if (cb) cb(r);
    })
    .catch((e) => { clearTimeout(corte); if (action === 'estado' || action === 'usuarios') sinCobertura(action); barra(false); delete S.envios[firma]; if ($('guardando')) $('guardando').className = ''; if (!silencioso) toast('Sin conexión. Inténtalo otra vez.'); }).finally(() => { FM350_BUSY = Math.max(0, FM350_BUSY - 1); });
}
function act(a, p, msg, efecto) { call(a, p, (r) => { S.d = r; render(); if (msg) toast(msg); if (efecto) efecto(); }); }
function refrescar(silencioso) { if (S.comoAva || REC || LL.vivo || (silencioso && (FM350_BUSY || document.hidden || document.querySelector('.pizarra') || Object.keys(S.envios || {}).length))) return; call('estado', {}, (r) => { S.d = r; if (silencioso && editando()) { S.renderPend = true; return; } if (!$('modal').classList.contains('show') && !document.querySelector('.pizarra')) { const y = window.scrollY; render(); if (silencioso) window.scrollTo(0, y); } }, silencioso); }

function modal(h) { S.modalGen = (S.modalGen || 0) + 1; $('modal').innerHTML = '<div class="mbox">' + h + '</div>'; $('modal').className = 'show'; }
/* Se oculta al momento, pero el contenido se borra un instante después: así los botones "Guardar" que cierran y luego leen lo escrito siempre envían bien los datos */
function cerrarModal() { const m = $('modal'), g = S.modalGen = (S.modalGen || 0) + 1; m.className = ''; S.pend = null; setTimeout(() => { if (S.modalGen === g && m.className !== 'show') m.innerHTML = ''; }, 0); }
$('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') cerrarModal(); });
function preguntar(titulo, texto, okTxt, fn) { S.pend = fn; modal(`<h3>${esc(titulo)}</h3><p class="nota">${texto}</p><button class="btn" onclick="okPregunta()">${esc(okTxt)}</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`); }
function okPregunta() { const f = S.pend; cerrarModal(); if (f) f(); }

/* ---------- sonidos, voz y confeti ---------- */
let AC = null;
function sonido(tipo) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const sets = { pop: [[880, 0, .09]], tap: [[784, 0, .12]], ok: [[523, 0, .18], [659, .1, .18], [784, .2, .3]], premio: [[523, 0, .15], [659, .1, .15], [784, .2, .15], [1047, .3, .5]], coin: [[1319, 0, .1], [1760, .08, .35]], burbuja: [[600, 0, .12], [900, .05, .12]] };
    (sets[tipo] || sets.tap).forEach(([f, del, dur]) => {
      const t = AC.currentTime + del;
      [1, 2].forEach((arm, k) => {
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f * arm, t);
        if (tipo === 'burbuja') o.frequency.exponentialRampToValueAtTime(f * 1.6, t + dur);
        o.connect(g); g.connect(AC.destination);
        const vol = k ? .05 : .22;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
        o.start(t); o.stop(t + dur + .05);
      });
    });
  } catch (e) {}
}
let VOZ = null;
// Elige la voz más natural y alegre que tenga el dispositivo (mejor de España y femenina)
function elegirVoz() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices().filter((v) => /^es/i.test(v.lang));
  const punt = (v) => {
    let p = 0;
    if (/es[-_]ES/i.test(v.lang)) p += 5;
    if (/natural|neural|online|enhanced|premium|mejorada|siri/i.test(v.name)) p += 8;
    if (/google/i.test(v.name)) p += 4;
    if (/m[oó]nica|elvira|helena|luc[ií]a|laura|paulina|dalia|ximena|sabina|marisol|esperanza|elena/i.test(v.name)) p += 3;
    if (/jorge|pablo|[aá]lvaro|diego|enrique|juan|carlos|ra[uú]l|male|hombre/i.test(v.name)) p -= 6;
    return p;
  };
  VOZ = vs.sort((a, b) => punt(b) - punt(a))[0] || null;
}
if ('speechSynthesis' in window) { elegirVoz(); speechSynthesis.onvoiceschanged = elegirVoz; }
// Voz del dispositivo (de reserva): una sola frase seguida, para que no haga pausas raras
function hablarDispositivo(t) {
  try {
    if (!('speechSynthesis' in window) || !t) { VOZ_EST = ''; return; }
    speechSynthesis.cancel(); const id = VOZ_ID; VOZ_EST = 'sonando';
    const u = new SpeechSynthesisUtterance(String(t).replace(/\s+/g, ' '));
    u.lang = 'es-ES'; if (VOZ) u.voice = VOZ; u.rate = 1.0; u.pitch = 1.15;
    u.onstart = () => document.body.classList.add('lumi-habla');
    u.onend = u.onerror = () => { if (id !== VOZ_ID) return; VOZ_EST = ''; document.body.classList.remove('lumi-habla'); };
    speechSynthesis.speak(u);
  } catch (e) {}
}
// Voz natural de Google (si hay clave de voz); si falla, usa la del dispositivo
const AUD = new Audio(); let VOZ_ID = 0;
const SILENCIO = 'data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjI5LjEwMAAAAAAAAAAAAAAA//tQxAADB8AhSmxhIIEVCSiJrDCQBTcu3UrAIwUdkRgQbFAZC1CQEwTJ9mjRvBA4UOLD8nKVOWfh+UlK3z/177OXrfOdKl7pyn3Xf//WreyTRUoAWgBgkOAGbZHBgG1OF6zM82DWbZaUmMBptgQhGjsyYqc9ae9XFz280948NMBWInljyzsNRFLPWdnZGWrddDsjK1unuSrVN9jJsK8KuQtQCtMBjCEtImISdNKJOopIpBFpNSMbIHCSRpRR5iakjTiyzLhchUUBwCgyKiweBv/7UsQbg8isVNoMPMjAAAA0gAAABEVFGmgqK////9bP/6XCykxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq';
let AUD_OK = false, VOZ_PENDIENTE = null;
document.addEventListener('pointerdown', () => {
  const v = VOZ_PENDIENTE; if (!v) return; VOZ_PENDIENTE = null;
  if (Date.now() - v.ts < 60000) setTimeout(() => { if (VOZ_EST === '' && !$('magia') && !document.querySelector('.pizarra')) hablar(v.t, v.tono); }, 450);
}, { capture: true });
document.addEventListener('pointerdown', () => { if (AUD_OK) return; AUD_OK = true; try { AUD.src = SILENCIO; AUD.play().catch(() => {}); } catch (e) {} }, { capture: true });
let VOZ_EST = ''; /* '' callada · 'pidiendo' · 'sonando' */
let AUD_FIN = null; /* qué hacer cuando acaba el trozo que está sonando */
const audAcaba = (mal) => { const f = AUD_FIN; AUD_FIN = null; if (f) f(mal); };
AUD.addEventListener('ended', () => audAcaba(false));
AUD.addEventListener('error', () => audAcaba(true));
function pararVoz() { VOZ_ID++; VOZ_EST = ''; AUD_FIN = null; try { AUD.pause(); speechSynthesis.cancel(); } catch (e) {} document.body.classList.remove('lumi-habla'); }
/* 3.78 · Hace algo justo cuando Lumi termina de hablar, para que nunca se pise con un vídeo */
function trasVoz(f, max) {
  const t0 = Date.now(), t = setInterval(() => { if (VOZ_EST === '' || Date.now() - t0 > (max || 12000)) { clearInterval(t); f(); } }, 150);
  return t;
}
const VOZ_CACHE = {};
/* 3.80 · LUMI HABLA COMO UNA PERSONA, NO COMO UN ROBOT
   · La frase se parte: la primera suena enseguida y el resto ya viene en camino.
   · Si Google tarda, se pide otra vez en paralelo y gana la primera que llegue (antes saltaba la voz del aparato, que es la que suena a robot).
   · Las frases fijas se quedan guardadas en la tablet y suenan al momento, siempre con su voz. */
function limpiaVoz(t) {
  return String(t || '').replace(/\[\[[^\]]*\]\]/g, ' ').replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\uFE0F\u200D]/g, ' ')
    .replace(/[*_#`«»"“”]/g, '').replace(/\s*[–—]\s*/g, ', ').replace(/!{2,}/g, '!').replace(/\?{2,}/g, '?').replace(/\.{4,}/g, '...').replace(/\s+([,.!?…])/g, '$1').replace(/\s+/g, ' ').trim();
}
function partesVoz(t) {
  t = limpiaVoz(t); if (t.length < 60) return t ? [t] : [];
  const re = /[.!?…]+\s+/g; let m;
  while ((m = re.exec(t))) { const c = m.index + m[0].length; if (c >= 14 && t.length - c >= 12) return [t.slice(0, c).trim(), t.slice(c).trim()]; if (c > 160) break; }
  return [t];
}
function pideVoz1(t, tono, voz) {
  return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'voz', user: S.user, token: S.token, pin: S.token ? undefined : S.pin, p: { texto: t, tono: tono || '', voz: voz || '' } }) })
    .then((r) => r.json()).then((r) => { if (!r || !r.audio) throw new Error((r && r.error) || 'sin voz'); return r.audio; });
}
function pideVoz(t, tono) {
  return new Promise((si, no) => {
    let hecho = false, vivas = 0, pedidas = 0; const voz = S.vozPrueba || '';
    const pide = () => { if (hecho || pedidas >= 2) return; pedidas++; vivas++; pideVoz1(t, tono, voz).then((a) => { if (!hecho) { hecho = true; si(a); } }).catch((e) => { vivas--; if (hecho) return; if (pedidas < 2) pide(); else if (!vivas) { hecho = true; no(e); } }); };
    pide(); setTimeout(pide, 4000);
    setTimeout(() => { if (!hecho) { hecho = true; no(new Error('tarda')); } }, 16000);
  });
}
/* Frases fijas guardadas en el aparato (20 días). La clave lleva la voz elegida, por si la cambiáis */
const VOZ_GUARDADA = 'lumi-voz';
const claveVoz = (t, tono) => 'https://lumi.voz/' + encodeURIComponent(((S.d && S.d.vozLumi) || '') + '|' + (tono || '') + '|' + t).slice(0, 1500);
function leeVoz(t, tono) { return !window.caches ? Promise.resolve('') : caches.open(VOZ_GUARDADA).then((c) => c.match(claveVoz(t, tono))).then((r) => (r ? r.json() : null)).then((x) => (x && x.audio && Date.now() - x.ts < 20 * 864e5 ? x.audio : '')).catch(() => ''); }
function guardaVoz(t, tono, audio) {
  if (!window.caches) return;
  caches.open(VOZ_GUARDADA).then((c) => c.put(claveVoz(t, tono), new Response(JSON.stringify({ ts: Date.now(), audio }))).then(() => c.keys()).then((ks) => { if (ks.length > 140) ks.slice(0, ks.length - 120).forEach((k) => c.delete(k)); })).catch(() => {});
}
/* Deja preparada una frase de Lumi para que suene al momento */
function precargaVoz(t, tono) {
  const k = (tono || '') + '|' + t;
  if (!t || VOZ_CACHE[k] || !(S.d && S.d.vozNatural) || !API || API === 'PENDIENTE') return VOZ_CACHE[k];
  VOZ_CACHE[k] = leeVoz(t, tono).then((a) => a || pideVoz(limpiaVoz(t), tono).then((b) => { guardaVoz(t, tono, b); return b; }));
  VOZ_CACHE[k].catch(() => { delete VOZ_CACHE[k]; });
  return VOZ_CACHE[k];
}
/* 3.79 · Hay aparatos que dejan sonar la app nada más abrirla y otros piden un toque antes: lo prueba con un silencio */
function pruebaSonido() {
  if (AUD_OK) return Promise.resolve(true);
  return new Promise((si) => { try { const a = new Audio(SILENCIO); a.play().then(() => { AUD_OK = true; si(true); }).catch(() => si(false)); setTimeout(() => si(false), 2500); } catch (e) { si(false); } });
}
/* Si la voz natural falla del todo, lo dice con su voz de verdad (guardada) en lugar de ponerse a hablar como un robot */
const FALLO_VOZ = 'Uy, se me ha ido la voz un momentito. ¿Me lo repites?';
let FALLO_TS = 0;
function hablar(t, tono, hechas) {
  if (!t) return;
  if (document.getElementById('magia') && !window.HABLA_MAGIA) return; /* mientras sale un mensaje mágico solo habla Lumi para él */
  const magia = !!window.HABLA_MAGIA;
  pararVoz();
  if (!(S.d && S.d.vozNatural) || !API || API === 'PENDIENTE') { hablarDispositivo(t); return; }
  const id = VOZ_ID, k = (tono || '') + '|' + t;
  VOZ_EST = 'pidiendo';
  document.body.classList.add('lumi-habla');
  const calla = () => { if (id !== VOZ_ID) return; VOZ_EST = ''; document.body.classList.remove('lumi-habla'); };
  const trozos = hechas && hechas.length ? hechas : !S.vozPrueba && VOZ_CACHE[k] ? [{ t, p: VOZ_CACHE[k] }] : partesVoz(t).map((x) => ({ t: x }));
  if (!trozos.length) { calla(); return; }
  const ps = trozos.map((x) => { const q = x.p || (x.audio ? Promise.resolve(x.audio) : pideVoz(x.t, tono)); q.catch(() => {}); return q; });
  const falla = (n) => {
    if (id !== VOZ_ID) return;
    if (n > 0) { calla(); return; } /* ya ha dicho el principio y el resto está escrito en pantalla */
    if (magia || S.vozPrueba || Date.now() - FALLO_TS < 60000) { document.body.classList.remove('lumi-habla'); hablarDispositivo(t); return; }
    FALLO_TS = Date.now();
    leeVoz(FALLO_VOZ, '').then((a) => { if (id !== VOZ_ID) return; if (!a) { document.body.classList.remove('lumi-habla'); hablarDispositivo(t); return; } suena(a, calla, calla); });
  };
  const suena = (audio, fin, mal) => {
    AUD.src = 'data:audio/mp3;base64,' + audio; VOZ_EST = 'sonando';
    AUD_FIN = (err) => { if (id === VOZ_ID) (err ? mal : fin)(); };
    AUD.play().catch((e) => {
      if (id !== VOZ_ID || !AUD_FIN) return; /* si ya la han callado, no vuelve a hablar por encima */
      AUD_FIN = null;
      /* Recién abierta, la tablet no deja sonar nada hasta el primer toque: no salta el robot, lo dice en cuanto la toquen */
      if (e && e.name === 'NotAllowedError') { calla(); if (!magia) VOZ_PENDIENTE = { t, tono, ts: Date.now() }; return; }
      mal();
    });
  };
  const di = (n) => {
    if (id !== VOZ_ID) return;
    if (n >= ps.length) { calla(); return; }
    ps[n].then((audio) => { if (id === VOZ_ID) suena(audio, () => di(n + 1), () => falla(n)); }).catch(() => falla(n));
  };
  di(0);
}
function confeti(n) {
  const cols = ['#8E2A4B', '#7BD389', '#FFC23D', '#4D8DF7', '#E85D9A', '#7C5CFF'];
  for (let i = 0; i < (n || 40); i++) {
    const s = document.createElement('i'); s.className = 'cf';
    s.style.left = (Math.random() * 100) + 'vw'; s.style.background = cols[i % cols.length];
    s.style.animationDelay = (Math.random() * 0.5) + 's'; s.style.borderRadius = i % 3 === 0 ? '50%' : '2px';
    document.body.appendChild(s); setTimeout(() => s.remove(), 2600);
  }
}

/* ---------- dibujos: logo, avatar, stickers ---------- */
function avatar(u, size) {
  const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * .42)}px;`;
  if (u.foto) return `<img class="av" alt="${esc(u.nombre)}" src="${esc(u.foto)}" style="${st}box-shadow:0 0 0 3px ${esc(u.color)}">`;
  return `<span class="av" style="${st}background:${esc(u.color)}">${esc(String(u.nombre).charAt(0))}</span>`;
}
function logoSvg(w) {
  return `<svg width="${w}" height="${Math.round(w * .9)}" viewBox="0 0 200 180" aria-hidden="true"><path d="M100 82 C 72 22, 12 8, 16 58 C 19 92, 68 98, 100 84 Z" fill="#8E2A4B"/><path d="M100 82 C 128 22, 188 8, 184 58 C 181 92, 132 98, 100 84 Z" fill="#7BD389"/><path d="M100 94 C 80 96, 44 110, 54 140 C 64 162, 94 132, 100 102 Z" fill="#FFC23D"/><path d="M100 94 C 120 96, 156 110, 146 140 C 136 162, 106 132, 100 102 Z" fill="#4D8DF7"/><path d="M58 52 c0 -6 8 -6 8 0 c0 -6 8 -6 8 0 c0 6 -8 11 -8 13 c0 -2 -8 -7 -8 -13 Z" fill="#fff" opacity=".9"/><path d="M126 52 c0 -6 8 -6 8 0 c0 -6 8 -6 8 0 c0 6 -8 11 -8 13 c0 -2 -8 -7 -8 -13 Z" fill="#fff" opacity=".9"/><rect x="94" y="62" width="12" height="82" rx="6" fill="#1F1B3A"/><path d="M97 64 C 92 46, 84 38, 76 34" stroke="#1F1B3A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M103 64 C 108 46, 116 38, 124 34" stroke="#1F1B3A" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="76" cy="34" r="5" fill="#1F1B3A"/><circle cx="124" cy="34" r="5" fill="#1F1B3A"/></svg>`;
}
const tituloLogo = () => '<h1><span style="color:#8E2A4B">Familia </span><span style="color:#3FA556">Mari</span><span style="color:#E0A000">po</span><span style="color:#4D8DF7">sa</span></h1>';

// Stickers de las cartas (borde blanco grueso, como una pegatina)
const PEGA = 'stroke="#fff" stroke-width="6" paint-order="stroke" stroke-linejoin="round"';
const STICKERS = {
  c12: `<circle cx="60" cy="60" r="50" fill="#FDE8F1" ${PEGA}/><path d="M40 34h16l-3 22a5 5 0 0 1-10 0zM64 34h16l-3 22a5 5 0 0 1-10 0z" fill="#fff" stroke="#E85D9A" stroke-width="4" stroke-linejoin="round"/><path d="M42 40h12l-2 14a4 4 0 0 1-8 0zM66 40h12l-2 14a4 4 0 0 1-8 0z" fill="#F7C873"/><path d="M48 61v18M72 61v18M41 81h14M65 81h14" stroke="#E85D9A" stroke-width="4" stroke-linecap="round"/><path d="M60 98c-5-5-12-7-12-14 4 0 8 3 12 7 4-4 8-7 12-7 0 7-7 9-12 14z" fill="#E85D3A"/>`,
  c13: `<circle cx="60" cy="60" r="50" fill="#FFF3D1" ${PEGA}/><rect x="22" y="70" width="76" height="12" rx="6" fill="#C9A06A"/><path d="M34 70V58M86 70V58" stroke="#C9A06A" stroke-width="5" stroke-linecap="round"/><path d="M40 52h26v8a13 13 0 0 1-26 0z" fill="#fff" stroke="#7A5C3E" stroke-width="3"/><path d="M66 54a6 6 0 0 1 0 10" stroke="#7A5C3E" stroke-width="3" fill="none"/><path d="M46 44c-3-4 3-6 0-10M56 44c-3-4 3-6 0-10" stroke="#B9B0D6" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M72 66c0-8 8-12 14-8 4 3 2 8-2 8z" fill="#F4A64A"/>`,
  c14: `<circle cx="60" cy="60" r="50" fill="#E8F0FE" ${PEGA}/><rect x="24" y="30" width="72" height="46" rx="8" fill="#1F1B3A"/><path d="M52 44v18l16-9z" fill="#FFC23D"/><path d="M48 84l12-8 12 8" stroke="#1F1B3A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M80 66l6 22h-16l6-22z" fill="#FF5D73"/><circle cx="74" cy="64" r="4" fill="#FFF3D1"/><circle cx="80" cy="60" r="4" fill="#FFF3D1"/><circle cx="86" cy="64" r="4" fill="#FFF3D1"/>`,
  c15: `<circle cx="60" cy="60" r="50" fill="#E9F8EC" ${PEGA}/><path d="M30 66h48l-4 22H34z" fill="#fff" stroke="#3FA556" stroke-width="4" stroke-linejoin="round"/><rect x="74" y="40" width="16" height="22" rx="4" fill="#FFC23D" transform="rotate(20 82 51)"/><circle cx="42" cy="56" r="6" fill="#BFE6FF"/><circle cx="54" cy="50" r="8" fill="#BFE6FF"/><circle cx="64" cy="58" r="5" fill="#BFE6FF"/><path d="M84 28l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#3FA556"/>`,
  c1: `<circle cx="60" cy="60" r="50" fill="#E8F0FE" ${PEGA}/><path d="M30 52a30 30 0 0 1 52-16" fill="none" stroke="#4D8DF7" stroke-width="9" stroke-linecap="round"/><path d="M78 22l6 16-17 2" fill="#4D8DF7" stroke="#4D8DF7" stroke-width="5" stroke-linejoin="round"/><path d="M90 68a30 30 0 0 1-52 16" fill="none" stroke="#FF7A59" stroke-width="9" stroke-linecap="round"/><path d="M42 98l-6-16 17-2" fill="#FF7A59" stroke="#FF7A59" stroke-width="5" stroke-linejoin="round"/>`,
  c2: `<circle cx="60" cy="62" r="50" fill="#FFF3D1" ${PEGA}/><path d="M28 64h64a32 26 0 0 1-64 0z" fill="#FF7A59"/><rect x="24" y="58" width="72" height="9" rx="4.5" fill="#E85D3A"/><path d="M48 46c-4-6 4-10 0-16M60 46c-4-6 4-10 0-16M72 46c-4-6 4-10 0-16" stroke="#C9A06A" stroke-width="4" fill="none" stroke-linecap="round"/><g transform="rotate(-18 92 26)"><rect x="70" y="10" width="44" height="26" rx="13" fill="#1F1B3A" ${PEGA}/><text x="92" y="29" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#FFC23D" text-anchor="middle">¡TÚ!</text></g>`,
  c3: `<circle cx="60" cy="60" r="50" fill="#FDE8F1" ${PEGA}/><path d="M60 92c-10-10-26-14-26-34 8 0 18 6 26 16 8-10 18-16 26-16 0 20-16 24-26 34z" fill="#E85D9A"/><path d="M60 74c-6-10-6-26 0-38 6 12 6 28 0 38z" fill="#F49AC1"/><circle cx="34" cy="34" r="4" fill="#E85D9A"/><circle cx="88" cy="30" r="3" fill="#E85D9A"/>`,
  c4: `<circle cx="60" cy="60" r="50" fill="#FFF3D1" ${PEGA}/><circle cx="60" cy="62" r="30" fill="#FFC23D"/><path d="M36 54h48" stroke="#1F1B3A" stroke-width="4"/><rect x="36" y="52" width="20" height="12" rx="5" fill="#1F1B3A"/><rect x="64" y="52" width="20" height="12" rx="5" fill="#1F1B3A"/><path d="M48 76c6 6 18 6 24 0" stroke="#1F1B3A" stroke-width="4" fill="none" stroke-linecap="round"/><text x="92" y="30" font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#7C5CFF">2h</text><text x="22" y="34" font-family="Fredoka,sans-serif" font-weight="700" font-size="14" fill="#7C5CFF">z z</text>`,
  c5: `<circle cx="60" cy="60" r="50" fill="#E6FAF0" ${PEGA}/><path d="M60 98s-24-26-24-44a24 24 0 0 1 48 0c0 18-24 44-24 44z" fill="#3FA556"/><circle cx="60" cy="54" r="10" fill="#fff"/><path d="M82 30l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#FFC23D"/>`,
  c6: `<circle cx="60" cy="60" r="50" fill="#FFF3D1" ${PEGA}/><circle cx="60" cy="66" r="22" fill="#FFC23D"/><path d="M60 30v-8M34 40l-6-6M86 40l6-6M26 66h-8M102 66h-8" stroke="#E0A000" stroke-width="5" stroke-linecap="round"/><rect x="18" y="72" width="84" height="26" rx="6" fill="#FFF3D1"/><path d="M40 78h28v10a10 10 0 0 1-10 10h-8a10 10 0 0 1-10-10z" fill="#8E2A4B"/><path d="M68 81h4a5 5 0 0 1 0 10h-4" stroke="#8E2A4B" stroke-width="3" fill="none"/>`,
  c7: `<circle cx="60" cy="60" r="50" fill="#FCE8E4" ${PEGA}/><rect x="30" y="32" width="60" height="58" rx="10" fill="#fff" stroke="#E0442B" stroke-width="4"/><rect x="30" y="32" width="60" height="16" rx="8" fill="#E0442B"/><text x="60" y="80" font-family="Fredoka,sans-serif" font-weight="700" font-size="28" fill="#1F1B3A" text-anchor="middle">7</text><path d="M40 56l40 28M80 56l-40 28" stroke="#E0442B" stroke-width="5" stroke-linecap="round" opacity=".85"/>`,
  estrella: `<circle cx="60" cy="60" r="50" fill="#FFF3D1" ${PEGA}/><path d="M60 22l11 24 26 3-19 17 5 26-23-13-23 13 5-26-19-17 26-3z" fill="#FFC23D" stroke="#E0A000" stroke-width="3"/>`
};
function sticker(c, size) {
  size = size || 96;
  if (c && c.euros) return `<div class="billete"><span class="b-sello">VALE</span><span class="b-mari">${logoSvg(30)}</span><span class="eur">${esc(euros(c.euros))}</span><small>CAJA FAMILIA MARIPOSA</small></div>`;
  const id = c ? (c.cartaId || c.id) : '';
  return `<svg class="sticker" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">${STICKERS[id] || STICKERS.estrella}</svg>`;
}

/* ---------- entrada ---------- */
function inicio() {
  const inv = new URLSearchParams(location.search).get('inv'); if (inv) { pantallaInvitacion(inv); return; }
  leerSesion();
  /* 3.64: si ya estás dentro, abre al momento con lo último guardado y pide lo nuevo directamente (antes eran dos viajes al servidor) */
  if (S.user && S.token) {
    const ult = leerUltimo();
    setTimeout(() => { if (ult) { normFichas(ult); S.d = ult; S.dViejo = true; render(); avisoActualizando(true); } refrescar(); }, 0);
    setTimeout(() => call('usuarios', {}, (r) => { if (r && r.usuarios) S.users = r.usuarios; }, true), 4000);
    return;
  }
  call('usuarios', {}, (r) => { S.users = r.usuarios; if (S.user) refrescar(); else pantallaQuien(); });
}
function pantallaQuien() {
  const retratos=fmRetratosLocales();
  S.users=(S.users||[]).map(u=>retratos[u.id]?{...u,foto:retratos[u.id]}:u);
  document.body.classList.remove('fm-ava-mode');
  let h = '<div class="logo">' + logoSvg(130) + tituloLogo() + '<div class="nota">¿Quién eres?</div></div><div class="quien">';
  S.users.forEach((u) => { h += `<button data-id="${esc(u.id)}" onclick="elegir(this.dataset.id)">${avatar(u, 88)}${esc(u.nombre)}</button>`; });
  $('app').innerHTML = h + '</div>';
}
function elegir(id) {
  const u = S.users.find((x) => x.id === id); if (!u) return;
  if (u.rol === 'nina') { S.user = id; S.pin = ''; guardarSesion(); if (S.token) refrescar(); else { S.buf = ''; S.msgPin = ''; pantallaVincular(); } return; }
  S.msgPin = '';
  S.buf = ''; S.elegido = id; pantallaPin();
}
function pantallaPin() {
  const u = S.users.find((x) => x.id === S.elegido), largo = u.pinLen || 4;
  let h = `<div class="logo">${avatar(u, 88)}<h2>Hola, ${esc(u.nombre)}</h2><div class="nota">Tu PIN de ${largo} cifras</div>${S.msgPin ? `<div class="pin-msg">${esc(S.msgPin)}</div>` : ''}</div><div class="pin"><div class="puntos">`;
  for (let i = 0; i < largo; i++) h += `<i class="${i < S.buf.length ? 'on' : ''}"></i>`;
  h += '</div><div class="teclado">';
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', 'b'].forEach((k) => {
    if (k === 'x') h += '<button onclick="S.msgPin=\'\';pantallaQuien()" style="font-size:15px">Volver</button>';
    else if (k === 'b') h += '<button onclick="teclaPin(-1)" style="font-size:15px">Borrar</button>';
    else h += `<button onclick="teclaPin(${k})">${k}</button>`;
  });
  h += `</div><button class="olvido" onclick="olvidePin()">¿Has olvidado tu PIN?</button>`;
  $('app').innerHTML = h + '</div>';
}
function teclaPin(k) {
  const u = S.users.find((x) => x.id === S.elegido), largo = u.pinLen || 4;
  if (k === -1) S.buf = S.buf.slice(0, -1); else if (S.buf.length < largo) S.buf += String(k);
  pantallaPin();
  if (S.buf.length === largo) { S.user = S.elegido; S.pin = S.buf; S.token = ''; S.msgPin = ''; call('login', {}, (r) => { if (!r.token) guardarSesion(); S.d = r; render(); }); }
}
/* Tablet de Ava: papá o mamá la dejan preparada una vez con su PIN */
function pantallaVincular() {
  let h = `<div class="logo">${lumiImg(110, 'hola')}<h2>Tablet de Ava</h2><div class="nota">Papá o mamá: poned vuestro PIN para dejar esta tablet preparada para Ava. Solo hace falta una vez.</div>${S.msgPin ? `<div class="pin-msg">${esc(S.msgPin)}</div>` : ''}</div><div class="pin"><div class="puntos">`;
  for (let i = 0; i < 6; i++) h += `<i class="${i < S.buf.length ? 'on' : ''}"></i>`;
  h += '</div><div class="teclado">';
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', 'b'].forEach((k) => {
    if (k === 'x') h += '<button onclick="borrarSesionLocal();pantallaQuien()" style="font-size:15px">Volver</button>';
    else if (k === 'b') h += '<button onclick="S.buf=S.buf.slice(0,-1);pantallaVincular()" style="font-size:15px">Borrar</button>';
    else h += `<button onclick="if(S.buf.length<6){S.buf+='${k}';pantallaVincular()}">${k}</button>`;
  });
  h += `</div><button class="btn" style="max-width:320px;margin:10px auto;display:block" onclick="vincularAva()">Preparar la tablet</button>`;
  $('app').innerHTML = h + '</div>';
}
function vincularAva() { if (S.buf.length < 4) { toast('Pon vuestro PIN'); return; } S.user = 'ava'; S.token = ''; S.pinAdulto = S.buf; S.buf = ''; call('login', {}, (r) => { S.pinAdulto = ''; S.d = r; render(); toast('¡Tablet lista para Ava!'); }); }
/* ¿Has olvidado tu PIN? Código por correo (papá y mamá); los demás, se lo piden a papá o mamá */
function olvidePin() {
  const u = S.users.find((x) => x.id === S.elegido);
  if (u.rol !== 'adulto') { modal(`<h3>¿Has olvidado tu PIN?</h3><p class="nota">Pídele a Enrique o a María que te pongan uno nuevo desde su app (Ava › Familia).</p><button class="btn" onclick="cerrarModal()">Vale</button>`); return; }
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'recuperar', user: u.id }) }).then((r) => r.json()).then((r) => {
    if (r.error) { modal(`<h3>¿Has olvidado tu PIN?</h3><p class="nota">${esc(r.error)}</p><button class="btn" onclick="cerrarModal()">Vale</button>`); return; }
    modal(`<h3>Revisa tu correo</h3><p class="nota">Te hemos mandado un código a <b>${esc(r.correo)}</b>. Vale 15 minutos.</p><label class="lab">Código del correo</label><input class="campo" id="rc-c" inputmode="numeric" maxlength="6"><label class="lab">Tu PIN nuevo (6 números)</label><input class="campo" id="rc-n" inputmode="numeric" maxlength="6" type="password"><button class="btn" onclick="confirmaRecuperar('${u.id}')">Poner PIN nuevo</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
  }).catch(() => toast('Sin conexión'));
}
function confirmaRecuperar(id) {
  const c = $('rc-c').value.trim(), n = $('rc-n').value.trim();
  if (!/^\d{6}$/.test(n)) { toast('El PIN nuevo tiene que tener 6 números'); return; }
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'recuperarConfirma', user: id, p: { codigo: c, nuevo: n } }) }).then((r) => r.json()).then((r) => {
    if (r.error) { toast(r.error); return; }
    cerrarModal(); toast('PIN nuevo guardado. Entra con él.'); call('usuarios', {}, (x) => { S.users = x.usuarios; S.buf = ''; S.msgPin = ''; pantallaPin(); });
  });
}
function render() {
  if (!S.d) return;
  fmGuardarRetratos();
  document.body.classList.toggle('fm-ava-mode', S.d.modo === 'ava');
  /* Las secciones desplegables que tenías abiertas siguen abiertas */
  const abiertos = [...document.querySelectorAll('#app details[open] > summary')].map((x) => x.textContent);
  /* 3.40 · Los chats se quedan donde estabas: abajo del todo si estabas abajo (lo último a la vista) */
  const SCR = ['.wk-lista', '#pareja-msgs', '.chat-ap', '.asis-msgs', '.ap-inf'], pos = {};
  SCR.forEach((q) => { const el = document.querySelector('#app ' + q); if (el) pos[q] = { top: el.scrollTop, abajo: el.scrollHeight - el.scrollTop - el.clientHeight < 40 }; });
  const wy = window.scrollY;
  if (S.d.modo === 'ava') renderAva(); else if (S.d.modo === 'apoyo') renderApoyo(); else if (S.d.modo === 'educa') renderEduca(); else renderAdulto();
  if (abiertos.length) document.querySelectorAll('#app details > summary').forEach((sm) => { if (abiertos.indexOf(sm.textContent) >= 0) sm.parentNode.open = true; });
  SCR.forEach((q) => { const el = document.querySelector('#app ' + q); if (!el) return; const p = pos[q]; el.scrollTop = !p || p.abajo ? el.scrollHeight : p.top; });
  if (Math.abs(window.scrollY - wy) > 2) window.scrollTo(0, wy);
}

/* ================= ADULTOS ================= */
const TABS = [['hoy', 'Hoy', 'M3 11l9-7 9 7v9H3z'], ['tareas', 'Tareas', 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 12l3 3 5-6'], ['cal', 'Calendario', 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4'], ['listas', 'Listas', 'M3 4h2.5l2.3 11h10.4l2.1-8H6.4M9 20.5h.01M17.5 20.5h.01'], ['ava', 'Ava', 'M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z'], ['mas', 'Más', 'M5 12h.01M12 12h.01M19 12h.01']];
function renderAdulto() {
  const d = S.d, yo = d.yo, ot = d.otro;
  let h = `<div class="adulto" style="--c:${esc(yo.color)};--cd:${oscuro(yo.color)}">`;
  h += `<header class="top"><div><div class="sub">${esc(d.diaTxt)}</div><div class="hola">Hola, ${esc(yo.nombre)}</div></div><div class="top-der">${(() => { const n = (d.avisos || []).filter((a) => !a.leido).length; return `<button class="campana" onclick="verAvisos()" aria-label="Avisos">🔔${n ? `<span class="punto">${n}</span>` : ''}</button>`; })()}<button class="avbtn" onclick="perfil()" aria-label="Mi perfil">${avatar(yo, 50)}</button></div></header>${d.prueba ? '<div class="aviso azul prueba-b"><b>🧪 Modo prueba</b>Podéis mandaros cartas los dos el mismo día y no se bloquea nada. Cuando queráis empezar de verdad: tu foto › Empezar de verdad.</div>' : ''}`;
  h += `<div class="saldos"><div class="saldo" role="button" tabindex="0" onclick="verMonedas('${yo.id}')" style="cursor:pointer;background:${claro(yo.color)}"><b style="color:${oscuro(yo.color)}">TÚ</b><span style="color:${yo.saldo < 0 ? '#C62828' : oscuro(yo.color)}">${yo.saldo} <small>monedas</small></span></div>`;
  h += `<div class="saldo" role="button" tabindex="0" onclick="verMonedas('${ot.id}')" style="cursor:pointer;background:${claro(ot.color)}"><b style="color:${oscuro(ot.color)}">${esc(String(ot.nombre).toUpperCase())}</b><span style="color:${ot.saldo < 0 ? '#C62828' : oscuro(ot.color)}">${ot.saldo} <small>monedas</small></span></div></div>`;
  if (S.tab === 'hoy') h += tarjetaRacha(yo.racha) + tarjetaPadel(yo.padel);
  if (!({ hoy: 1, tareas: 1, listas: 1, cal: 1, cartas: 1, ava: 1, dinero: 1, nos: 1, mas: 1 })[S.tab]) S.tab = 'hoy';
  h += '<main>' + ({ hoy: tabHoy, tareas: tabTareas, listas: tabListas, cal: tabCal, cartas: tabCartas, ava: tabAva, dinero: tabDinero, nos: tabNosotros, mas: tabMas })[S.tab]() + '</main>';
  if (S.tab === 'hoy' || S.tab === 'tareas') h += '<button class="fab" onclick="nuevoMenu()" aria-label="Añadir">+</button>';
  h += '<nav class="abajo"><div>';
  TABS.forEach((t) => {
    let n = 0;
    if (t[0] === 'tareas') n = (d.porValidar || []).length;
    if (t[0] === 'ava') n = d.avaHoy.filter((x) => x.estado === 'esperando').length;
    if (t[0] === 'mas') n = d.cartasRecibidas.length + sinLeerPareja();
    if (t[0] === 'listas' && d.listas) n = d.listas.items.filter((x) => x.estado === 'falta' && x.importante && (x.lista === 'compra' || x.lista === 'ava')).length;
    h += `<button class="${S.tab === t[0] || (t[0] === 'mas' && ['cartas', 'dinero', 'nos'].indexOf(S.tab) >= 0) ? 'on' : ''}" data-t="${t[0]}" onclick="if(this.dataset.t==='mas')S.mas='menu';irTab(this.dataset.t)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${t[2]}"/></svg>${t[1]}${n ? `<span class="punto">${n}</span>` : ''}</button>`;
  });
  $('app').innerHTML = h + '</div></nav></div>';
  if (S.tab === 'cal' && !S.cal) cargarCal();
  setTimeout(avisarTarde, 1500);
  if ((d.novedades || []).length && !S.novVistas && !$('modal').classList.contains('show')) { S.novVistas = true; setTimeout(verNovedades, 400); }
}
function irTab(t) { S.tab = t; if (t === 'cal') S.cal = null; render(); window.scrollTo(0, 0); if (t === 'nos') call('visto', { que: 'pareja' }, () => {}, true); if (t === 'ava') call('visto', { que: 'apoyo' }, () => {}, true); if (t === 'nos') { marcarLeidoPareja(); const z = $('pareja-msgs'); if (z) z.scrollTop = z.scrollHeight; } }

/* ----- HOY ----- */
const ordenHora = (a, b) => { const x = aMin(a.hora), y = aMin(b.hora); return (x < 0 ? 9999 : x) - (y < 0 ? 9999 : y); };
function horaAhoraMin() { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
function filaMia(t, marcaAhora) {
  const hecho = ['hecha', 'rescatada', 'cuidadora', 'otro'].includes(t.estado), espera = t.estado === 'validar';
  const otroN = S.d.otro.nombre;
  let extra = { relevo: 'pediste relevo', pideRelevo: 'esperando a que ' + otroN + ' conteste', saltada: 'hoy no toca · ' + String(t.valida || '').replace(/^Plan: /, ''), cuidadora: 'otra persona', nohecha: 'no hecha: ' + (t.valida || ''), rescatada: 'te rescató ' + nombreDe(t.hechoPor) }[t.estado] || (t.hechoPor === 'juntos' ? 'juntos' : '');
  if (t.estado === 'pendiente' && t.valida === 'pospuesta') extra = t.aplazada ? 'aplazada ' + Math.min(2, t.aplazada) + '/2' : 'pasa de otro día';
  if (t.estado === 'pendiente' && String(t.valida || '').indexOf('favor:') === 0) extra = 'se la haces a ' + nombreDe(t.valida.slice(6));
  if (espera) extra = t.hechoPor === S.d.yo.id ? `falta que ${otroN} la valide` : `${otroN} dice que ${t.valida === 'juntos' ? 'la habéis hecho juntos' : t.valida.indexOf('rescate') === 0 ? 'te la ha rescatado' : 'la ha hecho'}`;
  const sem = semaforo(t);
  let h = `<div class="tarea${hecho ? ' ok' : ''}${espera || t.estado === 'pideRelevo' ? ' espera' : ''}${t.estado === 'saltada' ? ' saltada' : ''}${marcaAhora ? ' ahora' : ''}${sem ? ' t-' + sem : ''}">`;
  const puede = (['pendiente', 'hecha'].includes(t.estado) && t.hechoPor !== 'juntos') || (espera && t.hechoPor === S.d.yo.id);
  h += `<button class="check" ${puede ? '' : 'disabled '}data-id="${t.id}" onclick="marcar(this.dataset.id)" aria-label="Marcar hecha">${hecho ? '✓' : espera ? '⏳' : ''}</button>`;
  h += `<div class="tinfo"><div class="tnom">${esc(t.nombre)}${marcaAhora ? '<span class="etq ahora">AHORA</span>' : ''}${t.auto ? '<span class="etq gris">te tocó</span>' : ''}${t.aplazada && t.valida !== 'pospuesta' ? `<span class="etq apl">aplazada ${Math.min(2, t.aplazada)}/2</span>` : ''}</div><div class="thora">${esc(t.hora || 'Durante el día')}${t.dur ? ' · ⏱ ' + t.dur + ' min' : ''}${extra ? ' · ' + esc(extra) : ''}${sem === 'tarde' ? ' · <b>⚠ debería estar hecha</b>' : sem === 'cerca' ? ' · <b>se acerca la hora</b>' : ''}</div></div>`;
  h += `<span class="coin">+${t.monedas}</span>`;
  if (t.estado === 'pendiente' || t.estado === 'pideRelevo') h += `<button class="mas" data-id="${t.id}" onclick="opciones(this.dataset.id)" aria-label="Más opciones">⋯</button>`;
  return h + '</div>';
}
/* Semáforo: naranja si falta poco o acaba de pasar la hora, rojo si ya pasó de largo */
function semaforo(t) {
  if (t.estado !== 'pendiente' || !t.hora || (t.fecha && t.fecha < S.d.fecha)) return t.estado === 'pendiente' && t.fecha && t.fecha < S.d.fecha ? 'tarde' : '';
  const h = aMin(t.hora), m = horaAhoraMin(); if (h < 0) return '';
  if (m >= h + 30) return 'tarde';
  if (m >= h - 30) return 'cerca';
  return '';
}
function avisarTarde() {
  const d = S.d; if (!d || d.modo !== 'adulto') return;
  S.avisadas = S.avisadas || {};
  const t = d.hoy.find((x) => x.quien === d.yo.id && semaforo(x) === 'tarde' && !S.avisadas[x.id]);
  if (!t) return;
  S.avisadas[t.id] = 1; sonido('burbuja'); toast(`⏰ «${t.nombre}» debería estar hecha (${t.hora})`);
}
function filaSuya(t) {
  const d = S.d; let accion = '', info = t.hora || 'Durante el día';
  if (t.estado === 'relevo') { accion = `<button class="mini verde" data-id="${t.id}" onclick="marcar(this.dataset.id)">Hacerla +${t.monedas}</button>`; info += ' · te pide relevo'; }
  else if (t.estado === 'pideRelevo') { accion = `<button class="mini verde" data-id="${t.id}" onclick="act('aceptarRelevo',{id:this.dataset.id},'¡Es tuya! Cobras ${t.monedas} cuando la hagas',()=>sonido('ok'))">Acepto</button><button class="mini gris" data-id="${t.id}" onclick="act('rechazarRelevo',{id:this.dataset.id},'Sin problema: se pospone y sigue siendo suya')">No puedo</button>`; info += ' · te pide que la hagas tú'; }
  else if (t.estado === 'saltada') info += ' · hoy no toca (plan)';
  else if (t.estado === 'pendiente' && t.rescatable) accion = `<button class="mini oro" data-id="${t.id}" onclick="rescate(this.dataset.id)">Rescatar +${t.monedas * 2}</button>`;
  else if (t.estado === 'pendiente') info += ' · aún a tiempo';
  else if (t.estado === 'validar' && t.hechoPor !== d.yo.id) info += ' · por validar (arriba)';
  else if (t.estado === 'validar') info += ' · esperando que lo valide';
  else if (t.estado === 'hecha') info += t.hechoPor === 'juntos' ? ' · juntos' : ' · hecha';
  else if (t.estado === 'rescatada') info += ' · la rescató ' + nombreDe(t.hechoPor);
  else if (t.estado === 'cuidadora') info += ' · la cuidadora';
  const ok = ['hecha', 'rescatada', 'cuidadora'].includes(t.estado);
  return `<div class="tarea${ok ? ' ok' : ''}${t.estado === 'pideRelevo' ? ' pide' : ''}${t.estado === 'saltada' ? ' saltada' : ''}" style="--c:${esc(d.otro.color)}"><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">${esc(info)}</div></div>${accion || `<span class="coin">${t.monedas}</span>`}</div>`;
}
function textoValida(t) {
  const v = t.valida || 'hecha', q = nombreDe(t.hechoPor);
  if (v === 'juntos') return `${q} dice que la habéis hecho juntos`;
  if (v === 'relevo') return `${q} dice que ha hecho tu relevo`;
  if (v.indexOf('rescate') === 0) return `${q} dice que te la ha rescatado (x${v.split(':')[1] || 2})`;
  return `${q} dice que la ha hecho`;
}
function botonesValidar(t) { return `<button class="mini verde" data-id="${t.id}" onclick="validarT(this.dataset.id,true)">✓ Sí</button><button class="mini oro" data-id="${t.id}" onclick="valorarT(this.dataset.id)" aria-label="Proponer otras monedas">🪙</button><button class="mini gris" data-id="${t.id}" onclick="validarT(this.dataset.id,false)">✗ No</button>`; }
/* 3.40 · Validar proponiendo otra cifra de monedas: se queda la de quien valida, de buen rollo */
function valorarT(id) {
  const t = (S.d.porValidar || []).concat(S.d.hoy).find((x) => x.id === id); if (!t) return;
  const q = nombreDe(t.hechoPor);
  modal(`<h3>🪙 ¿Cuánto vale?</h3><p class="nota"><b>${esc(t.nombre)}</b> · ${esc(q)} pone <b>${t.monedas}</b>. ¿Cuántas le das tú? Le llega con cariño: «${esc(S.d.yo.nombre)} cree que…».</p><div class="mon-sel">${[1, 2, 3, 4, 5].map((n) => `<button class="${n === t.monedas ? 'on' : ''}" onclick="cerrarModal();act('validar',{id:'${esc(id)}',ok:true,monedas:${n}},'${n === t.monedas ? '¡Validada!' : '¡Validada con ' + n + '! Le llega tu propuesta'}',()=>sonido('coin'))">${n}</button>`).join('')}</div><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function validarT(id, ok) {
  const t = (S.d.porValidar || []).concat(S.d.hoy).find((x) => x.id === id); if (!t) return;
  if (ok) { act('validar', { id, ok: true }, '¡Validada! Ya suma sus monedas', () => sonido('coin')); return; }
  preguntar('¿No está hecha?', `<b>${esc(t.nombre)}</b> vuelve a pendiente y ${esc(nombreDe(t.hechoPor))} pierde 1 moneda por marcarla sin hacer.`, 'No está hecha', () => act('validar', { id, ok: false }, 'Vuelve a pendiente'));
}
function validarTodo() { const ids = (S.d.porValidar || []).map((t) => t.id); act('validarTodo', { ids }, '¡Todo validado!', () => { sonido('premio'); confeti(20); }); }
function filaValidar(t) {
  return `<div class="tarea espera" style="--c:${esc(S.d.otro.color)}"><div class="tinfo"><div class="tnom">${esc(t.nombre)}${t.fecha < S.d.fecha ? `<span class="etq gris">${esc(fechaCorta(t.fecha))}</span>` : ''}</div><div class="thora">${esc(textoValida(t))}</div></div>${botonesValidar(t)}</div>`;
}
function filaAtrasada(t) {
  const d = S.d, mia = t.quien === d.yo.id, pasa = t.maxDias && t.dias > t.maxDias;
  let h = `<div class="tarea atras" style="--c:${esc(mia ? d.yo.color : d.otro.color)}"><div class="tinfo"><div class="tnom">${esc(t.nombre)}<span class="etq rojo">${t.dias} día${t.dias > 1 ? 's' : ''}</span></div><div class="thora">${esc(quienTxt(t.quien))}${pasa ? ' · ¡pasado de plazo!' : ''}</div></div>`;
  if (mia || t.quien === 'reparto') h += `<button class="mini" data-id="${t.id}" onclick="marcar(this.dataset.id)">Hecha +${t.monedas}</button>`;
  else if (t.estado === 'pendiente') h += `<button class="mini oro" data-id="${t.id}" onclick="rescate(this.dataset.id)">Rescatar +${t.monedas * t.mult}</button>`;
  h += `<button class="mas" data-id="${t.id}" onclick="opciones(this.dataset.id)" aria-label="Más opciones">⋯</button>`;
  return h + '</div>';
}
function colorTipo(t) { const x = TIPOS_EV.find((e) => e[0] === t); return x ? x[2] : '#4D8DF7'; }
// El trabajo y las libranzas salen con el color de cada persona
function colorEv(e) {
  if ((e.tipo === 'trabajo' || e.tipo === 'libre') && S.d && S.d.yo) {
    const c = e.quien === S.d.yo.id ? S.d.yo.color : (e.quien === S.d.otro.id ? S.d.otro.color : null);
    if (c) return e.tipo === 'libre' ? c + '88' : c;
  }
  return colorTipo(e.tipo);
}
function tabHoy() {
  const d = S.d; let h = tarjetasCambio() + portadaHoy();
  if (d.yo.pinDefecto) h += `<div class="aviso oro"><b>Cambia tu PIN</b>Aún tienes el PIN de prueba. Toca tu foto, arriba, para cambiarlo.</div>`;
  if (d.bloqueos.length) h += `<div class="aviso rojo"><b>Tus canjes están bloqueados</b>Tienes tareas pasadas de plazo: ${esc(d.bloqueos.join(', '))}. Ponte al día para volver a jugar cartas.</div>`;
  d.cartasRecibidas.forEach((c) => { h += `<button class="aviso-carta" data-id="${c.id}" onclick="abrirCarta(this.dataset.id)">${sticker({ id: 'estrella' }, 44)}<span>¡Te ha llegado una carta de ${esc(nombreDe(c.de))}!<br><small style="font-weight:500">Toca para rascar</small></span></button>`; });

  if (versionMenor(d.version, SERVIDOR_ESPERADO)) h += `<div class="aviso rojo"><b>Falta actualizar el servidor</b>El servidor está en la versión ${esc(d.version || '?')} y la app espera la ${SERVIDOR_ESPERADO}. Pega el código nuevo en Apps Script y publica una Nueva versión: si no, partes nuevas (como el código de la profe) no funcionan.</div>`;
  h += avisoCarta(d) + avisoLlamada(d) + tarjetaApoyoHoy() + tarjetaQuienAva() + tarjetaRopaHoy();
  if (d.horarioFalta) h += `<div class="aviso oro"><b>🗓️ Pon tu horario de la semana que viene</b>Te faltan ${d.horarioFalta} ${d.horarioFalta === 1 ? 'día' : 'días'}. Así la app reparte bien las tareas.<button class="mini verde" style="margin-top:8px" onclick="S.tab='cal';S.calVista='horario';render()">Ponerlo ahora</button></div>`;
  (d.proximosCumples || []).forEach((p) => { h += `<div class="aviso oro"><b>🎂 ${p.faltan === 0 ? '¡Hoy es el cumple de ' + esc(p.nombre) + '!' : 'Cumple de ' + esc(p.nombre) + ' en ' + p.faltan + (p.faltan === 1 ? ' día' : ' días')}</b>${p.faltan === 0 ? 'No os olvidéis de felicitarle.' : '¿Regalo o plan pensado?'}</div>`; });
  if (d.planRopa && d.planRopa.hechas < d.planRopa.total && d.planRopa.total) { const pr = d.planRopa; h += `<div class="aviso azul plan-r"><b>🧺 Objetivo: ropa al día · ${pr.hechas}/${pr.total} pasos</b><span class="pbar"><i style="width:${Math.round(pr.hechas / pr.total * 100)}%"></i></span>5 lavadoras extra, una al día (lavadora → secadora → doblar y colocar). Cuando esté al día, la rutina queda en 4 lavadoras por semana.</div>`; }
  const pvN = (d.porValidar || []).length;
  if (pvN) h += `<button class="aviso oro" style="width:100%;text-align:left;border:0;font:inherit" onclick="irTab('tareas')"><b>✅ Tienes ${pvN} ${pvN === 1 ? 'tarea' : 'tareas'} por validar</b>Toca para revisarlas en Tareas.</button>`;
  return h;
}
function tabTareas() {
  const d = S.d; let h = '';
  S.tarVer = S.tarVer || 'mias';
  const mias0 = d.hoy.filter((t) => t.quien === d.yo.id), hechas0 = mias0.filter((t) => t.estado !== 'pendiente').length;
  h += `<div class="tar-res"><div><b>${hechas0} de ${mias0.length} hechas hoy</b><span>${d.yo.saldo} monedas</span></div><span class="tar-bar"><i style="width:${mias0.length ? Math.round(hechas0 / mias0.length * 100) : 0}%"></i></span></div>`;
  h += `<div class="segm tar-seg">${[['mias', 'Mías'], ['juntos', 'Juntos'], ['otro', esc(d.otro.nombre)], ['ava', 'Ava']].map((x) => `<button class="${S.tarVer === x[0] ? 'on' : ''}" onclick="S.tarVer='${x[0]}';render()">${x[1]}</button>`).join('')}</div>`;
  const v = S.tarVer;
  const pv = d.porValidar || [];
  if (pv.length) {
    const noche = new Date().getHours() >= 21;
    h += `<div class="validar-box${noche ? ' noche' : ''}"><div class="vb-top"><b>✅ Por validar · ${pv.length}</b><button class="mini verde" onclick="validarTodo()">Validar todo</button></div><p class="nota">${noche ? 'Antes de dormir: comprueba lo que ha hecho ' + esc(d.otro.nombre) + '. Son 2 minutos.' : esc(d.otro.nombre) + ' ha marcado estas tareas. Sus monedas suman cuando las valides.'} Lo que no valides hoy se dará por bueno.</p>${pv.map(filaValidar).join('')}</div>`;
  }
  h += '<div class="cols"><div class="col">';
  if (v === 'mias') {
  /* 3.57: la app reparte sola; solo pregunta si tú pulsas «🔄 Recalcular» */
  const conf = d.hoy.filter((t) => t.conflicto || (t.estado === 'pendiente' && t.valida === 'rechazada' && t.quien === d.yo.id));
  if (conf.length) h += `<div class="rc-nota" onclick="recalcularPreguntas()">🔄 ${conf.length} ${conf.length === 1 ? 'tarea no cabe' : 'tareas no caben'} hoy · <b>Recalcular</b></div>`;
  h += `<button class="btn sec adel-btn" onclick="verAdelantar()">⏩ Dejar hecho algo de antes</button>`;
  if (false && d.eventosHoy.length) {
    h += '<div class="sec-t">Agenda de hoy</div><div class="agenda">';
    d.eventosHoy.forEach((e) => { h += `<div class="chip" style="border-left-color:${colorEv(e)}"><b>${esc(e.inicio ? e.inicio + (e.fin ? '–' + e.fin : '') : 'Todo el día')} · ${esc(quienTxt(e.quien))}</b>${esc(e.titulo)}</div>`; });
    h += '</div>';
  }
  const mias = d.hoy.filter((t) => t.quien === d.yo.id).sort(ordenHora);
  const ahoraM = horaAhoraMin();
  const sig = mias.find((t) => t.estado === 'pendiente' && (aMin(t.hora) < 0 || aMin(t.hora) >= ahoraM - 30));
  h += `<div class="sec-t" id="pt-tareas">Tus tareas de hoy <span>${mias.filter((t) => t.estado !== 'pendiente').length}/${mias.length}</span></div>`;
  const minDe = (q) => d.hoy.filter((t) => t.quien === q || t.quien === 'juntos').reduce((a, t) => a + (t.dur || 0), 0), mY = minDe(d.yo.id), mO = minDe(d.otro.id), hm = (m) => m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min';
  if (mY + mO) h += `<div class="carga"><div class="carga-b"><i style="width:${mY / (mY + mO) * 100}%;background:${esc(d.yo.color)}"></i><i style="width:${mO / (mY + mO) * 100}%;background:${esc(d.otro.color)}"></i></div><div class="carga-t"><span>Tú: <b>${hm(mY)}</b></span><span>${esc(d.otro.nombre)}: <b>${hm(mO)}</b></span><button class="mini gris" onclick="recalcularPreguntas()">🔄 Recalcular</button></div><p class="nota" style="margin:4px 0 0">Cada tarea lleva su tiempo y 10 min de margen. De lunes a viernes, de 9:00 a 16:00, y durante reuniones o servicios, Enrique no tiene tareas de casa.</p></div>`;
  { const cs = d.semanaCarga || d.yo.semanaCarga || {}, sY = cs[d.yo.id] || 0, sO = cs[d.otro.id] || 0; /* 3.65: balance de la semana */
    if (sY + sO) h += `<div class="carga sem"><div class="carga-s">📅 Esta semana</div><div class="carga-b"><i style="width:${sY / (sY + sO) * 100}%;background:${esc(d.yo.color)}"></i><i style="width:${sO / (sY + sO) * 100}%;background:${esc(d.otro.color)}"></i></div><div class="carga-t"><span>Tú: <b>${hm(sY)}</b></span><span>${esc(d.otro.nombre)}: <b>${hm(sO)}</b></span><span class="carga-pc">${Math.round(sY / (sY + sO) * 100)}% · ${Math.round(sO / (sY + sO) * 100)}%</span></div></div>`; }
  h += mias.length ? mias.map((t) => filaMia(t, sig && t.id === sig.id && aMin(t.hora) >= 0)).join('') : '<div class="vacio">Hoy no tienes nada asignado.</div>';
  }
  h += '</div><div class="col">';
  if (v === 'juntos' || v === 'mias') {
  const jt = d.hoy.concat(d.atrasadas).filter((t) => t.quien === 'juntos' && t.estado === 'pendiente');
  if (jt.length) h += '<div class="sec-t">Para hacer juntos</div>' + jt.map((t) => `<div class="tarea"><span style="font-size:24px">👫</span><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">Cuando estéis los dos libres · +${t.monedas} cada uno</div></div><button class="mini verde" data-id="${t.id}" onclick="act('juntos',{id:this.dataset.id},'¡Hecha juntos! Falta que ${esc(d.otro.nombre)} lo valide',()=>{sonido('ok');confeti(25)})">Hecha</button></div>`).join('');
  if (d.atrasadas.filter((t) => t.quien !== 'juntos').length) { h += '<div class="sec-t">Atrasadas</div>' + d.atrasadas.filter((t) => t.quien !== 'juntos').map(filaAtrasada).join(''); }
  if (v === 'juntos' && !jt.length) h += '<div class="vacio">Hoy no hay nada para hacer juntos.</div>';
  }
  if (v === 'otro') {
  const suyas = d.hoy.filter((t) => t.quien === d.otro.id).sort(ordenHora);
  h += `<div class="sec-t">Tareas de ${esc(d.otro.nombre)} <span>${suyas.filter((t) => t.estado !== 'pendiente').length}/${suyas.length}</span></div>`;
  h += suyas.length ? suyas.map(filaSuya).join('') : `<div class="vacio">${esc(d.otro.nombre)} no tiene tareas hoy.</div>`;
  }
  if (v === 'ava') h += tareasAvaLista();
  return h + '</div></div>';
}
function buscarTarea(id) { const d = S.d; return d.hoy.concat(d.atrasadas, d.avaHoy).find((t) => t.id === id); }
function marcar(id) {
  const t = buscarTarea(id); if (!t) return;
  const sube = t.estado === 'pendiente' || t.estado === 'relevo';
  act('hecha', { id }, sube ? `¡Hecha! Suma ${t.monedas} cuando ${S.d.otro.nombre} la valide` : 'Desmarcada', () => { if (sube) { sonido('ok'); confeti(12); } });
}
function rescate(id) {
  const t = buscarTarea(id), x = t.dias >= 1 ? t.mult : 2;
  preguntar('¿Rescatar esta tarea?', `Haces <b>${esc(t.nombre)}</b> por ${esc(S.d.otro.nombre)}. Cuando lo valide, tú ganas ${t.monedas * x} monedas y ${esc(S.d.otro.nombre)} pierde ${t.monedas}.`, 'Sí, la rescato', () => {
    act('rescatar', { id }, `¡Rescate! Suma +${t.monedas * x} cuando ${S.d.otro.nombre} lo valide`, () => { sonido('premio'); confeti(); });
  });
}
function opciones(id) {
  const t = buscarTarea(id), d = S.d;
  let h = `<h3>${esc(t.nombre)}</h3>`;
  h += `<button class="btn" data-id="${id}" onclick="cerrarModal();act('juntos',{id:this.dataset.id},'¡Hecha entre los dos! Falta que ${esc(d.otro.nombre)} lo valide',()=>{sonido('ok');confeti(25)})">La hemos hecho juntos (+${t.monedas} cada uno)</button>`;
  if (t.estado === 'pideRelevo') { modal(`<h3>${esc(t.nombre)}</h3><p class="nota">Le has pedido a ${esc(d.otro.nombre)} que la haga. Si no puede, se pospone sola y sigue siendo tuya, sin perder nada.</p><button class="btn sec" data-id="${id}" onclick="cerrarModal();act('posponer',{id:this.dataset.id},'Pospuesta, sin perder nada')">📅 Mejor la pospongo yo</button><button class="btn sec" onclick="cerrarModal()">Cerrar</button>`); return; }
  const pos = t.fecha && t.fecha < d.fecha ? 'hoy' : 'mañana';
  if ((t.quien === d.yo.id || t.quien === 'juntos') && t.estado === 'pendiente') h += `<button class="btn sec" data-id="${id}" onclick="cerrarModal();act('posponer',{id:this.dataset.id},'Pospuesta a ${pos}. Te la recuerdo, sin perder nada')">📅 Posponer a ${pos} · no pierdes nada</button>`;
  if (t.quien === d.yo.id && t.estado === 'pendiente') h += `<button class="btn sec" data-id="${id}" onclick="pasarTarea(this.dataset.id)">🔁 Pasársela a ${esc(d.otro.nombre)}</button>`;
  if (false) h += `<button class="btn sec" data-id="${id}" onclick="cerrarModal();act('relevo',{id:this.dataset.id},'Petición enviada a ${esc(d.otro.nombre)}')">🙏 Pedir a ${esc(d.otro.nombre)} que la haga · si acepta, le pasas ${t.monedas}</button>`;
  if (['pendiente', 'relevo'].includes(t.estado)) {
    h += `<button class="btn sec" data-id="${id}" onclick="cerrarModal();act('cuidadora',{id:this.dataset.id},'Anotado: la hizo otra persona')">La ha hecho otra persona (abuela, cuidadora…) · ni suma ni resta</button>`;
    h += `<button class="btn sec" data-id="${id}" onclick="noLaHice(this.dataset.id)">No la he hecho porque no he querido · −1</button>`;
  }
  h += '<button class="btn sec" onclick="cerrarModal()">Cancelar</button>';
  modal(h);
}
function noLaHice(id) {
  modal(`<h3>¿Por qué no se ha hecho?</h3><p class="nota">Se resta 1 moneda y queda el motivo, para que lo veáis los dos.</p><input class="campo" id="nh-m" placeholder="Me fui a pádel, no me apetecía…"><div class="chips">${['me fui a pádel', 'no me apetecía', 'se me olvidó', 'preferí descansar'].map((m) => `<button class="chip" onclick="$('nh-m').value=this.textContent">${m}</button>`).join('')}</div><button class="btn" data-id="${id}" onclick="if(!$('nh-m').value.trim()){toast('Pon el motivo');return;}cerrarModal();act('noHecha',{id:this.dataset.id,motivo:$('nh-m').value},'Anotado: −1 moneda')">Anotar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function nuevoMenu() {
  modal(`<h3>Añadir</h3><button class="btn" onclick="formTarea()">Una tarea</button><button class="btn sec" onclick="formEvento()">Algo en el calendario</button><button class="btn sec" onclick="formNota()">Una nota</button><button class="btn sec" onclick="cerrarModal();S.tab='listas';S.lis='compra';render()">Algo que falta comprar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function formTarea(para) {
  const d = S.d;
  modal(`<h3>Nueva tarea</h3>
  <label class="lab">Qué hay que hacer</label><input class="campo" id="nt-n" placeholder="Ej. Llevar a Ava al médico">
  <label class="lab">Para quién</label><div class="segm" id="nt-p">${[['yo', 'Para mí'], ['otro', d.otro.nombre], ['auto', 'Que reparta la app'], ['ava', 'Ava']].map((x, i) => `<button data-v="${x[0]}" class="${x[0] === (para === 'ava' ? 'ava' : 'yo') ? 'on' : ''}" onclick="segm(this)">${esc(x[1])}</button>`).join('')}</div>
  <div class="fila2"><div><label class="lab">Día</label><input class="campo" id="nt-f" type="date" value="${d.fecha}"></div><div><label class="lab">Hora (opcional)</label><input class="campo" id="nt-h" type="time"></div></div>
  <label class="lab">Monedas / estrellas para Ava</label><div class="segm" id="nt-m">${[1, 2, 3].map((n) => `<button data-v="${n}" class="${n === 1 ? 'on' : ''}" onclick="segm(this)">${n}</button>`).join('')}</div>
  <button class="btn" onclick="guardaTarea()">Añadir tarea</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function segm(b) { b.parentNode.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); if (b.parentNode.onchange) b.parentNode.onchange(); }
const valSegm = (id) => { const b = document.querySelector('#' + id + ' button.on'); return b ? b.dataset.v : ''; };
function guardaTarea() {
  const n = $('nt-n').value.trim(); if (!n) { toast('Escribe qué hay que hacer'); return; }
  const p = { nombre: n, para: valSegm('nt-p'), fecha: $('nt-f').value, hora: $('nt-h').value, monedas: valSegm('nt-m') };
  cerrarModal(); act('nuevaTarea', p, 'Tarea añadida');
}
function formNota() {
  modal(`<h3>Nueva nota</h3><textarea class="campo" id="nn" rows="4" placeholder="Ej. Comprar cartulinas para el cole"></textarea><button class="btn" onclick="guardaNota()">Guardar nota</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaNota() { const t = $('nn').value.trim(); if (!t) return; cerrarModal(); act('nota', { texto: t }, 'Nota guardada'); }

/* ----- CALENDARIO ----- */
function rangoCal() {
  const f = S.calFecha || S.d.fecha;
  if (S.calVista === 'dia') return [f, f];
  if (S.calVista === 'semana') { const d = fD(f), lun = masDias(f, -((d.getDay() + 6) % 7)); return [lun, masDias(lun, 6)]; }
  if (S.calVista === 'horario') { const h = S.d.fecha, lun = masDias(h, -((fD(h).getDay() + 6) % 7)); return [lun, masDias(lun, 13)]; }
  const d = fD(f), ini = iso(new Date(d.getFullYear(), d.getMonth(), 1)), fin = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
  return [masDias(ini, -((fD(ini).getDay() + 6) % 7)), masDias(fin, (7 - fD(fin).getDay()) % 7)];
}
let calPide = '';
function cargarCal() { /* 3.60: solo vale la respuesta del día/semana/mes que se está viendo (antes una respuesta vieja pisaba a la buena) */
  const [a, b] = rangoCal(), k = S.calVista + '|' + a + '|' + b;
  if (calPide === k) return;
  calPide = k; setTimeout(() => { if (calPide === k) calPide = ''; }, 15000);
  call('cal', { desde: a, hasta: b }, (r) => {
    if (calPide === k) calPide = '';
    if (r && !r.error) calCacheGuardar(a, b, r);
    const [a2, b2] = rangoCal(); if (S.calVista + '|' + a2 + '|' + b2 !== k) return;
    S.cal = r; render();
  }, true);
}
function calMover(n) {
  const f = S.calFecha || S.d.fecha;
  if (S.calVista === 'dia') S.calFecha = masDias(f, n);
  else if (S.calVista === 'semana') S.calFecha = masDias(f, 7 * n);
  else { const d = fD(f); S.calFecha = iso(new Date(d.getFullYear(), d.getMonth() + n, 1)); }
  S.cal = null; render();
}
function calVista(v) { S.calVista = v; S.cal = null; render(); }
function calDia(f) { S.calVista = 'dia'; S.calFecha = f; S.cal = null; render(); }
function tabCal() {
  const d = S.d, f = S.calFecha || d.fecha;
  let h = `<div class="segm">${[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes'], ['horario', 'Mi horario']].map((x) => `<button class="${S.calVista === x[0] ? 'on' : ''}" onclick="calVista('${x[0]}')">${x[1]}</button>`).join('')}</div>`;
  h += `<button class="btn asis-btn" onclick="abrirAsistente()">🎤 Dímelo hablando: horario, citas o planes</button>`;
  if (!d.calEmpresa) h += `<div class="aviso azul"><b>Calendario de empresa sin conectar</b>Cuando lo compartas con la cuenta familiar, tus servicios y reuniones aparecerán aquí solos.</div>`;
  if (S.calVista === 'horario') return h + tabHorario();
  const [a, b] = rangoCal();
  let tit = S.calVista === 'dia' ? diaLargo(f) : (S.calVista === 'semana' ? `${diaCorto(a)} – ${diaCorto(b)}` : `${MESES[fD(f).getMonth()][0].toUpperCase() + MESES[fD(f).getMonth()].slice(1)} ${fD(f).getFullYear()}`);
  h += `<div class="calnav"><button onclick="calMover(-1)" aria-label="Anterior">‹</button><b>${esc(tit)}</b><button onclick="calMover(1)" aria-label="Siguiente">›</button></div>`;
  h += `<button class="btn sec" onclick="formEvento('${S.calVista === 'dia' ? f : d.fecha}')">+ Añadir al calendario</button>`;
  if (!S.cal) { const c = calCacheLeer(a, b); if (c) { S.cal = c; setTimeout(cargarCal, 0); } } /* 3.65: al momento con lo último guardado; se actualiza por detrás */
  if (!S.cal) return h + '<p class="nota" style="text-align:center;margin-top:20px">Cargando…</p>';
  const c = S.cal, evDia = (x) => c.eventos.filter((e) => e.fecha === x), taDia = (x) => c.tareas.filter((t) => t.fecha === x);
  if (S.calVista === 'mes') {
    const mesAct = fD(f).getMonth();
    h += '<div class="mes" style="margin-top:12px">' + ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => `<div class="dsem">${x}</div>`).join('');
    for (let x = a; x <= b; x = masDias(x, 1)) {
      const evs = evDia(x);
      h += `<button class="${fD(x).getMonth() !== mesAct ? 'fuera' : ''} ${x === d.fecha ? 'hoy' : ''}" onclick="calDia('${x}')">${fD(x).getDate()}<span class="pts">${evs.slice(0, 6).map((e) => `<i style="background:${colorEv(e)}"></i>`).join('')}</span>${evs.slice(0, 3).map((e) => `<span class="mt" style="border-left-color:${colorEv(e)}">${esc(e.inicio ? e.inicio + ' ' : '')}${esc(e.titulo)}</span>`).join('')}</button>`;
    }
    h += '</div><p class="nota" style="margin-top:8px"><span style="color:' + d.yo.color + '">●</span> Trabajo ' + esc(d.yo.nombre) + ' · <span style="color:' + d.otro.color + '">●</span> Trabajo ' + esc(d.otro.nombre) + ' · ' + TIPOS_EV.slice(1).map((t) => `<span style="color:${t[2]}">●</span> ${t[1]}`).join(' · ') + '</p>';
    return h;
  }
  if (S.calVista === 'dia') return h + diaPorHoras(f, agendaOrdenada(evDia(f).filter((e) => e.origen !== 'horario'), c.horario.filter((y) => y.fecha === f)));
  const dias = []; for (let x = a; x <= b; x = masDias(x, 1)) dias.push(x);
  if (S.calVista === 'semana') h += '<div class="semtira">' + dias.map((x) => { const n = evDia(x).length; return `<button class="${x === d.fecha ? 'hoy' : ''}" onclick="calDia('${x}')"><small>${'LMXJVSD'[(fD(x).getDay() + 6) % 7]}</small><b>${fD(x).getDate()}</b><i class="${n ? 'si' : ''}"></i></button>`; }).join('') + '</div>';
  if (S.calVista === 'semana') h += '<div class="semgrid">';
  dias.forEach((x) => {
    const evs = evDia(x), ts = taDia(x), hs = c.horario.filter((y) => y.fecha === x);
    h += `<div class="semdia ${x === d.fecha ? 'hoy' : ''}"><h4><span>${esc(S.calVista === 'dia' ? 'Agenda' : diaCorto(x))}</span>${S.calVista === 'semana' ? `<button class="mini gris" onclick="calDia('${x}')">Ver día</button>` : ''}</h4>`;
    const libran = hs.filter((y) => y.estado === 'libra');
    if (libran.length) h += '<div class="horas-d">' + libran.map((y) => `<span class="etq gris">${esc(quienTxt(y.quien))} libra</span>`).join('') + '</div>';
    const lista = agendaOrdenada(evs.filter((e) => e.origen !== 'horario'), hs);
    if (!lista.length) h += '<div class="nota">Nada en el calendario.</div>';
    lista.forEach((e) => {
      h += `<div class="ev"><span class="hr">${esc(e.inicio || 'Día')}</span><span class="bar" style="background:${colorEv(e)}"></span><div>${esc(e.titulo)}<small>${esc(quienTxt(e.quien))}${e.fin ? ' · hasta ' + esc(e.fin) : ''}${e.origen === 'empresa' ? ' · Efecto Mariposa' : ''}${e.nota && e.origen !== 'empresa' ? ' · ' + esc(e.nota) : ''}</small></div>${e.origen === 'familia' ? `<button class="mas" data-id="${e.id}" onclick="editaEvento(this.dataset.id)" aria-label="Editar">⋯</button>` : ''}</div>`;
    });
    if (S.calVista === 'dia' && ts.length) {
      h += '<div class="sec-t">Tareas</div><ul class="lista">' + ts.sort(ordenHora).map((t) => `<li><span>${esc(t.hora || '—')} ${esc(t.nombre)}</span><span>${esc(quienTxt(t.quien))}</span></li>`).join('') + '</ul>';
    } else if (ts.length) h += `<div class="nota" style="margin-top:4px">${ts.length} tareas de casa</div>`;
    h += '</div>';
  });
  if (S.calVista === 'semana') h += '</div>';
  return h;
}
function formEvento(fecha, e) {
  e = e || {}; const d = S.d;
  const quienes = [[d.yo.id, d.yo.nombre], [d.otro.id, d.otro.nombre], ['familia', 'Familia'], ['ava', 'Ava']];
  modal(`<h3>${e.id ? 'Editar' : 'Añadir al calendario'}</h3>
  <label class="lab">Qué es</label><input class="campo" id="ev-t" value="${esc(e.titulo || '')}" placeholder="Ej. Médico de Ava, ruta por la sierra…">
  <label class="lab">Tipo</label><div class="segm" id="ev-tipo">${TIPOS_EV.map((t) => `<button data-v="${t[0]}" class="${(e.tipo || 'otro') === t[0] ? 'on' : ''}" onclick="segm(this)">${t[1]}</button>`).join('')}</div>
  <label class="lab">De quién</label><div class="segm" id="ev-q">${quienes.map((q) => `<button data-v="${q[0]}" class="${(e.quien || d.yo.id) === q[0] ? 'on' : ''}" onclick="segm(this)">${esc(q[1])}</button>`).join('')}</div>
  <label class="lab">¿Quién va? <small class="nota">(si es de Ava: quién la lleva)</small></label><div class="segm" id="ev-ll">${[[d.yo.id, d.yo.nombre], [d.otro.id, d.otro.nombre], ['juntos', 'Los dos'], ['', 'Sin decidir']].map((q) => `<button data-v="${q[0]}" class="${(e.lleva || '') === q[0] ? 'on' : ''}" onclick="segm(this)">${esc(q[1])}</button>`).join('')}</div>
  <label class="lab">Día</label><input class="campo" id="ev-f" type="date" value="${esc(e.fecha || fecha || d.fecha)}">
  <div class="fila2"><div><label class="lab">Empieza</label><input class="campo" id="ev-i" type="time" value="${esc(e.inicio || '')}"></div><div><label class="lab">Termina</label><input class="campo" id="ev-fin" type="time" value="${esc(e.fin || '')}"></div></div>
  <p class="nota">Sin hora = todo el día. Una salida de toda la familia el día entero no penaliza las tareas de ese día.</p>
  <label class="lab">Dirección <small class="nota">(si es fuera de casa)</small></label><input class="campo" id="ev-l" value="${esc(e.lugar || '')}" placeholder="Ej. Centro de Salud de San Martín de la Vega">
  <label class="lab">Nota</label><input class="campo" id="ev-n" value="${esc(e.nota || '')}" placeholder="Opcional">
  <button class="btn" onclick="guardaEvento('${esc(e.id || '')}')">Guardar</button>
  ${e.id ? `<button class="btn peligro" onclick="borraEvento('${esc(e.id)}')">Borrar</button>` : ''}
  <button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function editaEvento(id) { const e = S.cal.eventos.find((x) => x.id === id); if (e) formEvento(e.fecha, e); }
function guardaEvento(id) {
  const t = $('ev-t').value.trim(); if (!t) { toast('Escribe qué es'); return; }
  const [a, b] = S.tab === 'cal' ? rangoCal() : [S.d.fecha, S.d.fecha];
  const p = { id, titulo: t, tipo: valSegm('ev-tipo'), quien: valSegm('ev-q'), lleva: valSegm('ev-ll') || '', lugar: $('ev-l').value.trim(), fecha: $('ev-f').value, inicio: $('ev-i').value, fin: $('ev-fin').value, nota: $('ev-n').value, desde: a, hasta: b };
  cerrarModal();
  const viejo = id ? evPorId(id) : null, quienP = p.quien === 'yo' || !p.quien ? S.d.yo.id : p.quien;
  const antes = viejo ? [evTxt(viejo)] : evsQueChocan(p.fecha, p.inicio, p.fin, quienP).map(evTxt);
  confirmarCambio(p.fecha, antes, [evTxt(p)], () => call('evento', p, (r) => { toast('Cambiado ✅'); if (S.tab === 'cal') { S.cal = r; render(); } refrescar(true); }), null, !viejo);
}
function borraEvento(id) {
  const [a, b] = rangoCal(); cerrarModal();
  const viejo = evPorId(id);
  if (viejo && !S.borrarOk) { confirmarCambio(viejo.fecha, [evTxt(viejo)], [], () => { S.borrarOk = 1; borraEvento(id); S.borrarOk = 0; }); return; }
  call('borrarEvento', { id, desde: a, hasta: b }, (r) => { S.cal = r; render(); toast('Borrado'); refrescar(true); });
}
function tabHorario() {
  const d = S.d, esEnrique = d.yo.id === 'enrique';
  let h = panelHorariosAlDia(d) + `<p class="nota">Marca tus días y horas; así la app reparte las tareas a quien está en casa. Si trabajas <b>en casa</b>, te puede tocar algo corto (poner o tender una lavadora, recoger ropa…). El <b>ocio</b> (pádel, médico…) también cuenta como ocupado.${esEnrique ? ' Tu trabajo de Efecto Mariposa ya se coge solo de su calendario: aquí solo hace falta si quieres añadir o corregir algo.' : ' El domingo por la tarde la app te recuerda poner la semana siguiente.'}</p>`;
  const lunes = d.semana.find((x, i) => i > 0 && x.letra === 'L');
  if (lunes) h += `<button class="btn sec" data-f="${lunes.fecha}" onclick="act('copiarSemana',{desde:this.dataset.f},'Semana copiada: revisa los cambios')">📋 Copiar mis días de esta semana en la que viene</button>`;
  d.semana.forEach((s, i) => {
    if (i > 0 && s.letra === 'L') h += '<div class="sec-t">La semana que viene</div>';
    const mi = s[d.yo.id] || {}, su = s[d.otro.id] || {};
    const suTxt = su.estado ? (su.estado === 'libra' ? 'libra' : 'trabaja ' + (su.horas || '') + (su.lugar === 'casa' ? ' (en casa)' : '')) + (su.ocio ? ' · ocio ' + su.ocio : '') : (d.otro.id === 'enrique' ? 'su trabajo sale del calendario de Efecto Mariposa' : 'sin poner');
    h += `<div class="dia${mi.estado ? '' : ' vacio-d'}"><div class="dfila"><span class="dnom">${esc(s.txt)}</span>`;
    h += `<button class="pill${mi.estado === 'trabaja' ? ' on' : ''}" data-f="${s.fecha}" data-e="trabaja" onclick="setDia(this)">Trabajo</button>`;
    h += `<button class="pill${mi.estado === 'libra' ? ' on' : ''}" data-f="${s.fecha}" data-e="libra" onclick="setDia(this)">Libro</button>`;
    if (mi.estado || mi.ocio) h += `<button class="mini gris" data-f="${s.fecha}" onclick="borrarDia(this.dataset.f)" aria-label="Borrar este día">✕</button>`;
    h += '</div>';
    if (mi.estado === 'trabaja') {
      h += '<div class="dfila">' + (d.yo.rapidos || []).map((p) => `<button class="mini ${mi.horas === p.horas ? '' : 'gris'}" data-f="${s.fecha}" data-h="${esc(p.horas)}" onclick="act('horario',{fecha:this.dataset.f,horas:this.dataset.h},'Guardado')">${esc(p.nombre)}</button>`).join('') + `<span class="continuo">Continuo 8 h desde <input type="time" data-f="${s.fecha}" onchange="continuo(this)"></span></div>`;
      h += `<input class="horas" data-f="${s.fecha}" placeholder="O escribe las horas: 10:00-14:00 y 16:00-19:00" value="${esc(mi.horas || '')}" onchange="setHoras(this)">`;
      if (/ y /.test(mi.horas || '') && d.yo.id === 'maria') { const oc = (mi.ocio || '').toLowerCase(), on = !oc.includes('sin descanso') && (oc.includes('descanso') || 'LXV'.includes(s.letra)); h += `<div class="dfila"><button class="pill${on ? ' on' : ''}" data-f="${s.fecha}" data-o="${esc(mi.ocio || '')}" onclick="setDescanso(this,${!on})">😴 Descanso 14:00-17:00 ${on ? '(protegido)' : '(este día hay tarea corta)'}</button></div>`; }
      h += `<div class="dfila"><span class="nota" style="margin:0">¿Dónde?</span><button class="pill${(mi.lugar || 'fuera') === 'fuera' ? ' on' : ''}" data-f="${s.fecha}" data-l="fuera" onclick="setLugar(this)">🏢 Fuera de casa</button><button class="pill${mi.lugar === 'casa' ? ' on' : ''}" data-f="${s.fecha}" data-l="casa" onclick="setLugar(this)">🏠 En casa</button></div>`;
    }
    h += mi.ocio || S.ocioAbierto === s.fecha
      ? `<input class="horas" data-f="${s.fecha}" placeholder="Ocio: 19:00-20:30 pádel" value="${esc(mi.ocio || '')}" onchange="setOcio(this)">`
      : `<button class="mini gris" data-f="${s.fecha}" onclick="S.ocioAbierto=this.dataset.f;render()">+ Ocio (pádel, médico…)</button>`;
    h += `<div class="dotro">${esc(d.otro.nombre)}: ${esc(suTxt)}</div></div>`;
  });
  return h;
}
function setDia(b) { act('horario', { fecha: b.dataset.f, estado: b.dataset.e }); }
function setHoras(i) { act('horario', { fecha: i.dataset.f, horas: i.value }, 'Guardado'); }
function setLugar(b) { act('horario', { fecha: b.dataset.f, lugar: b.dataset.l }, b.dataset.l === 'casa' ? 'En casa: te pueden tocar cosas cortas' : 'Fuera de casa'); }
function setDescanso(b, on) { const limpio = (b.dataset.o || '').replace(/sin descanso|descanso/gi, '').trim(); act('horario', { fecha: b.dataset.f, ocio: (limpio + (on ? ' descanso' : ' sin descanso')).trim() }, on ? 'Descanso protegido' : 'Ese día el hueco sirve para una tarea corta'); }
function setOcio(i) { S.ocioAbierto = null; act('horario', { fecha: i.dataset.f, ocio: i.value.trim() }, 'Ocio guardado'); }
function borrarDia(f) { preguntar('¿Borrar este día?', 'Se quita lo que pusiste (trabajo, libranza y ocio) y queda sin poner.', 'Borrar', () => act('horario', { fecha: f, borrar: true }, 'Borrado')); }
function continuo(i) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(i.value); if (!m) return;
  const ini = +m[1] * 60 + +m[2], fin = ini + 8 * 60, f2 = (x) => `${Math.floor(x / 60) % 24}:${String(x % 60).padStart(2, '0')}`;
  act('horario', { fecha: i.dataset.f, horas: `${f2(ini)}-${f2(fin)}` }, 'Continuo de 8 horas guardado');
}


/* ----- dar o quitar estrellas a Ava con motivo ----- */
const MOTIVOS = ['se ha portado genial todo el día', 'ha ayudado en casa con las tareas', 'ha ayudado sin que se lo pidamos', 'ha recogido sola los juguetes', 'ha hecho los deberes sin protestar', 'ha leído muy bien', 'ha comido muy bien', 'se ha vestido sola', 'ha sido muy cariñosa', 'ha compartido con otros niños', 'se ha ido a dormir a su hora', 'ha hecho caso a la primera', 'no ha hecho caso', 'ha contestado mal', 'no ha querido hacer los deberes', 'se ha portado mal en la mesa', 'ha tenido una rabieta', 'no ha querido recoger', 'ha pegado o empujado', 'no se ha querido ir a dormir'];
function panelEstrellasAdulto(x) {
  const hist = (x.historialAva || []).slice(0, 3);
  let h = `<div class="sec-t">⭐ Estrellas · ${S.d.ava.saldo}</div><div class="panel-j">`;
  h += `<div class="segm" id="est-n">${[[-2, '−2'], [-1, '−1'], [1, '+1'], [2, '+2'], [3, '+3']].map((v) => `<button data-v="${v[0]}" class="${v[0] === 1 ? 'on' : ''}" onclick="segm(this);sugMotivo()">${v[1]}</button>`).join('')}</div>`;
  h += `<input class="campo" id="est-m" placeholder="¿Por qué? Empieza a escribir…" maxlength="160" oninput="sugMotivo()" onfocus="sugMotivo()" autocomplete="off"><div class="chips" id="est-sug"></div>`;
  h += `<button class="btn" onclick="darEstrellas()">Enviar a Ava</button>`;
  if (hist.length) h += '<div class="hist-a">' + hist.map((m) => `<div><b class="${m.n >= 0 ? 'mas' : 'menos'}">${m.n >= 0 ? '+' + m.n : m.n}</b> ${esc(m.motivo)} <small>${esc(String(m.ts).slice(5, 16))}</small></div>`).join('') + '</div>';
  return h + '</div>';
}
/* Mientras escribes, te propone motivos parecidos (como un buscador) */
function sugMotivo() {
  const z = $('est-sug'); if (!z) return;
  const q = ($('est-m').value || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(), n = Number((document.querySelector('#est-n .on') || {}).dataset?.v || 1);
  const prev = ((S.d.avaExtra || {}).historialAva || []).map((m) => m.motivo);
  let l = [...new Set(prev.concat(MOTIVOS))].filter((m) => { const k = m.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); return q ? q.split(/\s+/).every((w) => k.indexOf(w) >= 0) : true; });
  if (!q) l = l.filter((m) => (n > 0) === (MOTIVOS.indexOf(m) < 0 || MOTIVOS.indexOf(m) < 12));
  z.innerHTML = l.slice(0, 5).map((m) => `<button class="chip" onclick="$('est-m').value=this.textContent;$('est-sug').innerHTML=''">${esc(m)}</button>`).join('');
}
/* ----- el cole: ahora en clase, ficha para el cole, deberes y avisos ----- */
const FRANJAS_COLE = [['09:00', '09:45'], ['09:45', '10:30'], ['10:30', '11:15'], ['11:15', '12:00'], ['12:00', '12:30'], ['12:30', '13:15'], ['13:15', '14:00']];
function claseAhora(hc) {
  if (!hc || !hc.horario) return null;
  const d = new Date(), L = 'DLMXJVS'[d.getDay()], m = d.getHours() * 60 + d.getMinutes(), dia = hc.horario[L];
  if (!dia || S.d.ava.sinCole) return null;
  const i = FRANJAS_COLE.findIndex((f) => m >= aMin(f[0]) && m < aMin(f[1]));
  if (i >= 0) return { asig: dia[i], prof: (hc.profes || {})[dia[i]] || hc.tutora || '', fin: FRANJAS_COLE[i][1], ini: FRANJAS_COLE[i][0] };
  const fc = (hc.comedor || {}).si && m >= 14 * 60 && m < 16 * 60;
  if (fc) return { asig: 'Comedor', prof: '', fin: '16:00', ini: '14:00' };
  return null;
}
function tarjetaColeAhora(x) {
  const c0 = claseAhora(x.cole), av = x.cole && x.cole.avisoHoy, mh = x.cole && x.cole.menuHoy, acts = x.actividadesHoy || [];
  const now = new Date(), m = now.getHours() * 60 + now.getMinutes(), aM = (h) => { const q = String(h || '0:0').split(':'); return +q[0] * 60 + +q[1]; };
  const actAhora = acts.find((a) => m >= aM(a.inicio) && m < aM(a.fin)), c = actAhora ? { asig: actAhora.nombre + (actAhora.lugar === 'cole' ? ' (en el cole)' : actAhora.donde ? ' · ' + actAhora.donde : ''), prof: '', fin: actAhora.fin } : c0;
  const resto = acts.filter((a) => aM(a.fin) > m && a !== actAhora);
  if (!c && !av && !mh && !resto.length) return '';
  if (resto.length) return `<div class="cole-ahora" onclick="S.avaSec='agenda';render()">🏫 <span>${c ? `Ahora: <b>${esc(c.asig)}</b>${c.prof ? ' con ' + esc(c.prof) : ''} · hasta las ${esc(c.fin)}<br>` : ''}🩰 Hoy: ${resto.map((a) => `<b>${esc(a.nombre)}</b> ${esc(a.inicio)}–${esc(a.fin)}${a.necesitaRecoger && a.recogeNombre ? ' (la recoge ' + esc(a.recogeNombre) + ')' : ''}`).join(' · ')}${av ? `<br>📌 ${esc(av.texto)}` : ''}${mh ? `<br>🍽️ Hoy come: ${esc(mh)}` : ''}</span><b>›</b></div>`;
  return `<div class="cole-ahora" onclick="S.avaSec='agenda';render()">🏫 <span>${c ? `Ahora en el cole: <b>${esc(c.asig)}</b>${c.prof ? ' con ' + esc(c.prof) : ''} · hasta las ${esc(c.fin)}` : ''}${av ? `${c ? '<br>' : ''}📌 ${esc(av.texto)}` : ''}${mh ? `${c || av ? '<br>' : ''}🍽️ Hoy come: ${esc(mh)}` : ''}</span><b>›</b></div>`;
}
function panelColeFicha(x) {
  const c = x.cole; if (!c) return '';
  const f = c.ficha || {}, pad = f.padres || [], aut = f.autorizados || [], ex = f.extraescolares || [];
  let h = `<div class="sec-t">📇 Ficha de Ava para el cole</div><div class="panel-j">`;
  h += `<div class="cole-av">${c.avisoHoy ? `📌 <b>Hoy:</b> ${esc(c.avisoHoy.texto)} <button class="mini gris" onclick="act('avisoCole',{texto:''},'Quitado')">Quitar</button>` : `<button class="mini" onclick="formAvisoCole()">📌 Avisar de algo de hoy (sale antes, no come, la recoge…)</button>`}</div>`;
  h += `<div class="fi-d">${pad.map((p) => `<div><small>${esc(p.comoLlamar || 'Familia')}</small><b>${esc(p.nombre || '')}</b>${p.telefono ? `<small>📞 ${esc(p.telefono)}</small>` : ''}</div>`).join('')}<div><small>Comedor</small><b>${f.comedor ? 'Sí' + (f.comedorDias ? ' · ' + esc(f.comedorDias) : '') : 'No'}</b></div><div><small>Pueden recogerla</small><b>${aut.map((a) => esc(a.nombre)).join(', ') || '—'}</b></div>${ex.length ? `<div><small>Extraescolares</small><b>${ex.map((e) => esc(e.nombre + (e.cuando ? ' (' + e.cuando + ')' : ''))).join(', ')}</b></div>` : ''}</div>`;
  h += `<div class="fila-b">${c.foto ? `<img src="${c.foto}" class="cole-foto" alt="Foto de Ava">` : ''}<button class="mini" onclick="formColeFicha()">✏️ Editar</button><label class="mini gris">📷 ${c.foto ? 'Cambiar su foto' : 'Poner su foto (la cara de Ava)'}<input type="file" accept="image/*" style="display:none" onchange="fotoCole(this)"></label>${c.foto ? '<button class="mini gris" onclick="act(\'fotoCole\',{data:\'\'},\'Foto quitada\')">Quitar foto</button>' : ''}</div>`;
  return h + `<p class="nota" style="margin:6px 0 0">Es la ficha de Ava que ven sus profesores: contactos si pasa algo, comedor, quién puede recogerla y extraescolares. La foto sale en su lista de clase en lugar de la inicial. Nada más de la familia.</p></div>`;
}
function formAvisoCole() {
  modal(`<h3>📌 Aviso para hoy</h3><p class="nota">Le aparece a la profe en su lista de hoy.</p><div class="chips">${['Hoy sale antes, a las 13:00', 'Hoy no se queda a comedor', 'Hoy la recoge la abuela', 'Hoy no va al cole (está malita)', 'Hoy llega más tarde'].map((t) => `<button class="chip" onclick="$('ac-t').value=this.textContent">${t}</button>`).join('')}</div><input class="campo" id="ac-t" placeholder="Escribe el aviso"><button class="btn" onclick="cerrarModal();act('avisoCole',{texto:$('ac-t').value},'✓ La profe lo verá')">Avisar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function formColeFicha() {
  const f = (S.d.avaExtra.cole || {}).ficha || {}, pad = f.padres || [], aut = f.autorizados || [], ex = f.extraescolares || [];
  const P = (i, def) => { const p = pad[i] || def; return `<div class="fila3"><label>Cómo os llama la profe<input class="campo" id="cp-l${i}" value="${esc(p.comoLlamar || '')}"></label><label>Nombre<input class="campo" id="cp-n${i}" value="${esc(p.nombre || '')}"></label><label>Teléfono<input class="campo" id="cp-t${i}" inputmode="tel" value="${esc(p.telefono || '')}"></label></div><input class="campo" id="cp-e${i}" type="email" placeholder="Correo" value="${esc(p.email || '')}">`; };
  modal(`<h3>📇 Ficha para el cole</h3><p class="nota">Lo que verá la profe. En el chat solo estaréis vosotros dos (máximo 2 personas).</p>${P(0, { comoLlamar: 'Papá', nombre: 'Enrique' })}${P(1, { comoLlamar: 'Mamá', nombre: 'María' })}
  <label class="lab">Pueden recogerla (una por línea: nombre, relación, teléfono)</label><textarea class="campo" id="cp-a" rows="3" placeholder="Pilar, abuela, 600 000 000">${esc(aut.map((a) => [a.nombre, a.relacion, a.telefono].filter(Boolean).join(', ')).join('\n'))}</textarea>
  <label class="chk"><input type="checkbox" id="cp-c" ${f.comedor ? 'checked' : ''}> Se queda a comedor</label><input class="campo" id="cp-cd" placeholder="Qué días (vacío = todos)" value="${esc(f.comedorDias || '')}">
  <label class="lab">Extraescolares (una por línea: actividad, cuándo)</label><textarea class="campo" id="cp-x" rows="2" placeholder="Patinaje, martes 16:00">${esc(ex.map((e) => [e.nombre, e.cuando].filter(Boolean).join(', ')).join('\n'))}</textarea>
  <button class="btn" onclick="guardaColeFicha()">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaColeFicha() {
  const lineas = (id) => $(id).value.split('\n').map((l) => l.split(',').map((x) => x.trim())).filter((x) => x[0]);
  const padres = [0, 1].map((i) => ({ comoLlamar: $('cp-l' + i).value.trim(), nombre: $('cp-n' + i).value.trim(), telefono: $('cp-t' + i).value.trim(), email: $('cp-e' + i).value.trim(), id: i === 0 ? 'enrique' : 'maria' })).filter((p) => p.nombre);
  const p = { padres, autorizados: lineas('cp-a').map((x) => ({ nombre: x[0], relacion: x[1] || '', telefono: x[2] || '' })), comedor: $('cp-c').checked, comedorDias: $('cp-cd').value.trim(), extraescolares: lineas('cp-x').map((x) => ({ nombre: x[0], cuando: x.slice(1).join(', ') })) };
  cerrarModal(); act('coleFicha', p, '✓ Ficha del cole guardada');
}
async function fotoCole(inp) { const f = inp.files[0]; if (!f) return; try { act('fotoCole', { data: await comprimirA(f, 240) }, '📷 Foto guardada'); } catch (e) { toast('No he podido abrir la foto'); } }
function panelMenu(x) {
  const c = x.cole; if (!c || c.menuSemana === undefined) return '';
  let h = `<details class="det"><summary>🍽️ Menú del comedor${c.menuHoy ? ' · hoy: ' + esc(c.menuHoy.slice(0, 40)) + (c.menuHoy.length > 40 ? '…' : '') : ''}</summary><div class="panel-j" style="margin-top:8px">`;
  h += `<ul class="lista menu-l">${c.menuSemana.map((m) => `<li><span><b>${esc(m.txt)}</b><br><small class="nota">${esc(m.menu || 'Sin apuntar')}</small></span><button class="mini gris" data-f="${m.fecha}" data-m="${esc(m.menu)}" onclick="formMenuDia(this.dataset.f,this.dataset.m)">✏️</button></li>`).join('')}</ul>`;
  h += `<label class="mini">📄 Subir el menú del mes (PDF o foto)<input type="file" accept="image/*,application/pdf" style="display:none" onchange="subirMenu(this)"></label><a class="mini gris" href="https://www.educa2.madrid.org/web/centro.cp.sanmarcos.sanmartindelavega/comedor-escolar" target="_blank" rel="noopener">🔗 Web del comedor del cole</a><p class="nota" style="margin:6px 0 0">Claude lo lee y lo apunta día a día. Lo veis en Hoy, lo ve quien cuida de Ava y Lumi se lo cuenta.</p></div></details>`;
  return h;
}
async function subirMenu(inp) {
  const f = inp.files[0]; if (!f) return;
  modal(`<div style="text-align:center">${lumiImg(90, 'piensa')}<h3>Leyendo el menú…</h3><p class="nota">Unos segundos.</p></div>`);
  try { const img = /pdf/i.test(f.type) ? await pdfAImagen(f) : await comprimirA(f, 1800); call('leerMenu', { imagen: img }, (r) => { cerrarModal(); S.d = r; render(); toast(`🍽️ Menú apuntado: ${r.menuLeidos} días`); }, true); } catch (e) { cerrarModal(); toast('No he podido abrir la foto'); }
}
function formMenuDia(f, m) { modal(`<h3>Menú del ${esc(fechaLarga(f))}</h3><textarea class="campo" id="md-t" rows="3" placeholder="Primero · segundo · postre">${esc(m || '')}</textarea><button class="btn" onclick="cerrarModal();act('menuDia',{fecha:'${f}',texto:$('md-t').value.trim()},'Guardado')">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`); }
function panelComunicados(x) {
  const l = (x.cole && x.cole.comunicados) || []; if (!x.cole) return '';
  const TIPO = { deberes: '📚 Deberes', excursion: '🚌 Excursión', aviso: '📣 Aviso', temario: '📖 Por dónde van', ficha: '📎 Ficha', examen: '📝 Examen' };
  const vistoC = localStorage.getItem('fm_cole_visto_' + S.user) || '';
  if (S.avaSec === 'cole' && l.length && l[0].ts > vistoC) setTimeout(() => { try { localStorage.setItem('fm_cole_visto_' + S.user, l[0].ts); } catch (e) {} }, 4000);
  return `<div class="sec-t">📣 Deberes y avisos del cole</div><div class="panel-j">${l.length ? l.slice(0, 6).map((c) => `<div class="com${c.ts > vistoC ? ' nuevo-c' : ''}"><b>${TIPO[c.tipo] || '📣'} ${c.asig ? '· ' + esc(c.asig) : ''}</b> ${esc(c.texto)}<small>${esc(String(c.ts).slice(5, 10))}${c.para ? ' · para el ' + esc(fechaCorta(c.para)) : ''}${c.adjunto ? ` · <a href="#" onclick="verFichaProfe('${c.adjunto}');return false">ver adjunto</a>` : ''}</small></div>`).join('') : '<p class="nota" style="margin:0">Cuando la profe mande deberes, excursiones o avisos a la clase, os aparecen aquí.</p>'}</div>`;
}
function panelHorarioCole(x) {
  const hc = x.cole; if (!hc || !hc.horario) return '';
  const dias = ['L', 'M', 'X', 'J', 'V'], nom = { L: 'Lun', M: 'Mar', X: 'Mié', J: 'Jue', V: 'Vie' }, hoyL = 'DLMXJVS'[new Date().getDay()], ah = claseAhora(hc);
  let h = `<details class="det"><summary>🗓️ Horario de clase (${esc(hc.clase || '1º A')})</summary><div style="overflow:auto"><table class="hor-c"><tr><th></th>${dias.map((d) => `<th class="${d === hoyL ? 'hoy' : ''}">${nom[d]}</th>`).join('')}</tr>`;
  FRANJAS_COLE.forEach((f, i) => { h += `<tr><th>${f[0]}</th>${dias.map((d) => { const a = (hc.horario[d] || [])[i] || ''; return `<td class="${d === hoyL ? 'hoy' : ''}${ah && d === hoyL && ah.ini === f[0] ? ' ya' : ''}${a === 'Recreo' ? ' rec' : ''}">${esc(a)}</td>`; }).join('')}</tr>`; });
  return h + '</table></div></details>';
}

function darEstrellas() {
  const n = Number((document.querySelector('#est-n .on') || {}).dataset?.v || 1), m = $('est-m').value.trim();
  if (!m) { toast('Escribe el motivo'); return; }
  act('estrellaAva', { n, motivo: m }, n > 0 ? `+${n} ⭐ para Ava` : `${n} ⭐ a Ava`);
}
/* ----- familia de apoyo (abuelos, cuidadora…) desde el móvil de papá y mamá ----- */
const REL_EMO = { abuela: '👵', abuelo: '👴', cuidadora: '🧑‍🍼', familia: '🧑', tia: '👩', tio: '👨' };
function emoRel(r) { return REL_EMO[String(r || '').toLowerCase()] || '🧑'; }
function panelApoyoAdulto(x) {
  const aps = (x.apoyos || []).filter((a) => a.tipo !== 'educativo'), con = x.avaCon, inf = x.informes || [];
  let h = `<div class="sec-t">👵 Familia y cuidadores</div><div class="panel-j"><p class="nota" style="margin:0 0 8px">Abuelos, tíos, cuidadora… quien cuida de Ava cuando no estáis. Cada uno entra con su PIN y ve solo lo que le dejéis.</p>`;
  h += `<div class="ap-lista">${aps.map((a) => `<button class="ap-p${a.activo ? '' : ' off'}" data-id="${a.id}" onclick="formApoyo(this.dataset.id)"><span class="ap-e">${emoRel(a.relacion)}</span><b>${esc(a.nombre)}</b><small>${a.activo ? (a.permisos.length ? a.permisos.length + ' permisos' : 'solo notas') : a.tienePin ? 'desactivado' : 'sin activar'}</small></button>`).join('')}<button class="ap-p mas-p" onclick="formApoyo('')"><span class="ap-e">＋</span><b>Añadir</b><small>persona</small></button></div>`;
  h += `<div class="ap-con">${con ? `🧳 Ava está con <b>${esc(con.nombre)}</b>${con.hasta !== con.desde ? ' hasta el ' + esc(fechaCorta(con.hasta)) : ' hoy'}. A las 20:15 le recordamos que os cuente qué tal. <button class="mini gris" onclick="act('avaCon',{},'Vuelve con vosotros')">Ya está con nosotros</button>` : `¿Ava se queda con alguien (una tarde, unos días)? <button class="mini" onclick="formAvaCon()">🧳 Ava está con…</button>`}</div>`;
  if (inf.length) h += `<div class="ap-inf">${inf.slice(0, 3).map((i) => `<div><b>${esc(i.nombre)}</b> · ${esc(fechaCorta(i.fecha))}: ${esc(textoInforme(i))}</div>`).join('')}</div>`;
  const edus = (x.apoyos || []).filter((a) => a.tipo === 'educativo').map((a) => a.id);
  const ch = (x.apoyoChat || []).filter((m) => edus.indexOf(m.de) < 0 && edus.indexOf(m.para) < 0).slice(-6);
  h += `<div class="chat-ap">${ch.map((m) => `<div class="ap-m ${['enrique', 'maria'].indexOf(m.de) < 0 ? 'suyo' : 'nuestro'}"><b>${esc(m.nombre)}</b> ${esc(m.texto)}<small>${esc(String(m.ts).slice(5, 16))}</small></div>`).join('') || '<p class="nota">Todavía no hay notas.</p>'}</div><div class="fila2"><input class="campo" id="ap-t" placeholder="Escribir a la familia y cuidadores…"><button class="btn" onclick="act('apoyoEscribe',{texto:$('ap-t').value},'Enviado')">Enviar</button></div></div>`;
  return h;
}
const COMIDA_T = { bien: 'comió bien', regular: 'comió regular', poco: 'comió poco' }, ANIMO_T = { feliz: 'muy contenta 😄', normal: 'tranquila 🙂', rara: 'un poco rara 😕', mal: 'le ha costado 😣' }, HIZO_T = { deberes: '📚 deberes', leer: '📖 leer', parque: '🛝 parque', juego: '🧸 jugar', siesta: '😴 siesta', banio: '🛁 baño', pantalla: '📺 pantalla', recoger: '🧺 recoger' };
function textoInforme(i) { return [COMIDA_T[i.comida], ANIMO_T[i.animo], (i.hizo || []).map((k) => HIZO_T[k]).join(', '), i.nota].filter(Boolean).join(' · '); }
function formApoyo(id) {
  if (id && (((S.d.avaExtra || {}).apoyos || []).find((p) => p.id === id) || {}).tipo === 'educativo') { formEduca(id); return; }
  const x = S.d.avaExtra || {}, a = id ? (x.apoyos || []).find((p) => p.id === id) : { nombre: '', relacion: '', permisos: ['misiones', 'juegos'], activo: true }, P = x.permisosApoyo || {};
  modal(`<h3>${id ? emoRel(a.relacion) + ' ' + esc(a.nombre) : 'Nueva persona de apoyo'}</h3><label class="lab">Nombre (así la llama Ava)</label><input class="campo" id="fa-n" value="${esc(a.nombre)}" placeholder="Abuela Pilar">
  <label class="lab">Quién es</label><select class="campo" id="fa-r">${[['abuela', 'Abuela'], ['abuelo', 'Abuelo'], ['cuidadora', 'Cuidadora'], ['tia', 'Tía'], ['tio', 'Tío'], ['familia', 'Otra familia']].map((o) => `<option value="${o[0]}" ${a.relacion === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
  <label class="lab">PIN para entrar (opcional)</label><input class="campo" id="fa-p" inputmode="numeric" maxlength="6" placeholder="${a.tienePin ? 'Déjalo vacío para no cambiarlo' : 'Vacío = lo crea esa persona con la invitación'}">
  <label class="lab">Teléfono (opcional)</label><input class="campo" id="fa-t" inputmode="tel" value="${esc(a.telefono || '')}">
  <label class="lab">Qué puede hacer</label>${Object.keys(P).map((k) => `<label class="chk"><input type="checkbox" class="fa-perm" value="${k}" ${a.permisos.indexOf(k) >= 0 ? 'checked' : ''}> ${esc(P[k])}</label>`).join('')}
  <p class="nota">Siempre puede: ver qué toca con Ava, ideas, dejar mensajes a Ava (los dice Lumi), contaros qué tal el día y escribiros notas. Quitar estrellas, dinero y vuestras cosas: solo vosotros.</p>
  <div class="segm" id="fa-a"><button data-v="si" class="${a.activo ? 'on' : ''}" onclick="segm(this)">Activada</button><button data-v="no" class="${a.activo ? '' : 'on'}" onclick="segm(this)">Desactivada</button></div>
  <button class="btn" data-id="${esc(id || '')}" onclick="guardaApoyo(this.dataset.id)">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>${id ? `<button class="btn sec" data-id="${esc(id)}" onclick="invitar(this.dataset.id)">📤 Invitar con enlace y QR</button><button class="btn mal-b" data-id="${esc(id)}" onclick="eliminarApoyo(this.dataset.id)">🗑 Eliminar a ${esc(a.nombre)}</button>` : ''}`);
}
function guardaApoyo(id) {
  const p = { id, nombre: $('fa-n').value.trim(), relacion: $('fa-r').value, pin: $('fa-p').value.trim(), telefono: $('fa-t').value, activo: valSegm('fa-a') === 'si', permisos: [...document.querySelectorAll('.fa-perm:checked')].map((i) => i.value) };
  if (!p.nombre) { toast('Pon el nombre'); return; }
  cerrarModal(); act('apoyoGuardar', p, '✓ Guardado');
}
function formAvaCon() {
  const aps = ((S.d.avaExtra || {}).apoyos || []).filter((a) => a.activo && a.tipo !== 'educativo');
  if (!aps.length) { toast('Primero activa a alguien en Familia y cuidadores'); return; }
  modal(`<h3>🧳 Ava está con…</h3><select class="campo" id="ac-q">${aps.map((a) => `<option value="${a.id}">${esc(a.nombre)}</option>`).join('')}</select><div class="fila2"><div><label class="lab">Desde</label><input class="campo" type="date" id="ac-d" value="${S.d.fecha}"></div><div><label class="lab">Hasta</label><input class="campo" type="date" id="ac-h" value="${S.d.fecha}"></div></div><p class="nota">Cada noche le recordamos que os cuente qué tal con 3 toques, y os llega en el resumen.</p><button class="btn" onclick="cerrarModal();act('avaCon',{id:$('ac-q').value,desde:$('ac-d').value,hasta:$('ac-h').value},'Anotado')">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
/* ----- ficha de Ava: salud, emergencias y documentos privados ----- */
function panelFichaAva(x) {
  const f = x.fichaAva; if (!f) return '';
  const llenos = f.campos.filter((c) => f.datos[c[0]]);
  return `<div class="sec-t">🩺 Ficha de Ava</div><div class="panel-j">${llenos.length ? `<div class="fi-d">${llenos.slice(0, 4).map((c) => `<div><small>${esc(c[1])}</small><b>${esc(f.datos[c[0]])}</b></div>`).join('')}</div>` : '<p class="nota" style="margin:0 0 8px">Tarjeta sanitaria, alergias, pediatra, emergencias… para no tener que darlo cada vez.</p>'}
  <div class="fila-b"><button class="mini" onclick="formFichaAva()">✏️ ${llenos.length ? 'Ver y editar' : 'Rellenar'}</button><label class="mini gris">📎 Subir documento<input type="file" accept="image/*,application/pdf" style="display:none" onchange="subeDoc(this)"></label></div>
  ${f.docs.length ? `<div class="docs">${f.docs.map((d) => `<div class="doc"><button class="doc-b" data-id="${d.id}" onclick="verDoc(this.dataset.id)">${d.tipo === 'application/pdf' ? '📄' : '🪪'} ${esc(d.nombre)}</button><button class="mini gris" data-id="${d.id}" onclick="preguntar('Borrar documento','Se borra de la app y de vuestro Drive.','Borrar',()=>act('borrarDoc',{id:'${d.id}'},'Borrado'))">✕</button></div>`).join('')}</div>` : ''}
  <p class="nota" style="margin:6px 0 0">🔒 Los documentos son privados: no tienen enlace público. Solo los veis vosotros y quien tenga permiso; si alguien los abre, os avisamos.</p></div>`;
}
function formFichaAva() {
  const f = (S.d.avaExtra || {}).fichaAva;
  modal(`<h3>🩺 Ficha de Ava</h3>${f.campos.map((c) => `<label class="lab">${esc(c[1])}</label>${['emergencias', 'notas', 'recoger'].indexOf(c[0]) >= 0 ? `<textarea class="campo" rows="2" id="fv-${c[0]}">${esc(f.datos[c[0]] || '')}</textarea>` : `<input class="campo" id="fv-${c[0]}" value="${esc(f.datos[c[0]] || '')}">`}`).join('')}<button class="btn" onclick="guardaFichaAva()">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaFichaAva() { const f = S.d.avaExtra.fichaAva, p = {}; f.campos.forEach((c) => { p[c[0]] = $('fv-' + c[0]).value.trim(); }); cerrarModal(); act('fichaAva', p, '✓ Ficha guardada'); }
async function subeDoc(inp) {
  const fl = inp.files[0]; if (!fl) return;
  const nombre = prompt('¿Qué es? (Ej. Tarjeta sanitaria, DNI por delante)', fl.name.replace(/\.[^.]+$/, '')); if (nombre === null) return;
  toast('Subiendo…');
  try {
    const data = fl.type === 'application/pdf' ? await new Promise((ok, ko) => { if (fl.size > 4e6) { ko(); return; } const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(fl); }) : await comprimirA(fl, 1600);
    act('subirDoc', { nombre, data }, '🔒 Documento guardado');
  } catch (e) { toast('No he podido subirlo (máx. 4 MB)'); }
}
function verDoc(id) {
  toast('Abriendo…');
  call('verDoc', { id }, (r) => {
    if (!r || !r.data) return;
    if (r.tipo === 'application/pdf') { const w = window.open(); if (w) w.document.write(`<title>${esc(r.nombre)}</title><iframe src="${r.data}" style="border:0;width:100%;height:100vh"></iframe>`); return; }
    modal(`<h3>${esc(r.nombre)}</h3><img src="${r.data}" class="li-grande" alt=""><button class="btn sec" onclick="cerrarModal()">Cerrar</button>`);
  }, true);
}
/* ----- resumen de la familia de apoyo en Hoy ----- */
function tarjetaApoyoHoy() {
  const a = S.d.apoyoHoy; if (!a || (!a.partes.length && !a.con)) return '';
  return `<div class="ap-hoy" onclick="S.tab='ava';render()">👵 <span>${a.con ? `Ava está con <b>${esc(a.con.nombre)}</b>. ` : ''}${a.partes.map(esc).join(' · ') || 'Hoy todavía no han contado nada.'}</span><b>›</b></div>`;
}
/* ----- fichas para imprimir (apoyo en papel) ----- */
function imprimirFichas() {
  const niv = (S.d.avaExtra || {}).fichasNivel || {}, rep = {}, tipos = ['contar', 'sumar', 'siguiente', 'bd', 'leer', 'formas', 'reloj', 'decenas'];
  ((S.d.avaExtra || {}).fichas || []).forEach((f) => { rep[f.tipo] = (f.fallos || []).map((x) => x[0] || x); });
  const bloque = (t) => { const nv = niv[t] || 1, qs = []; const usados = new Set(); let k = 0; while (qs.length < 6 && k++ < 60) { let q; try { q = genPregunta(t, nv); } catch (e) { break; } if (usados.has(q.clave)) continue; usados.add(q.clave); qs.push(q); } return qs; };
  const pinta = (t, q) => {
    if (t === 'leer') return `<div class="pq"><span class="big">${esc(q.clave)}</span><span class="ops">${q.ops.map((o) => `<span>${o}</span>`).join('')}</span><small>Rodea el dibujo</small></div>`;
    if (t === 'bd') return `<div class="pq">${q.ver}<span class="ops">${q.ops.map((o) => `<span class="cir">${o}</span>`).join('')}</span></div>`;
    const ver = q.ver === '🔊' ? `<span class="big">${esc(q.voz)}</span>` : q.ver;
    return `<div class="pq">${ver}<span class="ops">${q.lab ? q.ops.map((o) => q.lab[o]).join('') : q.ops.map((o) => `<span class="cir">${esc(o)}</span>`).join('')}</span></div>`;
  };
  const nombres = { contar: '¿Cuántos hay? Rodea el número', sumar: 'Calcula y rodea el resultado', siguiente: '¿Qué número va?', bd: '¿Con qué letra empieza?', leer: 'Lee y rodea el dibujo', formas: 'Rodea la forma que se dice', reloj: '¿Qué hora es?', decenas: '¿Qué número es? (cada barra vale 10)' };
  let html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Fichas de Ava</title><style>body{font-family:Arial,sans-serif;margin:18px;color:#222}h1{font-size:22px;margin:0 0 4px}h2{font-size:17px;margin:18px 0 8px;border-bottom:2px solid #7C5CFF;padding-bottom:3px;page-break-after:avoid}.g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pq{border:1.5px solid #bbb;border-radius:10px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:6px;page-break-inside:avoid;min-height:120px}.big{font-size:26px;font-weight:700;text-align:center}.palabra{font-size:28px;font-weight:700}.emoji{font-size:40px}.contar{font-size:26px;line-height:1.2;text-align:center}.ops{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;font-size:26px}.cir{border:1.5px dashed #999;border-radius:50%;min-width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;padding:0 6px;font-size:20px}.forma-svg{width:54px;height:54px}.reloj-svg{width:120px;height:120px}.decenas{display:flex;gap:4px;align-items:flex-end}.dbarra{display:inline-block;width:12px;height:100px;border:2px solid #333;background:repeating-linear-gradient(to top,#fff 0 8px,#333 8px 10px)}.duni{display:flex;flex-wrap:wrap;width:34px;gap:2px;margin-left:6px}.duni i{width:12px;height:9px;border:2px solid #333}.puntos-s{font-size:18px;letter-spacing:2px}small{color:#666}.pie{margin-top:16px;font-size:12px;color:#666}@media print{button{display:none}}</style></head><body><button onclick="print()" style="font-size:18px;padding:8px 16px;margin-bottom:10px">🖨 Imprimir</button><h1>Fichas de Ava · ${esc(diaLargo(S.d.fecha))}</h1><small>Hechas según su nivel en la app. Para hacer juntos, sin prisa: ¡cada ficha bien hecha, una pegatina!</small>`;
  tipos.forEach((t) => { const qs = bloque(t); if (!qs.length) return; html += `<h2>${esc(nombres[t])} · nivel ${niv[t] || 1}</h2><div class="g">${qs.map((q) => pinta(t, q)).join('')}</div>`; });
  html += `<p class="pie">Familia Mariposa · Lo que más le cuesta ahora: ${esc(Object.keys(rep).slice(0, 3).map((t) => nombreFichaA(t)).join(', ') || 'nada en especial')}.</p></body></html>`;
  const w = window.open('', '_blank'); if (!w) { toast('Permite las ventanas emergentes para imprimir'); return; }
  w.document.write(html); w.document.close();
}

/* ----- pantalla de la familia de apoyo (abuelos, cuidadora…) ----- */
function renderApoyo() {
  const d = S.d, CA = (e) => (CARAS.find((c) => c[0] === e) || [])[2] || '—', P = (k) => (d.permisos || []).indexOf(k) >= 0;
  const tm = temaApoyo(); document.body.classList.toggle('letra-g', !!tm.grande);
  let h = `<div class="wrap apoyo${tm.oscuro ? ' osc' : ''}" style="--acc:${esc(tm.color)}"><header><div><div class="fecha">${esc(d.fechaTxt)}</div><h1>${emoRel(d.yo.relacion)} Hola, ${esc(d.yo.nombre)}</h1></div><div class="fila-b"><button class="pbtn" onclick="formTemaApoyo()" aria-label="Colores">🎨</button><button class="pbtn" onclick="salir()">Salir</button></div></header>`;
  (d.avisos || []).forEach((a) => { h += `<div class="aviso oro"><b>${esc(a.asunto)}</b>${esc(a.texto)}</div>`; });
  if ((d.avisos || []).length) call('avisosLeidos', {}, () => {}, true);
  h += `<div class="ap-ahora">${lumiImg(80, 'hola')}<div><small>${d.conmigo ? 'Hoy Ava está contigo' : 'Con Ava ahora'}</small><b>${d.ahoraToca ? esc(d.ahoraToca.nombre) + (d.ahoraToca.hora ? ' · ' + esc(d.ahoraToca.hora) : '') : '¡Misiones de hoy hechas! 🎉'}</b><span>Ava tiene ${d.ava.saldo} ⭐ · al levantarse ${CA(d.ava.animoManana)} · por la tarde ${CA(d.ava.animoTarde)}</span></div></div>`;
  const hs = d.horas || {};
  if (d.menuHoy) h += `<div class="ap-horas">🍽️ Hoy en el comedor: <b>${esc(d.menuHoy)}</b></div>`;
  h += `<div class="ap-horas">🛁 Ducha ${esc(hs.ducha || '')} · 🍽️ Cena ${esc(hs.cena || '')} · 🌙 A dormir ${esc(hs.dormir || '')}</div>`;
  h += '<div class="sec-t">Misiones de Ava hoy</div>';
  h += d.avaHoy.map((t) => `<div class="tarea${t.estado === 'aprobada' ? ' ok' : ''}"><span style="font-size:28px">${t.estado === 'aprobada' ? '✅' : emojiTarea(t.nombre)}</span><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">${t.estado === 'esperando' ? 'Ava dice que la ha hecho' : t.estado === 'aprobada' ? 'Aprobada' : 'Pendiente'}${t.hora ? ' · ' + esc(t.hora) : ''}</div></div>${t.estado === 'esperando' && P('misiones') ? `<button class="mini verde" onclick="act('aprobarAva',{id:'${t.id}',ok:true},'¡Aprobada! +1 ⭐')">Aprobar</button><button class="mini gris" onclick="act('aprobarAva',{id:'${t.id}',ok:false},'Vuelve a pendiente')">No</button>` : ''}</div>`).join('') || '<div class="vacio">Hoy no hay misiones.</div>';
  if (d.consejos && d.consejos.length) h += `<div class="sec-t">📚 Para ayudarla con los deberes</div><div class="panel-j"><ul class="lista-n">${d.consejos.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`;
  h += `<div class="sec-t">💡 Ideas para hoy (sin pantallas)</div><div class="panel-j"><ul class="lista-n">${d.ideas.juego.map((i) => `<li>🎲 ${esc(i)}</li>`).join('')}<li>📖 ${esc(d.ideas.cuento)}</li><li>🧺 Recoger juguetes jugando: ¿quién guarda más en un minuto?</li></ul></div>`;
  if (d.juegos) h += `<div class="sec-t">🎮 Juegos de la tablet</div><div class="panel-j"><p class="nota" style="margin:0 0 8px">${d.juegos.quedanSeg > 0 ? `Está jugando: quedan ${Math.ceil(d.juegos.quedanSeg / 60)} min` : `Hoy ha usado ${d.juegos.veces} de ${d.juegos.max} ratos`}. Papá y mamá verán que se los has dado.</p><div class="fila-b"><button class="mini verde" onclick="act('juegosRegalo',{minutos:10},'¡10 minutos de juegos!')">🎁 10 min</button><button class="mini verde" onclick="act('juegosRegalo',{minutos:20},'¡20 minutos de juegos!')">🎁 20 min</button></div></div>`;
  if (P('estrellas')) h += `<div class="sec-t">⭐ Dar una estrella</div><div class="panel-j"><input class="campo" id="ap-mot" placeholder="¿Por qué? Ej. ha recogido sola"><button class="btn" onclick="act('estrellaAva',{n:1,motivo:$('ap-mot').value},'⭐ Estrella para Ava')">Dar 1 estrella</button></div>`;
  h += `<div class="sec-t">💌 Mensaje para Ava (se lo dice Lumi)</div><div class="panel-j"><div class="fila-b">${['¡Te quiero mucho, cariño!', '¡Qué bien lo has hecho hoy!', 'Te mando un beso enorme', '¡Tengo ganas de verte!'].map((t) => `<button class="mini gris" data-t="${esc(t)}" onclick="act('mensajeLumi',{texto:this.dataset.t},'💌 Lumi se lo dirá')">${esc(t)}</button>`).join('')}</div><div class="fila2"><input class="campo" id="ap-lumi" placeholder="O escribe el tuyo…"><button class="lis-mic mic" onclick="dictar('ap-lumi')" aria-label="Dictar">🎤</button><button class="btn" onclick="if($('ap-lumi').value.trim())act('mensajeLumi',{texto:$('ap-lumi').value},'💌 Lumi se lo dirá')">Enviar</button></div>${(d.misMensajesLumi || []).length ? `<p class="nota" style="margin:6px 0 0">${d.misMensajesLumi.map((m) => `“${esc(m.texto)}” ${m.leido ? '✓ Ava lo ha escuchado' : '· pendiente'}`).join('<br>')}</p>` : ''}</div>`;
  h += `<div class="sec-t">🧸 ¿Qué tal el día? ${d.informeHoy ? '<span>✓ contado</span>' : ''}</div><div class="panel-j inf${d.conmigo && !d.informeHoy ? ' destaca' : ''}">${d.informeHoy ? `<p style="margin:0">Hoy has contado: ${esc(textoInforme(d.informeHoy))}. ¡Gracias!</p>` : formInforme()}</div>`;
  if (d.ficha) h += `<div class="sec-t">🩺 Ficha de Ava</div><div class="panel-j"><div class="fi-d">${d.ficha.campos.filter((c) => d.ficha.datos[c[0]]).map((c) => `<div><small>${esc(c[1])}</small><b>${esc(d.ficha.datos[c[0]])}</b></div>`).join('') || '<p class="nota">Papá y mamá todavía no la han rellenado.</p>'}</div>${d.ficha.docs.length ? `<div class="docs">${d.ficha.docs.map((x) => `<button class="doc-b" data-id="${x.id}" onclick="verDoc(this.dataset.id)">🪪 ${esc(x.nombre)}</button>`).join('')}</div>` : ''}</div>`;
  h += `<div class="sec-t">📝 Notas para papá y mamá</div><div class="panel-j"><div class="chat-ap">${(d.chat || []).slice(-10).map((m) => `<div class="ap-m ${m.de === d.yo.id ? 'suyo' : 'nuestro'}"><b>${esc(m.nombre)}</b> ${esc(m.texto)}<small>${esc(String(m.ts).slice(5, 16))}</small></div>`).join('')}</div>${(d.vistoPor || []).length ? `<p class="nota" style="margin:2px 0 6px">✓✓ Visto por ${d.vistoPor.map((v) => esc(v.nombre)).join(' y ')}</p>` : ''}<textarea class="campo" id="ap-t" rows="2" placeholder="Una duda, algo que ha pasado…"></textarea><button class="btn" onclick="act('apoyoEscribe',{texto:$('ap-t').value},'Nota enviada a papá y mamá')">Enviar nota</button></div></div>`;
  $('app').innerHTML = h;
}
/* Cada persona de fuera (abuelos, cuidadora…) elige cómo ver su pantalla: se guarda en su móvil */
const COL_AP = ['#5B4BB5', '#2E6F95', '#3F7D4E', '#C0392B', '#D35400', '#16808A', '#B83B7A', '#34495E'];
function temaApoyo() { try { return Object.assign({ color: COL_AP[0], oscuro: false, grande: false }, JSON.parse(localStorage.getItem('fm_tema_' + S.user) || '{}')); } catch (e) { return { color: COL_AP[0], oscuro: false }; } }
function formTemaApoyo() {
  const t = temaApoyo();
  modal(`<h3>🎨 Tu pantalla</h3><p class="nota">Elige cómo quieres verla. Se guarda en este móvil.</p><div class="colores-ap">${COL_AP.map((c) => `<button style="background:${c}" class="${t.color === c ? 'on' : ''}" onclick="ponTemaApoyo({color:'${c}'})"></button>`).join('')}</div><div class="segm" style="margin-top:12px"><button class="${t.oscuro ? '' : 'on'}" onclick="ponTemaApoyo({oscuro:false})">☀️ Claro</button><button class="${t.oscuro ? 'on' : ''}" onclick="ponTemaApoyo({oscuro:true})">🌙 Oscuro</button></div><label class="chk"><input type="checkbox" ${t.grande ? 'checked' : ''} onchange="ponTemaApoyo({grande:this.checked})"> Letra más grande</label><button class="btn" onclick="cerrarModal()">Listo</button>`);
}
function ponTemaApoyo(o) { try { localStorage.setItem('fm_tema_' + S.user, JSON.stringify(Object.assign(temaApoyo(), o))); } catch (e) {} render(); formTemaApoyo(); document.body.classList.toggle('letra-g', temaApoyo().grande); }
S.inf = { hizo: [] };
function formInforme() {
  const b = (grupo, mapa) => Object.keys(mapa).map((k) => `<button class="inf-b${S.inf[grupo] === k || (grupo === 'hizo' && S.inf.hizo.indexOf(k) >= 0) ? ' on' : ''}" onclick="infToca('${grupo}','${k}')">${esc(mapa[k])}</button>`).join('');
  return `<p class="nota" style="margin:0 0 6px">Tres toques y les llega a papá y mamá.</p><div class="inf-g"><small>Comida</small><div>${b('comida', { bien: '😋 Bien', regular: '😐 Regular', poco: '🙅 Poco' })}</div></div><div class="inf-g"><small>Cómo ha estado</small><div>${b('animo', { feliz: '😄 Feliz', normal: '🙂 Tranquila', rara: '😕 Rara', mal: '😣 Ha costado' })}</div></div><div class="inf-g"><small>Qué ha hecho</small><div>${b('hizo', HIZO_T)}</div></div><input class="campo" id="inf-n" placeholder="Algo más (opcional)" value="${esc(S.inf.nota || '')}" oninput="S.inf.nota=this.value"><button class="btn" onclick="enviaInforme()">Contárselo</button>`;
}
function infToca(g, k) { if (g === 'hizo') { const i = S.inf.hizo.indexOf(k); if (i >= 0) S.inf.hizo.splice(i, 1); else S.inf.hizo.push(k); } else S.inf[g] = S.inf[g] === k ? '' : k; sonido('pop'); const z = document.querySelector('.panel-j.inf'); if (z) z.innerHTML = formInforme(); }
function enviaInforme() { if (!S.inf.comida && !S.inf.animo && !S.inf.hizo.length) { toast('Toca al menos una cosa'); return; } const p = Object.assign({}, S.inf); S.inf = { hizo: [] }; act('informe', p, '🧸 ¡Gracias! Ya lo saben'); }

/* ----- control de los juegos de Ava desde el móvil ----- */
function panelJuegosAdulto(j) {
  if (!j) return '';
  const fiJ = (S.d.avaExtra || {}).fichasInfo, sinL = fiJ && fiJ.lenguaHoy === false;
  const q = j.quedanSeg, est = j.cerrados ? '⛔ Cerrados' : sinL ? '🔒 Cerrados hasta que haga su ficha de Lengua' : q > 0 ? `▶️ Jugando: quedan ${Math.ceil(q / 60)} min` : `Hoy ha usado ${j.veces} de ${j.max} ratos`;
  let h = `<div class="sec-t">🎮 Juegos de Ava</div><div class="panel-j"><p class="nota" style="margin:0 0 8px"><b>${est}</b> · ${j.precio ? j.precio + ' ⭐' : 'gratis'} por ${j.minutos} min, ${j.max} ratos al día${j.sinDeberes && !sinL ? ' · hoy abiertos sin deberes' : j.sinDeberes ? ' · sin deberes hoy, pero primero la ficha de Lengua' : ''}</p>`;
  h += `<div class="fila-b"><button class="mini verde" onclick="ajJ({regalo:10},'¡10 minutos de regalo!')">🎁 +10 min</button><button class="mini verde" onclick="ajJ({regalo:20},'¡20 minutos de regalo!')">🎁 +20 min</button>${q > 0 ? `<button class="mini gris" onclick="ajJ({parar:true},'Juegos parados')">⏹ Parar ahora</button>` : ''}<button class="mini gris" onclick="ajJ({reiniciar:true},'Ratos de hoy a cero')">↺ Reiniciar ratos de hoy</button></div>`;
  h += `<div class="fila-b"><button class="mini ${j.sinDeberes ? '' : 'gris'}" onclick="ajJ({sinDeberes:${!j.sinDeberes}},'${j.sinDeberes ? 'Vuelven a pedir deberes' : 'Abiertos hoy sin deberes'}')">${j.sinDeberes ? '📚 Volver a pedir deberes' : '🔓 Abrir hoy sin deberes'}</button><button class="mini ${j.cerrados ? 'verde' : 'gris'}" onclick="ajJ({cerrar:${!j.cerrados}},'${j.cerrados ? 'Juegos abiertos' : 'Juegos cerrados'}')">${j.cerrados ? '✅ Abrir juegos' : '⛔ Cerrar juegos'}</button></div>`;
  h += `<details class="aj-j"><summary>Cambiar precio y tiempo</summary><div class="fila3"><label>Estrellas<input class="campo" id="jj-p" type="number" min="0" value="${j.precio}"></label><label>Minutos<input class="campo" id="jj-m" type="number" min="1" value="${j.minutos}"></label><label>Ratos al día<input class="campo" id="jj-x" type="number" min="0" value="${j.max}"></label></div><button class="btn sec" onclick="ajJ({precio:$('jj-p').value,minutos:$('jj-m').value,max:$('jj-x').value},'Guardado')">Guardar</button></details></div>`;
  return h;
}
/* ----- música de Ava: listas de vuestro Spotify ----- */
function panelMusicaAdulto(x) {
  const l = x.musica || [], fi = x.fichasInfo;
  let h = '';
  if (fi) h += `<div class="sec-t">📝 Fichas de Ava</div><div class="panel-j"><p class="nota" style="margin:0 0 6px">${fi.lenguaHoy ? '✅ Hoy ya ha hecho su ficha de Lengua: juegos abiertos.' : '✏️ Primero una ficha de Lengua: hasta entonces, juegos cerrados.'}</p><p class="nota" style="margin:0">Hoy Lumi le recomienda: <b>${recFichas(fi).map((t) => esc(nombreFichaA(t))).join(', ')}</b>. Abiertas: ${fi.abiertas.length} de ${Object.keys(x.fichasMax || {}).length}${fi.dominadas.length ? ` · Dominadas 👑: ${fi.dominadas.map((t) => esc(nombreFichaA(t))).join(', ')}` : ''}. Las nuevas se abren solas cuando sube de nivel y cambian cada día.</p></div>`;
  h += panelMediosAdulto(x);
  return h;
}
/* 3.40 · Dibujos y música de Ava: solo lo que elegís vosotros, se ve dentro de la app */
function panelMediosAdulto(x) {
  const l = x.medios || [], d = x.dibujos || {};
  const fila = (m) => `<div class="med-a"><span class="med-a-i" style="background-image:url('${m.yt.indexOf('list:') === 0 ? '' : 'https://i.ytimg.com/vi/' + esc(m.yt) + '/default.jpg'}')">${m.yt.indexOf('list:') === 0 ? '📚' : ''}</span><div><b>${esc(m.titulo)}</b><small>${esc(m.lista || '')}${m.autor ? ' · ' + esc(m.autor) : ''}</small></div><button class="mas" data-id="${m.id}" onclick="preguntar('Quitar','Ava ya no lo verá en su lista.','Quitar',()=>act('borrarMedio',{id:'${m.id}'},'Quitado'))" aria-label="Quitar">✕</button></div>`;
  let h = `<div class="sec-t">📺 Dibujos y 🎵 música de Ava</div><div class="panel-j"><p class="nota" style="margin:0 0 8px">Solo ve lo que pongáis aquí, dentro de la app y sin recomendaciones. Los dibujos cuestan ${d.precio || 2} ⭐ por ${d.minutos || 30} min y van después de los deberes. La música es gratis. Lumi se lo propone y se lo prepara.</p>`;
  h += `<button class="btn" onclick="formMedio()">＋ Añadir un vídeo o una lista de YouTube</button>`;
  ['dibujos', 'musica'].forEach((t) => { const z = l.filter((m) => m.tipo === t); h += `<details class="det"${z.length ? '' : ' open'}><summary>${t === 'dibujos' ? '📺 Dibujos' : '🎵 Música'} (${z.length})</summary>${z.map(fila).join('') || '<p class="nota">Nada todavía.</p>'}</details>`; });
  return h + `<button class="mini gris" style="margin-top:6px" onclick="act('mediosInicio',{},'Pack de inicio añadido')">Volver a poner el pack de inicio</button></div>`;
}
function formMedio() {
  const listas = [...new Set((S.d.avaExtra.medios || []).map((m) => m.lista).filter(Boolean))];
  modal(`<h3>Añadir para Ava</h3><p class="nota">En YouTube: abre el vídeo (o la lista) › Compartir › Copiar enlace, y pégalo aquí. Mejor de canales oficiales.</p>
  <input class="campo" id="md-u" placeholder="https://youtu.be/…" inputmode="url">
  <div class="segm" id="md-t"><button data-v="dibujos" class="on" onclick="segm(this)">📺 Dibujos</button><button data-v="musica" onclick="segm(this)">🎵 Música</button></div>
  <label class="lab">Nombre que verá Ava (si lo dejas vacío, el de YouTube)</label><input class="campo" id="md-n" placeholder="Ej. Los animales del mar">
  <label class="lab">Grupo</label><input class="campo" id="md-l" list="md-ls" placeholder="Animales, Aprender, K-pop, Bailar…"><datalist id="md-ls">${listas.map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
  <button class="btn" onclick="if(!$('md-u').value.trim()){toast('Pega el enlace');return;}const p={url:$('md-u').value,tipo:valSegm('md-t'),titulo:$('md-n').value,lista:$('md-l').value};cerrarModal();act('medio',p,'✓ Añadido para Ava')">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function nombreFichaA(t) { const f = FICHAS.find((x) => x[1] === t); return f ? f[2] : t; }
function filaMusica(m, i) { return `<div class="mus-f"><input class="campo" style="max-width:60px" value="${esc(m.icono || '🎵')}" data-k="icono"><input class="campo" value="${esc(m.nombre || '')}" placeholder="Nombre" data-k="nombre"><input class="campo" value="${esc(m.url || '')}" placeholder="https://open.spotify.com/playlist/…" data-k="url"><label class="ext-emp"><input type="checkbox" data-k="noche" ${m.noche ? 'checked' : ''}> para dormir</label><button class="mini gris" onclick="this.parentNode.remove()">✕</button></div>`; }
function masMusica() { const c = $('mus-ed'); c.insertAdjacentHTML('beforeend', filaMusica({ icono: '🎵' }, c.children.length)); }
function guardaMusica() {
  const lista = [...document.querySelectorAll('#mus-ed .mus-f')].map((f) => { const o = {}; f.querySelectorAll('[data-k]').forEach((i) => { o[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value.trim(); }); return o; }).filter((o) => o.nombre && o.url);
  if (lista.some((o) => !/^https:\/\/(open\.spotify\.com|spotify\.link)\//.test(o.url))) { toast('Los enlaces tienen que ser de Spotify'); return; }
  act('musica', { lista }, '✓ Listas guardadas');
}
function probarVoz(v) { S.vozPrueba = v; const ant = S.d.vozNatural; S.d.vozNatural = true; hablar('Hola, Ava, soy Lumi. ¿Qué tal en el cole? Anda, cuéntame, ¿con quién has jugado hoy?'); S.d.vozNatural = ant; setTimeout(() => { S.vozPrueba = ''; }, 500); }
function ajJ(p, msg) { act('juegosAjuste', p, msg); }


/* ----- con la profe (piloto): solo Ava ----- */
function panelProfe(x) {
  const p = x.profe; if (!p) return '';
  const sinLeer = (p.mensajes || []).filter((m) => m.de === 'profe' && !m.leidoFamilia).length;
  let h = `<div class="sec-t">💬 Chat con el cole${sinLeer ? ` <span class="punto-r">${sinLeer}</span>` : ''}</div><div class="panel-j">`;
  if (p.ausenteHoy) h += `<div class="aviso oro" style="margin:0 0 8px"><b>Hoy ${esc(p.nombre)} no está en clase</b>${esc(p.ausenteHoy.texto || '')}</div>`;
  if (!p.activo) return h + `<p class="nota" style="margin:0">Cuando activéis el acceso de los profesores (aquí al lado, en 🔑 Acceso de los profesores), aquí tendréis el chat: papá, mamá y los profes de Ava en la misma conversación. Ava no lo ve.</p></div>`;
  h += `<p class="nota" style="margin:0 0 8px">Papá, mamá y los profes de Ava. Ava no lo ve. Contesta el primero que lo vea.</p>`;
  if (p.practica) h += `<div class="ap-con">📌 <b>Practicar en casa</b> (${esc(p.practica.de || p.nombre)}): ${esc(p.practica.texto)}${p.practica.tipos.length ? ' · Las fichas de Ava ya lo trabajan.' : ''}</div>`;
  if ((p.fichas || []).length) h += `<div class="docs" style="margin-bottom:8px">${p.fichas.slice(0, 6).map((f) => `<div class="doc"><button class="doc-b" data-id="${f.id}" onclick="verFichaProfe(this.dataset.id)">${f.tipo === 'application/pdf' ? '📄' : '📝'} ${esc(f.titulo)}${f.estado === 'hecha' ? ' ✅' : ''}</button>${f.estado === 'hecha' ? '' : `<label class="mini gris">📷 Hecha<input type="file" accept="image/*" style="display:none" data-id="${f.id}" onchange="fichaHechaFoto(this)"></label>`}</div>`).join('')}</div>`;
  const ms = p.mensajes || [], ult = ms[ms.length - 1];
  h += `<div class="chat-ap chat-cole">${ms.slice(-10).map((m) => `<div class="ap-m ${m.de === 'profe' ? 'suyo' : 'nuestro'}"><b>${esc(m.nombre)}</b> ${esc(m.texto)}<small>${esc(String(m.ts).slice(5, 16))}${m.de !== 'profe' ? (m.leidoProfe ? ' · ✓✓ visto' : ' · enviado') : ''}</small></div>`).join('') || '<p class="nota">Todavía no hay mensajes.</p>'}</div>`;
  if (ult) h += ult.de === 'profe' ? `<p class="nota pend-c">⏳ Sin contestar todavía. Si contestas tú, ${S.user === 'enrique' ? 'María' : 'Enrique'} lo verá aquí.</p>` : `<p class="nota" style="margin:4px 0">✓ Contestado por ${esc(ult.nombre)}.</p>`;
  h += `<div class="fila2"><input class="campo" id="pf-t" placeholder="Escribir a los profes de Ava…"><button class="btn" onclick="act('profeMensaje',{texto:$('pf-t').value},'Enviado')">Enviar</button></div></div>`;
  if (sinLeer) setTimeout(() => call('profeLeidos', {}, () => {}, true), 1500);
  return h;
}
function enlaceInvitacion() {
  const p = S.d.avaExtra.profe, es = S.d.avaExtra.escolar || {}, url = p.enlace || (location.origin + location.pathname.replace(/[^/]*$/, '') + 'cuaderno/');
  return url + '?c=' + encodeURIComponent(p.codigo || '') + (es.centro ? '&centro=' + encodeURIComponent(es.centro) : '') + (es.nombre ? '&app=' + encodeURIComponent(es.nombre) : '');
}
function textoInvitacion() {
  const es = S.d.avaExtra.escolar || {};
  return `Hola. Te invitamos al ${es.nombre || 'Cuaderno escolar'}${es.centro ? ' (' + es.centro + ')' : ''} para seguir cómo va nuestra hija y escribirnos cuando quieras.\n\n1) Abre este enlace (ya lleva el código dentro): ${enlaceInvitacion()}\n2) Pon tu nombre y crea tu propia contraseña.\n\nSi te pide código: ${S.d.avaExtra.profe.codigo}\nPuedes instalarlo como app en tu ordenador o móvil. Lo de tu clase se guarda solo en tu dispositivo y cifrado.`;
}
function compartirInvitacion() {
  const t = textoInvitacion();
  modal(`<h3>📤 Invitación para los profesores</h3><p class="nota">Un enlace con el código dentro. Se lo mandáis por WhatsApp o correo, o le enseñáis el QR para que lo escanee con el móvil.</p><div id="qr-inv" class="qr-inv"></div><div class="invita" style="margin:8px 0"><div><small>Enlace</small><b style="font-size:13px;letter-spacing:0;word-break:break-all">${esc(enlaceInvitacion())}</b></div></div><button class="btn sec" onclick="navigator.clipboard.writeText(enlaceInvitacion()).then(()=>toast('Enlace copiado'))">🔗 Copiar solo el enlace</button><textarea class="campo" rows="7" readonly>${esc(t)}</textarea><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t)}">WhatsApp</a><a class="btn sec" href="mailto:?subject=${encodeURIComponent('Cuaderno de clase · invitación')}&body=${encodeURIComponent(t)}">Correo</a><button class="btn sec" onclick="navigator.clipboard.writeText(textoInvitacion()).then(()=>toast('Copiado'))">Copiar mensaje</button><button class="btn sec" onclick="cerrarModal()">Cerrar</button>`);
  pintarQR('qr-inv', enlaceInvitacion());
}
function formProfe() {
  const p = S.d.avaExtra.profe;
  modal(`<h3>🍎 Acceso de los profesores</h3><p class="nota">Solo verá las fichas de Ava, en qué falla y los deberes hechos en casa. Podrá escribiros, mandar fichas y decir qué practicar.</p><label class="lab">Tutora o tutor</label><input class="campo" id="pr-n" value="${esc(p.nombre)}"><div class="fila2"><label>Nombre de la app<input class="campo" id="pr-app" value="${esc((S.d.avaExtra.escolar || {}).nombre || 'Cuaderno escolar')}"></label><label>Centro<input class="campo" id="pr-cen" value="${esc((S.d.avaExtra.escolar || {}).centro || '')}"></label></div><p class="nota" style="margin-top:0">Es lo único que verán al entrar: sin nombres de nadie.</p><p class="nota">Es un solo código para todos los profesores de Ava. Si lo cambiáis (por ejemplo, porque cambia un profe), el anterior deja de valer y tendréis que mandar el nuevo.</p><label class="lab">Código (4 a 6 números)</label><input class="campo" id="pr-p" inputmode="numeric" maxlength="6" placeholder="${p.existe ? 'Ahora: ' + esc(p.codigo || '') + ' (vacío = no cambiar)' : 'Vacío = lo crea la app'}">${p.existe ? '<label class="chk"><input type="checkbox" id="pr-g"> Crear un código nuevo (el anterior deja de valer)</label>' : ''}<div class="segm" id="pr-a"><button data-v="si" class="${p.activo || !p.existe ? 'on' : ''}" onclick="segm(this)">Activado</button><button data-v="no" class="${p.activo || !p.existe ? '' : 'on'}" onclick="segm(this)">Desactivado</button></div><button class="btn" onclick="call('nombreEscolar',{nombre:$('pr-app').value,centro:$('pr-cen').value},()=>{},true);cerrarModal();act('profeGuardar',{nombre:$('pr-n').value,pin:$('pr-p').value,nuevoCodigo:!!($('pr-g')&&$('pr-g').checked),activo:valSegm('pr-a')==='si'},'✓ Guardado',()=>{if(S.d.avaExtra.profe.activo)compartirInvitacion()})">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function verFichaProfe(id) {
  toast('Abriendo…');
  call('verFichaProfe', { id }, (r) => {
    if (!r || !r.data) return;
    const w = window.open(); if (!w) { toast('Permite ventanas emergentes'); return; }
    w.document.write(r.tipo === 'application/pdf' ? `<title>${esc(r.nombre)}</title><iframe src="${r.data}" style="border:0;width:100%;height:100vh"></iframe>` : `<title>${esc(r.nombre)}</title><img src="${r.data}" style="max-width:100%"><br><button onclick="print()">🖨 Imprimir</button>`);
  }, true);
}
async function fichaHechaFoto(inp) { const f = inp.files[0]; if (!f) return; toast('Enviando a la profe…'); try { act('fichaProfeHecha', { id: inp.dataset.id, data: await comprimirA(f, 1400) }, '✅ Enviada como hecha'); } catch (e) { toast('No he podido abrir la foto'); } }

/* ----- avisos (campanita) y novedades ----- */
function verAvisos() {
  const av = S.d.avisos || [];
  let h = '<h3>Avisos</h3>';
  h += av.length ? '<div class="avisos-l">' + av.map((a) => String(a.texto || '').indexOf('§TUDIA§') === 0 ? tuDiaVisual(a) : String(a.texto || '').indexOf('§RESUMEN§') === 0 ? resumenVisual(a) : String(a.texto || '').indexOf('§CAMBIO§') === 0 ? cambioAviso(a) : `<div class="av-item${a.leido ? '' : ' nuevo'}"><b>${esc(a.asunto)}</b><small>${esc(a.ts)}${a.otroVisto === 'si' ? ' · <span class="visto">✓✓ ' + esc(S.d.otro.nombre) + ' lo ha visto</span>' : a.otroVisto === 'no' ? ' · ' + esc(S.d.otro.nombre) + ' aún no lo ha visto' : ''}</small><p>${esc(a.texto).replace(/\n/g, '<br>')}</p></div>`).join('') + '</div>' : '<div class="vacio">No tienes avisos.</div>';
  h += `<p class="nota">Por correo te llega ${S.d.modoAvisos === 'todo' ? '<b>todo</b>' : 'solo <b>lo urgente</b> (alertas de Lumi y mensajes de Ava)'}. Lo cambias en tu perfil.</p><button class="btn" onclick="cerrarModal();render()">Cerrar</button>`;
  modal(h);
  if (av.some((a) => !a.leido)) call('avisosLeidos', {}, (r) => { S.d = r; }, true);
}
function verNovedades() {
  const nv = S.d.novedades || []; if (!nv.length) return;
  let h = `<div style="display:flex;flex-direction:column;align-items:center">${lumiImg(100, 'celebra')}<h3>Novedades del servidor</h3><p class="nota">App ${VERSION_APP} · Servidor ${esc(S.d.version || '?')}</p></div>`;
  h += nv.map((v) => `<div class="nov"><b>Versión ${esc(v.version)}</b><ul>${v.cosas.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`).join('');
  h += '<button class="btn" onclick="cerrarModal();call(\'novedadesVistas\',{},(r)=>{S.d=r;render();},true)">¡Entendido!</button>';
  modal(h);
}

/* ----- CARTAS ----- */
function tabCartas() {
  const d = S.d;
  let h = `<p class="nota">Tienes <b>${d.yo.saldo} monedas</b> y en la caja hay <b>${euros(d.caja)}</b>. La primera carta del día gana: quien la recibe no puede contraatacar hasta mañana, y no se puede rechazar.</p>`;
  if (d.cajaMia) h += `<div class="aviso oro"><b>💶 Dinero del juego de este mes</b>Mete 100 € en el sobre del juego y pulsa el botón; así cuenta en la caja.<button class="mini verde" style="margin-top:8px" onclick="act('cajaPuesta',{},'¡Apuntado en la caja!',()=>clink())">Ya lo he metido</button></div>`;
  if (d.bloqueos.length) h += `<div class="aviso rojo"><b>Tus cartas están bloqueadas</b>Primero ponte al día: ${esc(d.bloqueos.join(', '))}.</div>`;
  if (d.yo.saldo < 0) h += `<div class="aviso rojo"><b>Estás en negativo (${d.yo.saldo})</b>Mientras estés en negativo, tú no puedes canjear cartas. ${esc(d.otro.nombre)} sí puede.</div>`;
  if (d.bloqueado) h += `<div class="aviso oro"><b>Hoy jugó primero ${esc(d.otro.nombre)}</b>Mañana podrás jugar tú.</div>`;
  d.cartasRecibidas.forEach((c) => { h += `<button class="aviso-carta" data-id="${c.id}" onclick="abrirCarta(this.dataset.id)">${sticker({ id: 'estrella' }, 44)}<span>Carta de ${esc(nombreDe(c.de))} sin rascar</span></button>`; });
  h += cartaPadel(d.yo.padel);
  h += '<div class="sec-t">Cartas de favores</div><div class="cartas">' + d.catalogo.filter((c) => !c.euros).map(htmlCarta).join('') + '</div>';
  h += '<div class="sec-t">Vales con dinero de la caja</div><div class="cartas">' + d.catalogo.filter((c) => c.euros).map(htmlCarta).join('') + '</div>';
  if (d.cartasHoy.length) {
    h += '<div class="sec-t">Cartas de hoy</div><ul class="lista">';
    d.cartasHoy.forEach((c) => { h += `<li><span>${esc(c.nombre)}</span><span>${c.de === d.yo.id ? 'mandada' : 'recibida'}</span></li>`; });
    h += '</ul>';
  }
  return h;
}
function htmlCarta(c) {
  const d = S.d, puede = !d.bloqueos.length && !d.bloqueado && d.yo.saldo >= 0 && d.yo.saldo >= c.coste && (!c.euros || d.caja >= c.euros);
  return `<div class="carta${c.euros ? ' dinero' : ''}">${sticker(c, 84)}<b>${esc(c.nombre)}</b><span class="nota">${esc(descCarta(c))}</span><span class="precio">${c.coste} monedas</span><button class="mini" ${puede ? '' : 'disabled '}data-id="${c.id}" onclick="mandarCarta(this.dataset.id)">Mandar a ${esc(d.otro.nombre)}</button><button class="mini gris" data-id="${c.id}" onclick="verCartaPrevia(this.dataset.id)">👁 Ver cómo le llega</button></div>`;
}
function mandarCarta(id) {
  const c = S.d.catalogo.find((x) => x.id === id);
  preguntar('Mandar carta', `<span style="display:flex;justify-content:center">${sticker(c, 90)}</span><b>${esc(c.nombre)}</b> para ${esc(S.d.otro.nombre)}. Te cuesta ${c.coste} monedas${c.euros ? ' y ' + euros(c.euros) + ' de la caja' : ''}.`, 'Mandarla', () => {
    act('jugarCarta', { cartaId: id }, '¡Carta mandada!', () => { sonido('ok'); confeti(25); });
  });
}
function verCartaPrevia(cartaId) {
  const cat = S.d.catalogo.find((x) => x.id === cartaId); if (!cat) return;
  abrirCarta(null, { id: null, cartaId, de: S.d.yo.id, nombre: cat.nombre, coste: cat.coste, previa: true });
}
function abrirCarta(id, previa) {
  const c = previa || S.d.cartasRecibidas.find((x) => x.id === id), cat = S.d.catalogo.find((x) => x.id === c.cartaId) || {};
  modal(`${previa ? `<div class="aviso azul" style="margin-bottom:8px"><b>👁 Vista previa</b>Así le llega a ${esc(S.d.otro.nombre)}. No se manda ni se gasta nada.</div>` : ''}<h3 style="text-align:center">Carta de ${esc(previa ? S.d.yo.nombre : nombreDe(c.de))}</h3><div class="rasca-zona"><div class="dentro"><div id="stk">${sticker(cat.id ? cat : { id: 'estrella' }, 120)}</div><h2>${esc(cat.mensaje || c.nombre)}</h2><div class="nota">${esc(c.nombre)} · ${esc(c.coste)} monedas</div></div><canvas id="rasca" width="290" height="360"></canvas></div><p class="nota" style="text-align:center">Rasca con el dedo</p><button class="btn" id="rascaOk" style="display:none" onclick="cerrarModal();render()">¡Entendido!</button>${previa ? '<button class="btn sec" onclick="cerrarModal()">Cerrar la vista previa</button>' : ''}`);
  S.rascaInfo = { cat, de: previa ? S.d.yo.nombre : nombreDe(c.de), para: previa ? S.d.otro.nombre : S.d.yo.nombre };
  iniciarRasca(id, !!previa);
}
/* Frase y sonido al destapar, según la carta */
function clink() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); [0, .09, .18, .3].forEach((d, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + d; o.type = 'triangle'; o.frequency.value = [1760, 2093, 2637, 3136][i]; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.start(t); o.stop(t + .26); }); } catch (e) {}
}
function fraseRasca() {
  const r = S.rascaInfo || {}, c = r.cat || {}, n = String(c.nombre || '').toLowerCase(), de = r.de || 'Alguien', para = r.para || '';
  let f, dinero = Number(c.euros) > 0;
  if (dinero) f = al([`¡Clink, clink! ¡Qué rico! Vale de ${c.euros} euros para ${de}. ¡A darse un capricho!`, `¡Dinerito, dinerito! ${de} se lleva ${c.euros} euros de la caja.`]);
  else if (/mañana libre/.test(n)) f = al([`¡${de} se va de mañana libre! ${para}, hoy mandas tú.`, `¡Mañana libre para ${de}! Pijama, sofá y cero tareas.`]);
  else if (/2 horas|horas para m/.test(n)) f = `¡${de} se escapa dos horitas! ${para}, te quedas al mando.`;
  else if (/masaje/.test(n)) f = al([`¡Uy, uy! Toca masaje de veinte minutos. ${para}, calienta esas manos.`, `¡Masaje a la vista! ${de} ya se está tumbando.`]);
  else if (/cena/.test(n)) f = `¡Hoy cocina ${para}! ${de} solo pone la mesa… o ni eso.`;
  else if (/plan del finde/.test(n)) f = `¡Este finde manda ${de}! Prepárate para su plan.`;
  else if (/cambiar una tarea/.test(n)) f = `¡Cambio de tarea! ${para}, te toca una de las de ${de}.`;
  else if (/odio|semana/.test(n)) f = `¡Siete días sin la tarea que más odia ${de}! ${para}, ánimo.`;
  else f = `¡Carta de ${de}! ${c.mensaje || ''}`;
  if (dinero) { clink(); setTimeout(clink, 350); } else sonido('premio');
  setTimeout(() => hablar(f, 'alegre'), dinero ? 700 : 300);
}
function iniciarRasca(id, previa) {
  const cv = $('rasca'), ctx = cv.getContext('2d'), w = cv.width, hh = cv.height; let n = 0, abajo = false, hecho = false;
  const gr = ctx.createLinearGradient(0, 0, w, hh); gr.addColorStop(0, '#D7D0EA'); gr.addColorStop(.5, '#B9B0D6'); gr.addColorStop(1, '#9C93C2');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, w, hh);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * hh, Math.random() * 3 + 1, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#2A2150'; ctx.font = 'bold 28px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('¡Rasca aquí!', w / 2, hh / 2);
  ctx.globalCompositeOperation = 'destination-out';
  const pos = (e) => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) * w / r.width, y: (t.clientY - r.top) * hh / r.height }; };
  const raspa = (e) => {
    if (!abajo || hecho) return; e.preventDefault();
    const p = pos(e); ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, Math.PI * 2); ctx.fill(); n++;
    if (n % 10 === 0) sonido('pop');
    if (n > 55) {
      hecho = true; cv.style.transition = 'opacity .5s'; cv.style.opacity = '0';
      setTimeout(() => { cv.style.display = 'none'; }, 500);
      $('stk').classList.add('salta'); confeti(); $('rascaOk').style.display = 'flex'; fraseRasca();
      if (!previa) call('rascar', { id }, (r) => { S.d = r; }, true);
    }
  };
  cv.addEventListener('mousedown', (e) => { abajo = true; raspa(e); });
  cv.addEventListener('touchstart', (e) => { abajo = true; raspa(e); }, { passive: false });
  cv.addEventListener('mousemove', raspa); cv.addEventListener('touchmove', raspa, { passive: false });
  window.addEventListener('mouseup', () => { abajo = false; }); cv.addEventListener('touchend', () => { abajo = false; });
}

/* ----- AVA (vista de adultos) ----- */
function tabAva() {
  const d = S.d, x = d.avaExtra || {};
  S.avaSec = S.avaSec || 'hoy';
  if (S.avaSec === 'cole') S.avaSec = 'agenda';
  const secs = [['hoy', '☀️ Hoy'], ['aprende', '📝 Aprende y juega'], ['agenda', '🗓️ Agenda de Ava'], ['familia', '👵 Familia'], ['salud', '🩺 Ficha'], ['conocer', '💜 Conocerla']];
  const edsIds = (x.apoyos || []).filter((a) => a.tipo === 'educativo').map((a) => a.id);
  let vistoAg = ''; try { vistoAg = localStorage.getItem('fm_agenda_' + S.user) || ''; } catch (e) {}
  const pendAg = (x.apoyoChat || []).filter((m) => edsIds.indexOf(m.de) >= 0 && String(m.ts) > vistoAg).length;
  if (S.avaSec === 'agenda' && (x.apoyoChat || []).length) setTimeout(() => { try { localStorage.setItem('fm_agenda_' + S.user, String(x.apoyoChat[x.apoyoChat.length - 1].ts)); } catch (e) {} }, 3000);
  let h = `<div class="ava-secs">${secs.map((s) => `<button class="${S.avaSec === s[0] ? 'on' : ''}" onclick="S.avaSec='${s[0]}';render();window.scrollTo(0,0)">${s[1]}${s[0] === 'agenda' && pendAg ? ` <span class="punto-r">${pendAg}</span>` : ''}</button>`).join('')}</div>`;
  if (S.avaSec === 'hoy') {
    h += `<div class="panel-j"><button class="btn" onclick="formTarea('ava')">＋ Añadir misión a Ava</button><button class="mini gris" onclick="document.getElementById('fm-misiones-hoy').scrollIntoView({block:'start'})">Ver y editar misiones de hoy</button></div>`;
    h += '<div class="cols"><div class="col">' + panelWalkie(d) + panelCartas(d);
  const ah = x.ahora, activa = ah && ah.haceSeg < 90 && ah.pantalla !== 'Tablet en reposo';
  h += `<div class="ahora-card ${activa ? 'on' : ''}" role="button" tabindex="0" style="cursor:pointer" onclick="verAgendaAva()"><span class="pulso"></span><div><b>${activa ? 'Ahora mismo: ' + esc(ah.pantalla) : 'Ava no está usando la tablet'}</b><small>${activa ? esc(ah.detalle || '') : (ah ? 'Última vez a las ' + esc(ah.hora) + (ah.pantalla ? ' · ' + esc(ah.pantalla) : '') : 'Todavía sin datos')}</small><small class="ag-ver">📅 Toca para ver dónde está y su semana</small></div></div>`;
  h += `<p class="nota">${esc(d.ava.nombre)} tiene <b>${d.ava.saldo} estrellas</b>.${(() => { const c = (e) => e ? ((CARAS.find((x) => x[0] === e) || [])[2] || '') + ' ' + e : 'sin decir'; return ` Al levantarse: <b>${c(d.ava.animoManana)}</b> · Por la tarde: <b>${c(d.ava.animoTarde)}</b>.${d.ava.primeraHora ? ` Encendió la tablet a las <b>${esc(d.ava.primeraHora)}</b>.` : ''}${d.ava.sinCole ? ' Hoy no tiene cole.' : ''}`; })()} Fichas hoy: <b>${x.fichasHoy || 0}</b> (cada ficha le da 1 estrella, hasta 3 al día).</p>`;
  const esp = d.avaHoy.filter((t) => t.estado === 'esperando');
  h += '<div class="sec-t">Por revisar</div>';
  h += esp.length ? esp.map((t) => `<div class="tarea"><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">Dice que ya está hecha</div></div><button class="mini verde" data-id="${t.id}" onclick="act('aprobarAva',{id:this.dataset.id,ok:true},'Estrella para Ava',()=>sonido('coin'))">Aprobar</button><button class="mini gris" data-id="${t.id}" onclick="act('aprobarAva',{id:this.dataset.id,ok:false},'Vuelve a pendiente')">No</button></div>`).join('') : '<div class="vacio">Nada por revisar ahora.</div>';
    h += tarjetaColeAhora(x);
    h += panelEstrellasAdulto(x);
    h += '</div><div class="col">';
  h += `<div class="sec-t">Mensajes</div><button class="btn" onclick="formMensajeAva()">💌 Mensaje para Ava (Lumi se lo dice)</button>`;
  /* 3.65: el mismo mensaje de Ava a papá y a mamá sale una sola vez: «Ava → Papá y Mamá» */
  const msgs = [], vistos = {};
  (x.mensajes || []).forEach((m) => {
    if (m.de !== 'ava') { msgs.push(m); return; }
    const k = String(m.texto || '').trim() + '|' + String(m.ts || '').slice(0, 16);
    if (vistos[k]) { if (vistos[k].para !== m.para) vistos[k].paraTxt = 'Papá y Mamá'; return; }
    vistos[k] = Object.assign({}, m); msgs.push(vistos[k]);
  });
  msgs.splice(8);
  if (msgs.length) h += '<ul class="lista">' + msgs.map((m) => `<li><span><b>${m.de === 'ava' ? 'Ava → ' + esc(m.paraTxt || quienTxt(m.para)) : esc(quienTxt(m.de)) + ' → Ava'}</b><br>${esc(m.texto)}<br><small class="nota">${esc(m.ts)}${m.para === 'ava' ? (m.leido ? ' · leído' : ' · para el ' + esc(m.fecha)) : ''}</small></span>${m.de === 'ava' ? '<button class="mini gris" onclick="formMensajeAva(true)">Contestar</button>' : ''}</li>`).join('') + '</ul>';

  h += '<div class="sec-t" id="fm-misiones-hoy">Misiones de Ava <button class="mini" onclick="formTarea(\'ava\')">+ Añadir</button></div><details class="det" open><summary>Su día (misiones)</summary><div class="mis-dia">';
  /* 3.55 · Tabla ordenada: hora · misión · estado · editar, todo alineado */
  d.avaHoy.slice().sort(ordenHora).forEach((t) => {
    const est = ({ pendiente: ['sin hacer', 'gris'], esperando: ['por revisar', 'oro'], aprobada: ['★ hecha', 'verde'], caducada: ['no hecha', 'rojo'], saltada: ['quitada', 'gris'] })[t.estado] || [t.estado, 'gris'];
    const edit = t.estado === 'pendiente' && (!t.fecha || t.fecha === d.fecha) && d.misiones350 === true;
    h += `<div class="md-fila"><span class="md-h">${esc(t.hora || '—')}</span><span class="md-n">${esc(t.nombre)}</span><span class="md-e ${est[1]}">${est[0]}</span>${edit ? `<button class="md-b" aria-label="Editar ${esc(t.nombre)}" data-id="${esc(t.id)}" onclick="formMision350(this.dataset.id)"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg></button>` : '<span class="md-b"></span>'}</div>`;
  });
  h += '</div></details>';
    return h + '</div></div>';
  }
  /* 3.40 · Agenda de Ava: extraescolares, apoyo educativo, su acceso y el chat con ellos (el Cole se ha quitado) */
  if (S.avaSec === 'agenda') return h + '<div class="cols"><div class="col"><button class="btn" onclick="verAgendaAva()">📅 Ver la agenda de Ava (hoy y la semana)</button>' + panelMenu(x) + panelActividades(x) + '</div><div class="col">' + (panelEducaAdulto(x) || `<div class="sec-t">🎓 Apoyo educativo</div><div class="panel-j"><p class="nota" style="margin:0 0 8px">¿Va a clases de apoyo o a una academia? Dale acceso a quien se las da: ve por dónde va Ava, os cuenta cada sesión y tenéis un chat para preguntarle cómo va.</p><button class="mini" onclick="formEduca('')">＋ Dar acceso a su profe de apoyo</button></div>`) + '</div></div>';
  if (S.avaSec === 'aprende') {
    h += `<div id="en-directo" class="en-directo">${txtDirecto(x.actividadAva && x.actividadAva.ahora)}</div>`; vigilarDirecto();
    h += `<div class="prueba-ava"><div><b>👀 Ver la pantalla de Ava</b><small>Pruébalo todo como ella: fichas, juegos, Lumi… En modo prueba no cuenta nada ni se guarda.</small></div><button class="btn" onclick="entrarComoAva()">Abrir</button></div>`;
    h += '<div class="cols"><div class="col">' + panelAsignaturas(x) + panelEvaluacion(x) + panelJuegosAdulto(x.juegos) + panelActividadAva(x) + panelMusicaAdulto(x) + panelCancionesAdulto(x) + '</div><div class="col">' + fichasAdultos(x) + `<div class="sec-t">🖨 Fichas en papel</div><div class="panel-j"><p class="nota" style="margin:0 0 8px">Fichas para imprimir según su nivel: contar, sumas, letras, leer, formas, reloj…</p><button class="mini" onclick="imprimirFichas()">🖨 Preparar fichas para imprimir</button></div>`;
  if (d.dibujos.length) {
    h += `<div class="sec-t">Sus dibujos${x.carpetaDibujos ? ` <a class="mini gris" target="_blank" rel="noopener" href="https://drive.google.com/drive/folders/${esc(x.carpetaDibujos)}">Ver todos</a>` : ''}</div><div class="dibujos">`;
    h += d.dibujos.map((y, i) => `<button class="dibujo-btn" onclick="verDibujo(${i})"><img src="${esc(y.url)}" alt="Dibujo de Ava del ${esc(y.fecha)}" loading="lazy"><small>${esc(fechaCorta(y.fecha))}</small></button>`).join('') + '</div>';
  }
    return h + '</div></div>';
  }
  if (S.avaSec === 'familia') {
    h += '<div class="cols"><div class="col">' + panelApoyoAdulto(x) + '</div><div class="col">';
  h += '<div class="sec-t">Cumpleaños y fechas <button class="mini gris" onclick="formCumple()">+ Añadir</button></div>';
  h += (x.cumples || []).length ? '<ul class="lista">' + x.cumples.map((c) => `<li><span>${esc(c.nombre)}${c.relacion ? ' · ' + esc(c.relacion) : ''}<br><small class="nota">${esc(fechaCumple(c.fecha))}</small></span><button class="mas" data-id="${c.id}" onclick="formCumple(this.dataset.id)" aria-label="Editar">⋯</button></li>`).join('') + '</ul>' : '<div class="vacio">Añade el cumple de Ava, el vuestro, los abuelos… Lumi le dirá cuánto falta y le recordará felicitar.</div>';

  h += '<div class="sec-t">Su tienda</div>';
  d.tienda.forEach((p) => {
    const ok = d.ava.saldo >= p.estrellas && (!p.euros || d.caja >= p.euros);
    const ped = (d.ava.pedidos || {})[p.id];
    h += `<div class="tarea${ped ? ' espera' : ''}"><div class="tinfo"><div class="tnom">${emojiPremio(p)} ${esc(p.nombre)}${ped ? '<span class="etq oro">¡Ava lo ha pedido!</span>' : ''}</div><div class="thora">${p.estrellas} estrellas${p.euros ? ' · ' + euros(p.euros) + ' de la caja' : ''}</div></div><button class="mini" ${ok ? '' : 'disabled '}data-id="${p.id}" onclick="canjear(this.dataset.id)">Canjear</button></div>`;
  });

  h += `<div class="sec-t">Tu teléfono para Ava</div><p class="nota">Ava verá un botón de WhatsApp para llamarte o escribirte.</p><div class="fila2"><input class="campo" id="mi-tel" type="tel" inputmode="tel" placeholder="Ej. 600123456" value="${esc(x.miTelefono || '')}"><button class="btn" style="margin-top:8px" onclick="act('telefono',{telefono:$('mi-tel').value},'Teléfono guardado')">Guardar</button></div>`;
    return h + '</div></div>';
  }
  if (S.avaSec === 'salud') return h + panelFichaAva(x);
  h += '<div style="max-width:760px">';
  const gustos = (x.memoria || []).filter((m) => /^(Deseo|Le gusta|No le gusta):/i.test(m.texto));
  const otras = (x.memoria || []).filter((m) => !/^(Deseo|Le gusta|No le gusta):/i.test(m.texto));
  h += '<div class="sec-t">Para conocerla mejor</div>';
  if (x.informe) h += `<div class="informe"><b>La semana de Ava · ${esc(x.informe.fecha)}</b><div>${esc(x.informe.texto).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</div></div>`;
  else h += '<div class="vacio">Cada domingo por la tarde Lumi os prepara un resumen de su semana: qué le ilusiona, cómo se ha sentido, qué le cuesta e ideas para vosotros.</div>';
  if (gustos.length) h += '<ul class="lista">' + gustos.slice(-12).reverse().map((m) => `<li><span>${esc(m.texto)}</span></li>`).join('') + '</ul>';
  if ((x.chat || []).length) h += `<details class="det"><summary>Ver conversaciones (solo si hace falta)</summary><p class="nota">Es el espacio de Ava: lo importante os llega por correo y en el resumen del domingo.</p><div class="chat-adulto">${x.chat.slice(-20).map((c) => `<div class="burbuja ${c.quien === 'ava' ? 'nina' : 'lumi'}"><small>${esc(c.ts.slice(5))}</small> ${esc(c.texto)}</div>`).join('')}</div></details>`;
  return h + '</div>';
}
/* Ajustes del sistema (Lumi, voz, horas de Ava, memoria): fuera del día a día, en el perfil */
function ajustesSistema() {
  const x = S.d.avaExtra || {}, otras = (x.memoria || []).filter((m) => !/^(Deseo|Le gusta|No le gusta):/i.test(m.texto));
  let h = '<h3>⚙️ Ajustes del sistema</h3><p class="nota">Cosas que se tocan muy de vez en cuando.</p>';
  h += `<div class="sec-t">Lumi</div>`;
  h += x.lumiActiva ? '<div class="aviso azul"><b>Lumi está despierta</b>Ava ya puede hablar con ella. Aquí abajo podéis leer lo que hablan.</div>' : '<div class="aviso oro"><b>Lumi todavía no puede chatear</b>Pega aquí la clave de IA para despertarla. Mientras tanto, Lumi saluda y anima con frases propias.</div>';
  if (x.lumiActiva && x.lumiUso) { const u = x.lumiUso; h += `<p class="nota">🦋 <b>Conectada a Claude</b>${u.modelo ? ' (' + esc(u.modelo) + ')' : ''}. ${u.anterior ? 'Hoy todavía no ha hablado; última respuesta el ' + esc(fechaCorta(u.fecha)) + '.' : `Hoy: <b>${u.n}</b> respuestas · última a las ${esc(u.hora || '')} · ${(u.entrada || 0) + (u.salida || 0)} tokens.`} La consola de Claude tarda un rato en mostrar el consumo.</p>`; }
  if (x.lumiActiva && x.lumiError && x.lumiError.msg) h += `<div class="aviso rojo"><b>Lumi no ha podido contestar (${esc(String(x.lumiError.ts || '').slice(5, 16).replace('T', ' '))})</b>${esc(x.lumiError.msg)}</div>`;
  if (x.lumiActiva) h += `<button class="btn sec" onclick="probarLumi()">🦋 Probar Lumi ahora</button>`;
  h += `<div class="fila2"><input class="campo" id="clave-ia" type="password" placeholder="${x.lumiActiva ? 'Clave guardada (escribe para cambiarla)' : 'Clave sk-ant-…'}"><button class="btn" style="margin-top:8px" onclick="guardaClave()">Guardar clave</button></div>`;
  h += `<p class="nota" style="margin-top:12px"><b>📹 Videollamadas con Ava</b> ${x.videoActivo ? '· conectadas ✓ · este mes ' + (x.minutosMes || 0) + ' de 10.000 min gratis' : '· sin conectar'}</p><div class="fila2"><input class="campo" id="clave-video" type="password" placeholder="${x.videoActivo ? 'Clave guardada (escribe para cambiarla)' : 'Clave de Daily (API key)'}"><button class="btn" style="margin-top:8px" onclick="if($('clave-video').value.trim())act('claveVideo',{clave:$('clave-video').value},'Videollamadas conectadas ✓')">Guardar</button></div>`;
  h += `<p class="nota" style="margin-top:12px"><b>Voz natural de Lumi</b> ${x.vozNatural ? '· activada ✓' : '· ahora usa la voz del dispositivo'}</p><div class="fila2"><input class="campo" id="clave-voz" type="password" placeholder="${x.vozNatural ? 'Clave de voz guardada' : 'Clave de Google AIza…'}"><button class="btn" style="margin-top:8px" onclick="act('claveVoz',{clave:$('clave-voz').value},'Voz natural activada')">Guardar voz</button></div><button class="btn sec" onclick="S.d.vozNatural=${x.vozNatural ? 'true' : 'false'};hablar('¡Hola, Ava! Soy Lumi. ¿Qué te apetece hacer hoy?')">🔊 Probar la voz de Lumi</button>`;
  if (x.vozNatural && x.vozUso) { const v = x.vozUso, pc = Math.min(100, Math.round(100 * v.letras / (v.tope || 950000))); h += `<p class="nota">🗣️ <b>Voz natural este mes:</b> ${pc} % de lo gratis (${Number(v.letras).toLocaleString('es-ES')} letras de ${Number(v.tope).toLocaleString('es-ES')}). Al llegar al tope se para sola para que no cueste nada.${v.mal ? ` Ha fallado ${v.mal} ${v.mal === 1 ? 'vez' : 'veces'}${v.error ? ': «' + esc(v.error) + '»' : ''}.` : ''}</p>`; }
  if (x.vozNatural && x.voces) h += `<details class="aj-j"><summary>Elegir otra voz para Lumi (ahora: ${esc(x.vozActual)})</summary><p class="nota">Escúchalas con ▶ y elige la que más os guste.</p><div class="voces">${x.voces.map((v) => `<div class="voz${v === x.vozActual ? ' on' : ''}"><span>${esc(v)}</span><button class="mini gris" onclick="probarVoz('${v}')">▶</button><button class="mini ${v === x.vozActual ? '' : 'gris'}" onclick="act('vozElegir',{voz:'${v}'},'Voz de Lumi cambiada')">${v === x.vozActual ? '✓' : 'Elegir'}</button></div>`).join('')}</div></details>`;
  const ha = x.horasAva || {};
  h += `<details class="aj-j"><summary>Horario de Ava (Lumi se lo recuerda)</summary><div class="fila3 cuatro"><label>Ducha<input class="campo" id="ha-d" type="time" value="${esc(ha.ducha || '20:00')}"></label><label>Cena<input class="campo" id="ha-c" type="time" value="${esc(ha.cena || '20:30')}"></label><label>A dormir<input class="campo" id="ha-s" type="time" value="${esc(ha.dormir || '21:30')}"></label><label>Todo cerrado<input class="campo" id="ha-l" type="time" value="${esc(ha.limite || '22:00')}"></label></div><button class="btn sec" onclick="act('horasAva',{ducha:$('ha-d').value,cena:$('ha-c').value,dormir:$('ha-s').value,limite:$('ha-l').value},'Horario guardado')">Guardar horario</button></details>`;
  if (otras.length) h += '<p class="nota" style="margin-top:12px"><b>Lo que Lumi recuerda de Ava:</b></p><ul class="lista">' + otras.map((m) => `<li><span>${esc(m.texto)}</span><button class="mini gris" data-id="${m.id}" onclick="act('borrarMemoria',{id:this.dataset.id},'Olvidado')">Borrar</button></li>`).join('') + '</ul>';
  h += '<button class="btn sec" onclick="cerrarModal()">Cerrar</button>';
  modal(h);
}
function fechaCumple(f) { const m = /^(\d{4})?-?(\d{2})-(\d{2})$/.exec(f); if (!m) return f; return (+m[3]) + ' de ' + MESES[(+m[2]) - 1] + (m[1] ? ' de ' + m[1] : ''); }
function canjear(id) {
  const p = S.d.tienda.find((x) => x.id === id);
  preguntar('Canjear premio', `<b>${esc(p.nombre)}</b> por ${p.estrellas} estrellas de Ava.`, 'Canjear', () => act('canjearAva', { id }, '¡Premio canjeado!', () => confeti()));
}
function formMensajeAva(hoyMismo) {
  const man = masDias(S.d.fecha, 1);
  modal(`<h3>Mensaje para Ava</h3><p class="nota">Lumi se lo leerá en voz alta cuando abra la tablet ese día.</p><textarea class="campo" id="ma-t" rows="3" placeholder="Ej. ¡Mucha suerte en el cole, campeona! Te quiero mucho."></textarea><label class="lab">Qué día</label><input class="campo" id="ma-f" type="date" value="${hoyMismo ? S.d.fecha : man}"><button class="btn" onclick="guardaMensajeAva()">Guardar mensaje</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaMensajeAva() { const t = $('ma-t').value.trim(); if (!t) return; const f = $('ma-f').value; cerrarModal(); act('mensajeAva', { texto: t, fecha: f }, 'Mensaje guardado para Ava'); }
function formCumple(id) {
  const c = id ? (S.d.avaExtra.cumples || []).find((x) => x.id === id) : {};
  const m = /^(\d{4})?-?(\d{2})-(\d{2})$/.exec(c.fecha || '') || [];
  modal(`<h3>${id ? 'Editar' : 'Añadir'} cumpleaños</h3><label class="lab">Nombre</label><input class="campo" id="cu-n" value="${esc(c.nombre || '')}" placeholder="Ej. Abuela Carmen">
  <label class="lab">Quién es para Ava</label><input class="campo" id="cu-r" value="${esc(c.relacion || '')}" placeholder="Ej. abuela, tío, amiga del cole">
  <div class="fila2"><div><label class="lab">Día</label><input class="campo" id="cu-d" type="number" min="1" max="31" value="${m[3] ? +m[3] : ''}"></div><div><label class="lab">Mes</label><select class="campo" id="cu-m">${MESES.map((x, i) => `<option value="${String(i + 1).padStart(2, '0')}" ${m[2] && +m[2] === i + 1 ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>
  <label class="lab">Año de nacimiento (opcional, para decir cuántos cumple)</label><input class="campo" id="cu-a" type="number" value="${m[1] || ''}" placeholder="Ej. 2020">
  <p class="nota">Para el de Ava, pon de nombre «Ava».</p>
  <button class="btn" data-id="${esc(id || '')}" onclick="guardaCumple(this.dataset.id)">Guardar</button>${id ? `<button class="btn peligro" data-id="${esc(id)}" onclick="cerrarModal();act('borrarCumple',{id:this.dataset.id},'Borrado')">Borrar</button>` : ''}<button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaCumple(id) {
  const n = $('cu-n').value.trim(), dd = String($('cu-d').value).padStart(2, '0'), mm = $('cu-m').value, a = $('cu-a').value.trim();
  if (!n || !+dd) { toast('Pon nombre y día'); return; }
  cerrarModal(); act('cumple', { id, nombre: n, relacion: $('cu-r').value.trim(), fecha: (a ? a + '-' : '') + mm + '-' + dd }, 'Cumpleaños guardado');
}
function probarLumi() { call('probarIA', {}, (r) => { alert(r.ok ? '✅ ' + r.texto : '❌ ' + r.texto); refrescar(); }); }
function guardaClave() { const c = $('clave-ia').value.trim(); if (!c) return; act('claveIA', { clave: c }, 'Clave guardada: Lumi ya puede hablar'); }

/* ----- MÁS ----- */
function tabMas() {
  const d = S.d;
  if (S.mas === 'caja') return volver() + tabCaja();
  if (S.mas === 'notas') return volver() + tabNotas();
  if (S.mas === 'reglas') return volver() + tabReglas();
  const nC = d.cartasRecibidas.length, nN = sinLeerPareja();
  const ir = (t, ico, col, tit, sub, n) => `<button class="pt-cuadro" onclick="irTab('${t}')"><span class="pt-ct"><b>${tit}${n ? ` <span class="punto-r">${n}</span>` : ''}</b><small>${sub}</small></span><span class="pt-ico ${col}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ico}</svg></span></button>`;
  return `<h2 class="mas-tit">Más</h2><div class="pt-cuadros" style="margin-bottom:16px">${ir('cartas', '<rect x="4" y="6" width="11" height="14" rx="2"/><path d="M9 3h9a2 2 0 0 1 2 2v12"/>', 'morado', 'Cartas', nC ? 'Tienes ' + nC + ' por rascar' : 'Juega y canjea', nC)}${ir('dinero', FM_ICO.dinero, 'verde', 'Dinero', 'Caja: ' + euros(d.caja), 0)}${ir('nos', '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>', 'rosa', 'Nosotros', nN ? nN + ' sin leer' : 'Chat y planes', nN)}</div>
  <button class="btn sec" onclick="S.mas='caja';render()">Caja del juego · ${euros(d.caja)}</button>
  <button class="btn sec" onclick="S.mas='notas';render()">Notas${d.notas.length ? ' (' + d.notas.length + ')' : ''}</button>
  <button class="btn sec" onclick="perfil()">Mi perfil: foto, color y PIN</button>
  <button class="btn sec" onclick="S.mas='reglas';render()">Cómo se juega</button>
  <button class="btn sec" onclick="salir()">Cambiar de usuario</button>
  <p class="nota" style="text-align:center;margin-top:20px">Familia Mariposa · App ${VERSION_APP} · Servidor ${esc(d.version || '?')}</p>`;
}
/* ================= LISTAS 3.14: compra, Ava, lo de cada uno y notas ================= */
const SEC_EMO = { 'Fruta y verdura': '🥦', 'Carne y pescado': '🍗', 'Lácteos y huevos': '🥛', 'Panadería': '🥖', 'Despensa': '🥫', 'Congelados': '🧊', 'Bebidas': '🧃', 'Limpieza y hogar': '🧽', 'Higiene': '🧴', 'Para Ava': '🧒', 'Otros': '📦', 'Ropa': '👕', 'Calzado': '👟', 'Cole': '🎒', 'Juguetes y deseos': '🧸', 'Me falta': '📌', 'Me gustaría': '✨' };
function tabListas() {
  const d = S.d, L = d.listas; S.lis = S.lis || 'compra';
  if (!L) return '<div class="vacio">Actualiza el servidor para usar las listas.</div>';
  const cuenta = (l) => L.items.filter((x) => x.lista === l && x.estado === 'falta').length;
  const pest = [['compra', '🛒 Compra', cuenta('compra')], ['ava', '👧 Ava', cuenta('ava')], [d.yo.id, '🙋 Lo mío', cuenta(d.yo.id)], [d.otro.id, '🎁 ' + d.otro.nombre, cuenta(d.otro.id)], ['notas', '📝 Notas', L.notas.length]];
  let h = `<div class="lis"><div class="lis-tabs">${pest.map((p) => `<button class="${S.lis === p[0] ? 'on' : ''}" data-l="${esc(p[0])}" onclick="S.lis=this.dataset.l;render()">${esc(p[1])}${p[2] ? `<span>${p[2]}</span>` : ''}</button>`).join('')}</div>`;
  if (S.lis === 'notas') return h + lisNotas(L) + '</div>';
  const esOtro = S.lis === d.otro.id;
  if (!esOtro) h += `<div class="lis-add"><input class="campo" id="li-t" placeholder="${S.lis === 'compra' ? '¿Qué falta? Ej. leche' : S.lis === 'ava' ? '¿Qué le falta a Ava? Ej. leotardos' : '¿Qué te falta o te gustaría?'}" onkeydown="if(event.key==='Enter')anadeItem()"><button class="lis-imp${S.liImp ? ' on' : ''}" onclick="S.liImp=!S.liImp;this.classList.toggle('on')" aria-label="Importante">❗</button><button class="lis-mic mic" onclick="vozLista()" aria-label="Dictar">🎤</button><button class="dbtn prim" onclick="anadeItem()">Añadir</button></div>`;
  if (S.lis === 'compra') {
    const c = L.comprando;
    h += c ? `<div class="lis-compr"><b>🛒 ${c.quien === d.yo.id ? 'Estás comprando' : esc(c.nombre) + ' está comprando'}${c.donde ? ' en ' + esc(c.donde) : ''}</b><span>desde las ${esc(c.hora)}</span>${c.quien === d.yo.id ? '<button class="dbtn prim" onclick="formFinCompra()">He terminado</button>' : ''}</div>`
      : `<button class="lis-voy" onclick="formVoyCompra()">🛒 Voy a comprar<small>Le avisa a ${esc(d.otro.nombre)} para que apunte lo que falte</small></button>`;
  }
  if (S.lis === 'ava') h += tarjetaTallas('ava', 'Tallas de Ava');
  if (S.lis === d.yo.id) h += tarjetaTallas(d.yo.id, 'Tus tallas');
  if (esOtro) h += `<p class="nota">Lo que ${esc(d.otro.nombre)} necesita o le gustaría. Si le vas a regalar algo, toca 🎁: ${esc(d.otro.nombre)} no lo verá.</p>` + tarjetaTallas(d.otro.id, 'Tallas de ' + d.otro.nombre, true);
  const falta = L.items.filter((x) => x.lista === S.lis && x.estado === 'falta'), secs = L.secciones[S.lis === 'compra' || S.lis === 'ava' ? S.lis : 'persona'];
  if (!falta.length) h += `<div class="vacio">${S.lis === 'compra' ? '¡No falta nada! 🎉' : 'Nada apuntado todavía.'}</div>`;
  const imp = falta.filter((x) => x.importante);
  if (imp.length && S.lis !== d.otro.id) h += `<div class="lis-sec imp">❗ Importante</div>` + imp.map((x) => filaItem(x, esOtro)).join('');
  secs.concat(['Otros']).filter((v, i, a) => a.indexOf(v) === i).forEach((sec) => {
    const l = falta.filter((x) => (x.seccion || 'Otros') === sec && !(x.importante && S.lis !== d.otro.id)); if (!l.length) return;
    h += `<div class="lis-sec">${SEC_EMO[sec] || '•'} ${esc(sec)}</div>` + l.map((x) => filaItem(x, esOtro)).join('');
  });
  const raros = falta.filter((x) => secs.indexOf(x.seccion) < 0 && x.seccion !== 'Otros' && !(x.importante && S.lis !== d.otro.id));
  if (raros.length) h += `<div class="lis-sec">📦 Otros</div>` + raros.map((x) => filaItem(x, esOtro)).join('');
  if (S.lis === 'compra' && L.habituales.length) {
    const ya = falta.map((x) => x.id);
    const hab = L.habituales.filter((x) => ya.indexOf(x.id) < 0);
    if (hab.length) h += `<div class="lis-sec">⭐ Lo de siempre <small>toca para volver a añadir</small></div><div class="lis-hab">${hab.map((x) => `<button data-t="${esc(x.texto)}" onclick="act('item',{lista:'compra',texto:this.dataset.t},'Añadido')">${x.fotoMini ? `<img src="${esc(x.fotoMini)}" alt="">` : ''}${esc(x.texto)}</button>`).join('')}</div>`;
  }
  const hechos = L.items.filter((x) => x.lista === S.lis && x.estado === 'comprado').sort((a, b) => (a.fechaHecho < b.fechaHecho ? 1 : -1));
  if (hechos.length && !esOtro) h += `<details class="lis-hechos"><summary>${S.lis === 'compra' ? 'Comprado' : 'Ya lo tenemos'} estos días (${hechos.length})</summary>${hechos.map((x) => `<div class="li hecho"><button class="li-ck on" data-id="${x.id}" onclick="act('marcarItem',{id:this.dataset.id,hecho:false},'Vuelve a la lista')">✓</button><span class="li-t"><b>${esc(x.texto)}</b><small>${esc(quienTxt(x.por))} · ${esc(String(x.fechaHecho).slice(5, 16))}</small></span></div>`).join('')}</details>`;
  return h + '</div>';
}
function filaItem(x, esOtro) {
  const d = S.d, det = [x.cantidad, x.talla ? 'talla ' + x.talla : '', x.precio ? x.precio + ' €' : '', x.nota].filter(Boolean).map(esc);
  if (!esOtro && x.autor && x.autor !== d.yo.id && (x.lista === 'compra' || x.lista === 'ava')) det.push('apuntó ' + esc(quienTxt(x.autor)));
  if (x.privado) det.push('🔒 solo tú');
  const res = esOtro && x.reservado ? (x.reservado === d.yo.id ? '<span class="etq verde">🎁 se lo regalas tú</span>' : '') : '';
  return `<div class="li${x.importante ? ' imp' : ''}">${esOtro ? `<button class="li-ck regalo${x.reservado === d.yo.id ? ' on' : ''}" data-id="${x.id}" onclick="act('reservarItem',{id:this.dataset.id},'Hecho: no lo verá')" aria-label="Se lo regalo yo">🎁</button>` : `<button class="li-ck" data-id="${x.id}" onclick="marcaItem(this)" aria-label="Ya está"></button>`}
  ${x.fotoMini ? `<button class="li-foto" data-id="${x.id}" onclick="verItem(this.dataset.id)"><img src="${esc(x.fotoMini)}" alt=""></button>` : ''}
  <button class="li-t" data-id="${x.id}" onclick="verItem(this.dataset.id)"><b>${esc(x.texto)}${x.importante ? ' <span class="etq rojo">importante</span>' : ''}</b>${det.length || res ? `<small>${det.join(' · ')}${res}</small>` : ''}</button>
  ${x.enlace ? `<a class="li-link" href="${esc(x.enlace)}" target="_blank" rel="noopener" aria-label="Ver enlace">🔗</a>` : ''}
  ${esOtro ? '' : `<button class="mas" data-id="${x.id}" onclick="formItem(this.dataset.id)" aria-label="Editar">⋯</button>`}</div>`;
}
function marcaItem(b) { b.classList.add('on'); b.textContent = '✓'; sonido('pop'); const id = b.dataset.id; setTimeout(() => act('marcarItem', { id, hecho: true }, S.lis === 'compra' ? '✓ Comprado' : '✓ Hecho'), 250); }
function anadeItem() {
  const t = $('li-t').value.trim(); if (!t) { toast('Escribe qué falta'); return; }
  const p = { lista: S.lis, texto: t, importante: !!S.liImp }; S.liImp = false;
  act('item', p, p.importante ? '❗ Añadido como importante' : 'Añadido', () => { const i = $('li-t'); if (i) i.focus(); });
}
function vozLista() {
  dictar('li-t', (t) => { $('li-t').value = ''; call('listaVoz', { texto: t, lista: S.lis }, (r) => { const hv = r.hechoVoz || []; delete r.hechoVoz; S.d = r; render(); toast(hv.length ? '✓ ' + hv.join(', ') : 'No he entendido qué apuntar'); }); });
}
function verItem(id) {
  const x = S.d.listas.items.find((i) => i.id === id); if (!x) return;
  modal(`<h3>${esc(x.texto)}</h3>${x.foto ? `<img class="li-grande" src="${esc(x.foto)}" alt="">` : ''}<p class="nota">${[x.cantidad, x.talla ? 'Talla ' + x.talla : '', x.precio ? x.precio + ' €' : ''].filter(Boolean).map(esc).join(' · ')}</p>${x.nota ? `<p>${esc(x.nota)}</p>` : ''}
  ${x.enlace ? `<a class="btn" href="${esc(x.enlace)}" target="_blank" rel="noopener">🔗 Ver enlace</a>` : ''}${x.lista === S.d.otro.id ? '' : `<button class="btn sec" data-id="${x.id}" onclick="formItem(this.dataset.id)">✏️ Editar o poner foto</button>`}<button class="btn sec" onclick="cerrarModal()">Cerrar</button>`);
}
function formItem(id) {
  const x = S.d.listas.items.find((i) => i.id === id); if (!x) return;
  const secs = S.d.listas.secciones[x.lista === 'compra' || x.lista === 'ava' ? x.lista : 'persona'], pers = x.lista !== 'compra' && x.lista !== 'ava';
  modal(`<h3>Editar</h3><label class="lab">Qué es</label><input class="campo" id="it-t" value="${esc(x.texto)}">
  <div class="fila2"><div><label class="lab">Cantidad</label><input class="campo" id="it-c" value="${esc(x.cantidad || '')}" placeholder="2 bricks, 1 kg…"></div><div><label class="lab">${x.lista === 'compra' ? 'Precio aprox. (€)' : 'Talla'}</label><input class="campo" id="it-x" value="${esc(x.lista === 'compra' ? x.precio || '' : x.talla || '')}"></div></div>
  <label class="lab">Sección</label><select class="campo" id="it-s">${secs.map((s) => `<option ${s === x.seccion ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
  <label class="lab">Marca, cuál exactamente, dónde…</label><input class="campo" id="it-n" value="${esc(x.nota || '')}" placeholder="Ej. la Central Lechera semidesnatada">
  <label class="lab">Enlace (tienda, web…)</label><input class="campo" id="it-e" value="${esc(x.enlace || '')}" placeholder="https://…" inputmode="url">
  <label class="lab">Foto</label><div class="fila2">${x.fotoMini ? `<img src="${esc(x.fotoMini)}" class="li-mini" alt="">` : ''}<label class="btn sec" style="margin:0">📷 ${x.foto ? 'Cambiar foto' : 'Hacer o elegir foto'}<input type="file" accept="image/*" style="display:none" data-id="${x.id}" onchange="subeFotoItem(this)"></label></div>
  <label class="chk"><input type="checkbox" id="it-i" ${x.importante ? 'checked' : ''}> ❗ Importante</label>${pers ? `<label class="chk"><input type="checkbox" id="it-p" ${x.privado ? 'checked' : ''}> 🔒 Solo para mí (${esc(S.d.otro.nombre)} no lo ve)</label>` : ''}
  <button class="btn" data-id="${x.id}" onclick="guardaItem(this.dataset.id)">Guardar</button><button class="btn peligro" data-id="${x.id}" onclick="cerrarModal();act('borrarItem',{id:this.dataset.id},'Borrado')">Borrar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaItem(id) {
  const x = S.d.listas.items.find((i) => i.id === id), p = { id, texto: $('it-t').value.trim(), cantidad: $('it-c').value, seccion: $('it-s').value, nota: $('it-n').value, enlace: $('it-e').value.trim(), importante: $('it-i').checked };
  if (x.lista === 'compra') p.precio = $('it-x').value; else p.talla = $('it-x').value;
  if ($('it-p')) p.privado = $('it-p').checked;
  cerrarModal(); act('item', p, '✓ Guardado');
}
async function subeFotoItem(inp) {
  const f = inp.files[0], id = inp.dataset.id; if (!f) return;
  cerrarModal(); toast('Subiendo la foto…');
  try { const img = await comprimirA(f, 1000); act('fotoItem', { id, data: img }, '📷 Foto guardada'); } catch (e) { toast('No he podido abrir la foto'); }
}
function comprimirA(file, max) {
  return new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.82)); }; im.onerror = ko; im.src = r.result; }; r.onerror = ko; r.readAsDataURL(file); });
}
function tarjetaTallas(quien, titulo, soloVer) {
  const t = (S.d.listas.tallas || {})[quien] || {}, txt = [t.ropa ? 'Ropa ' + t.ropa : '', t.pantalon ? 'Pantalón ' + t.pantalon : '', t.pie ? 'Pie ' + t.pie : '', t.nota].filter(Boolean).map(esc).join(' · ');
  if (soloVer && !txt) return '';
  return `<div class="lis-tallas"><span>📏 <b>${esc(titulo)}:</b> ${txt || '<i>sin poner</i>'}</span>${soloVer ? '' : `<button class="mini gris" data-q="${esc(quien)}" onclick="formTallas(this.dataset.q)">Cambiar</button>`}</div>`;
}
function formTallas(q) {
  const t = (S.d.listas.tallas || {})[q] || {};
  modal(`<h3>Tallas${q === 'ava' ? ' de Ava' : ''}</h3><div class="fila2"><div><label class="lab">Ropa / camiseta</label><input class="campo" id="ta-r" value="${esc(t.ropa || '')}" placeholder="${q === 'ava' ? '6-7 años' : 'M'}"></div><div><label class="lab">Pantalón</label><input class="campo" id="ta-p" value="${esc(t.pantalon || '')}"></div></div><label class="lab">Pie</label><input class="campo" id="ta-z" value="${esc(t.pie || '')}" placeholder="${q === 'ava' ? '29' : '42'}"><label class="lab">Nota</label><input class="campo" id="ta-n" value="${esc(t.nota || '')}" placeholder="Ej. le está quedando pequeño el abrigo"><button class="btn" data-q="${esc(q)}" onclick="cerrarModal();act('tallas',{quien:this.dataset.q,tallas:{ropa:$('ta-r').value,pantalon:$('ta-p').value,pie:$('ta-z').value,nota:$('ta-n').value}},'✓ Tallas guardadas')">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function formVoyCompra() {
  modal(`<h3>🛒 Voy a comprar</h3><p class="nota">Le llega un aviso a ${esc(S.d.otro.nombre)} para que apunte lo que falte.</p><label class="lab">¿Dónde? (opcional)</label><input class="campo" id="vc-d" placeholder="Mercadona, Lidl…"><button class="btn" onclick="cerrarModal();act('voyCompra',{donde:$('vc-d').value},'Aviso enviado. ¡Buena compra!')">Avisar y abrir la lista</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function formFinCompra() {
  const c = S.d.listas.comprando || {}, mias = (S.d.dinero && S.d.dinero.bancos || []).filter((b) => b.quien === S.d.yo.id || b.tipo === 'comun');
  modal(`<h3>¿Cuánto ha costado?</h3><p class="nota">Se apunta en Dinero como gasto común de Súper y comida. Si no lo sabes, déjalo vacío.</p><input class="campo num" id="fc-i" inputmode="decimal" placeholder="0,00 €">${mias.length ? `<label class="lab">Pagado desde</label><select class="campo" id="fc-b">${mias.map((b) => `<option value="${b.id}">${esc(b.nombre)}</option>`).join('')}</select>` : ''}<button class="btn" data-d="${esc(c.donde || '')}" onclick="cerrarModal();act('finCompra',{importe:numES($('fc-i').value),donde:this.dataset.d,banco:$('fc-b')?$('fc-b').value:''},'✓ Compra terminada')">Terminar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function lisNotas(L) {
  const d = S.d;
  let h = `<div class="lis-add"><input class="campo" id="no-t" placeholder="Escribe una nota…" onkeydown="if(event.key==='Enter')anadeNota()"><button class="lis-mic mic" onclick="dictar('no-t')" aria-label="Dictar">🎤</button><button class="dbtn prim" onclick="anadeNota()">Guardar</button></div>
  <div class="segm" id="no-p" style="margin-bottom:10px"><button data-v="comun" class="${S.notaPriv ? '' : 'on'}" onclick="segm(this);S.notaPriv=false">👨‍👩‍👧 Para los dos</button><button data-v="yo" class="${S.notaPriv ? 'on' : ''}" onclick="segm(this);S.notaPriv=true">🔒 Solo para mí</button></div>`;
  [['Comunes', L.notas.filter((n) => !n.privada)], ['Solo mías', L.notas.filter((n) => n.privada)]].forEach(([t, l]) => {
    if (!l.length) return;
    h += `<div class="lis-sec">${t === 'Comunes' ? '👨‍👩‍👧' : '🔒'} ${t}</div>` + l.map((n) => `<div class="li"><button class="li-ck" data-id="${n.id}" onclick="act('notaHecha',{id:this.dataset.id},'Hecho')" aria-label="Hecho"></button><span class="li-t"><b>${esc(n.texto)}</b><small>${esc(quienTxt(n.autor))} · ${esc(String(n.ts).slice(5))}</small></span></div>`).join('');
  });
  if (!L.notas.length) h += '<div class="vacio">No hay notas.</div>';
  return h;
}
function anadeNota() { const t = $('no-t').value.trim(); if (!t) return; act('nota', { texto: t, para: S.notaPriv ? 'yo' : 'comun' }, 'Nota guardada'); }

/* ================= DINERO 3.13: cuentas reales, saldo que cuadra con el banco, autónomo aparte ================= */
const COL_P = { enrique: '#8E2A4B', maria: '#3E9A5A', comun: '#3F5BD9' };
function nomP(id) { return id === 'comun' ? 'Común' : (S.d.yo.id === id ? 'Tú' : nombreDe(id)); }
function mesMas(m, n) { const [y, mm] = m.split('-').map(Number), d = new Date(y, mm - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function eur0(n) { return (Math.round(n || 0)).toLocaleString('es-ES') + ' €'; }
function eur(n) { return n === null || n === undefined ? '—' : (Number(n) || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; }
function numES(v) { let s = String(v ?? '').replace(/[€\s]/g, ''); if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(',', '.'); const n = parseFloat(s); return isNaN(n) ? 0 : n; }
function misBancos(incluirComun) { const x = S.d.dinero; return (x.bancos || []).filter((b) => b.quien === S.d.yo.id || (incluirComun && b.tipo === 'comun')); }
function bancoTxt(id) { const b = (S.d.dinero.bancos || []).find((x) => x.id === id); return b ? b.nombre : ''; }
function tabDinero() {
  const d = S.d, x = d.dinero; S.din = S.din || 'resumen';
  let h = `<div class="din"><div class="segm din-tabs">${[['resumen', 'Resumen'], ['cuentas', 'Cuentas'], ['movs', 'Movimientos'], ['fijos', 'Fijos'], ['asesor', 'Asesor'], ['ahorro', 'Ahorro'], ['caja', 'Caja']].map((t) => `<button class="${S.din === t[0] ? 'on' : ''}" onclick="S.din='${t[0]}';render()">${t[1]}</button>`).join('')}</div>`;
  if (!x) return h + '<div class="vacio" style="margin-top:12px">Actualiza el servidor para usar las cuentas.</div></div>';
  if (S.din === 'caja') return h + tabCaja() + '</div>';
  const esAct = x.mes === x.mesActual;
  h += `<div class="din-top"><div class="din-mes"><button class="din-fl" onclick="act('dinMes',{mes:'${mesMas(x.mes, -1)}'})" aria-label="Mes anterior">‹</button><b>${esc(nombreMes(x.mes))}</b><button class="din-fl" ${esAct ? 'disabled' : ''} onclick="act('dinMes',{mes:'${mesMas(x.mes, 1) === x.mesActual ? '' : mesMas(x.mes, 1)}'})" aria-label="Mes siguiente">›</button></div>
  <div class="din-acc"><button class="dbtn" onclick="formCuenta('gasto')">+ Gasto</button><button class="dbtn" onclick="formCuenta('ingreso')">+ Ingreso</button><button class="dbtn" onclick="formCuenta('aporte')">+ Al bote</button><button class="dbtn" onclick="formCuenta('traspaso')">⇄ Traspaso</button><button class="dbtn prim" onclick="subirExtracto()">📷 Leer captura del banco</button></div></div>`;
  if (S.din === 'movs') return h + dinMovs(x) + '</div>';
  if (S.din === 'ahorro') return h + dinAhorro(x) + '</div>';
  if (S.din === 'cuentas') return h + dinCuentas(x) + '</div>';
  if (S.din === 'fijos') return h + dinFijos(x) + '</div>';
  if (S.din === 'asesor') return h + dinAsesor(x) + '</div>';
  return h + dinResumen(x) + '</div>';
}
function filaN(t, v, cls, signo) { return `<div class="per-f${cls ? ' ' + cls : ''}"><span>${t}</span><b class="num">${signo || ''}${eur(v)}</b></div>`; }
function dinResumen(x) {
  const d = S.d, yo = d.yo.id;
  let h = '';
  const sinConf = (x.bancos || []).filter((b) => !b.configurada && (b.quien === yo || b.tipo === 'comun'));
  if (sinConf.length) h += `<div class="din-alert"><div><b>Pon el saldo de hoy de tus cuentas</b><span>Así la app sabe cuánto dinero tenéis de verdad y lo puede cuadrar con el banco: ${sinConf.map((b) => esc(b.nombre)).join(', ')}.</span></div><div class="din-alert-b"><button class="dbtn prim" onclick="S.din='cuentas';render()">Ponerlo ahora</button></div></div>`;
  if (!x.revisadaSemana) h += `<div class="din-alert"><div><b>Revisión semanal pendiente</b><span>${x.diasSinGastos !== null && x.diasSinGastos >= 7 ? `Hace ${x.diasSinGastos} días que no apuntas gastos. ` : ''}Sube la captura del banco o confirma que está todo. Si lo llevas al día todo el mes: +${x.bono} monedas.</span></div><div class="din-alert-b"><button class="dbtn prim" onclick="act('revision',{respuesta:'al dia'},'Semana revisada')">Está todo</button><button class="dbtn" onclick="subirExtracto()">Leer captura</button></div></div>`;
  const ing = x.personas.reduce((a, p) => a + p.ingresos, 0), gp = x.personas.reduce((a, p) => a + p.personal, 0), gc = x.bote.gastado, gas = gp + gc;
  const hist = x.historico || [], prev = hist.slice(0, -1).filter((m) => m.gastos > 0), media = prev.length ? prev.slice(-3).reduce((a, m) => a + m.gastos, 0) / Math.min(3, prev.length) : 0;
  const fam = x.familia || {};
  h += `<div class="kpis"><div class="kpi"><small>Empezasteis el mes con</small><b class="num">${eur(fam.inicioMes)}</b></div><div class="kpi"><small>Ingresos del mes</small><b class="num pos">+${eur(ing)}</b></div><div class="kpi"><small>Gastos del mes</small><b class="num neg">−${eur(gas)}</b>${media ? `<em class="${gas > media ? 'mal' : 'bien'}">${gas > media ? '▲' : '▼'} media 3 meses ${eur0(media)}</em>` : ''}</div><div class="kpi"><small>${x.mes === x.mesActual ? 'Tenéis ahora' : 'Acabasteis con'}</small><b class="num">${eur(x.mes === x.mesActual ? fam.ahora : fam.finMes)}</b>${fam.inicioMes !== null && fam.finMes !== null ? `<em class="${fam.finMes - fam.inicioMes < 0 ? 'mal' : 'bien'}">${fam.finMes - fam.inicioMes < 0 ? '▼' : '▲'} ${eur(fam.finMes - fam.inicioMes)} este mes</em>` : ''}</div></div>`;
  if (fam.inicioMes === null) h += '<p class="nota" style="margin:-4px 0 12px">El saldo real sale cuando pongáis el saldo de hoy de cada cuenta (pestaña Cuentas). El dinero de la empresa y lo de Hacienda no cuentan aquí.</p>';
  // por persona: de lo que cobra a lo que le queda
  h += '<div class="din-grid">';
  x.personas.forEach((p) => {
    h += `<div class="din-card per" style="--c:${COL_P[p.id] || '#555'}"><div class="din-h">${esc(p.id === yo ? 'Tú' : p.nombre)}</div>
    ${filaN('Cobrado este mes', p.ingresos, '', '+')}${filaN('Al bote común', p.aportado, '', '−')}${p.juego ? filaN('Caja del juego', p.juego, '', '−') : ''}${filaN('Gastos personales', p.personal, '', '−')}${p.ahorrado ? filaN('Ahorro', p.ahorrado, '', '−') : ''}
    <div class="per-f tot"><span>Le queda este mes</span><b class="num ${p.disponible < 0 ? 'neg' : 'pos'}">${eur(p.disponible)}</b></div>
    ${p.comunPagado ? `<div class="per-f peq"><span>Gastos comunes que ha pagado de su cuenta</span><b class="num">${eur(p.comunPagado)}</b></div>` : ''}
    <div class="per-f real"><span>Dinero real ahora${p.id === 'enrique' && x.empresa && x.empresa.saldo ? ' (sin lo de la empresa)' : ''}</span><b class="num">${p.dineroReal === null ? '<small>pon el saldo</small>' : eur(p.dineroReal)}</b></div></div>`;
  });
  h += '</div>';
  // empresa (solo si hay cuenta mixta)
  const e = x.empresa;
  if (e && (x.bancos || []).some((b) => b.tipo === 'mixta')) {
    const t = e.trimestre, q = Math.floor((+t.desde.slice(5, 7) - 1) / 3) + 1;
    h += `<div class="din-card emp"><div class="din-h">💼 Efecto Mariposa (autónomo)</div><div class="din-grid3">
      <div><small>Dinero de la empresa en tu cuenta</small><b class="num">${eur(e.saldo)}</b></div>
      <div><small>Para Hacienda del ${q}º trimestre (aprox.)</small><b class="num neg">${eur(t.reserva - t.pagado)}</b></div>
      <div><small>Libre de la empresa</small><b class="num ${e.libre < 0 ? 'neg' : 'pos'}">${eur(e.libre)}</b></div></div>
      <div class="din-sub">Este mes: cobros <b class="num">${eur(e.mes.ingresos)}</b> · gastos <b class="num">${eur(e.mes.gastos)}</b> · te has pasado a lo personal <b class="num">${eur(e.mes.sueldo)}</b>. Trimestre: IVA ${eur(t.iva)} + IRPF ${eur(t.irpf)}${t.pagado ? ' − ya pagado ' + eur(t.pagado) : ''}.</div>
      <div class="din-alert-b" style="margin-top:10px"><button class="dbtn prim" onclick="formCuenta('sueldo')">Pasarme dinero a lo personal</button></div>
      <p class="nota" style="margin:8px 0 0">Es una estimación con IVA ${t.pctIva}% e IRPF ${t.pctIrpf}%. Confírmalo con tu gestor.</p></div>`;
  }
  // reparto del gasto + bote
  const partes = [['comun', gc]].concat(x.personas.map((p) => [p.id, p.personal])).filter((p) => p[1] > 0);
  h += `<div class="din-card"><div class="din-h">¿Quién gasta qué?</div>`;
  h += gas > 0 ? `<div class="stack">${partes.map((p) => `<i style="width:${p[1] / gas * 100}%;background:${COL_P[p[0]] || '#888'}" title="${esc(nomP(p[0]))}"></i>`).join('')}</div><div class="leyenda">${partes.map((p) => `<span><i style="background:${COL_P[p[0]] || '#888'}"></i>${esc(nomP(p[0]))} <b class="num">${eur(p[1])}</b> · ${Math.round(p[1] / gas * 100)}%</span>`).join('')}</div>` : '<p class="nota">Todavía no hay gastos este mes.</p>';
  h += `<div class="din-sub">Bote común este mes: puesto <b class="num">${eur(x.bote.aportado)}</b> · gastado <b class="num">${eur(x.bote.gastado)}</b> · sobra <b class="num ${x.bote.queda < 0 ? 'neg' : 'pos'}">${eur(x.bote.queda)}</b>${x.bote.saldo !== null && x.bote.saldo !== undefined ? ` · en la cuenta común hay <b class="num">${eur(x.bote.saldo)}</b>` : ''}</div></div>`;
  // categorías
  const pc = x.porCategoria || [], maxC = Math.max(1, ...pc.map((c) => c.total));
  h += `<div class="din-card"><div class="din-h">¿En qué se va el dinero?</div>`;
  h += pc.length ? pc.map((c) => { const pres = (x.presupuestos || []).find((p) => p.categoria === c.categoria) || {}; return `<button class="catb" data-c="${esc(c.categoria)}" data-m="${pres.mensual || ''}" onclick="formPresupuesto(this.dataset.c,this.dataset.m)"><span class="catb-n">${esc(c.categoria)}</span><span class="catb-bar"><span class="stack fino" style="width:${c.total / maxC * 100}%">${Object.keys(c.partes).map((k) => `<i style="width:${c.partes[k] / c.total * 100}%;background:${COL_P[k] || '#888'}"></i>`).join('')}</span></span><span class="catb-v num">${eur(c.total)}${pres.mensual ? `<small class="${c.total > pres.mensual ? 'neg' : ''}"> / ${eur0(pres.mensual)}</small>` : ''}</span></button>`; }).join('') : '<p class="nota">Sin gastos todavía.</p>';
  h += '<p class="nota" style="margin:8px 0 0">Toca una categoría para ponerle un presupuesto al mes.</p></div>';
  h += dinHistorico(hist);
  return h;
}
/* Gráfica de 6 meses con el valor encima de cada barra y la línea del máximo */
function dinHistorico(hist) {
  const maxH = Math.max(1, ...hist.map((m) => Math.max(m.ingresos, m.gastos)));
  const tope = (() => { const p = Math.pow(10, Math.floor(Math.log10(maxH))), k = [1, 2, 2.5, 5, 10].find((z) => z * p >= maxH); return k * p; })();
  const k = (v) => `${Math.max(0, v / tope * 100)}%`, corto = (v) => v >= 1000 ? (v / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + 'k' : Math.round(v) + '';
  let h = `<div class="din-card"><div class="din-h">Últimos 6 meses</div><div class="hist2"><div class="hist2-ej"><span>${eur0(tope)}</span><span>${eur0(tope / 2)}</span><span>0 €</span></div><div class="hist2-z"><i class="lin" style="bottom:calc(18px + (100% - 18px))"></i><i class="lin" style="bottom:calc(18px + (100% - 18px) * .5)"></i>`;
  h += hist.map((m) => `<div class="hist-c"><div class="hist-b"><i class="ing" style="height:${k(m.ingresos)}"><em>${m.ingresos ? corto(m.ingresos) : ''}</em></i><i class="gas" style="height:${k(m.gastos)}"><em>${m.gastos ? corto(m.gastos) : ''}</em></i></div><small>${MESES[+m.mes.slice(5) - 1].slice(0, 3)}</small></div>`).join('');
  h += `</div></div><div class="leyenda"><span><i style="background:#2F7A3E"></i>Ingresos</span><span><i style="background:#C0563A"></i>Gastos</span></div>`;
  const conSaldo = hist.filter((m) => m.saldo !== null && m.saldo !== undefined);
  if (conSaldo.length) h += `<table class="tnum"><thead><tr><th>Mes</th><th>Ingresos</th><th>Gastos</th><th>Saldo final</th></tr></thead><tbody>${hist.filter((m) => m.ingresos || m.gastos).map((m) => `<tr><td>${esc(nombreMes(m.mes))}</td><td class="pos">${eur(m.ingresos)}</td><td class="neg">${eur(m.gastos)}</td><td>${m.saldo === null ? '—' : eur(m.saldo)}</td></tr>`).join('')}</tbody></table>`;
  return h + '</div>';
}
function dinCuentas(x) {
  const yo = S.d.yo.id;
  let h = `<p class="nota">Pon el saldo que ves hoy en la app de cada banco. Desde ahí la app suma y resta lo que apuntéis. Cada semana, con <b>Cuadrar</b>, compruebas que coincide con el banco.</p>`;
  ['enrique', 'maria', 'comun'].forEach((q) => {
    const l = (x.bancos || []).filter((b) => b.quien === q); if (!l.length) return;
    h += `<div class="din-h" style="margin:14px 0 6px">${q === 'comun' ? 'Común' : esc(q === yo ? 'Tus cuentas' : nombreDe(q))}</div>`;
    l.forEach((b) => {
      const mia = b.quien === yo || b.tipo === 'comun';
      h += `<div class="din-card banco" style="border-left:4px solid ${COL_P[b.quien] || '#888'}"><div class="banco-l1"><div><b>${esc(b.nombre)}</b><small>${esc(b.tipoTxt)}${b.configurada && b.diasCuadre !== null ? ` · ${b.diasCuadre === 0 ? 'cuadrada hoy' : 'cuadrada hace ' + b.diasCuadre + ' días'}` : ''}</small></div><b class="num grande">${b.configurada ? eur(b.saldo) : '<small>sin saldo</small>'}</b></div>`;
      if (b.tipo === 'mixta' && b.configurada) h += `<div class="banco-split"><span>Tuyo: <b class="num">${eur(b.personal)}</b></span><span>Empresa: <b class="num">${eur(b.empresa)}</b></span></div>`;
      if (mia) h += `<div class="din-alert-b" style="margin-top:8px">${b.configurada ? `<button class="dbtn prim" data-id="${b.id}" onclick="formCuadrar(this.dataset.id)">Cuadrar con el banco</button>` : `<button class="dbtn prim" data-id="${b.id}" onclick="formBanco(this.dataset.id)">Poner saldo de hoy</button>`}<button class="dbtn" data-id="${b.id}" onclick="formBanco(this.dataset.id)">Editar</button></div>`;
      h += '</div>';
    });
  });
  h += `<button class="dbtn" style="margin-top:6px" onclick="formBanco('')">+ Añadir otra cuenta</button>`;
  h += `<div class="din-card" style="margin-top:14px"><div class="din-h">Cómo llevarlo ordenado</div><ul class="lista-n"><li>Cada uno, su cuenta personal. Lo de casa y Ava, desde el bote común (cuando abráis la cuenta común, añadidla aquí).</li><li>Enrique: la cuenta del paro y el autónomo se separa sola. Marca como <b>Empresa</b> lo de clientes y gastos del negocio. Con "Pasarme dinero a lo personal" te pagas tu sueldo.</li><li>Una vez a la semana: captura del banco, revisar dudas y Cuadrar.</li></ul></div>`;
  return h;
}
function formBanco(id) {
  const b = id ? S.d.dinero.bancos.find((x) => x.id === id) : { quien: S.d.yo.id, tipo: 'personal', nombre: '' }, tipos = S.d.dinero.tiposBanco;
  modal(`<h3>${id ? esc(b.nombre) : 'Nueva cuenta'}</h3><label class="lab">Nombre</label><input class="campo" id="bk-n" value="${esc(b.nombre || '')}" placeholder="Ej. ING, Trade Republic…">
  <label class="lab">De quién</label><select class="campo" id="bk-q">${[[S.d.yo.id, 'Mía'], ['comun', 'Común']].map((o) => `<option value="${o[0]}" ${b.quien === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
  <label class="lab">Tipo</label><select class="campo" id="bk-t" onchange="$('bk-emp').style.display=this.value==='mixta'?'':'none'">${Object.keys(tipos).map((k) => `<option value="${k}" ${b.tipo === k ? 'selected' : ''}>${tipos[k]}</option>`).join('')}</select>
  <label class="lab">Saldo que ves hoy en el banco (€)</label><input class="campo num" id="bk-s" inputmode="decimal" placeholder="${b.configurada ? 'Déjalo vacío para no cambiarlo' : 'Ej. 2.712,40'}">
  <div id="bk-emp" style="${b.tipo === 'mixta' ? '' : 'display:none'}"><label class="lab">De ese saldo, ¿cuánto es de la empresa? (€)</label><input class="campo num" id="bk-e" inputmode="decimal" value="${b.empresaInicial !== undefined && b.empresaInicial !== '' ? esc(String(b.empresaInicial).replace('.', ',')) : ''}" placeholder="Ej. 1.500 (cobros de clientes que aún no son tuyos)"><p class="nota">Lo de la empresa no cuenta como dinero tuyo hasta que te lo pasas.</p></div>
  <label class="lab">Saldo a fecha de</label><input class="campo" id="bk-f" type="date" value="${S.d.fecha}">
  <button class="btn" data-id="${esc(id || '')}" onclick="guardaBanco(this.dataset.id)">Guardar</button>${id ? `<button class="btn sec" data-id="${esc(id)}" onclick="preguntar('Quitar cuenta','La cuenta deja de salir (los movimientos no se borran).','Quitar',()=>act('banco',{id:'${esc(id)}',activa:false},'Cuenta quitada'))">Quitar esta cuenta</button>` : ''}<button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaBanco(id) {
  const p = { id, nombre: $('bk-n').value.trim(), quien: $('bk-q').value, tipo: $('bk-t').value, fecha: $('bk-f').value };
  if (!p.nombre) { toast('Pon el nombre'); return; }
  if ($('bk-s').value.trim()) p.saldoInicial = numES($('bk-s').value);
  if (p.tipo === 'mixta') p.empresaInicial = $('bk-e').value.trim() === '' ? '' : numES($('bk-e').value);
  cerrarModal(); act('banco', p, 'Cuenta guardada');
}
function formCuadrar(id) {
  const b = S.d.dinero.bancos.find((x) => x.id === id);
  modal(`<h3>Cuadrar ${esc(b.nombre)}</h3><p class="nota">La app calcula <b class="num">${eur(b.saldo)}</b>. Abre tu banco y pon el saldo que ves ahora.</p><input class="campo num" id="cq-s" inputmode="decimal" placeholder="Saldo en el banco"><p class="nota">Si no coincide, la app apunta un ajuste con la diferencia. Mejor antes sube la captura por si falta algún movimiento.</p><button class="btn" data-id="${id}" onclick="cuadra(this.dataset.id)">Cuadrar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function cuadra(id) {
  const v = $('cq-s').value.trim(); if (!v) { toast('Pon el saldo'); return; }
  cerrarModal(); call('cuadrar', { id, saldo: numES(v) }, (r) => { S.d = r; render(); const df = r.cuadre ? r.cuadre.diferencia : 0; toast(Math.abs(df) < 0.01 ? '✓ Cuadra perfecto con el banco' : `Ajustado: faltaban ${eur(df)} por apuntar`); });
}
function dinMovs(x) {
  S.dinF = S.dinF || 'todos';
  const f = S.dinF, lista = x.movimientos.filter((m) => f === 'todos' || (f === 'comun' ? m.comun : f === 'ingresos' ? (m.tipo === 'ingreso' || m.tipo === 'sueldo') : f === 'empresa' ? m.ambito === 'empresa' : m.quien === f && !m.comun && m.ambito !== 'empresa'));
  const hayEmp = x.movimientos.some((m) => m.ambito === 'empresa');
  let h = `<div class="chips">${[['todos', 'Todos'], ['comun', 'Común'], [S.d.yo.id, 'Míos'], [S.d.otro.id, S.d.otro.nombre], ['ingresos', 'Ingresos']].concat(hayEmp ? [['empresa', 'Empresa']] : []).map((c) => `<button class="chip${f === c[0] ? ' on' : ''}" onclick="S.dinF='${c[0]}';render()">${esc(c[1])}</button>`).join('')}</div>`;
  const tg = lista.filter((m) => m.tipo === 'gasto').reduce((a, m) => a + m.importe, 0), ti = lista.filter((m) => m.tipo === 'ingreso' || m.tipo === 'sueldo').reduce((a, m) => a + m.importe, 0);
  h += `<div class="din-sub" style="margin:6px 0 10px">${lista.length} movimientos · gastos <b class="num">${eur(tg)}</b> · ingresos <b class="num">${eur(ti)}</b></div><div class="din-card movs">`;
  let dia = '';
  lista.forEach((m) => {
    if (m.fecha !== dia) { dia = m.fecha; h += `<div class="mov-dia">${esc(fechaLarga(m.fecha))}</div>`; }
    const k = m.comun ? 'comun' : m.quien, mas = m.tipo === 'ingreso' || m.tipo === 'sueldo' || (m.tipo === 'ajuste' && m.importe > 0);
    const det = [esc(nomP(m.quien)), esc(TIPO_CUENTA[m.tipo] || m.tipo)];
    if (m.tipo === 'gasto') det.push(m.ambito === 'empresa' ? 'empresa' : (m.comun ? 'común' : 'personal'), esc(m.categoria));
    if (m.bancoNombre) det.push(esc(m.bancoNombre) + (m.destino ? ' → ' + esc(bancoTxt(m.destino)) : ''));
    h += `<div class="mov${m.ambito === 'empresa' ? ' emp' : ''}"><span class="mov-dot" style="background:${m.ambito === 'empresa' ? '#B07A00' : COL_P[k] || '#888'}"></span><span class="mov-t"><b>${esc(m.concepto || m.categoria || TIPO_CUENTA[m.tipo])}${m.ambito === 'empresa' ? ' <span class="etq oro">empresa</span>' : ''}</b><small>${det.join(' · ')}</small></span><b class="mov-i num ${mas ? 'pos' : ''}">${mas ? '+' : '−'}${eur(Math.abs(m.importe))}</b><button class="mas" data-id="${m.id}" onclick="menuCuenta(this.dataset.id)" aria-label="Editar o borrar">⋯</button></div>`;
  });
  if (!lista.length) h += '<p class="nota" style="padding:10px">No hay movimientos con este filtro.</p>';
  return h + '</div>';
}
function dinFijos(x) {
  const r = x.recurrentes || { lista: [], meses: 0, totalMes: 0 };
  let h = `<div class="din-card"><div class="din-h">Gastos que se repiten cada mes</div>`;
  if (r.meses < 3) h += `<p class="nota">Llevamos ${r.meses || 0} ${r.meses === 1 ? 'mes' : 'meses'} con datos. A partir de 3 meses se ve claro qué se paga siempre. Mientras, salen las suscripciones que ya se reconocen.</p>`;
  if (r.lista.length) {
    h += `<table class="tnum"><thead><tr><th>Concepto</th><th>Meses</th><th>Al mes</th></tr></thead><tbody>${r.lista.map((g) => `<tr><td>${g.suscripcion ? '🔁 ' : ''}${esc(g.concepto)}<small>${esc(g.categoria || '')}${g.comun ? ' · común' : ''}</small></td><td>${g.meses}</td><td>${eur(g.alMes)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total fijo al mes</td><td></td><td>${eur(r.totalMes)}</td></tr></tfoot></table>`;
    h += `<p class="nota" style="margin-top:8px">¿Alguna suscripción que no usáis? Es el ahorro más fácil. Pregúntale al <a href="#" onclick="S.din='asesor';render();return false">asesor</a>.</p>`;
  } else h += '<p class="nota">Todavía no hay gastos repetidos.</p>';
  return h + '</div>';
}
function dinAsesor(x) {
  const a = S.asesorResp || x.asesor;
  let h = `<div class="din-card asesor"><div class="din-h">🧑‍💼 Vuestro asesor económico</div><p class="nota">Mira vuestros números reales (sin lo de la empresa ni lo de Hacienda) y os da ideas realistas para llegar a fin de mes y ahorrar. No es un asesor titulado: para impuestos, confirmadlo con el gestor.</p>`;
  if (a) h += `<div class="ases-t">${a.pregunta ? `<p class="ases-q">“${esc(a.pregunta)}”</p>` : ''}${esc(a.texto).replace(/\n/g, '<br>')}<small>${esc(fechaLarga(a.fecha))} · ${esc(a.hora || '')}</small></div>`;
  h += `<button class="dbtn prim" onclick="pedirAsesor('')">${a ? 'Hacer otro repaso' : 'Hacer un repaso de nuestras cuentas'}</button>
  <label class="lab" style="margin-top:12px">O pregúntale algo</label><textarea class="campo" id="as-q" rows="2" placeholder="¿Cuánto podemos gastar en regalos de Navidad? ¿Qué gastos fijos podemos quitar?"></textarea><button class="dbtn" onclick="pedirAsesor($('as-q').value)">Preguntar</button></div>`;
  return h;
}
function pedirAsesor(q) {
  q = String(q || '').trim();
  modal(`<div style="text-align:center">${lumiImg(90, 'piensa')}<h3>Mirando vuestros números…</h3><p class="nota">Unos segundos.</p></div>`);
  call('asesor', { pregunta: q }, (r) => { cerrarModal(); S.d = r; S.asesorResp = r.asesorResp; render(); }, true);
}
function fechaLarga(f) { const dt = new Date(f + 'T12:00:00'); return ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][dt.getDay()] + ' ' + dt.getDate() + ' de ' + MESES[dt.getMonth()].toLowerCase(); }
function dinAhorro(x) {
  let h = `<div class="din-h" style="margin:4px 0 8px;display:flex;justify-content:space-between;align-items:center">Objetivos de ahorro <button class="dbtn" onclick="formObjetivo()">+ Objetivo</button></div><p class="nota">El ahorro es aparte de la caja del juego: es para vuestros planes (vacaciones, imprevistos…). Sin cuota obligatoria: cada uno mete lo que puede.</p>`;
  x.objetivos.forEach((o) => {
    const pct = o.meta ? Math.min(100, Math.round(o.llevado / o.meta * 100)) : 0;
    h += `<div class="din-card"><div class="din-h" style="display:flex;justify-content:space-between">${esc(o.nombre)}<button class="mas" data-id="${o.id}" onclick="formObjetivo(this.dataset.id)" aria-label="Editar">⋯</button></div><div class="obj-n"><b class="num">${eur(o.llevado)}</b><span>de ${eur(o.meta)} · ${pct}%</span></div><div class="stack"><i style="width:${pct}%;background:#3F5BD9"></i></div><div class="nota" style="margin-top:6px">${o.fecha ? 'Para el ' + esc(fechaCumple(o.fecha)) : ''}${o.alMes ? ' · a este ritmo, unos ' + eur(o.alMes) + ' al mes' : ''}${o.nota ? ' · ' + esc(o.nota) : ''}</div><button class="dbtn prim" style="margin-top:8px" data-id="${o.id}" onclick="formCuenta('ahorro',this.dataset.id)">+ Meter en el sobre</button></div>`;
  });
  if (!x.objetivos.length) h += '<div class="vacio">Crea un objetivo, por ejemplo las vacaciones de agosto.</div>';
  return h;
}
/* ----- leer capturas del banco: primero eliges la cuenta ----- */
function subirExtracto() {
  const l = misBancos(true);
  if (l.length <= 1) { elegirCaptura(l[0] ? l[0].id : ''); return; }
  modal(`<h3>¿De qué cuenta es la captura?</h3>${l.map((b) => `<button class="btn${b.tipo === 'comun' ? ' sec' : ''}" data-id="${b.id}" onclick="cerrarModal();elegirCaptura(this.dataset.id)">${esc(b.nombre)}</button>`).join('')}<button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function elegirCaptura(banco) {
  S.extBanco = banco;
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true;
  i.onchange = () => { const fs = [...i.files].slice(0, 6); if (fs.length) leerCapturas(fs); };
  i.click();
}
function comprimir(file) {
  return new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const max = 1800, k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.88)); }; im.onerror = ko; im.src = r.result; };
    r.onerror = ko; r.readAsDataURL(file);
  });
}
async function leerCapturas(files) {
  modal(`<div style="text-align:center">${lumiImg(90, 'piensa')}<h3>Leyendo ${files.length === 1 ? 'la captura' : files.length + ' capturas'}…</h3><p class="nota">Claude está sacando los movimientos. Tarda unos segundos por imagen.</p></div>`);
  let todos = [], saldo = null;
  for (const f of files) {
    try {
      const img = await comprimir(f);
      const r = await new Promise((ok) => call('leerExtracto', { imagen: img, banco: S.extBanco }, ok, true));
      if (r && r.lectura) { todos = todos.concat(r.lectura); if (r.saldoLeido !== null && r.saldoLeido !== undefined && saldo === null) saldo = r.saldoLeido; }
      else if (r && r.error) toast(r.error);
    } catch (e) { toast('No he podido abrir una de las imágenes'); }
  }
  const vistos = {};
  S.extracto = todos.map((m, i) => { const k = m.fecha + '|' + m.importe + '|' + m.concepto, dup = vistos[k]; vistos[k] = 1; return Object.assign({ i, descartar: m.repetido || dup }, m); });
  S.extSaldo = saldo; S.extCuadrar = saldo !== null;
  revisarExtracto();
}
function resolverDuda(i, que) {
  const m = S.extracto[i]; if (!m) return;
  if (que === 'comun') { m.comun = true; m.empresa = false; m.tipo = m.tipo === 'aporte' ? 'gasto' : m.tipo; }
  if (que === 'personal') { m.comun = false; m.empresa = false; }
  if (que === 'empresa') { m.empresa = true; m.comun = false; m.categoria = m.tipo === 'ingreso' ? 'Clientes (cobros)' : 'Otros de empresa'; }
  if (que === 'bote') { m.tipo = 'aporte'; m.comun = true; m.empresa = false; }
  if (que === 'fuera') m.descartar = true;
  m.duda = ''; m.resuelta = true;
  revisarExtracto();
}
function revisarExtracto() {
  const L = S.extracto || [], x = S.d.dinero, cats = x.categorias, catsE = x.categEmpresa || [], b = (x.bancos || []).find((k) => k.id === S.extBanco) || {}, mixta = b.tipo === 'mixta';
  if (!L.length) { modal('<h3>No he encontrado movimientos</h3><p class="nota">Prueba con una captura más nítida donde se vean fecha, concepto e importe.</p><button class="btn" onclick="cerrarModal()">Cerrar</button>'); return; }
  const dudas = L.filter((m) => m.duda && !m.descartar).length;
  let h = `<h3>Revisa antes de guardar</h3><p class="nota">${esc(b.nombre || '')} · ${L.length} movimientos${dudas ? ` · <b class="neg">${dudas} con dudas</b>: resuélvelas con un toque` : ' · sin dudas'}. Los repetidos salen desmarcados.</p><div class="ext">`;
  L.forEach((m) => {
    const lc = m.empresa ? catsE : cats;
    h += `<div class="ext-f${m.descartar ? ' off' : ''}${m.empresa ? ' emp' : ''}${m.duda && !m.descartar ? ' duda' : ''}">
      <label class="ext-ok"><input type="checkbox" ${m.descartar ? '' : 'checked'} onchange="S.extracto[${m.i}].descartar=!this.checked;revisarExtracto()"></label>
      <div class="ext-c"><div class="ext-l1"><input class="ext-con" value="${esc(m.concepto)}" onchange="S.extracto[${m.i}].concepto=this.value"><span class="ext-imp"><b class="${m.tipo === 'ingreso' ? 'pos' : ''}">${m.tipo === 'ingreso' ? '+' : '−'}</b><input class="campo num ${!m.importe ? 'vacio-i' : ''}" inputmode="decimal" value="${m.importe ? String(m.importe).replace('.', ',') : ''}" placeholder="0,00" onchange="S.extracto[${m.i}].importe=numES(this.value);revisarExtracto()"> €</span></div>
      <div class="ext-l2"><input type="date" value="${esc(m.fecha)}" onchange="S.extracto[${m.i}].fecha=this.value">
      <select onchange="S.extracto[${m.i}].tipo=this.value;revisarExtracto()">${[['gasto', 'Gasto'], ['ingreso', 'Ingreso'], ['aporte', 'Al bote']].map((o) => `<option value="${o[0]}" ${m.tipo === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
      ${m.tipo === 'gasto' || (m.empresa && m.tipo !== 'aporte') ? `<select onchange="S.extracto[${m.i}].categoria=this.value">${lc.map((c) => `<option ${c === m.categoria ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>` : ''}
      ${m.tipo === 'gasto' && !m.empresa ? `<select onchange="S.extracto[${m.i}].comun=this.value==='si'"><option value="si" ${m.comun ? 'selected' : ''}>Común</option><option value="no" ${m.comun ? '' : 'selected'}>Personal</option></select>` : ''}
      ${mixta ? `<label class="ext-emp"><input type="checkbox" ${m.empresa ? 'checked' : ''} onchange="S.extracto[${m.i}].empresa=this.checked;S.extracto[${m.i}].categoria=this.checked?'${esc(catsE[catsE.length - 1] || '')}':'Otros';revisarExtracto()"> Empresa</label>` : ''}</div>
      ${m.repetido ? '<small class="ext-d">Parece que ya estaba apuntado</small>' : ''}
      ${m.duda && !m.descartar ? `<div class="ext-duda"><small>❓ ${esc(m.duda)}</small><div class="ext-rb">${m.importe ? `<button onclick="resolverDuda(${m.i},'comun')">Común</button><button onclick="resolverDuda(${m.i},'personal')">Personal</button>${mixta ? `<button onclick="resolverDuda(${m.i},'empresa')">Empresa</button>` : ''}<button onclick="resolverDuda(${m.i},'bote')">Al bote</button>` : ''}<button onclick="resolverDuda(${m.i},'fuera')">No guardar</button></div></div>` : ''}</div></div>`;
  });
  const sel = L.filter((m) => !m.descartar), sinImp = sel.filter((m) => !m.importe).length;
  h += '</div>';
  if (S.extSaldo !== null && S.extSaldo !== undefined) h += `<label class="ext-cuadre"><input type="checkbox" ${S.extCuadrar ? 'checked' : ''} onchange="S.extCuadrar=this.checked"> ${b.configurada ? 'Cuadrar la cuenta' : 'Usar como saldo de hoy'} con el saldo de la captura: <b class="num">${eur(S.extSaldo)}</b></label>`;
  h += `<button class="btn" ${sinImp ? 'disabled' : ''} onclick="guardarExtracto()">${sinImp ? `Falta el importe de ${sinImp}` : `Guardar ${sel.length} movimientos`}</button><button class="btn sec" onclick="S.extracto=null;cerrarModal()">Cancelar</button>`;
  modal(h);
}
function guardarExtracto() {
  const lista = (S.extracto || []).filter((m) => !m.descartar), p = { lista, banco: S.extBanco };
  if (S.extCuadrar && S.extSaldo !== null && S.extSaldo !== undefined) p.saldo = S.extSaldo;
  cerrarModal(); S.extracto = null;
  call('guardarCuentas', p, (r) => { S.d = r; S.din = 'movs'; render(); toast(`✓ Guardados ${r.importados || lista.length} movimientos${p.saldo !== undefined ? ' y cuenta cuadrada' : ''}`); sonido('coin'); });
}

const TIPO_CUENTA = { gasto: 'Gasto', ingreso: 'Ingreso', aporte: 'Al bote común', ahorro: 'Ahorro', traspaso: 'Traspaso', sueldo: 'De la empresa a lo personal', ajuste: 'Ajuste' };
function nombreMes(m) { const [y, mm] = m.split('-'); return MESES[+mm - 1] + ' ' + y; }
function opcBancos(sel, incluirComun, soloMixta) { return misBancos(incluirComun).filter((b) => !soloMixta || b.tipo === 'mixta').map((b) => `<option value="${b.id}" ${b.id === sel ? 'selected' : ''}>${esc(b.nombre)}</option>`).join(''); }
function formCuenta(tipo, objetivo) {
  const x = S.d.dinero, t = { gasto: 'Nuevo gasto', ingreso: 'Nuevo ingreso', aporte: 'Dinero al bote común', ahorro: 'Meter en el sobre de ahorro', traspaso: 'Pasar dinero entre cuentas', sueldo: 'Pasarme dinero de la empresa' }[tipo];
  const mias = misBancos(tipo === 'gasto'), def = (mias.find((b) => b.tipo === 'mixta' || b.tipo === 'personal') || mias[0] || {}).id || '', mixta = mias.some((b) => b.tipo === 'mixta');
  modal(`<h3>${t}</h3><label class="lab">Importe (€)</label><input class="campo num" id="cu-i" inputmode="decimal" placeholder="0,00">
  ${tipo === 'sueldo' ? '<p class="nota">Pasa dinero de la parte de empresa a tu parte personal (tu sueldo). No cambia el saldo del banco.</p>' : `<label class="lab">${tipo === 'ingreso' ? 'De dónde (nómina, paro, cliente…)' : 'Concepto'}</label><input class="campo" id="cu-c" placeholder="${tipo === 'gasto' ? 'Ej. Compra en el súper' : ''}">`}
  ${mias.length ? `<label class="lab">${tipo === 'traspaso' || tipo === 'aporte' ? 'Desde la cuenta' : 'Cuenta'}</label><select class="campo" id="cu-b" onchange="cuEmp()">${opcBancos(def, tipo === 'gasto', tipo === 'sueldo')}</select>` : ''}
  ${tipo === 'traspaso' ? `<label class="lab">A la cuenta</label><select class="campo" id="cu-d">${(x.bancos || []).map((b) => `<option value="${b.id}">${esc(b.nombre)} (${esc(nomP(b.quien))})</option>`).join('')}</select>` : ''}
  ${(tipo === 'gasto' || tipo === 'ingreso') && mixta ? `<div id="cu-amb"><label class="lab">¿Es de la empresa?</label><div class="segm" id="cu-e"><button data-v="no" class="on" onclick="segm(this);cuEmp()">Personal o casa</button><button data-v="si" onclick="segm(this);cuEmp()">Empresa</button></div></div>` : ''}
  ${tipo === 'gasto' ? `<div id="cu-com-w"><label class="lab">¿Es común o solo tuyo?</label><div class="segm" id="cu-com"><button data-v="si" class="on" onclick="segm(this)">Común (casa, Ava…)</button><button data-v="no" onclick="segm(this)">Personal</button></div></div>
  <label class="lab">Categoría</label><select class="campo" id="cu-cat">${x.categorias.map((c) => `<option>${esc(c)}</option>`).join('')}</select>` : ''}
  ${tipo === 'ahorro' ? `<label class="lab">Objetivo</label><select class="campo" id="cu-o">${x.objetivos.map((o) => `<option value="${o.id}" ${o.id === objetivo ? 'selected' : ''}>${esc(o.nombre)}</option>`).join('')}</select>` : ''}
  <label class="lab">Día</label><input class="campo" id="cu-f" type="date" value="${S.d.fecha}">
  <button class="btn" onclick="guardaCuenta('${tipo}')">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
  cuEmp();
}
function cuEmp() {
  const b = (S.d.dinero.bancos || []).find((k) => k.id === ($('cu-b') || {}).value) || {}, amb = $('cu-amb');
  if (amb) amb.style.display = b.tipo === 'mixta' ? '' : 'none';
  const emp = b.tipo === 'mixta' && $('cu-e') && valSegm('cu-e') === 'si', cat = $('cu-cat'), w = $('cu-com-w');
  if (cat) { const l = emp ? S.d.dinero.categEmpresa : S.d.dinero.categorias; if (cat.dataset.e !== String(emp)) { cat.innerHTML = l.map((c) => `<option>${esc(c)}</option>`).join(''); cat.dataset.e = String(emp); } }
  if (w) w.style.display = emp ? 'none' : '';
}
function guardaCuenta(tipo) {
  const i = numES($('cu-i').value); if (!i) { toast('Pon el importe'); return; }
  const p = { tipo, importe: i, concepto: $('cu-c') ? $('cu-c').value : '', fecha: $('cu-f').value };
  if ($('cu-b')) p.banco = $('cu-b').value;
  if ($('cu-d')) p.destino = $('cu-d').value;
  const b = (S.d.dinero.bancos || []).find((k) => k.id === p.banco) || {};
  if ($('cu-e') && b.tipo === 'mixta') p.ambito = valSegm('cu-e') === 'si' ? 'empresa' : 'personal';
  if (tipo === 'gasto') { p.comun = valSegm('cu-com') === 'si'; p.categoria = $('cu-cat').value; }
  if (tipo === 'ahorro') p.objetivo = $('cu-o').value;
  cerrarModal(); act('cuenta', p, '✓ Apuntado', () => sonido('coin'));
}
function menuCuenta(id) {
  const m = S.d.dinero.movimientos.find((x) => x.id === id); if (!m) return;
  modal(`<h3>${esc(m.concepto || TIPO_CUENTA[m.tipo])}</h3><p class="nota">${esc(fechaLarga(m.fecha))} · <b class="num">${eur(m.importe)}</b>${m.bancoNombre ? ' · ' + esc(m.bancoNombre) : ''}</p><button class="btn" onclick="editaCuenta('${id}')">✏️ Editar</button><button class="btn sec" onclick="cerrarModal();borraCuenta('${id}')">🗑 Borrar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function editaCuenta(id) {
  const m = S.d.dinero.movimientos.find((x) => x.id === id), x = S.d.dinero; if (!m) return;
  const b = (x.bancos || []).find((k) => k.id === m.banco) || {}, cats = m.ambito === 'empresa' ? x.categEmpresa : x.categorias;
  modal(`<h3>Editar movimiento</h3><label class="lab">Tipo</label><select class="campo" id="ec-t">${Object.keys(TIPO_CUENTA).map((k) => `<option value="${k}" ${k === m.tipo ? 'selected' : ''}>${TIPO_CUENTA[k]}</option>`).join('')}</select>
  <label class="lab">Importe (€)</label><input class="campo num" id="ec-i" inputmode="decimal" value="${String(m.importe).replace('.', ',')}">
  <label class="lab">Concepto</label><input class="campo" id="ec-c" value="${esc(m.concepto || '')}">
  ${(x.bancos || []).length ? `<label class="lab">Cuenta</label><select class="campo" id="ec-b">${(x.bancos || []).map((k) => `<option value="${k.id}" ${k.id === m.banco ? 'selected' : ''}>${esc(k.nombre)}</option>`).join('')}</select>` : ''}
  ${b.tipo === 'mixta' ? `<label class="lab">¿De la empresa?</label><div class="segm" id="ec-e"><button data-v="no" class="${m.ambito === 'empresa' ? '' : 'on'}" onclick="segm(this)">Personal o casa</button><button data-v="si" class="${m.ambito === 'empresa' ? 'on' : ''}" onclick="segm(this)">Empresa</button></div>` : ''}
  <label class="lab">Categoría</label><select class="campo" id="ec-cat">${cats.map((c) => `<option ${c === m.categoria ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
  <label class="lab">¿Común o personal?</label><div class="segm" id="ec-com"><button data-v="si" class="${m.comun ? 'on' : ''}" onclick="segm(this)">Común</button><button data-v="no" class="${m.comun ? '' : 'on'}" onclick="segm(this)">Personal</button></div>
  <label class="lab">Día</label><input class="campo" id="ec-f" type="date" value="${esc(m.fecha)}">
  <button class="btn" onclick="guardaEdicion('${id}')">Guardar cambios</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaEdicion(id) {
  const p = { id, tipo: $('ec-t').value, importe: numES($('ec-i').value), concepto: $('ec-c').value, categoria: $('ec-cat').value, comun: valSegm('ec-com') === 'si', fecha: $('ec-f').value };
  if ($('ec-b')) p.banco = $('ec-b').value;
  if ($('ec-e')) p.ambito = valSegm('ec-e') === 'si' ? 'empresa' : 'personal';
  if (!p.importe) { toast('Pon el importe'); return; }
  cerrarModal(); act('editarCuenta', p, '✓ Movimiento actualizado');
}
function borraCuenta(id) { preguntar('Borrar movimiento', '¿Seguro que quieres borrar este movimiento?', 'Borrar', () => act('borrarCuenta', { id }, 'Borrado')); }
function formObjetivo(id) {
  const o = id ? S.d.dinero.objetivos.find((x) => x.id === id) : {};
  modal(`<h3>${id ? 'Editar objetivo' : 'Nuevo objetivo'}</h3><label class="lab">Para qué ahorramos</label><input class="campo" id="ob-n" value="${esc(o.nombre || '')}" placeholder="Ej. Vacaciones de agosto"><label class="lab">Cantidad (€)</label><input class="campo" id="ob-m" type="number" value="${o.meta || ''}"><label class="lab">Para cuándo (opcional)</label><input class="campo" id="ob-f" type="date" value="${esc(o.fecha || '')}"><label class="lab">Nota</label><input class="campo" id="ob-t" value="${esc(o.nota || '')}"><button class="btn" data-id="${esc(id || '')}" onclick="guardaObjetivo(this.dataset.id)">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaObjetivo(id) { const p = { id, nombre: $('ob-n').value.trim(), meta: $('ob-m').value, fecha: $('ob-f').value, nota: $('ob-t').value }; if (!p.nombre || !+p.meta) { toast('Pon nombre y cantidad'); return; } cerrarModal(); act('objetivo', p, 'Objetivo guardado'); }
function formPresupuesto(c, m) { modal(`<h3>Presupuesto: ${esc(c)}</h3><p class="nota">¿Cuánto queréis gastar como mucho al mes en esto? Déjalo vacío para quitarlo.</p><input class="campo" id="pr-m" type="number" value="${esc(m || '')}" placeholder="Ej. 400"><button class="btn" data-c="${esc(c)}" onclick="cerrarModal();act('presupuesto',{categoria:this.dataset.c,mensual:$('pr-m').value},'Presupuesto guardado')">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`); }
function sinLeerPareja() {
  const d = S.d; if (!d || !d.pareja) return 0;
  let v = ''; try { v = localStorage.getItem('fm_pareja_' + d.yo.id) || ''; } catch (e) {}
  return d.pareja.filter((m) => m.de !== d.yo.id && m.ts > v).length;
}
function marcarLeidoPareja() { const d = S.d; if (!d || !d.pareja || !d.pareja.length) return; try { localStorage.setItem('fm_pareja_' + d.yo.id, d.pareja[d.pareja.length - 1].ts); } catch (e) {} }
const ESTADOS_PLAN = [['idea', 'Idea'], ['marcha', 'En marcha'], ['hecho', '¡Hecho!']];
const TIPOS_PLAN = [['viaje', 'Viaje'], ['plan', 'Plan'], ['compra', 'Compra'], ['experiencia', 'Experiencia']];
function tabNosotros() {
  const d = S.d;
  let h = '<div class="cols"><div class="col"><div class="sec-t">Nuestro chat</div><div class="pareja" id="pareja-msgs">';
  const ultMio = (d.pareja || []).filter((m) => m.de === d.yo.id).pop(), vO = (d.vistoOtro || {}).pareja || '';
  (d.pareja || []).forEach((m) => { const mio = m.de === d.yo.id; h += `<div class="pm ${mio ? 'mio' : ''}" style="${mio ? 'background:' + claro(d.yo.color) : ''}"><b>${esc(mio ? 'Tú' : quienTxt(m.de))}</b> ${esc(m.texto)}<small>${esc(m.ts.slice(5))}${ultMio === m ? (vO >= m.ts ? ' · <span class="visto">✓✓ Visto</span>' : ' · ✓ Enviado') : ''}</small></div>`; });
  if (!(d.pareja || []).length) h += `<div class="nota" style="text-align:center;padding:20px">Aquí podéis hablar ${esc(d.yo.nombre)} y ${esc(d.otro.nombre)}. Cada mensaje le llega al otro por correo.</div>`;
  h += `</div><div class="chat-input"><input id="pj-t" class="campo" placeholder="Escribe a ${esc(d.otro.nombre)}…" onkeydown="if(event.key==='Enter')enviaPareja()"><button class="mini gris" onclick="dictar('pj-t')" aria-label="Dictar">🎤</button><button class="mini" onclick="enviaPareja()">Enviar</button></div>`;
  h += '<div class="sec-t">Notas pendientes <button class="mini gris" onclick="formNota()">+ Nota</button></div><ul class="lista">';
  d.notas.forEach((n) => { h += `<li><span>${esc(n.texto)}<br><small class="nota">${esc(quienTxt(n.autor))} · ${esc(n.ts)}</small></span><button class="mini gris" data-id="${n.id}" onclick="act('notaHecha',{id:this.dataset.id},'Hecho')">Hecho</button></li>`; });
  if (!d.notas.length) h += '<li><span class="nota">No hay notas pendientes.</span></li>';
  h += '</ul></div><div class="col"><div class="sec-t">Nos gustaría… <button class="mini gris" onclick="formPlan()">+ Idea</button></div><p class="nota">Viajes, planes, caprichos o experiencias que os apetezcan. Cada uno propone y le llega al otro.</p>';
  const planes = d.planes || [];
  if (!planes.length) h += '<div class="vacio">Todavía no hay ideas. ¿Un viaje, una escapada, algo para casa?</div>';
  ESTADOS_PLAN.forEach(([k, n]) => {
    const l = planes.filter((x) => (x.estado || 'idea') === k); if (!l.length) return;
    h += `<p class="nota" style="margin:12px 0 4px"><b>${n}</b></p>`;
    l.forEach((x) => { h += `<div class="plan"><div class="tinfo"><div class="tnom">${esc(x.titulo)}</div><div class="thora">${esc((TIPOS_PLAN.find((t) => t[0] === x.tipo) || [0, 'Plan'])[1])}${x.coste ? ' · unos ' + euros(x.coste) : ''} · propone ${esc(quienTxt(x.autor))}${x.nota ? ' · ' + esc(x.nota) : ''}</div></div><button class="mas" data-id="${x.id}" onclick="formPlan(this.dataset.id)" aria-label="Editar">⋯</button></div>`; });
  });
  return h + '</div></div>';
}
function enviaPareja() { const t = $('pj-t').value.trim(); if (!t) return; call('pareja', { texto: t }, (r) => { S.d = r; render(); marcarLeidoPareja(); const z = $('pareja-msgs'); if (z) z.scrollTop = z.scrollHeight; }); }
function formPlan(id) {
  const x = id ? S.d.planes.find((p) => p.id === id) : {};
  modal(`<h3>${id ? 'Editar idea' : 'Nueva idea'}</h3><label class="lab">¿Qué os gustaría?</label><input class="campo" id="pl-t" value="${esc(x.titulo || '')}" placeholder="Ej. Escapada a la playa en Semana Santa">
  <label class="lab">Tipo</label><div class="segm" id="pl-tipo">${TIPOS_PLAN.map((t) => `<button data-v="${t[0]}" class="${(x.tipo || 'plan') === t[0] ? 'on' : ''}" onclick="segm(this)">${t[1]}</button>`).join('')}</div>
  <label class="lab">Coste aproximado (€)</label><input class="campo" id="pl-c" type="number" inputmode="decimal" value="${x.coste || ''}" placeholder="Opcional">
  <label class="lab">Estado</label><div class="segm" id="pl-e">${ESTADOS_PLAN.map((t) => `<button data-v="${t[0]}" class="${(x.estado || 'idea') === t[0] ? 'on' : ''}" onclick="segm(this)">${t[1]}</button>`).join('')}</div>
  <label class="lab">Nota</label><input class="campo" id="pl-n" value="${esc(x.nota || '')}" placeholder="Opcional">
  <button class="btn" data-id="${esc(id || '')}" onclick="guardaPlan(this.dataset.id)">Guardar</button>${id ? `<button class="btn peligro" data-id="${esc(id)}" onclick="cerrarModal();act('borrarPlan',{id:this.dataset.id},'Borrada')">Borrar</button>` : ''}<button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaPlan(id) { const t = $('pl-t').value.trim(); if (!t) { toast('Escribe la idea'); return; } const p = { id, titulo: t, tipo: valSegm('pl-tipo'), coste: $('pl-c').value, estado: valSegm('pl-e'), nota: $('pl-n').value }; cerrarModal(); act('plan', p, 'Guardado'); }
/* asistente por voz para los adultos */
function abrirAsistente() {
  S.asis = S.asis || [];
  modal(`<h3>🎤 Dímelo hablando</h3><p class="nota">Te pregunto lo que me falte, hablando o por escrito. Ej.: «Esta semana libro el martes y el jueves; el resto, de 9:30 a 13:30 y de 17:30 a 21:30», «Apunta médico de Ava el lunes a las 10» o «Me he gastado 45 € en el súper, para casa».</p><div class="asis-msgs" id="asis-msgs"></div><div class="chat-input"><input id="as-t" class="campo" placeholder="Escribe o pulsa el micro…" onkeydown="if(event.key==='Enter')enviaAsis()"><button class="mini gris mic" onclick="dictar('as-t',()=>{S.asisVoz=true;enviaAsis()})" aria-label="Hablar">🎤</button><button class="mini" onclick="enviaAsis()">Enviar</button></div><button class="btn sec" onclick="cerrarModal();S.cal=null;render()">Cerrar</button>`);
  pintaAsis();
}
function pintaAsis() { const z = $('asis-msgs'); if (!z) return; z.innerHTML = S.asis.slice(-8).map((m) => `<div class="pm ${m.q === 'yo' ? 'mio' : ''}">${esc(m.t)}${m.h && m.h.length ? `<small>✓ ${esc(m.h.join(' · '))}</small>` : ''}</div>`).join('') || '<div class="nota">Pulsa 🎤 y habla.</div>'; z.scrollTop = z.scrollHeight; }
function enviaAsis() {
  const i = $('as-t'); const t = i.value.trim(); if (!t) return;
  i.value = ''; const hist = S.asis.slice(-8); S.asis.push({ q: 'yo', t }); S.asis.push({ q: 'as', t: 'Pensando…' }); pintaAsis();
  call('asistente', { texto: t, historial: hist }, (r) => {
    S.asis.pop(); const a = r.asistente || {}; S.asis.push({ q: 'as', t: a.respuesta || 'Hecho.', h: a.hecho || [] }); pintaAsis();
    if (S.asisVoz) { S.asisVoz = false; try { hablarAdulto(a.respuesta || 'Hecho.'); } catch (e) {} }
    delete r.asistente; S.d = r; S.cal = null; if (S.tab === 'dinero' || S.tab === 'nos') render();
    if ((a.propuestas || []).length) setTimeout(() => confirmarPropuestas(a.propuestas.slice()), 400);
  });
}
const volver = () => `<button class="mini gris" style="margin:6px 0" onclick="S.mas='menu';render()">‹ Volver</button>`;
function tabCaja() {
  const d = S.d;
  let h = `<div class="caja-saldo">${euros(d.caja)}</div><p class="nota">El día 1 de cada mes se suma la aportación de cada uno. Las cartas con dinero y los premios de Ava salen de aquí.</p>`;
  h += '<input class="campo" id="cjc" placeholder="Concepto (ej. cena del sábado)"><input class="campo" id="cje" type="number" inputmode="decimal" step="0.01" placeholder="Euros">';
  h += '<div class="fila2"><button class="btn" onclick="cajaMov(1)">Ingreso</button><button class="btn sec" onclick="cajaMov(-1)">Gasto</button></div>';
  h += '<div class="sec-t">Últimos movimientos</div><ul class="lista">';
  d.cajaMov.forEach((m) => { h += `<li><span>${esc(m.concepto)}<br><small class="nota">${esc(m.fecha)}</small></span><b style="color:${m.euros < 0 ? '#A8401F' : '#2F7A3E'}">${euros(m.euros)}</b></li>`; });
  return h + '</ul>';
}
function cajaMov(signo) {
  const e = parseFloat(String($('cje').value).replace(',', '.'));
  if (!e) { toast('Pon una cantidad'); return; }
  act('caja', { concepto: $('cjc').value, euros: signo * Math.abs(e) }, 'Apuntado');
}
function tabNotas() {
  const d = S.d;
  let h = '<button class="btn" onclick="formNota()">+ Nueva nota</button><ul class="lista" style="margin-top:10px">';
  d.notas.forEach((n) => { h += `<li><span>${esc(n.texto)}<br><small class="nota">${esc(quienTxt(n.autor))} · ${esc(n.ts)}</small></span><button class="mini gris" data-id="${n.id}" onclick="act('notaHecha',{id:this.dataset.id},'Hecho')">Hecho</button></li>`; });
  if (!d.notas.length) h += '<li><span class="nota">No hay notas pendientes.</span></li>';
  return h + '</ul>';
}
/* Reglas del juego · cada vez que cambie una regla, se actualiza aquí en la misma versión */
const REGLAS = [
  ['🏠', 'Tareas', 'La app reparte sola las tareas según el horario de cada uno. De lunes a viernes, de 9:00 a 16:00, y durante reuniones o servicios, Enrique no tiene tareas de casa. Si un plan es de los dos («con María», «con Enrique», «[Los dos]», «[Familia]»), ninguno de los dos tiene tareas en ese rato. «Oficina en casa» se recorta sola alrededor de cualquier otro plan (reuniones, servicios, compras, citas, idas y vueltas); si el hueco que queda es de menos de 15 minutos, no sale. Cuando cambia algo del horario de Enrique o de María (desde la app, por voz o porque llega del calendario), la app enseña «Tenías esto / Ahora» y pregunta «¿Lo cambio?»: con «Sí» recoloca el día y reparte las tareas que choquen; con «No» lo deja como estaba. Las tareas de mañana (hacer la cama, ventilar…) van antes de las 9:00 o el fin de semana por la mañana. Si Ava tiene otra actividad con ida y vuelta, ese día no hay que recogerla del cole. Marcar una tarea hecha da sus monedas.'],
  ['✅', 'Validar', 'Lo que marca uno lo valida el otro antes de dormir. Si nadie la valida, cuenta sola. Marcar algo sin hacerlo resta 1 moneda.'],
  ['⏩', 'Adelantar', 'Si dejas algo hecho antes de su hora (o de otro día), lo marcas y suma sus monedas. Ese día ya no vuelve a salir.'],
  ['🔄', 'Recalcular', 'Si algo cambia en el día, pulsa «Recalcular». La app pregunta, tarea por tarea, quién la hace: Yo, el otro, Cuidadora o Aplazar. Cada tarea se puede aplazar como máximo 2 veces; después hay que hacerla. Las tareas nunca desaparecen.'],
  ['🤝', 'Pasar una tarea al otro', ['«No puedo» (trabajo, cita, imprevisto): el otro tiene que aceptar. Si acepta, no pierdes nada y él cobra el doble. Si no acepta, vuelve a ti.', '«No quiero»: pagas 8 monedas (carta «Cambiar una tarea hoy»). Sin monedas, no se puede.']],
  ['🦸', 'Rescatar', 'Si el otro no hace una tarea a su hora y la haces tú, cobras el doble y él pierde lo que valía. Si llevaba 3 días o más atrasada, cobras el triple.'],
  ['👫', 'Juntos', 'Si la hacéis entre los dos, cada uno cobra lo normal (llevar o recoger a Ava juntos: 2 para cada uno). «Ava a dormir: cuento y rutina» es de los dos por defecto.'],
  ['👵', 'Cuidadora o abuelos', 'Si la hace otra persona, nadie gana ni pierde.'],
  ['⏰', 'Sin hacer', 'Lo diario que se queda sin hacer resta sus monedas por la noche. La ropa y las limpiezas pasan al día siguiente como atrasadas.'],
  ['🔥', 'Racha semanal', 'Si terminas la semana (lunes a domingo) sin ninguna tarea tuya atrasada, ganas +5 monedas el domingo por la noche. Cada semana seguida suma 1 más (+6, +7…), hasta +10. Cada uno tiene su racha.'],
  ['🎾', 'Pádel', 'Cada partido de pádel de Enrique en el calendario cuesta 20 monedas y se descuenta solo al apuntarlo. Si lo borras antes, te las devuelve. María no juega al pádel: a ella no se le cobra.'],
  ['🔒', 'Bloqueo', 'Quien está en negativo o tiene tareas atrasadas (pasadas de su plazo, la ropa 2 días) no puede canjear cartas hasta ponerse al día. El bloqueo es solo para esa persona: el otro juega con normalidad.'],
  ['🃏', 'Cartas', 'La primera carta del día gana: no se puede rechazar ni contraatacar ese día.'],
  ['💶', 'Caja', '100 € al mes cada uno. Sin dinero en la caja, no hay vales con dinero.']
];
function tabReglas() {
  return `<h3 style="margin-top:8px">Cómo se juega</h3><div class="reglas">` + REGLAS.map((r) => `<div class="regla"><span class="rg-i">${r[0]}</span><div><b>${esc(r[1])}</b>${Array.isArray(r[2]) ? '<ul>' + r[2].map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>' : `<p>${esc(r[2])}</p>`}</div></div>`).join('') + '</div>';
}
function perfil() {
  const yo = S.d.yo;
  let h = `<div style="display:flex;flex-direction:column;align-items:center;gap:10px">${avatar(yo, 96)}<h3>${esc(yo.nombre)}</h3></div>`;
  h += '<label class="btn">Cambiar mi foto<input type="file" accept="image/*" style="display:none" onchange="subirFoto(this)"></label>';
  h += '<div class="sec-t">Mi color</div><div class="colores">';
  COLORES.forEach((c) => { h += `<button class="${c === yo.color ? 'on' : ''}" style="background:${c}" data-c="${c}" onclick="cerrarModal();act('color',{color:this.dataset.c},'Color cambiado')" aria-label="Color ${c}"></button>`; });
  h += '</div>' + seccionSeguridad();
  h += `<button class="btn sec" onclick="modal(tabReglas()+'<button class=&quot;btn&quot; onclick=&quot;cerrarModal()&quot;>Cerrar</button>')">Cómo se juega</button>`;
  h += `<div class="sec-t">Mis avisos</div><p class="nota">Todo llega a la campanita 🔔. Por correo, elige qué quieres recibir y pon tu correo propio si no queréis compartir uno.</p><input class="campo" id="mi-email" type="email" placeholder="tu@correo.com" value="${esc(S.d.miEmail || '')}"><div class="segm" id="mi-modo">${[['urgente', 'Por correo solo lo urgente'], ['todo', 'Todo por correo']].map((x) => `<button data-v="${x[0]}" class="${(S.d.modoAvisos || 'urgente') === x[0] ? 'on' : ''}" onclick="segm(this)">${x[1]}</button>`).join('')}</div><button class="btn sec" onclick="guardarAvisos()">Guardar avisos</button>`;
  h += `<div class="sec-t">Sistema</div><button class="btn sec" onclick="ajustesSistema()">⚙️ Ajustes del sistema (Lumi, voz, horas de Ava)</button><button class="btn sec" onclick="cerrarModal();S.tab='ava';S.avaSec='familia';render()">👵 Familia de apoyo</button>`;
  h += `<div class="sec-t">Pruebas y empezar de verdad</div><button class="btn sec" onclick="cerrarModal();preguntar('¿Monedas de prueba?','Se dan 100 monedas a cada uno y 20 estrellas a Ava para probar cartas, rasca y gana, canjes y juegos. Cuando empecéis de verdad, se borran.','Dar monedas de prueba',()=>act('prueba',{},'¡+100 monedas para probar!',()=>{sonido('premio');confeti()}))">🧪 Dar 100 monedas de prueba a cada uno</button><button class="btn sec" onclick="formReiniciar()">🚀 Empezar de verdad (poner todo a cero)</button>`;
  h += '<button class="btn sec" onclick="salir()">Cambiar de usuario</button><button class="btn sec" onclick="cerrarModal()">Cerrar</button>';
  h += `<p class="nota" style="text-align:center;margin-top:10px">Familia Mariposa · App ${VERSION_APP} · Servidor ${esc(S.d.version || '?')}</p>`;
  modal(h);
}
function guardarAvisos() {
  const em = $('mi-email').value.trim(), modo = (document.querySelector('#mi-modo .on') || {}).dataset?.v || 'urgente';
  if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { toast('Ese correo no parece correcto'); return; }
  act('perfilAvisos', { email: em, modo }, 'Avisos guardados');
}
function formReiniciar() {
  modal(`<h3>Empezar de verdad</h3><p class="nota">Se borran las monedas, estrellas, cartas jugadas, tareas hechas y la caja (se vuelve a poner la aportación de este mes). Las tareas, cartas, tienda, calendario y ajustes se quedan como están.</p>
  <label class="chk"><input type="checkbox" id="rz-ava" checked> Borrar también lo de Ava de prueba (fichas, chat con Lumi, dibujos, mensajes)</label>
  <label class="chk"><input type="checkbox" id="rz-din" checked> Borrar los gastos e ingresos de prueba (los objetivos de ahorro se quedan)</label>
  <label class="chk"><input type="checkbox" id="rz-not"> Borrar notas y chat de pareja</label>
  <label class="chk"><input type="checkbox" id="rz-hor"> Borrar los horarios puestos</label>
  <label class="lab">Monedas para empezar cada uno</label><input class="campo" id="rz-m" type="number" min="0" value="0">
  <label class="lab">Estrellas para empezar Ava</label><input class="campo" id="rz-e" type="number" min="0" value="10">
  <label class="lab">Escribe EMPEZAR para confirmar</label><input class="campo" id="rz-c" placeholder="EMPEZAR" autocapitalize="characters">
  <button class="btn" onclick="reiniciarYa()">Poner a cero y empezar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function reiniciarYa() {
  const p = { confirmar: $('rz-c').value.trim(), ava: $('rz-ava').checked, dinero: $('rz-din').checked, notas: $('rz-not').checked, horario: $('rz-hor').checked, monedas: Number($('rz-m').value) || 0, estrellasAva: Number($('rz-e').value) || 0 };
  if (p.confirmar.toUpperCase() !== 'EMPEZAR') { toast('Escribe EMPEZAR para confirmar'); return; }
  cerrarModal(); act('reiniciar', p, '¡Todo a cero! Empezamos de verdad', () => { sonido('premio'); confeti(80); });
}
/* Perfil › Seguridad: PIN, dispositivos conectados y registro de accesos */
function seccionSeguridad() {
  const sg = S.d.seguridad;
  let h = `<div class="sec-t">🔐 Seguridad</div>`;
  if (sg && sg.pinCorto) h += '<div class="aviso oro"><b>Pon un PIN de 6 cifras</b>Es mucho más difícil de adivinar.</div>';
  h += `<div class="fila2"><input class="campo" id="pa" type="password" inputmode="numeric" maxlength="6" placeholder="PIN actual"><input class="campo" id="pn" type="password" inputmode="numeric" maxlength="6" placeholder="PIN nuevo (6 números)"></div><button class="btn" onclick="cambiaPin()">Cambiar mi PIN</button>`;
  if (!sg) return h;
  h += `<details class="det"><summary>📱 Mis dispositivos conectados (${sg.misSesiones.length})</summary><ul class="lista">${sg.misSesiones.map((x) => `<li><span>${esc(x.disp)}${x.actual ? ' <b>· este</b>' : ''}<br><small class="nota">Desde ${esc(x.creado)} · último uso ${esc(x.ultimo)}</small></span>${x.actual ? '' : `<button class="mini gris" data-id="${x.id}" onclick="act('cerrarSesion',{id:this.dataset.id},'Sesión cerrada')">Cerrar</button>`}</li>`).join('')}</ul><button class="btn sec" onclick="preguntar('Cerrar en todos','Se cierra tu sesión en todos los demás dispositivos. Tendrán que volver a poner el PIN.','Cerrar',()=>act('cerrarSesiones',{},'Cerradas'))">Cerrar mi sesión en todos los demás</button></details>`;
  h += `<details class="det"><summary>👥 Sesiones de los demás</summary><ul class="lista">${sg.otras.map((o) => `<li><span>${esc(o.nombre)}<br><small class="nota">${o.sesiones} ${o.sesiones === 1 ? 'dispositivo' : 'dispositivos'}</small></span>${o.sesiones ? `<button class="mini gris" data-u="${o.id}" onclick="preguntar('Cerrar sesiones','${esc(o.nombre)} tendrá que volver a entrar en todos sus dispositivos.','Cerrar',()=>act('cerrarSesiones',{usuario:'${o.id}'},'Cerradas'))">Cerrar todas</button>` : ''}</li>`).join('')}</ul></details>`;
  h += `<details class="det"><summary>🧾 Últimos accesos</summary><ul class="lista">${sg.accesos.map((x) => `<li><span>${esc(x.quien)} · ${esc(x.evento)}<br><small class="nota">${esc(x.ts)}${x.disp ? ' · ' + esc(x.disp) : ''}</small></span></li>`).join('') || '<li><span class="nota">Sin registros todavía.</span></li>'}</ul></details>`;
  return h;
}
function cambiaPin() {
  const a = $('pa').value, n = $('pn').value;
  if (!/^\d{6}$/.test(n)) { toast('El PIN nuevo tiene que tener 6 números'); return; }
  call('pin', { actual: a, nuevo: n }, (r) => { if (!S.token) { S.pin = n; guardarSesion(); } S.d = r; cerrarModal(); render(); toast('PIN cambiado. Los demás dispositivos tendrán que volver a entrar.'); call('usuarios', {}, (x) => { S.users = x.usuarios; }, true); });
}
function subirFoto(inp) {
  const f = inp.files && inp.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    const img = new Image();
    img.onload = () => {
      const t = 160, cv = document.createElement('canvas'); cv.width = t; cv.height = t;
      const s = Math.min(img.width, img.height), ctx = cv.getContext('2d');
      ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, t, t);
      let q = .8, url = cv.toDataURL('image/jpeg', q);
      while (url.length > 45000 && q > .3) { q -= .1; url = cv.toDataURL('image/jpeg', q); }
      cerrarModal(); act('foto', { foto: url }, '¡Foto puesta!');
    };
    img.src = rd.result;
  };
  rd.readAsDataURL(f);
}

/* ================= AVA ================= */
const ICONOS = [['vest', 'M8 3l-5 4 3 3 2-1v12h8V9l2 1 3-3-5-4a4 4 0 0 1-8 0z'], ['dient', 'M4 20l9-9M13 11l3-3 4 4-3 3zM16 8l2-2'], ['desayun', 'M5 10h12v4a6 6 0 0 1-12 0zM17 11h1a2 2 0 0 1 0 4h-1M8 3v3M12 3v3'], ['mochila', 'M6 8h12v12H6zM9 8V6a3 3 0 0 1 6 0v2M9 13h6'], ['deber', 'M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-7v14M16 9h2M16 12h2'], ['ropa', 'M5 9h14l-2 11H7zM8 9l2-5M16 9l-2-5'], ['jugu', 'M4 10h16v10H4zM2 6h20v4H2zM12 6v14'], ['duch', 'M7 4h6a3 3 0 0 1 3 3v1M4 12h16M7 16v2M12 16v3M17 16v2'], ['habit', 'M3 11l9-7 9 7v9H3zM9 20v-6h6v6']];
const EMOJI_TAREA = [['vest', '👕'], ['dient', '🪥'], ['desayun', '🥣'], ['mochila', '🎒'], ['deber', '📚'], ['ropa', '🧺'], ['jugu', '🧸'], ['duch', '🛁'], ['pijam', '🛁'], ['cen', '🍽️'], ['com', '🍝'], ['habit', '🛏️'], ['cama', '🛏️'], ['lee', '📖'], ['mesa', '🍴'], ['agua', '💧']];
const emojiTarea = (n) => { n = String(n).toLowerCase(); const x = EMOJI_TAREA.find((i) => n.includes(i[0])); return x ? x[1] : '⭐'; };
const EMOJI_PREMIO = [['dibujos', '📺'], ['tele', '📺'], ['dibuj', '🖍️'], ['peli', '🍿'], ['cine', '🎬'], ['parque de bolas', '🎪'], ['bolas', '🎪'], ['parque', '🛝'], ['juguete grande', '🎁'], ['juguete', '🧸'], ['helado', '🍦'], ['tablet', '📱'], ['piscina', '🏊'], ['chuche', '🍬'], ['pizza', '🍕'], ['excursi', '🚗'], ['cuento', '📚'], ['baile', '💃'], ['tarde', '🌳'], ['noche', '🌙'], ['libro', '📚']];
const emojiPremio = (p) => { if (p.icono) return p.icono; const n = String(p.nombre).toLowerCase(); const x = EMOJI_PREMIO.find((i) => n.includes(i[0])); return x ? x[1] : '🎁'; };
const TCOL = ['#8E2A4B', '#4D8DF7', '#3FA556', '#E0A000', '#7C5CFF', '#2EA3A3', '#E85D9A', '#5E6AD2'];
const CARAS = [['feliz', 'Feliz', '😄'], ['normal', 'Normal', '🙂'], ['cansada', 'Cansada', '🥱'], ['triste', 'Triste', '😢'], ['enfadada', 'Enfadada', '😠']];
const al = (l) => l[Math.floor(Math.random() * l.length)];
const FRASES = {
  vest: ['¡Ay, Ava, qué guapa vas hoy!', '¡Vestida y lista, Ava! Hoy va a ser un día genial.', '¡Mira qué bien te has vestido tú solita, Ava!', '¡Guau, Ava! Con esa ropa vas a brillar todo el día.'],
  dient: ['¡Dientes súper limpios, Ava! Qué sonrisa más bonita.', '¡Ni un bichito en esos dientes! Muy bien, Ava.', '¡Brillan como estrellas, Ava!', '¡Eso es, Ava! Dientes de campeona.'],
  desayun: ['¡Qué rico el desayuno, Ava! Ya tienes energía para todo el día.', '¡Barriga contenta, Ava! Ahora a por el día.', '¡Ñam, ñam! Muy bien, Ava, así crecerás fuerte.'],
  mochila: ['¡Mochila lista, Ava! Qué organizada eres.', '¡Muy bien, Ava! No se te olvida nada.', '¡Eres una máquina, Ava! Mochila preparada.'],
  deber: ['¡Deberes terminados, Ava! Qué lista eres.', '¡Lo has conseguido, Ava! Estoy muy orgullosa de ti.', '¡Bravo, Ava! Has trabajado un montón.'],
  ropa: ['¡Buf, Ava! Menos mal que te has quitado esa ropa, ¡olía a aventura!', '¡Canasta, Ava! Ropa sucia a su sitio.', '¡Así me gusta, Ava! El cesto está contento.'],
  jugu: ['¡Qué ordenado está todo, Ava! Los juguetes te dan las gracias.', '¡Habitación de princesa, Ava!', '¡Muy bien, Ava! Cada juguete en su casita.'],
  cen: ['¡Qué bien has cenado, Ava! Ahora a descansar.', '¡Plato limpio, Ava! Muy bien.', '¡Ñam! Cena terminada, campeona.'],
  com: ['¡Qué bien has comido, Ava!', '¡Barriga llena, corazón contento, Ava!', '¡Muy bien, Ava! Así tendrás energía para jugar.'],
  duch: ['¡Qué bien hueles, Ava! Ya estás limpita para mañana.', '¡Pijama puesto, Ava! Hora de descansar como una reina.', '¡Limpita y calentita, Ava! Muy bien.'],
  general: ['¡Muy bien hecho, Ava!', '¡Eres una campeona, Ava!', '¡Genial, Ava! Lo has hecho fenomenal.']
};
const SIGUIENTE = ['¿Vamos ahora a por {t}?', 'La siguiente misión es {t}. ¿Te animas?', 'Ahora toca {t}. ¡Tú puedes, Ava!'];
const icono = (n) => { n = String(n).toLowerCase(); const x = ICONOS.find((i) => n.includes(i[0])); return x ? x[1] : 'M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z'; };
function frase(n) { n = String(n).toLowerCase(); const k = Object.keys(FRASES).find((x) => n.includes(x)) || 'general'; return al(FRASES[k]); }
const minus = (t) => String(t).charAt(0).toLowerCase() + String(t).slice(1);

// Lumi: cantante K-pop original con alitas de mariposa; parpadea, saluda y mueve la boca al hablar
/* Lumi en dibujo 3D (poses: hola, celebra, calma, noche, piensa, canta). Si no carga la imagen, sale la Lumi de siempre */
function lumiPose() {
  if (S.lumiPose) return S.lumiPose;
  if (typeof esNoche === 'function' && S.d && S.d.modo === 'ava' && esNoche()) return 'noche';
  const h = new Date().getHours(); if (h >= 21) return 'noche';
  const d = S.d; if (d && d.tareas && d.tareas.length && d.tareas.every((t) => t.estado !== 'pendiente')) return 'celebra';
  return 'hola';
}
function lumiImg(size, pose) {
  pose = pose || lumiPose();
  return `<img class="lumi-img" src="img/lumi-${pose}.webp" alt="Lumi" style="height:${Math.round(size * 1.25)}px" onerror="this.outerHTML=lumiSvg(${size})">`;
}
function sticker3d(n, size) { return `<img class="st3d" src="img/st-${n}.webp" alt="" style="height:${size}px">`; }
function lumiSvg(size) {
  return `<svg class="lumi-svg" width="${size}" height="${Math.round(size * 1.15)}" viewBox="0 0 120 138" aria-hidden="true">
  <g class="alas"><path d="M52 92C30 70 6 76 10 96c3 14 28 14 42 2z" fill="#C9B5FF" opacity=".9"/><path d="M68 92c22-22 46-16 42 4-3 14-28 14-42 2z" fill="#9BE3A9" opacity=".9"/></g>
  <path d="M38 138c0-26 9-40 22-40s22 14 22 40z" fill="#7C5CFF"/>
  <path d="M60 104l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#FFC23D"/>
  <g class="brazo"><path d="M80 108c8-4 14-14 16-24" stroke="#FFE0C7" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="96" cy="82" r="6" fill="#FFE0C7"/></g>
  <path d="M40 108c-6 6-8 14-8 22" stroke="#FFE0C7" stroke-width="8" stroke-linecap="round" fill="none"/>
  <rect x="55" y="80" width="10" height="12" rx="4" fill="#FFE0C7"/>
  <circle cx="34" cy="24" r="13" fill="#FF7AB6"/><circle cx="86" cy="24" r="13" fill="#FF7AB6"/>
  <path d="M30 56c-2-26 12-38 30-38s32 12 30 38c-2 16-10 26-30 26S32 72 30 56z" fill="#2EC4B6"/>
  <ellipse cx="60" cy="56" rx="24" ry="26" fill="#FFE0C7"/>
  <path d="M36 50c4-16 14-22 24-22s20 6 24 22c-8-6-14-8-18-8l-6 6-4-6c-6 0-12 2-20 8z" fill="#2EC4B6"/>
  <path d="M84 20l2 4 4 .5-3 3 .7 4-3.7-2-3.7 2 .7-4-3-3 4-.5z" fill="#FFC23D"/>
  <g class="ojos"><ellipse cx="50" cy="58" rx="4" ry="5.2" fill="#2A2150"/><ellipse cx="70" cy="58" rx="4" ry="5.2" fill="#2A2150"/><circle cx="51.5" cy="56" r="1.5" fill="#fff"/><circle cx="71.5" cy="56" r="1.5" fill="#fff"/></g>
  <circle cx="44" cy="66" r="3.4" fill="#FF9DB5" opacity=".75"/><circle cx="76" cy="66" r="3.4" fill="#FF9DB5" opacity=".75"/>
  <path class="boca-c" d="M54 69c3 3.5 9 3.5 12 0" stroke="#B0475E" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <ellipse class="boca-a" cx="60" cy="70" rx="4.5" ry="3.5" fill="#B0475E"/>
  <path d="M36 52c-4 6-4 14 0 18M38 70c6 6 10 7 14 6" stroke="#2A2150" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="53" cy="76" r="2.4" fill="#2A2150"/>
</svg>`;
}
function lumiDice(t, sinVoz, tono) {
  S.lumiTexto = t;
  const b = $('lumi-bocadillo'); if (b) { b.textContent = t; b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); }
  if (!sinVoz) hablar(t, tono);
}
function saludoLumi(d) {
  const hr = new Date().getHours();
  /* 3.80 · No saluda siempre igual (cambia con el día y la hora, no a cada momento) */
  const sem = new Date().getDate() * 3 + hr, uno = (l) => l[sem % l.length];
  const hola = hr < 13 ? uno(['Buenos días, Ava.', '¡Buenos días, dormilona!', '¡Anda, ya estás aquí! Buenos días.']) : (hr < 20 ? uno(['Hola, Ava.', '¡Hola, hola!', 'Ey, Ava, ¡qué bien que vienes!']) : uno(['Buenas noches, Ava.', 'Hola, Ava. Ya es de noche.']));
  if (esNoche()) return 'Ava, ya es hora de dormir. Mañana jugamos un montón. Buenas noches. 🌙';
  const hoyP = (d.proximos || []).filter((p) => p.faltan === 0);
  if (hoyP.length) { const p = hoyP[0]; return p.tipo === 'cumple' ? (p.esAva ? '¡FELIZ CUMPLEAÑOS, AVA! ¡Hoy es tu día!' : `${hola} ¡Hoy es el cumple de ${p.nombre}! No te olvides de felicitarle.`) : `${hola} ¡Hoy es ${p.nombre}!`; }
  const pend = d.tareas.filter((t) => t.estado === 'pendiente');
  const premio = (d.tienda || []).filter((p) => p.estrellas > d.yo.saldo).sort((a, b) => a.estrellas - b.estrellas)[0];
  const cerca = (d.proximos || []).find((p) => p.faltan > 0 && p.faltan <= 30 && (p.esAva || /reyes/i.test(p.nombre)));
  if (!d.tareas.length) return `${hola} Hoy no hay misiones, qué suerte. ${uno(['¿Hacemos una ficha o dibujamos algo?', '¿Qué te apetece hacer?'])}`;
  if (!pend.length) {
    if (premio && premio.estrellas - d.yo.saldo <= 3) return `${hola} Ya has terminado todo. Y oye, te ${premio.estrellas - d.yo.saldo === 1 ? 'falta solo 1 estrella' : 'faltan solo ' + (premio.estrellas - d.yo.saldo) + ' estrellas'} para ${minus(premio.nombre)}. ¿Hacemos una ficha y la consigues?`;
    if (cerca) return `${hola} Todo hecho, qué máquina. Oye, ${cerca.faltan === 1 ? 'queda 1 día' : 'quedan ' + cerca.faltan + ' días'} para ${cerca.esAva ? 'tu cumple' : cerca.nombre}. ¿Qué te gustaría pedir?`;
    return `${hola} ${uno(['Has hecho todas tus misiones. ¿Jugamos a las letras?', 'No te queda ni una misión. ¡Qué crack! ¿Hacemos una ficha?'])}`;
  }
  const pq = preguntaAnimo(d);
  if (pq) return `${hola} ${pq} Toca una carita.`;
  const toca = siguienteMision(d);
  const hs = d.horas || {}, ahoraM = new Date().getHours() * 60 + new Date().getMinutes(), aM = (x) => { const m = /^(\d{1,2}):(\d{2})$/.exec(x || ''); return m ? +m[1] * 60 + +m[2] : 9999; };
  if (ahoraM >= aM(hs.dormir) - 15) return `Ava, ya casi es hora de dormir. ${toca ? '¿Terminamos ' + minus(toca.nombre) + '?' : '¡A la cama, campeona!'}`;
  if (toca && /duch|pijam/i.test(toca.nombre) && ahoraM >= aM(hs.ducha)) return `${hola} Es la hora de la ducha. Venga, ¡al agua, patito! 🛁`;
  if (toca && /cen/i.test(toca.nombre) && ahoraM >= aM(hs.cena)) return `${hola} A cenar, que me suenan las tripas hasta a mí.`;
  if (toca && /deber/i.test(toca.nombre)) return `${hola} Primero los deberes y luego a jugar, ¿vale? Venga, que son un ratito.`;
  if (toca) return `${hola} Te ${pend.length === 1 ? 'queda solo 1 misión' : 'quedan ' + pend.length + ' misiones'}. Ahora toca ${minus(toca.nombre)}.`;
  return `${hola} Te quedan ${pend.length} ${pend.length === 1 ? 'misión' : 'misiones'}. ¿Empezamos por ${minus(pend[0].nombre)}?`;
}
function momentoAva() { return new Date().getHours() < 15 ? 'mañana' : 'tarde'; }
function preguntaAnimo(d) {
  const m = momentoAva();
  if (m === 'mañana') return d.animoManana ? '' : '¿Cómo te has levantado hoy?';
  return d.animoTarde ? '' : (d.sinCole ? '¿Qué tal estás esta tarde?' : '¿Qué tal ha ido el cole?');
}

/* Orden de las misiones según el momento del día */
const ORDEN_MISION = [['vest', 1], ['desayun', 2], ['dient', 3], ['mochila', 4], ['com', 5], ['deber', 6], ['jugu', 7], ['ropa', 8], ['duch', 9], ['pijam', 9], ['cen', 10]];
function ordenMision(n) { n = String(n).toLowerCase(); const x = ORDEN_MISION.find((i) => n.includes(i[0])); return x ? x[1] : 6; }
function siguienteMision(d) {
  const pend = d.tareas.filter((t) => t.estado === 'pendiente').sort((a, b) => ordenMision(a.nombre) - ordenMision(b.nombre));
  const h = new Date().getHours();
  if (h >= 14) { const tarde = pend.find((t) => ordenMision(t.nombre) >= 5 && !/dient/i.test(t.nombre)); if (tarde) return tarde; }
  return pend[0];
}
function esNoche() {
  const hs = (S.d && S.d.horas) || {}, m = new Date().getHours() * 60 + new Date().getMinutes();
  const aM = (x, def) => { const r = /^(\d{1,2}):(\d{2})$/.exec(x || def); return +r[1] * 60 + +r[2]; };
  return m >= aM(hs.limite, '22:00') || m < aM(hs.despertar, '07:00');
}
function siNoche() { if (!esNoche()) return false; sonido('burbuja'); lumiDice(al(['Uy, qué tarde es. Ahora no hay juegos, ni fichas, ni pizarra. Venga, a dormir y mañana más. 🌙', 'Es hora de dormir, Ava. Hasta yo tengo sueño. Buenas noches.'])); return true; }
/* Estrellas que papá o mamá dan o quitan, con su motivo */
function avaNoticias() {
  const n = (S.d.noticias || [])[0]; if (!n || S.noticiaAbierta) return;
  S.noticiaAbierta = n.id;
  const bien = n.n > 0, k = Math.abs(n.n);
  const frase = bien ? `¡${n.de} te ha dado ${k === 1 ? 'una estrella' : k + ' estrellas'}, Ava! Porque ${n.motivo}. ¡Qué orgullo!` : `Ava, ${n.de} te ha quitado ${k === 1 ? 'una estrella' : k + ' estrellas'}. Porque ${n.motivo}. No pasa nada: mañana lo haces mejor, ¿vale?`;
  modal(`<div class="noticia ${bien ? 'bien' : 'mal'}"><div class="not-ico">${bien ? sticker3d(al(['estrella', 'trofeo', 'corazon', 'arcoiris', 'cohete']), 150) : sticker3d('animo', 150)}</div><div class="not-num">${bien ? '+' : '−'}${k}</div><div class="not-de">${n.de === 'Papá' ? '👨' : n.de === 'Mamá' ? '👩' : '🧑'} ${esc(n.de)}</div><p>${esc(n.motivo)}</p><button class="btn" onclick="cerrarNoticia('${n.id}')">${bien ? '¡Bien! 🎉' : 'Vale 💪'}</button></div>`);
  if (bien) { sonido('premio'); confeti(60); } else sonido('burbuja');
  setTimeout(() => hablar(frase, bien ? 'alegre' : 'calma'), 400);
}
function cerrarNoticia(id) { cerrarModal(); call('noticiaVista', { id }, (r) => { S.d = r; S.noticiaAbierta = null; render(); }, true); }
function verMisEstrellas() {
  const h = (S.d.historial || []).slice(0, 8);
  modal(`<h3 style="text-align:center">⭐ Mis estrellas: ${S.d.yo.saldo}</h3><div class="hist-e">${h.map((m) => `<div class="he ${m.n >= 0 ? 'mas' : 'menos'}"><span class="he-n">${m.n >= 0 ? '+' + m.n : m.n}</span><span class="he-ico">${m.n < 0 ? '💔' : /Premio de/.test(m.motivo) ? '🏅' : /ficha/i.test(m.motivo) ? '📝' : /Juegos/.test(m.motivo) ? '🎮' : /Canje/.test(m.motivo) ? '🎁' : emojiTarea(m.motivo)}</span><span class="he-t">${esc(m.motivo.replace(/^Estrella: /, ''))}</span></div>`).join('') || '<div class="vacio">Todavía no hay estrellas.</div>'}</div><button class="btn" onclick="cerrarModal()">Cerrar</button>`);
  const u = h[0]; if (u) hablar(`Tienes ${S.d.yo.saldo} estrellas. La última: ${u.n >= 0 ? 'ganaste ' + u.n : 'perdiste ' + Math.abs(u.n)}, por ${u.motivo.replace(/^Estrella: |^Premio de |^Te ha quitado /, '')}.`);
}

function renderAva() {
  const d = S.d;
  const hechas = d.tareas.filter((t) => t.estado !== 'pendiente').length, quedan = d.tareas.length - hechas;
  let h = `<div class="ava"><header><div class="yo">${avatar(d.yo, 66)}<div><div class="ahola">¡Hola, ${esc(d.yo.nombre)}!</div><div class="asub">${quedan ? `Te ${quedan === 1 ? 'queda' : 'quedan'} <b>${quedan}</b> ${quedan === 1 ? 'misión' : 'misiones'}` : '¡Todas las misiones hechas!'} ${'<span class="bolita on"></span>'.repeat(hechas)}${'<span class="bolita"></span>'.repeat(quedan)}</div></div></div><button class="estrellas" id="mis-estrellas" onclick="verMisEstrellas()" aria-label="Mis estrellas">${STAR} ${d.yo.saldo}</button></header>`;
  h += '<div class="acol">';
  h += `<div class="lumi-card"><button class="lumi-btn" onclick="abrirLumi()" aria-label="Hablar con Lumi">${lumiImg(96)}</button><div class="lumi-txt"><b>Lumi</b><p id="lumi-bocadillo">${esc(S.lumiTexto || saludoLumi(d))}</p></div></div>`;
  h += cuentaNavidad();
  const preg = preguntaAnimo(d);
  if (preg) h += `<div class="panel animo-q"><h3>${preg}</h3><div class="caras">${CARAS.map((c) => `<button data-e="${c[0]}" onclick="avaCara(this.dataset.e)"><span class="emo">${c[2]}</span>${c[1]}</button>`).join('')}</div></div>`;
  h += '<div class="agrid">';
  d.tareas.forEach((t, i) => {
    const cls = t.estado === 'aprobada' ? ' ok' : (t.estado === 'esperando' ? ' espera' : '');
    const txt = t.estado === 'aprobada' ? '¡Conseguido! ⭐' : (t.estado === 'esperando' ? 'Papá o mamá lo miran' : 'Toca cuando acabes');
    h += `<button class="atile${cls}" ${t.estado === 'aprobada' ? 'disabled ' : ''}data-id="${t.id}" onclick="avaToca(this.dataset.id)"><span class="ic" style="--tc:${TCOL[i % TCOL.length]}">${t.estado === 'aprobada' ? '✅' : emojiTarea(t.nombre)}</span>${esc(t.nombre)}<small>${txt}</small></button>`;
  });
  if (!d.tareas.length) h += '<div class="panel">¡Hoy no hay misiones!</div>';
  h += '</div>';
  const cerrado = !d.deberesOk;
  h += `<div class="botones3 b4 b5 b6"><button class="botonazo" style="background:#7C5CFF" onclick="abrirFichas()"><span class="bemo">📝</span>Fichas</button><button class="botonazo${cerrado ? ' cerrado' : ''}" style="background:#E85D9A" onclick="${cerrado ? "primeroDeberes('pizarra')" : 'abrirPizarra()'}"><span class="bemo">${cerrado ? '🔒' : '🎨'}</span>Pizarra</button><button class="botonazo" style="background:#2EA3A3" onclick="abrirLumi()"><span class="bemo">💬</span>Lumi</button><button class="botonazo" style="background:#3F5BD9" onclick="abrirMusica()"><span class="bemo">🎵</span>Música</button><button class="botonazo" style="background:#E0442B" onclick="abrirDibujos()"><span class="bemo">📺</span>Dibujos</button><button class="botonazo${cerrado ? ' cerrado' : ''}" style="background:#FF8A3D" onclick="${cerrado ? "primeroDeberes('juegos')" : 'abrirJuegos()'}"><span class="bemo">${cerrado ? '🔒' : '🎮'}</span>Juegos</button></div>`;
  h += walkieAva(d) + '</div><div class="alado">';
  if (d.mensajes && d.mensajes.length) h += '<div class="panel" style="background:#FFF0F6"><h3>💌 Mensaje de ' + esc(d.mensajes[0].deNombre || (d.mensajes[0].de === 'enrique' ? 'papá' : 'mamá')) + '</h3><p style="margin:0;font-size:18px">' + esc(d.mensajes[0].texto) + '</p><button class="pbtn" style="margin-top:8px" data-id="' + d.mensajes[0].id + '" onclick="leerMensaje(this.dataset.id)">🔊 Escuchar otra vez</button></div>';
  const prox = (d.proximos || []).slice(0, 3);
  if (prox.length) {
    h += '<div class="panel"><h3>⏳ ¿Cuánto falta?</h3>';
    prox.forEach((p) => { h += `<div class="cuenta"><span class="num">${p.faltan === 0 ? '¡HOY!' : p.faltan}</span><span>${p.tipo === 'cumple' ? '🎂 ' : (/navidad|reyes/i.test(p.nombre) ? '🎄 ' : '')}${p.faltan === 0 ? '' : (p.faltan === 1 ? 'día para ' : 'días para ')}${p.tipo === 'cumple' ? (p.esAva ? 'tu cumple' : 'el cumple de ' + esc(p.nombre)) : esc(p.nombre)}</span></div>`; });
    h += '</div>';
  }
  if (d.eventos && d.eventos.length) h += '<div class="panel"><h3>📅 Hoy</h3>' + d.eventos.map((e) => `<div class="cuenta"><span class="num" style="font-size:18px">${esc(e.inicio || 'Hoy')}</span><span>${esc(e.titulo)}</span></div>`).join('') + '</div>';
  if (!preg) {
    const cara = (e) => (CARAS.find((c) => c[0] === e) || [])[2] || '❔';
    h += `<div class="panel animo-hecho" onclick="if(event.target.tagName!=='BUTTON')hablar('Al levantarte estabas ${esc(d.animoManana || 'sin decir')}${momentoAva() === 'tarde' ? ', y por la tarde estás ' + esc(d.animoTarde || 'sin decir') : ''}. Si quieres cambiarlo, toca las flechas.')"><h3>Hoy te sientes</h3><div class="animo-fila"><span>Al levantarte ${cara(d.animoManana)}</span>${momentoAva() === 'tarde' ? `<span>Por la tarde ${cara(d.animoTarde)}</span>` : ''}</div><button class="pbtn icono-b" onclick="cambiaAnimo()" aria-label="Cambiar cómo me siento">🔄</button></div>`;
  }
  h += `<div class="panel tienda"><h3>🎁 Mi tienda · tienes ${d.yo.saldo} ⭐</h3><div class="tgrid">`;
  d.tienda.forEach((p) => {
    const si = d.yo.saldo >= p.estrellas, pedido = (d.pedidos || {})[p.id], pct = Math.min(100, Math.round(d.yo.saldo / Math.max(1, p.estrellas) * 100));
    h += `<button class="tpremio${si ? ' si' : ''}${pedido ? ' pedido' : ''}" data-id="${p.id}" onclick="tocaPremio(this.dataset.id)"><span class="pemo">${emojiPremio(p)}</span><span class="pnom">${esc(p.nombre)}</span><span class="pcoste">${p.estrellas} ⭐</span><span class="pbar"><i style="width:${pct}%"></i></span><small>${pedido ? '¡Pedido! 💌' : si ? '¡Te llega!' : 'Faltan ' + (p.estrellas - d.yo.saldo)}</small></button>`;
  });
  h += '</div></div></div><button class="salir" onclick="salir()">Cambiar de usuario</button><div style="text-align:center;font-size:11px;opacity:.45;margin-top:4px">versión ' + VERSION_APP + ' · Servidor ' + esc(d.version || '?') + '</div></div>';
  $('app').innerHTML = h;
  if (!document.querySelector('.pizarra')) avaAhora('Inicio', `${hechas} de ${d.tareas.length} misiones hechas`);
  avaAlAbrir();
  if ((d.noticias || []).length) setTimeout(avaNoticias, 900);
}
function cambiaAnimo() {
  modal(`<h3 style="text-align:center">¿Cómo estás ahora?</h3><div class="caras grande">${CARAS.map((c) => `<button data-e="${c[0]}" onclick="cerrarModal();avaCara(this.dataset.e)"><span class="emo">${c[2]}</span>${c[1]}</button>`).join('')}</div><button class="btn sec" onclick="cerrarModal()">Cerrar</button>`);
  hablar('¿Cómo estás ahora, Ava?');
}
function primeroDeberes(que) {
  sonido('burbuja');
  if (!lenguaHoy()) { /* 3.65: la primera ficha del día, de Lengua */
    const t = (S.d.fichasInfo || {}).primeraLengua, fx = FICHAS.find((f) => f[1] === t);
    lumiDice('¡Primero una de letras y luego jugamos!' + (fx ? ' Hoy toca ' + fx[2] + '.' : ''));
    setTimeout(() => { try { abrirFichas(); } catch (e) {} }, 2200);
    return;
  }
  const deb = S.d.tareas.find((t) => /deberes/i.test(t.nombre));
  const f = deb && deb.estado === 'esperando' ? `¡Ya casi, Ava! Papá o mamá tienen que mirar tus deberes. Cuando los aprueben, se abre ${que === 'juegos' ? 'los juegos' : 'la pizarra'}.` : `Primero los deberes, Ava. Cuando los termines y papá o mamá los revisen, ¡${que === 'juegos' ? 'a jugar' : 'a pintar'}!`;
  lumiDice(f);
}
function tocaPremio(id) {
  const d = S.d, p = d.tienda.find((x) => x.id === id); if (!p) return;
  const falta = p.estrellas - d.yo.saldo;
  if ((d.pedidos || {})[id]) { lumiDice(`Ya se lo he dicho a papá y a mamá. A ver si te lo dan pronto.`); return; }
  if (falta > 0) { sonido('burbuja'); lumiDice(`Para ${minus(p.nombre)} te faltan ${falta} ${falta === 1 ? 'estrella' : 'estrellas'}. Con unas misiones lo tienes.`); return; }
  modal(`<div style="text-align:center"><div style="font-size:90px">${emojiPremio(p)}</div><h3>${esc(p.nombre)}</h3><p class="nota">Cuesta ${p.estrellas} ⭐. Se lo pedimos a papá y mamá.</p></div><button class="btn" data-id="${id}" onclick="cerrarModal();pedirPremio(this.dataset.id)">¡Lo quiero! 💌</button><button class="btn sec" onclick="cerrarModal()">Ahora no</button>`);
  hablar(`¿Quieres ${minus(p.nombre)}? Se lo pido a papá y a mamá${/dibujos|peli|tele|parque|cine/i.test(p.nombre) ? ', y ellos te dicen cuándo hay un ratito' : ''}.`);
}
function pedirPremio(id) { call('pedirPremio', { id }, (r) => { S.d = r; sonido('premio'); confeti(40); lumiDice('Vale, pedido. Papá y mamá ya lo saben.'); render(); }); }
const svgIco = (p) => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
// Al abrir la app cada día: saludo, mensajes de papá y mamá, cumpleaños
function avaAlAbrir() {
  const d = S.d, hoy = d.fecha;
  let visto = ''; try { visto = localStorage.getItem('fm_ava_dia') || ''; } catch (e) {}
  if (visto !== hoy) {
    try { localStorage.setItem('fm_ava_dia', hoy); } catch (e) {}
    const fiesta = (d.proximos || []).find((p) => p.faltan === 0);
    setTimeout(() => {
      if (fiesta) { melodia(); confeti(80); }
      let t = saludoLumi(d);
      if (d.mensajes && d.mensajes.length) t += ` ¡Y tienes un mensaje de ${d.mensajes[0].deNombre || (d.mensajes[0].de === 'enrique' ? 'papá' : 'mamá')}! Dice: ${d.mensajes[0].texto}`;
      lumiDice(t);
      if (d.mensajes && d.mensajes.length) call('leido', { id: d.mensajes[0].id }, (r) => { S.d = r; }, true);
    }, 600);
  }
}
function leerMensaje(id) { const m = S.d.mensajes.find((x) => x.id === id); if (m) { hablar(m.texto); call('leido', { id }, (r) => { S.d = r; }, true); } }
function melodia() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const n = [523, 587, 659, 784, 659, 784, 1047], t0 = AC.currentTime;
    n.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(AC.destination); const t = t0 + i * .18; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.start(t); o.stop(t + .32); });
  } catch (e) {}
}
function lumiReacciona(p, ms) { S.lumiPose = p; document.querySelectorAll('.lumi-btn .lumi-img').forEach((x) => { x.src = 'img/lumi-' + p + '.webp'; x.classList.remove('rebota'); void x.offsetWidth; x.classList.add('rebota'); }); clearTimeout(S.tPose); S.tPose = setTimeout(() => { S.lumiPose = null; document.querySelectorAll('.lumi-btn .lumi-img').forEach((x) => { x.src = 'img/lumi-' + lumiPose() + '.webp'; }); }, ms || 3000); }
function avaToca(id) {
  lumiReacciona('celebra', 3500);
  const d = S.d, t = d.tareas.find((x) => x.id === id), va = t.estado === 'pendiente';
  if (va) {
    sonido('ok'); confeti(30);
    const sig = d.tareas.find((x) => x.estado === 'pendiente' && x.id !== id);
    let f = frase(t.nombre);
    if (sig) f += ' ' + al(SIGUIENTE).replace('{t}', minus(sig.nombre));
    else f += ' ¡Y ya no te queda ninguna misión! Papá o mamá lo van a revisar.';
    S.lumiTexto = f; hablar(f);
  } else sonido('burbuja');
  act('avaTarea', { id }, va ? 'Ahora papá o mamá lo revisan' : '');
}
const CARA_FRASE = { cansada: 'Vaya, Ava, estás cansadita. Hoy vamos con calma, ¿vale? Y esta noche, a dormir prontito.', feliz: '¡Qué bien, Ava! Me encanta verte tan contenta.', normal: 'Vale, Ava. Si te apetece, me cuentas algo o jugamos un rato.', triste: 'Oh, Ava, lo siento. ¿Vas a darle un abrazo a papá o a mamá? Seguro que te ayudan.', enfadada: 'Vamos a respirar juntas, Ava. Coge aire… y suéltalo despacito. Luego se lo cuentas a papá o a mamá.' };
function avaCara(e) { sonido('burbuja'); S.lumiTexto = CARA_FRASE[e]; hablar(CARA_FRASE[e]); act('avaAnimo', { estado: e }); }
function escribirA(id) {
  const c = S.d.contactos.find((x) => x.id === id), quien = id === 'enrique' ? 'papá' : 'mamá';
  modal(`<h3>Escribir a ${quien}</h3><p class="nota">Escribe o pulsa el micrófono y habla.</p><textarea class="campo" id="msg-ava" rows="3" style="font-size:20px"></textarea><button class="btn sec" onclick="dictar('msg-ava')">🎤 Hablar</button><button class="btn" data-id="${id}" onclick="enviaMsgAva(this.dataset.id)">Enviar a ${quien}</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function enviaMsgAva(id) { const t = $('msg-ava').value.trim(); if (!t) return; cerrarModal(); sonido('ok'); hablar('¡Enviado! Le va a encantar.'); call('escribir', { para: id, texto: t }, (r) => { S.d = r; render(); toast('¡Mensaje enviado!'); }); }
/* 3.40 · Dictar con fluidez: se ve que escucha, se va escribiendo lo que dices, aguanta las pausas y tú decides cuándo enviar */
function dictar(campo, alTerminar) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('Este navegador no deja usar el micrófono aquí. Escríbelo y dale a enviar'); const el = $(campo); if (el) el.focus(); return; }
  if (DICTA.vivo) { dictaFin(true); return; }
  pararVoz();
  const el = $(campo), base = el ? el.value.trim() : '';
  DICTA.vivo = true; DICTA.campo = campo; DICTA.fin = alTerminar; DICTA.base = base; DICTA.final = ''; DICTA.parcial = '';
  let c = $('dicta'); if (c) c.remove();
  c = document.createElement('div'); c.id = 'dicta'; c.className = 'dicta';
  c.innerHTML = `<div class="dicta-tarj"><div class="dicta-top"><span class="dicta-onda"><i></i><i></i><i></i><i></i><i></i></span><b id="dicta-est">Te escucho… habla tranquilo</b></div><div class="dicta-txt" id="dicta-txt"><span class="dicta-ph">Lo que digas va saliendo aquí</span></div><div class="dicta-bots"><button class="btn sec" onclick="dictaFin(false)">Cancelar</button><button class="btn" onclick="dictaFin(true)">${alTerminar ? '✓ Enviar' : '✓ Listo'}</button></div></div>`;
  document.body.appendChild(c);
  try { sonido('pop'); } catch (e) {}
  document.querySelectorAll('.mic').forEach((b) => b.classList.add('escuchando'));
  const arrancar = () => {
    if (!DICTA.vivo) return;
    const r = new SR(); DICTA.r = r; r.lang = 'es-ES'; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
    r.onresult = (e) => {
      let par = '';
      for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) DICTA.final = (DICTA.final + ' ' + t).trim(); else par += t; }
      DICTA.parcial = par.trim(); pintaDicta();
    };
    r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { toast('Dale permiso al micrófono para poder hablar'); dictaFin(false); } };
    /* Los móviles cortan solos en cada pausa: volvemos a escuchar hasta que tú le des a Enviar */
    r.onend = () => { if (DICTA.vivo) { if (DICTA.parcial) { DICTA.final = (DICTA.final + ' ' + DICTA.parcial).trim(); DICTA.parcial = ''; pintaDicta(); } setTimeout(arrancar, 250); } };
    try { r.start(); } catch (e) {}
  };
  arrancar();
}
const DICTA = { vivo: false };
function hablarAdulto(t) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '')); u.lang = 'es-ES'; u.rate = 1.05; const v = speechSynthesis.getVoices().find((x) => /^es(-ES)?/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {} }
function pintaDicta() {
  const z = $('dicta-txt'); if (!z) return;
  const t = (DICTA.final + ' ' + DICTA.parcial).trim();
  z.innerHTML = t ? `${esc(DICTA.final)} <span class="dicta-par">${esc(DICTA.parcial)}</span>` : '<span class="dicta-ph">Lo que digas va saliendo aquí</span>';
  z.scrollTop = z.scrollHeight;
  const el = $(DICTA.campo); if (el) el.value = (DICTA.base ? DICTA.base + ' ' : '') + t;
}
function dictaFin(ok) {
  if (!DICTA.vivo) return;
  DICTA.vivo = false; try { DICTA.r && DICTA.r.stop(); } catch (e) {}
  document.querySelectorAll('.mic').forEach((b) => b.classList.remove('escuchando'));
  const c = $('dicta'); if (c) c.remove();
  const t = (DICTA.final + ' ' + DICTA.parcial).trim(), el = $(DICTA.campo);
  if (!ok) { if (el) el.value = DICTA.base; return; }
  if (el) el.value = (DICTA.base ? DICTA.base + ' ' : '') + t;
  if (!t) { toast('No te he oído. Prueba otra vez o escríbelo'); return; }
  if (DICTA.fin) DICTA.fin(t);
}

/* ---------- chat con Lumi ---------- */
function ponPose(p) { document.querySelectorAll('.chat-lumi .lumi-img').forEach((i) => { i.src = 'img/lumi-' + p + '.webp'; }); }
function abrirLumi() {
  if (!MAGIA.lista) fetch('magia.json?t=' + Date.now(), { cache: 'no-store' }).then((r) => r.json()).then((l) => { MAGIA.lista = Array.isArray(l) ? l : []; MAGIA.t = Date.now(); ponBotonVideos(); }).catch(() => {});
  /* 3.78 · En Nochebuena y la noche de Reyes, aunque sea tarde, Lumi le puede enseñar otra vez los vídeos */
  if (esNoche() && nocheMagica()) { const lv = videosDe(personajeNoche()); if (lv.length) { if (lv.length > 1) elegirVideo(lv); else { MAGIA.repeticion = true; verMagia(lv[0]); } return; } }
  if (siNoche()) return;
  sonido('burbuja');
  /* Cada vez que entra, conversación nueva */
  S.lumiSesion = Date.now().toString(36); S.chat = [];
  const div = document.createElement('div'); div.className = 'pizarra lumichat';
  div.innerHTML = `<div class="barra-p"><b style="font-size:22px;flex:1">Hablar con Lumi</b><button class="pbtn morado" id="chat-videos" style="display:none" onclick="verVideosLumi()">🎬 Vídeos</button><button class="pbtn" onclick="toggleTeclado()" aria-label="Teclado">⌨️</button><button class="pbtn" onclick="cerrarLumi()">Salir</button></div>
  <div class="chat-zona"><div class="chat-lumi">${lumiImg(170, esNoche() ? 'noche' : 'hola')}</div><div class="chat-der"><div id="chat-palabra"></div><div id="chat-msgs" class="chat-msgs"></div></div></div>
  <div class="chat-voz"><button class="mic grande" onclick="hablarConLumi()" aria-label="Pulsa y habla con Lumi">🎤</button><span id="mic-txt">Pulsa y habla</span></div>
  <div class="chat-input" id="chat-teclado" style="display:none"><input id="chat-t" class="campo" placeholder="Escribe aquí…" onkeydown="if(event.key==='Enter')enviarLumi()"><button class="pbtn verde" onclick="enviarLumi()">Enviar</button></div>`;
  document.body.appendChild(div);
  avaAhora('Hablando con Lumi', '');
  pintarChat(); ponBotonVideos();
  preparaCharla();
  if (!S.chat.length) { const t = S.d.lumiActiva ? al(HOLAS) : '¡Hola, Ava! Soy Lumi. Todavía estoy aprendiendo a hablar, pero pronto podremos charlar.'; S.chat.push({ q: 'lumi', t }); pintarChat(); precargaVoz(t); hablar(t); }
}
/* 3.80 · Saludos y muletillas de persona: se guardan con su voz y suenan al momento mientras piensa la respuesta */
const HOLAS = ['Hola, Ava. Cuéntame, ¿qué tal estás?', '¡Anda, si eres tú! Qué bien. ¿Qué me cuentas?', 'Hola, hola. Te estaba esperando. ¿Hablamos un ratito?', 'Ey, Ava. ¿Qué haces? Cuéntame algo.'];
const MULETILLAS = ['Mmm, a ver…', 'Ay, espera, que lo pienso…', 'A ver, a ver…', 'Mmm…', 'Uy, déjame pensar…'];
function preparaCharla() { if (S.charlaLista) return; S.charlaLista = true; [FALLO_VOZ].concat(MULETILLAS, HOLAS).forEach((t, k) => setTimeout(() => precargaVoz(t), 700 + k * 900)); }
function muletilla() {
  const l = MULETILLAS.filter((x) => x !== S.ultMule && VOZ_CACHE['|' + x]); if (!l.length) return;
  S.ultMule = al(l); hablar(S.ultMule);
}
function tarjeta(i, si) {
  const m = S.chat[+i]; if (!m || m.r) return;
  m.r = si ? 'si' : 'no'; pintarChat(); sonido(si ? 'coin' : 'burbuja');
  hablar(si ? al(['Apuntado. Me encanta saber lo que te gusta.', '¡Anda, a mí también! Me lo apunto.']) : al(['Vale, ya sé que eso no te gusta.', 'Ah, pues nada, ese no. Me lo apunto.'])); sigueCharla();
  call('gusto', { texto: m.emoji + ' ' + m.t, si }, (r) => { delete r.lumi; S.d = r; }, true);
}
function toggleTeclado() { const t = $('chat-teclado'); t.style.display = t.style.display === 'none' ? 'flex' : 'none'; }
let ESCUCHA = null;
/* 3.80 · Charla seguida: Ava pulsa una vez y ya no hace falta más. Cuando Lumi acaba de hablar, escucha sola.
   Si toca mientras Lumi habla, Lumi se calla y la escucha. Tras dos silencios seguidos, deja de escuchar. */
function hablarConLumi(solo) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { if (!solo) { toggleTeclado(); toast('Esta tablet no deja usar el micrófono aquí'); } return; }
  const btn = document.querySelector('.mic.grande'); if (!btn) return;
  if (ESCUCHA) { if (!solo) ESCUCHA.enviar(); return; } /* segundo toque: envía ya lo que ha dicho */
  if (!solo) { S.charla = true; S.silencios = 0; }
  clearInterval(S.hablaT); clearTimeout(S.muleT); pararVoz(); /* si estaba a punto de contestar, se calla y la escucha */
  const r = new SR(); r.lang = 'es-ES'; r.interimResults = true; r.continuous = true; window.SR_USADO = true;
  let texto = '', provisional = '', timer = null, fin = false, fallos = 0;
  const dicho = () => (texto + ' ' + provisional).replace(/\s+/g, ' ').trim();
  /* Si la frase parece acabada contesta pronto; si se ha quedado a medias («y…», «porque…») o es muy corta, le da más tiempo */
  const pausa = () => { const t = sinTildes(dicho()), n = t.split(' ').length; if (/\b(y|o|que|porque|pues|entonces|como|con|de|del|la|el|las|los|un|una|mi|mis|a|al|en|es|eh|mmm|para|pero|si)$/.test(t)) return 3400; return provisional ? 2400 : n >= 3 ? 1500 : 2200; };
  const mostrar = () => { const z = $('mic-txt'); if (z) z.textContent = dicho() || (solo ? 'Te escucho…' : 'Te escucho… (toca otra vez para mandar)'); };
  const limpia = () => { clearTimeout(timer); clearTimeout(ESCUCHA && ESCUCHA.max); clearTimeout(ESCUCHA && ESCUCHA.nada); ESCUCHA = null; btn.classList.remove('escuchando'); };
  const enviar = () => {
    if (fin) return; fin = true; limpia();
    try { r.stop(); } catch (e) {}
    const t = dicho();
    if (t) { S.silencios = 0; $('chat-t').value = t; enviarLumi(); return; }
    S.silencios = (S.silencios || 0) + 1;
    if (solo && S.silencios < 2) { setTimeout(() => sigueCharla(), 250); return; }
    S.charla = false; if ($('mic-txt')) $('mic-txt').textContent = solo ? 'Pulsa cuando quieras seguir' : 'No te he oído, prueba otra vez';
  };
  const cancelar = () => { if (fin) return; fin = true; limpia(); try { r.abort(); } catch (e) {} if ($('mic-txt')) $('mic-txt').textContent = 'Pulsa y habla'; };
  ESCUCHA = { enviar, cancelar, max: setTimeout(enviar, 45000), nada: setTimeout(() => { if (!dicho()) enviar(); }, 12000) };
  btn.classList.add('escuchando'); mostrar(); if (!solo) sonido('pop');
  r.onresult = (e) => {
    provisional = '';
    for (let k = e.resultIndex; k < e.results.length; k++) { const tr = e.results[k][0].transcript; if (e.results[k].isFinal) texto += ' ' + tr; else provisional += tr; }
    mostrar(); clearTimeout(timer); if (dicho()) timer = setTimeout(enviar, pausa());
  };
  r.onerror = (e) => { if (e.error === 'no-speech' || e.error === 'aborted') return; if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { S.charla = false; cancelar(); if (!solo) toast('Hay que dar permiso al micrófono'); return; } enviar(); };
  r.onend = () => { if (fin) return; if (dicho()) { clearTimeout(timer); timer = setTimeout(enviar, 500); } else if (++fallos > 6) enviar(); else setTimeout(() => { if (!fin) { try { r.start(); } catch (e) { enviar(); } } }, 200); };
  try { r.start(); } catch (e) { enviar(); }
}
/* Cuando Lumi termina de hablar, vuelve a escuchar sola (si están charlando de voz) */
function sigueCharla() {
  if (!S.charla || !document.querySelector('.lumichat') || document.hidden) return;
  const id = VOZ_ID;
  trasVoz(() => { if (!S.charla || ESCUCHA || id !== VOZ_ID || !document.querySelector('.lumichat') || $('magia') || $('lumi-prep') || S.chat.some((m) => m.q === 'lumi pensando')) return; hablarConLumi(true); }, 40000);
}
function pintarChat() {
  const z = $('chat-msgs'); if (!z) return;
  z.innerHTML = S.chat.slice(-6).map((m, i, arr) => m.q === 'tarjeta'
    ? `<div class="tarjeta-chat"><span class="emoji">${esc(m.emoji)}</span><b>${esc(m.t)}</b>${m.r ? `<span class="tr-ok">${m.r === 'si' ? '¡Te gusta!' : 'No te gusta'}</span>` : `<div class="tr-bot"><button class="pbtn verde" data-i="${S.chat.length - arr.length + i}" onclick="tarjeta(this.dataset.i,true)">👍 ¡Sí!</button><button class="pbtn" data-i="${S.chat.length - arr.length + i}" onclick="tarjeta(this.dataset.i,false)">👎 No</button></div>`}</div>`
    : `<div class="burbuja ${m.q}">${esc(m.t)}</div>`).join('');
  z.scrollTop = z.scrollHeight;
}
function mostrarPalabra(p) {
  const z = $('chat-palabra'); if (!z || !p) return;
  z.innerHTML = `<div class="palabra-card"><div class="letras">${[...p].map((l, i) => `<span style="animation-delay:${i * .5}s">${esc(l)}</span>`).join('')}</div><button class="pbtn" onclick="deletrear('${esc(p)}')">🔊 Otra vez</button></div>`;
}
function deletrear(p) { hablar([...p].map((l) => (LETRAS[l] || l)).join(', ') + '. ' + p + '.'); mostrarPalabra(p); }
function nuevoTurno() {
  S.turnoL = (S.turnoL || 0) + 1; clearInterval(S.piensaT); clearInterval(S.hablaT); clearTimeout(S.muleT);
  if (S.chat) S.chat = S.chat.filter((m) => m.q !== 'lumi pensando');
  return S.turnoL;
}
/* 3.81 · Botón 🎬 dentro de la charla: los vídeos se abren con un toque, sin depender del micrófono */
function ponBotonVideos() { const b = $('chat-videos'); if (b) b.style.display = videosDe('').length ? '' : 'none'; }
function verVideosLumi() {
  const gs = sagas(); if (!gs.length) return;
  nuevoTurno(); callarOido(); pararVoz(); pintarChat(); ponPose('hola'); sonido('pop'); if ($('mic-txt')) $('mic-txt').textContent = 'Pulsa y habla';
  if (gs.length > 1) elegirSaga(); else verSaga(gs[0].k);
}
function enviarLumi() {
  const i = $('chat-t'); const t = i.value.trim(); if (!t) return;
  const turno = nuevoTurno(); /* 3.81 · si había otra respuesta en camino, ya no cuenta: solo se contesta a lo último */
  if (pideMagia(t)) { i.value = ''; return; }
  i.value = ''; S.chat.push({ q: 'nina', t }); S.chat.push({ q: 'lumi pensando', t: 'Lumi está pensando…' }); pintarChat();
  /* 3.40 · Si tarda, Lumi va diciendo que está buscando */
  clearInterval(S.piensaT); let np = 0; S.piensaT = setInterval(() => { const m = S.chat.find((x) => x.q === 'lumi pensando'); if (!m) { clearInterval(S.piensaT); return; } m.t = PIENSA[np++ % PIENSA.length]; pintarChat(); }, 2200);
  $('mic-txt').textContent = 'Lumi está pensando…';
  ponPose('piensa');
  const mg = magiasParaVer().slice(0, 8).map((m) => ({ id: m.id, de: m.de, fecha: m.desde, resumen: m.resumen || '' }));
  const porVoz = !!S.charla; clearTimeout(S.muleT);
  if (porVoz && Math.random() < .7) S.muleT = setTimeout(() => { if (VOZ_EST === '' && S.chat.some((m) => m.q === 'lumi pensando')) muletilla(); }, 900);
  call('lumi', { texto: t, sesion: S.lumiSesion, magia: mg, rapido: true }, (r) => {
    if (turno !== S.turnoL) { if (!r.rapido) { delete r.lumi; S.d = r; } return; }
    clearTimeout(S.muleT);
    ponPose('hola');
    S.chat = S.chat.filter((m) => m.q !== 'lumi pensando');
    const lm = r.lumi || {}, resp = lm.respuesta || '¿Me lo repites?';
    /* el servidor nuevo ya trae la voz; con el de antes, se pide aquí */
    const partes = (lm.voz && lm.voz.length ? lm.voz : partesVoz(resp).map((x) => ({ t: x }))).map((x) => { const q = x.audio ? Promise.resolve(x.audio) : (S.d.vozNatural ? pideVoz(x.t, lm.tono) : Promise.reject(new Error('sin voz'))); q.catch(() => {}); return { t: x.t, p: q }; });
    S.chat.push({ q: 'lumi', t: resp }); pintarChat();
    const yaSigue = !(lm.abrir || lm.video || lm.melodia || lm.mostrar);
    S.hablaT = trasVoz(() => { if (!document.querySelector('.lumichat') || ESCUCHA) return; hablar(resp, lm.tono, partes); if (yaSigue) sigueCharla(); }, 2500);
    clearInterval(S.piensaT);
    if (lm.palabra) mostrarPalabra(lm.palabra);
    if (lm.abrir) setTimeout(() => trasVoz(() => lumiPrepara(lm.abrir), 9000), 700);
    if (lm.video) { const pedido = personajePedido(t), li0 = pedido ? videosDe(pedido.k) : null, mv = pedido ? (li0.find((z) => z.id === lm.video) || li0[li0.length - 1]) : magiaExpandida().find((z) => z.id === lm.video) || magiasParaVer()[0]; if (mv) { const li = videosDe(personajeDe(mv)), e = elegirPorTexto(t, li, true); setTimeout(() => trasVoz(() => { if (li.length > 1 && !(e && e.m)) elegirVideo(li); else { MAGIA.repeticion = true; verMagia((e && e.m) || mv); } }, 12000), 700); } }
    if (lm.melodia) { if (lm.melodia.notas && !(S.d.canciones || []).some((c) => c.id === lm.melodia.id)) (S.d.canciones = S.d.canciones || []).push({ id: lm.melodia.id, titulo: lm.melodia.titulo, notas: lm.melodia.notas, origen: 'lumi' }); const mid = lm.melodia.id; setTimeout(() => { pararVoz(); const lc = document.querySelector('.lumichat'); if (lc) lc.remove(); abrirMelodica(mid); }, 3800); }
    if (lm.mostrar) { S.chat.push({ q: 'tarjeta', emoji: lm.mostrar.emoji, t: lm.mostrar.texto }); pintarChat(); }
    if ($('mic-txt')) $('mic-txt').textContent = S.charla ? 'Toca si quieres interrumpirme' : 'Pulsa y habla';
    if (!r.rapido) { delete r.lumi; S.d = r; } /* con el servidor nuevo, lo demás se pone al día al salir de la charla */
  }, true);
}
function cerrarLumi() { S.charla = false; nuevoTurno(); callarOido(); pararVoz(); clearTimeout(S.muleT); const p = document.querySelector('.lumichat'); if (p) p.remove(); render(); if (S.chat && S.chat.length > 1) setTimeout(() => refrescar(true), 300); }
const PIENSA = ['Dame un segundo, que estoy pensando…', 'Estoy buscando en mi baúl… 🧰', 'Uy, ¿dónde lo guardé? 🤔', 'Mirando en mi galería mágica… ✨', '¡Ya casi lo tengo!'];
/* 3.40 · Lumi te lo prepara: enseña que está buscando y abre la pantalla que toca, sin salir de la app */
function lumiPrepara(a) {
  const c = document.createElement('div'); c.className = 'magia-capa'; c.id = 'lumi-prep';
  c.innerHTML = `<div class="magia-chispas"></div><div class="magia-tarj"><div class="magia-lumi">${lumiImg(130, 'piensa')}</div><h2 id="lp-t">${PIENSA[1]}</h2></div>`;
  document.body.appendChild(c);
  let n = 2; const t = setInterval(() => { const h = $('lp-t'); if (h) h.textContent = PIENSA[n++ % PIENSA.length]; }, 900);
  setTimeout(() => {
    clearInterval(t); c.remove(); pararVoz();
    const lc = document.querySelector('.lumichat'); if (lc) lc.remove();
    if (a.que === 'musica') { abrirMusica(); const m = (S.d.medios || []).find((x) => x.id === a.id); if (m) setTimeout(() => verMedio(m.id), 600); }
    else if (a.que === 'dibujos') abrirDibujos(a.id);
    else if (a.que === 'juegos') { if ((S.d.juegos || {}).cerrados || !deberesHechos()) primeroDeberes('juegos'); else abrirJuegos(); }
    else if (a.que === 'fichas') abrirFichas();
  }, 2800);
}
function lenguaHoy() { const fi = S.d.fichasInfo; return !fi || fi.lenguaHoy !== false; }
function deberesHechos() { const d = S.d; return lenguaHoy() && !(d.tareas || []).some((t) => /deberes/i.test(t.nombre) && t.estado !== 'aprobada'); }

/* ---------- fichas y dibujos en la vista de papá y mamá ---------- */
function fechaCorta(f) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(f || '')); return m ? `${+m[3]}/${+m[2]}` : String(f || ''); }
function pregTexto(tipo, c) {
  if (tipo === 'sumar') return c.replace(/(\d)([+-])(\d)/, '$1 $2 $3');
  if (tipo === 'contar') return 'Contar ' + c;
  if (tipo === 'letras') return 'Letra «' + c + '»';
  if (tipo === 'silabas') return 'Sílaba «' + c + '»';
  if (tipo === 'bd') return '«' + c + '» empieza por…';
  if (tipo === 'leer') return 'Leer «' + c + '»';
  if (tipo === 'ordenar') return 'Ordenar «' + c + '»';
  if (tipo === 'formas') return c[0] === 'L' ? 'Lados del ' + (FORMAS[c.slice(1)] || [c])[0] : 'Forma: ' + (FORMAS[c] || [c])[0];
  if (tipo === 'rimas') return 'Rima con «' + c + '»';
  if (tipo === 'reloj') { const m = c.split(':'); return 'Reloj: ' + txtHora(+m[0], +m[1]).toLowerCase(); }
  if (tipo === 'decenas') return 'Número ' + c;
  if (tipo === 'patrones') return 'Serie ' + (c.split(':')[1] || '');
  if (tipo === 'frases') { const k = c.split('|'); return 'Frase: ' + ((SUJ[+k[0]] || [''])[0]) + (k[2] ? ' y ' + SUJ[+k[2]][0] : '') + (k[1] !== '' && VERB[+k[1]] ? ' ' + VERB[+k[1]][k[2] ? 1 : 0] : ''); }
  if (tipo === 'mayor') { const m = /^([\d,]+)([<>])$/.exec(c); return m ? (m[2] === '<' ? 'El menor de ' : 'El mayor de ') + m[1].replace(/,/g, ', ') : c; }
  if (tipo === 'siguiente') { const m = /^([das])(\d+)(?:x(\d+))?$/.exec(c); if (!m) return c; return m[1] === 'd' ? 'Después del ' + m[2] : m[1] === 'a' ? 'Antes del ' + m[2] : `Serie de ${m[3]} en ${m[3]} desde ${m[2]}`; }
  return c;
}
function fichasAdultos(x) {
  const niv = x.fichasNivel || {}, max = x.fichasMax || {}, res = {};
  (x.fichas || []).forEach((f) => { res[f.tipo] = f; });
  let h = '<div class="sec-t">Fichas de Ava</div>';
  h += '<p class="nota">Se adaptan solas: si acierta casi todo dos veces seguidas en una ficha, sube de nivel; si le cuesta mucho dos veces, baja. Lo que falla vuelve a salir otros días hasta que lo acierta, y procuran no repetir preguntas. Podéis subir o bajar el nivel a mano.</p>';
  h += '<div class="fichas-adulto">' + FICHAS.map((f) => {
    const t = f[1], r = res[t], nv = niv[t] || 1, mx = max[t] || 1;
    return `<div class="fa-card"><div class="fa-av" title="Nivel ${nv} de ${mx}"><i style="width:${Math.round(100 * nv / mx)}%;background:${f[0] === 'lengua' ? '#E85D9A' : '#4D8DF7'}"></i></div><div class="fa-top"><b>${esc(f[2])}</b><span class="fa-nivel"><button class="mini gris" ${nv <= 1 ? 'disabled ' : ''}onclick="act('nivelFicha',{tipo:'${t}',nivel:${nv - 1}},'Nivel cambiado')">−</button> Nivel ${nv}/${mx} <button class="mini gris" ${nv >= mx ? 'disabled ' : ''}onclick="act('nivelFicha',{tipo:'${t}',nivel:${nv + 1}},'Nivel cambiado')">+</button></span></div>${r ? `<small class="nota">${r.veces} ${r.veces === 1 ? 'vez' : 'veces'} en 2 semanas · <b>${r.pct}%</b> a la primera</small>${r.fallos.length ? `<small class="fa-cuesta">Le cuesta: ${r.fallos.map((c) => esc(pregTexto(t, c))).join(' · ')}</small>` : ''}` : '<small class="nota">Todavía sin hacer</small>'}</div>`;
  }).join('') + '</div>';
  const ult = x.fichasUltimas || [];
  if (ult.length) {
    h += '<div class="sec-t">Últimas fichas, pregunta a pregunta</div>';
    h += ult.map((u) => {
      const det = String(u.detalle || '').split(';').filter(Boolean).map((e) => e.split('|'));
      const malas = det.filter((c) => c[3] === '0').length;
      const filas = det.length ? det.map((c) => `<li class="${c[3] === '1' ? 'ok' : 'ko'}"><span>${c[3] === '1' ? '✓' : '✗'} ${esc(pregTexto(u.tipo, c[0]))}</span><span>${c[3] === '1' ? esc(c[1]) : `dijo ${esc((c[2] || '').replace(/\//g, ', luego '))} · era <b>${esc(c[1])}</b>`}</span></li>`).join('') : `<li><span class="nota">${u.fallos ? 'Falló: ' + esc(u.fallos.split(',').map((c) => pregTexto(u.tipo, c)).join(' · ')) : 'Sin detalle (ficha de antes de la 3.6)'}</span></li>`;
      return `<details class="fa-ses"><summary><span><b>${esc(u.nombre)}</b> · nivel ${u.nivel}<br><small class="nota">${esc(u.ts)} · ${Math.round(u.segundos / 60) || '<1'} min</small></span><span class="${malas ? 'fa-mal' : 'fa-bien'}">${u.aciertos}/${u.total}</span></summary><ul class="fa-preg">${filas}</ul></details>`;
    }).join('');
  }
  return h;
}
function verDibujo(i) {
  const y = S.d.dibujos[i]; if (!y) return;
  modal(`<div class="dibujo-grande"><img src="${esc(y.grande || y.url)}" alt="Dibujo de Ava"><p class="nota">Dibujo del ${esc(fechaCorta(y.fecha))}${y.ts ? ' a las ' + esc(String(y.ts).slice(11, 16)) : ''}</p><div class="fila2">${i > 0 ? `<button class="btn sec" onclick="verDibujo(${i - 1})">‹ Anterior</button>` : '<span></span>'}${i < S.d.dibujos.length - 1 ? `<button class="btn sec" onclick="verDibujo(${i + 1})">Siguiente ›</button>` : '<span></span>'}</div><a class="btn" target="_blank" rel="noopener" href="${esc(y.ver || y.grande)}">Abrir en Drive (para guardar o compartir)</a><button class="btn sec" onclick="cerrarModal()">Cerrar</button></div>`);
}

/* ---------- fichas ---------- */
const LETRAS = { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', m: 'eme', p: 'pe', l: 'ele', s: 'ese', t: 'te', n: 'ene', d: 'de', b: 'be', f: 'efe', r: 'erre', c: 'ce', g: 'ge', j: 'jota', ñ: 'eñe', v: 'uve', z: 'zeta', ch: 'che', ll: 'elle', y: 'i griega', h: 'hache', k: 'ka', q: 'cu', x: 'equis' };
const LET_NIVEL = [null, ['a', 'e', 'i', 'o', 'u'], ['a', 'e', 'i', 'o', 'u', 'm', 'p', 'l', 's'], ['m', 'p', 'l', 's', 't', 'n', 'd', 'b', 'f', 'r'], ['t', 'n', 'd', 'b', 'f', 'r', 'c', 'g', 'j', 'ñ', 'v', 'z', 'ch', 'll']];
const SIL_NIVEL = [null, ['m', 'p', 'l', 's'], ['t', 'n', 'd', 'b', 'f', 'r', 'm', 'p', 'l', 's'], ['l', 'm', 'n', 's', 'r'], ['pl', 'bl', 'pr', 'br', 'tr', 'cl', 'fl', 'gr', 'dr']];
const PAL_BD = [['bota', '👢'], ['dedo', '☝️'], ['ballena', '🐳'], ['dado', '🎲'], ['burro', '🫏'], ['dulce', '🍬'], ['barco', '⛵'], ['diente', '🦷'], ['boca', '👄'], ['delfín', '🐬'], ['bebé', '👶'], ['dino', '🦖'], ['bici', '🚲'], ['ducha', '🚿']];
const PAL_P = [['pato', '🦆'], ['pera', '🍐'], ['perro', '🐶'], ['pez', '🐟'], ['pino', '🌲'], ['piña', '🍍'], ['pan', '🍞'], ['pie', '🦶'], ['pala', '🏖️'], ['pelota', '⚽']];
const PAL_BD3 = [['brazo', '💪'], ['dragón', '🐉'], ['blanco', '⚪'], ['bruja', '🧙'], ['pluma', '🪶'], ['prado', '🌾'], ['plato', '🍽️'], ['brillo', '✨'], ['bloque', '🧱'], ['droga', null]].filter((x) => x[1]);
const PAL_LEER = [null,
  [['sol', '☀️'], ['mesa', '🪑'], ['pato', '🦆'], ['luna', '🌙'], ['oso', '🐻'], ['papá', '👨'], ['mamá', '👩'], ['lupa', '🔍'], ['seta', '🍄'], ['moto', '🏍️'], ['mono', '🐒'], ['pie', '🦶'], ['uva', '🍇'], ['ojo', '👁️'], ['lima', '🍋'], ['pala', '🏖️'], ['nube', '☁️'], ['sapo', '🐸'], ['casa', '🏠'], ['vaca', '🐄']],
  [['tomate', '🍅'], ['pelota', '⚽'], ['patata', '🥔'], ['camisa', '👕'], ['paloma', '🕊️'], ['conejo', '🐰'], ['pepino', '🥒'], ['zapato', '👞'], ['gusano', '🐛'], ['muñeca', '🪆'], ['banana', '🍌'], ['camello', '🐫'], ['caracol', '🐌'], ['tortuga', '🐢'], ['manzana', '🍎']],
  [['plato', '🍽️'], ['fresa', '🍓'], ['tren', '🚆'], ['flor', '🌸'], ['globo', '🎈'], ['libro', '📖'], ['cabra', '🐐'], ['dragón', '🐉'], ['trigo', '🌾'], ['grillo', '🦗'], ['brazo', '💪'], ['bruja', '🧙'], ['blusa', '👚'], ['tigre', '🐯'], ['cocodrilo', '🐊']],
  [['queso', '🧀'], ['cereza', '🍒'], ['girasol', '🌻'], ['cebra', '🦓'], ['guitarra', '🎸'], ['cine', '🎬'], ['gemelos', '👯'], ['mosquito', '🦟'], ['cigüeña', '🦩'], ['jirafa', '🦒'], ['guisantes', '🫛'], ['pingüino', '🐧'], ['cepillo', '🪥'], ['gigante', '🧌']]];
const PAL_SIL = [null,
  [['pa-to', '🦆'], ['me-sa', '🪑'], ['lu-na', '🌙'], ['ca-sa', '🏠'], ['va-ca', '🐄'], ['mo-no', '🐒'], ['sa-po', '🐸'], ['mo-to', '🏍️'], ['nu-be', '☁️'], ['lu-pa', '🔍'], ['se-ta', '🍄'], ['pa-la', '🏖️'], ['ga-to', '🐱'], ['o-so', '🐻']],
  [['to-ma-te', '🍅'], ['pe-lo-ta', '⚽'], ['pa-ta-ta', '🥔'], ['ca-mi-sa', '👕'], ['pa-lo-ma', '🕊️'], ['co-ne-jo', '🐰'], ['pe-pi-no', '🥒'], ['za-pa-to', '👞'], ['gu-sa-no', '🐛'], ['mu-ñe-ca', '🪆'], ['ca-ra-col', '🐌'], ['ba-na-na', '🍌'], ['ca-ba-llo', '🐴'], ['pi-ja-ma', '🛌']],
  [['pla-to', '🍽️'], ['fre-sa', '🍓'], ['glo-bo', '🎈'], ['li-bro', '📖'], ['ca-bra', '🐐'], ['dra-gón', '🐉'], ['ti-gre', '🐯'], ['bru-ja', '🧙'], ['blu-sa', '👚'], ['tri-go', '🌾'], ['pá-ja-ro', '🐦'], ['plá-ta-no', '🍌'], ['co-co-dri-lo', '🐊']]];
const COSAS = ['🍎', '⭐', '🐞', '🎈', '🌸', '🐟', '🍓', '🦋'];
const FICHAS = [
  ['lengua', 'letras', 'Letras', 'Escucha y toca la letra'], ['lengua', 'silabas', 'Sílabas', 'Escucha y toca la sílaba'], ['lengua', 'bd', 'b, d o p', '¿Con qué letra empieza?'], ['lengua', 'leer', 'Leer', 'Lee y toca el dibujo'], ['lengua', 'ordenar', 'Ordena', 'Forma la palabra'],
  ['lengua', 'rimas', 'Rimas', '¿Qué suena igual?'], ['lengua', 'frases', 'Leer frases', 'Lee y toca el dibujo'],
  ['mates', 'contar', 'Contar', '¿Cuántos hay?'], ['mates', 'sumar', 'Sumas y restas', 'Calcula y toca el número'], ['mates', 'mayor', 'Mayor y menor', '¿Cuál es más grande?'], ['mates', 'siguiente', 'Qué número va', 'Antes, después y series'],
  ['mates', 'formas', 'Formas', 'Círculos, triángulos…'], ['mates', 'patrones', 'Series de dibujos', '¿Qué va ahora?'], ['mates', 'reloj', 'El reloj', '¿Qué hora es?'], ['mates', 'decenas', 'Decenas', 'Barras de diez']
];
const mezcla = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function opcionesNum(ok, min, max, n) { n = n || 3; const s = new Set([ok]); let t = 0; while (s.size < n && t++ < 60) s.add(Math.max(min, Math.min(max, ok + rnd(-3, 3)))); return mezcla([...s]); }
function nOps(nv) { return nv >= 3 ? 4 : 3; }
function nombreLetra(l) { return LETRAS[l] || l; }
/* Cada pregunta tiene una "clave": sirve para no repetir, para repasar lo que falló y para que papá y mamá vean qué le cuesta */
function genPregunta(tipo, nv, clave) {
  nv = nv || 1;
  if (['formas', 'patrones', 'rimas', 'frases', 'reloj', 'decenas'].indexOf(tipo) >= 0) return genNueva(tipo, nv, clave);
  if (tipo === 'letras') {
    const pool = LET_NIVEL[nv] || LET_NIVEL[1], ok = clave || al(pool);
    const otras = mezcla(pool.filter((x) => x !== ok)).slice(0, nOps(nv) - 1);
    return { voz: `¿Dónde está la letra ${nombreLetra(ok)}?`, ver: '🔊', ops: mezcla([ok, ...otras]), ok, clave: ok };
  }
  if (tipo === 'silabas') {
    let ok = clave;
    if (!ok) { const c = al(SIL_NIVEL[nv] || SIL_NIVEL[1]), v = al(['a', 'e', 'i', 'o', 'u']); ok = nv === 3 ? v + c : c + v; }
    const inv = nv === 3 || /^[aeiou]/.test(ok), base = inv ? ok.slice(1) : ok.slice(0, -1), voc = inv ? ok[0] : ok.slice(-1);
    const otras = mezcla(['a', 'e', 'i', 'o', 'u'].filter((v) => v !== voc)).slice(0, nOps(nv) - 1).map((v) => inv ? v + base : base + v);
    return { voz: `¿Dónde pone ${ok}?`, ver: '🔊', ops: mezcla([ok, ...otras]), ok, clave: ok };
  }
  if (tipo === 'bd') {
    const lista = nv === 1 ? PAL_BD : nv === 2 ? PAL_BD.concat(PAL_P) : PAL_BD3.concat(PAL_BD);
    const it = (clave && lista.find((x) => x[0] === clave)) || al(lista), p = it[0], ops = nv === 1 ? ['b', 'd'] : ['b', 'd', 'p'];
    return { voz: `${p}. ¿Con qué letra empieza?`, ver: `<span class="emoji">${it[1]}</span><span class="palabra">_${p.slice(1)}</span>`, ops, ok: p[0], clave: p };
  }
  if (tipo === 'leer') {
    const lista = PAL_LEER[nv] || PAL_LEER[1], ok = (clave && lista.find((x) => x[0] === clave)) || al(lista);
    const sel = [ok, ...mezcla(lista.filter((x) => x !== ok)).slice(0, nOps(nv) - 1)];
    return { voz: 'Lee la palabra y toca su dibujo.', ver: `<span class="palabra grande">${ok[0]}</span>`, ops: mezcla(sel.map((x) => x[1])), ok: ok[1], clave: ok[0], ayuda: ok[0] };
  }
  if (tipo === 'ordenar') {
    const lista = PAL_SIL[nv] || PAL_SIL[1], it = (clave && lista.concat(PAL_SIL[1], PAL_SIL[2], PAL_SIL[3]).find((x) => x[0].replace(/-/g, '') === clave)) || al(lista);
    const sil = it[0].split('-'), pal = sil.join('');
    let ops = sil.slice();
    if (nv >= 2) { const otra = al(['ma', 'pe', 'lo', 'si', 'tu', 'ra', 'no']); if (ops.indexOf(otra) < 0) ops.push(otra); }
    let mez = mezcla(ops), t = 0; while (t++ < 10 && mez.join('') === ops.join('')) mez = mezcla(ops);
    return { esp: 'ordenar', voz: `Forma la palabra ${pal}.`, emoji: it[1], sil, pos: 0, ops: mez, ok: pal, clave: pal };
  }
  if (tipo === 'contar') {
    const r = [null, [1, 5], [1, 10], [5, 15], [10, 20]][nv] || [1, 5], n = clave ? Number(clave) : rnd(r[0], r[1]), e = al(COSAS);
    const filas = []; for (let i = 0; i < n; i += 5) filas.push(e.repeat(Math.min(5, n - i)));
    return { voz: '¿Cuántos hay? Cuenta despacito.', ver: `<span class="contar">${filas.join('<br>')}</span>`, ops: opcionesNum(n, 1, 25, nOps(nv)), ok: n, clave: String(n) };
  }
  if (tipo === 'sumar') {
    let a, b, op;
    if (clave) { const m = /^(\d+)([+-])(\d+)$/.exec(clave); a = +m[1]; op = m[2]; b = +m[3]; }
    else {
      const resta = (nv === 3 || nv === 5) && Math.random() < 0.6, tope = nv <= 1 ? 5 : nv <= 3 ? 10 : 20;
      if (resta) { a = rnd(2, tope); b = rnd(1, a - 1); op = '-'; } else { a = rnd(1, Math.max(1, tope - 1)); b = rnd(1, Math.max(1, tope - a)); op = '+'; if (nv === 4 && a < 5) a += 5; }
    }
    const res = op === '+' ? a + b : a - b, dots = a <= 10 && b <= 10 && nv <= 3;
    return { voz: `¿Cuánto es ${a} ${op === '+' ? 'más' : 'menos'} ${b}?`, ver: `<span class="palabra">${a} ${op} ${b} = ?</span>${dots ? `<span class="puntos-s">${'●'.repeat(a)} <b>${op}</b> ${'●'.repeat(b)}</span>` : ''}`, ops: opcionesNum(res, 0, 30, nOps(nv)), ok: res, clave: a + op + b };
  }
  if (tipo === 'mayor') {
    let nums, menor = false;
    if (clave) { const m = /^([\d,]+)([<>])$/.exec(clave); nums = m[1].split(',').map(Number); menor = m[2] === '<'; }
    else {
      const tope = [null, 10, 20, 50, 99][nv] || 10, cuantos = nv >= 4 ? 3 : 2, s = new Set(); while (s.size < cuantos) s.add(rnd(1, tope));
      nums = [...s]; menor = nv >= 3 && Math.random() < 0.4;
    }
    const ok = menor ? Math.min(...nums) : Math.max(...nums);
    return { voz: menor ? '¿Cuál es el número más pequeño?' : '¿Cuál es el número más grande?', ver: '🔊', ops: mezcla(nums), ok, clave: nums.join(',') + (menor ? '<' : '>') };
  }
  /* siguiente: después (d), antes (a) o serie (s) */
  let modo, n, paso = 1;
  if (clave) { const m = /^([das])(\d+)(?:x(\d+))?$/.exec(clave); modo = m[1]; n = +m[2]; paso = +(m[3] || 1); }
  else if (nv === 1) { modo = 'd'; n = rnd(1, 9); }
  else if (nv === 2) { modo = 'd'; n = rnd(1, 19); }
  else if (nv === 3) { modo = al(['a', 'd']); n = rnd(2, 20); }
  else if (nv === 4) { modo = al(['a', 'd']); n = rnd(2, 50); }
  else { modo = 's'; paso = al([2, 5, 10]); n = paso * rnd(1, 5); }
  if (modo === 's') {
    const serie = [n, n + paso, n + 2 * paso];
    return { voz: `Mira la serie: ${serie.join(', ')}. ¿Qué número va después?`, ver: `<span class="palabra">${serie.join(', ')}, ?</span>`, ops: mezcla([...new Set([n + 3 * paso, n + 3 * paso + 1, n + 2 * paso + 1, n + 4 * paso])].slice(0, 4)), ok: n + 3 * paso, clave: 's' + n + 'x' + paso };
  }
  const ok = modo === 'a' ? n - 1 : n + 1;
  return { voz: `¿Qué número va ${modo === 'a' ? 'antes' : 'después'} del ${n}?`, ver: `<span class="palabra">${modo === 'a' ? '?, ' + n : n + ', ?'}</span>`, ops: opcionesNum(ok, 0, 60, nOps(nv)), ok, clave: modo + n };
}
function recientes(tipo) { try { return JSON.parse(localStorage.getItem('fm_rec_' + tipo) || '[]'); } catch (e) { return []; } }
function guardarRecientes(tipo, claves) { try { localStorage.setItem('fm_rec_' + tipo, JSON.stringify(recientes(tipo).concat(claves).slice(-30))); } catch (e) {} }
/* Elige la siguiente pregunta: primero repasa lo que falló otros días, y nunca repite dentro de la misma ficha */
function preguntaNueva(f) {
  const usadas = f.claves;
  while (f.repaso.length) { const c = f.repaso.shift(); if (usadas.indexOf(c) < 0) { try { const q = genPregunta(f.tipo, f.nivel, c); q.repaso = true; return q; } catch (e) {} } }
  const rec = recientes(f.tipo); let q, t = 0;
  do { q = genPregunta(f.tipo, f.nivel); t++; } while (t < 30 && (usadas.indexOf(q.clave) >= 0 || (t < 15 && rec.indexOf(q.clave) >= 0)));
  return q;
}
function abrirFichas() {
  if (siNoche()) return;
  sonido('burbuja');
  const div = document.createElement('div'); div.className = 'pizarra fichas';
  const fi = S.d.fichasInfo || { abiertas: FICHAS.map((f) => f[1]).slice(0, 9), dominadas: [], recomendadas: [] }, abre = (t) => fi.abiertas.indexOf(t) >= 0;
  let h = `<div class="barra-p"><b style="font-size:24px;flex:1">Mis fichas</b><button class="pbtn" onclick="cerrarFichas()">Salir</button></div><div class="fichas-menu">`;
  const rec = recFichas(fi).map((t) => FICHAS.find((f) => f[1] === t)).filter(Boolean);
  const soloL = fi.lenguaHoy === false;
  if (soloL) h += `<div class="lengua-1">✏️ <b>¡Primero una de letras y luego jugamos!</b></div>`;
  if (rec.length) h += `<h3 style="color:#FF8A3D">⭐ Lumi te recomienda hoy</h3><div class="fgrid rec">` + rec.map((f) => `<button class="ficha-btn${soloL && f[0] !== 'lengua' ? ' bloq' : ''}" style="background:linear-gradient(135deg,#FF8A3D,#FFC23D)" data-t="${f[1]}" onclick="${soloL && f[0] !== 'lengua' ? 'fichaPrimeroLengua()' : 'empezarFicha(this.dataset.t)'}">${f[2]}<small>${f[3]}</small><small class="nivel-f">${'★'.repeat((S.d.fichasNivel || {})[f[1]] || 1)}</small></button>`).join('') + '</div>';
  [['lengua', 'Lengua', '#E85D9A'], ['mates', 'Mates', '#4D8DF7']].forEach(([k, n, col]) => {
    h += `<h3 style="color:${col}">${n}</h3><div class="fgrid">` + FICHAS.filter((f) => f[0] === k && abre(f[1])).map((f) => `<button class="ficha-btn${soloL && k !== 'lengua' ? ' bloq' : ''}" style="background:${col}" data-t="${f[1]}" onclick="${soloL && k !== 'lengua' ? 'fichaPrimeroLengua()' : 'empezarFicha(this.dataset.t)'}">${f[2]}<small>${f[3]}</small><small class="nivel-f">${fi.dominadas.indexOf(f[1]) >= 0 ? '👑' : '★'.repeat((S.d.fichasNivel || {})[f[1]] || 1)}</small></button>`).join('') + '</div>';
  });
  const cerr = FICHAS.filter((f) => !abre(f[1]));
  if (cerr.length) h += `<p class="nota" style="text-align:center">🔒 Hay ${cerr.length} fichas nuevas esperando. ¡Se abren solas cuando vayas subiendo de nivel!</p>`;
  h += `<p class="nota" style="text-align:center">Cada ficha terminada te da 1 estrella (hasta 3 al día). Hoy llevas ${S.d.fichasHoy || 0}.</p></div>`;
  div.innerHTML = h; document.body.appendChild(div);
  avaAhora('Fichas', 'eligiendo ficha');
  hablar(soloL ? '¡Primero una de letras y luego jugamos!' + (rec[0] ? ' Te recomiendo ' + rec[0][2] + '.' : '') : rec.length ? 'Hoy te recomiendo ' + rec.map((f) => f[2]).join(', ') + '. ¿Cuál te apetece?' : '¿Qué ficha te apetece hoy, Ava?');
}
function cerrarFichas() { clearInterval(S.fTimer); pararVoz(); const p = document.querySelector('.fichas'); if (p) p.remove(); render(); }
function empezarFicha(tipo) {
  const nivel = (S.d.fichasNivel || {})[tipo] || 1, rep = ((S.d.fichasRepaso || {})[tipo] || []).slice(0, 2);
  S.f = { tipo, nivel, n: 0, total: 5, aciertos: 0, fallos: [], detalle: [], claves: [], repaso: mezcla(rep), inicio: Date.now(), intento: 0, malas: [] };
  clearInterval(S.fTimer);
  S.fTimer = setInterval(pintarReloj, 1000);
  siguientePregunta();
}
function pintarReloj() {
  const el = $('reloj'); if (!el || !S.f) return;
  const seg = Math.floor((Date.now() - S.f.inicio) / 1000), max = 300, pct = Math.min(100, seg / max * 100);
  el.style.width = (100 - pct) + '%';
  if (seg === max) { hablar('¡Llevas un buen rato concentrada, Ava! Si quieres, terminamos esta y descansamos.'); }
}
function siguientePregunta() {
  const f = S.f; f.q = preguntaNueva(f); f.claves.push(f.q.clave); f.intento = 0; f.malas = [];
  const div = document.querySelector('.fichas'), q = f.q;
  div.innerHTML = `<div class="barra-p"><b style="font-size:20px;flex:1">${esc(FICHAS.find((x) => x[1] === f.tipo)[2])} · ${f.n + 1} de ${f.total}</b><button class="pbtn" onclick="hablar(S.f.q.voz)">🔊 Repetir</button><button class="pbtn" onclick="cerrarFichas()">Salir</button></div>
  <div class="reloj-caja"><div id="reloj" class="reloj"></div></div>
  <div class="pregunta">${q.esp === 'ordenar' ? `<span class="emoji">${q.emoji}</span><button class="pbtn" onclick="hablar(S.f.q.ok)">🔊 Escuchar la palabra</button>` : ''}${q.esp ? '' : q.ver === '🔊' ? `<button class="escuchar" onclick="hablar(S.f.q.voz)">🔊</button>` : q.ver}${q.ayuda ? `<button class="pbtn" onclick="hablar('${esc(q.ayuda)}')">Ayuda: escuchar la palabra</button>` : ''}</div>
  ${q.esp === 'ordenar' ? `<div class="ord-huecos">${q.sil.map((x, i) => `<span class="hueco" id="hu${i}"></span>`).join('')}</div><div class="opciones">${q.ops.map((o) => `<button class="opcion larga" data-v="${esc(o)}" onclick="responderSil(this)">${esc(o)}</button>`).join('')}</div>` : `<div class="opciones${q.largas ? ' largas' : ''}">${q.ops.map((o) => `<button class="opcion${q.lab ? ' forma' : String(o).length > 3 ? ' larga' : ''}" data-v="${esc(o)}" onclick="responder(this)">${q.lab ? q.lab[o] : esc(o)}</button>`).join('')}</div>`}
  <div class="camino">${Array.from({ length: f.total }, (_, i) => `<span class="paso${i < f.n ? ' hecho' : i === f.n ? ' aqui' : ''}">${i < f.n ? '⭐' : i === f.n ? '🦋' : ''}</span>`).join('')}<span class="paso meta">🏁</span></div>`;
  pintarReloj();
  avaAhora('Fichas', `${FICHAS.find((x) => x[1] === f.tipo)[2]}: pregunta ${f.n + 1} de ${f.total}, ${f.aciertos} bien`);
  setTimeout(() => hablar(q.voz), 250);
}
function preguntaBien(b) {
  const f = S.f;
  if (f.intento === 0) { f.aciertos++; f.racha = (f.racha || 0) + 1; } else f.racha = 0;
  f.detalle.push([f.q.clave, f.q.ok, f.malas.join('/'), f.intento === 0 ? 1 : 0].map((x) => String(x).replace(/[|;]/g, ' ')).join('|'));
  if (b) b.classList.add('bien');
  sonido('coin');
  if (f.racha >= 3) { confeti(25); hablar(al([`¡${f.racha} seguidas, Ava! ¡Estás que vuelas!`, '¡Racha de campeona!', '¡Imparable, Ava!'])); }
  else hablar(al(['¡Muy bien, Ava!', '¡Eso es!', '¡Genial!', '¡Correcto, campeona!', '¡Bravo!']));
  f.n++;
  setTimeout(() => { if (f.n >= f.total) terminarFicha(); else siguientePregunta(); }, 1200);
}
function preguntaMal(b, v) {
  const f = S.f;
  f.intento++; f.malas.push(v); f.racha = 0; if (f.intento === 1) f.fallos.push(f.q.clave);
  b.classList.add('mal'); sonido('burbuja');
  hablar(al(['¡Casi, Ava! Prueba otra vez.', 'Uy, esa no. ¡Tú puedes!', 'Mira bien, Ava. Otra vez.']));
}
function responder(b) {
  const f = S.f, ok = String(b.dataset.v) === String(f.q.ok);
  if (ok) preguntaBien(b);
  else { b.disabled = true; preguntaMal(b, b.dataset.v); }
}
/* Ordena la palabra: toca las sílabas en orden */
function responderSil(b) {
  const f = S.f, q = f.q, v = b.dataset.v;
  if (v === q.sil[q.pos]) {
    const hu = $('hu' + q.pos); if (hu) { hu.textContent = v; hu.classList.add('lleno'); }
    b.disabled = true; b.classList.add('usada'); sonido('pop'); hablar(v);
    q.pos++;
    if (q.pos === q.sil.length) setTimeout(() => { hablar(q.ok); preguntaBien(null); }, 500);
  } else { preguntaMal(b, v); setTimeout(() => b.classList.remove('mal'), 600); }
}
function terminarFicha() {
  clearInterval(S.fTimer);
  const f = S.f, seg = Math.round((Date.now() - f.inicio) / 1000);
  const div = document.querySelector('.fichas');
  div.innerHTML = `<div class="fin-ficha">${lumiImg(160, 'celebra')}<h2>¡Ficha terminada!</h2><div class="estrellitas grande">${'★'.repeat(f.aciertos)}${'☆'.repeat(f.total - f.aciertos)}</div><p>${f.aciertos} de ${f.total} a la primera</p><button class="botonazo" style="background:#7C5CFF;max-width:340px" onclick="cerrarFichas();abrirFichas()">Otra ficha</button><button class="botonazo" style="background:#3FA556;max-width:340px" onclick="cerrarFichas()">Volver</button></div>`;
  sonido('premio'); confeti(60);
  avaAhora('Fichas', `terminó ${FICHAS.find((x) => x[1] === f.tipo)[2]}: ${f.aciertos} de ${f.total}`);
  hablar(f.aciertos >= 4 ? '¡Fenomenal, Ava! Lo has hecho genial. ¡Te has ganado una estrella!' : '¡Muy bien, Ava! Cuanto más practiques, más fácil será. ¡Toma tu estrella!');
  guardarRecientes(f.tipo, f.claves);
  call('fichaHecha', { tipo: f.tipo, aciertos: f.aciertos, total: f.total, segundos: seg, fallos: f.fallos.join(','), detalle: f.detalle.join(';') }, (r) => { S.d = r; }, true);
}


/* ===== 3.13 · Fichas nuevas que se abren solas: formas, series, rimas, frases, reloj y decenas ===== */
const FORMAS = {
  circulo: ['círculo', '<circle cx="50" cy="50" r="38"/>'], cuadrado: ['cuadrado', '<rect x="14" y="14" width="72" height="72" rx="3"/>'], triangulo: ['triángulo', '<polygon points="50,10 90,86 10,86"/>'],
  rectangulo: ['rectángulo', '<rect x="6" y="28" width="88" height="44" rx="3"/>'], estrella: ['estrella', '<polygon points="50,6 61,38 95,38 67,58 78,92 50,72 22,92 33,58 5,38 39,38"/>'], corazon: ['corazón', '<path d="M50 88 C10 60 6 34 26 22 C38 15 48 22 50 30 C52 22 62 15 74 22 C94 34 90 60 50 88Z"/>'],
  rombo: ['rombo', '<polygon points="50,6 90,50 50,94 10,50"/>'], ovalo: ['óvalo', '<ellipse cx="50" cy="50" rx="42" ry="28"/>'], hexagono: ['hexágono', '<polygon points="28,12 72,12 94,50 72,88 28,88 6,50"/>']
};
const LADOS = { triangulo: 3, cuadrado: 4, rectangulo: 4, rombo: 4, hexagono: 6, circulo: 0 };
const COL_F = ['#FF5D73', '#4D8DF7', '#FFC23D', '#3FA556', '#7C5CFF', '#FF8A3D'];
function svgForma(k, col) { return `<svg viewBox="0 0 100 100" class="forma-svg"><g fill="${col || al(COL_F)}" stroke="#2A2150" stroke-width="3">${FORMAS[k][1]}</g></svg>`; }
const RIMAS = { ato: [['gato', '🐱'], ['pato', '🦆'], ['zapato', '👞']], una: [['luna', '🌙'], ['cuna', '🛏️']], on: [['ratón', '🐭'], ['melón', '🍈'], ['camión', '🚚'], ['avión', '✈️'], ['balón', '⚽'], ['león', '🦁'], ['corazón', '❤️']], esa: [['mesa', '🪑'], ['fresa', '🍓']], ol: [['sol', '☀️'], ['col', '🥬'], ['caracol', '🐌']], ella: [['estrella', '⭐'], ['botella', '🍾']], ana: [['rana', '🐸'], ['manzana', '🍎'], ['ventana', '🪟']], era: [['pera', '🍐'], ['bandera', '🚩']], ano: [['gusano', '🐛'], ['mano', '✋']], or: [['flor', '🌸'], ['tambor', '🥁'], ['tractor', '🚜']] };
const SUJ = [['el gato', '🐱'], ['el perro', '🐶'], ['el pato', '🦆'], ['el oso', '🐻'], ['el mono', '🐒'], ['la vaca', '🐄'], ['la rana', '🐸'], ['el pez', '🐟']];
const VERB = [['come', 'comen', '🍽️'], ['duerme', 'duermen', '💤'], ['nada', 'nadan', '🌊'], ['canta', 'cantan', '🎵'], ['salta', 'saltan', '⬆️'], ['corre', 'corren', '💨']];
const PATRON_EM = [['🔴', '🔵', '🟡', '🟢'], ['🍎', '🍌', '🍇', '🍓'], ['🐶', '🐱', '🐭', '🐰'], ['⭐', '🌙', '☀️', '☁️'], ['🚗', '🚲', '🚀', '⛵']];
const HORAS_N = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
function svgReloj(h, m) {
  const am = m * 6, ah = (h % 12) * 30 + m * 0.5, p = (a, l) => [50 + l * Math.sin(a * Math.PI / 180), 50 - l * Math.cos(a * Math.PI / 180)];
  const [xm, ym] = p(am, 34), [xh, yh] = p(ah, 22);
  let n = ''; for (let i = 1; i <= 12; i++) { const [x, y] = p(i * 30, 40); n += `<text x="${x}" y="${y + 3.5}" text-anchor="middle" font-size="9" font-weight="700" fill="#2A2150">${i}</text>`; }
  return `<svg viewBox="0 0 100 100" class="reloj-svg"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#7C5CFF" stroke-width="4"/>${n}<line x1="50" y1="50" x2="${xh}" y2="${yh}" stroke="#2A2150" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="50" x2="${xm}" y2="${ym}" stroke="#E85D9A" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#2A2150"/></svg>`;
}
function txtHora(h, m) { const hh = h % 12 === 0 ? 12 : h % 12, sig = (hh % 12) + 1; if (m === 0) return (hh === 1 ? 'La una' : 'Las ' + HORAS_N[hh]) + ' en punto'; if (m === 30) return (hh === 1 ? 'La una' : 'Las ' + HORAS_N[hh]) + ' y media'; if (m === 15) return (hh === 1 ? 'La una' : 'Las ' + HORAS_N[hh]) + ' y cuarto'; return (sig === 1 ? 'La una' : 'Las ' + HORAS_N[sig]) + ' menos cuarto'; }
function genNueva(tipo, nv, clave) {
  if (tipo === 'formas') {
    const pool = nv === 1 ? ['circulo', 'cuadrado', 'triangulo'] : nv === 2 ? ['circulo', 'cuadrado', 'triangulo', 'rectangulo', 'estrella', 'corazon'] : Object.keys(FORMAS);
    if (nv === 3 && (clave ? clave.indexOf('L') === 0 : Math.random() < 0.4)) {
      const k = clave ? clave.slice(1) : al(['triangulo', 'cuadrado', 'hexagono', 'rectangulo']), ok = LADOS[k];
      return { voz: '¿Cuántos lados tiene esta forma?', ver: svgForma(k), ops: mezcla([...new Set([ok, 3, 4, 6, 5])].slice(0, 4)), ok, clave: 'L' + k };
    }
    const ok = clave || al(pool), ops = mezcla([ok, ...mezcla(pool.filter((x) => x !== ok)).slice(0, nOps(nv) - 1)]), lab = {};
    ops.forEach((k) => { lab[k] = svgForma(k); });
    return { voz: `¿Dónde está el ${FORMAS[ok][0]}?`, ver: '🔊', ops, lab, ok, clave: ok };
  }
  if (tipo === 'patrones') {
    let em, pat;
    if (clave) { const c = clave.split(':'); em = PATRON_EM[+c[0]]; pat = c[1]; } else { const i = rnd(0, PATRON_EM.length - 1); em = PATRON_EM[i]; pat = al(nv === 1 ? ['AB'] : nv === 2 ? ['AAB', 'ABC', 'ABB'] : ['ABCD', 'AABB', 'ABAC']); clave = i + ':' + pat; }
    const ser = []; for (let i = 0; i < pat.length * 2 + 1; i++) ser.push(em['ABCD'.indexOf(pat[i % pat.length])]);
    const ok = ser.pop(), ops = mezcla([...new Set([ok].concat(em.slice(0, Math.max(3, new Set(pat).size + 1))))].slice(0, nOps(nv)));
    return { voz: '¿Qué dibujo va ahora? Mira la serie.', ver: `<span class="serie">${ser.join(' ')} <b>?</b></span>`, ops, ok, clave };
  }
  if (tipo === 'rimas') {
    const grupos = Object.keys(RIMAS), g = clave ? grupos.find((k) => RIMAS[k].some((x) => x[0] === clave)) : al(grupos);
    const lista = RIMAS[g], base = clave ? lista.find((x) => x[0] === clave) : al(lista), par = al(lista.filter((x) => x !== base));
    const otras = mezcla(grupos.filter((k) => k !== g).map((k) => al(RIMAS[k]))).slice(0, nOps(nv) - 1);
    return { voz: `¿Qué rima con ${base[0]}?`, ver: nv >= 3 ? '🔊' : `<span class="emoji">${base[1]}</span>`, ops: mezcla([par[1], ...otras.map((x) => x[1])]), ok: par[1], clave: base[0], ayuda: nv >= 3 ? '' : base[0] };
  }
  if (tipo === 'frases') {
    let s1, v, s2;
    if (clave) { const c = clave.split('|'); s1 = SUJ[+c[0]]; v = c[1] === '' ? null : VERB[+c[1]]; s2 = c[2] ? SUJ[+c[2]] : null; }
    else { s1 = al(SUJ); v = nv >= 2 ? al(VERB) : null; s2 = nv >= 3 ? al(SUJ.filter((x) => x !== s1)) : null; clave = SUJ.indexOf(s1) + '|' + (v ? VERB.indexOf(v) : '') + '|' + (s2 ? SUJ.indexOf(s2) : ''); }
    const frase = s2 ? `${s1[0]} y ${s2[0]} ${v[1]}` : v ? `${s1[0]} ${v[0]}` : s1[0], dib = (a, b, c) => a[1] + (c ? c[1] : '') + (b ? b[2] : ''), ok = dib(s1, v, s2), set = new Set([ok]);
    let t = 0; while (set.size < nOps(nv) && t++ < 40) { const a = Math.random() < 0.5 ? s1 : al(SUJ), b = v ? (Math.random() < 0.5 ? v : al(VERB)) : null, c = s2 ? (Math.random() < 0.5 ? s2 : al(SUJ)) : null; set.add(dib(a, b, c)); }
    return { voz: 'Lee la frase y toca su dibujo.', ver: `<span class="palabra frase">${frase}</span>`, ops: mezcla([...set]), ok, clave, ayuda: frase };
  }
  if (tipo === 'reloj') {
    let h, m;
    if (clave) { const c = clave.split(':'); h = +c[0]; m = +c[1]; } else { h = rnd(1, 12); m = nv === 1 ? 0 : nv === 2 ? al([0, 30]) : al([0, 15, 30, 45]); }
    const ok = txtHora(h, m), set = new Set([ok]); let t = 0;
    while (set.size < nOps(nv) && t++ < 40) set.add(txtHora(Math.random() < 0.5 ? h : rnd(1, 12), nv === 1 ? 0 : Math.random() < 0.5 ? m : al(nv === 2 ? [0, 30] : [0, 15, 30, 45])));
    return { voz: '¿Qué hora marca el reloj?', ver: svgReloj(h, m), ops: mezcla([...set]), ok, clave: h + ':' + m, largas: true };
  }
  /* decenas */
  const n = clave ? +clave : rnd(nv === 1 ? 11 : nv === 2 ? 20 : 40, nv === 1 ? 20 : nv === 2 ? 50 : 99), dec = Math.floor(n / 10), uni = n % 10;
  return { voz: '¿Qué número es? Cada barra vale diez.', ver: `<span class="decenas">${'<i class="dbarra"></i>'.repeat(dec)}<span class="duni">${'<i></i>'.repeat(uni)}</span></span>`, ops: mezcla([...new Set([n, n + 10 > 99 ? n - 10 : n + 10, dec + uni * 10 !== n && uni ? uni * 10 + dec : n + 1, n - 1])].slice(0, nOps(nv))), ok: n, clave: String(n) };
}

/* ===== 3.13 · Juegos nuevos: reflejos, oído, deporte y estatuas ===== */
function tono(f, dur, cuando, tipo, vol) {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (cuando || 0); o.type = tipo || 'sine'; o.frequency.value = f; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.start(t); o.stop(t + dur + .05); } catch (e) {}
}
/* Semáforo: toca cuando se ponga verde (reflejos) */
function jSemaforo() {
  S.juego = { tipo: 'semaforo', ronda: 0, mejor: 0, estado: 'rojo' };
  const div = document.querySelector('.juegos');
  div.innerHTML = cabeceraJuego('Semáforo', '<span id="sf-m">¡Rápida!</span>') + `<div class="sf-zona"><button class="sf-luz rojo" id="sf" onclick="sfToca()"></button><p class="sf-txt" id="sf-t">Espera al verde… y ¡toca!</p></div>`;
  hablar('Cuando la luz se ponga verde, ¡tócala muy rápido! Si está roja, espera.');
  setTimeout(sfRonda, 2600);
}
function sfRonda() {
  const j = S.juego; if (!j || j.tipo !== 'semaforo') return;
  j.estado = 'rojo'; const b = $('sf'); if (!b) return; b.className = 'sf-luz rojo'; $('sf-t').textContent = 'Espera…';
  j.t = setTimeout(() => { if (!S.juego || S.juego.tipo !== 'semaforo') return; j.estado = 'verde'; j.ini = Date.now(); b.className = 'sf-luz verde'; $('sf-t').textContent = '¡YA!'; tono(880, .15); }, 1200 + Math.random() * 2800);
}
function sfToca() {
  const j = S.juego; if (!j || j.tipo !== 'semaforo') return;
  if (j.estado === 'rojo') { clearTimeout(j.t); sonido('burbuja'); $('sf-t').textContent = '¡Uy! Había que esperar al verde'; hablar('¡Espera al verde!'); setTimeout(sfRonda, 1500); return; }
  if (j.estado !== 'verde') return;
  const ms = Date.now() - j.ini; j.estado = 'fin'; j.ronda++; if (!j.mejor || ms < j.mejor) j.mejor = ms;
  sonido('coin'); $('sf').className = 'sf-luz azul'; $('sf-t').textContent = (ms / 1000).toFixed(2).replace('.', ',') + ' segundos' + (ms === j.mejor ? ' · ¡tu récord!' : '');
  $('sf-m').textContent = 'récord ' + (j.mejor / 1000).toFixed(2).replace('.', ',') + ' s';
  hablar(ms < 450 ? al(['¡Como un rayo!', '¡Rapidísima!']) : ms < 800 ? al(['¡Muy bien!', '¡Buenos reflejos!']) : '¡Bien! Prueba más rápido.');
  if (j.ronda % 5 === 0) confeti(30);
  setTimeout(sfRonda, 1700);
}
/* Oído: agudo o grave, rápido o lento, cuántas veces suena */
function jOido() { S.juego = { tipo: 'oido', puntos: 0 }; oRonda(); }
function oRonda() {
  const j = S.juego; if (!j || j.tipo !== 'oido') return;
  const modo = al(['agudo', 'rapido', 'cuantos']), div = document.querySelector('.juegos'); j.modo = modo;
  let ops, voz;
  if (modo === 'agudo') { j.ok = al(['🐦', '🐘']); ops = ['🐦', '🐘']; voz = '¿Suena fino como un pajarito o gordo como un elefante?'; j.suena = () => { const f = j.ok === '🐦' ? 1100 : 180; [0, .45].forEach((d) => tono(f, .35, d, 'triangle')); }; }
  else if (modo === 'rapido') { j.ok = al(['🐇', '🐢']); ops = ['🐇', '🐢']; voz = '¿Va rápido como un conejo o lento como una tortuga?'; j.suena = () => { const p = j.ok === '🐇' ? .16 : .6; for (let i = 0; i < 5; i++) tono(660, .1, i * p, 'square', .12); }; }
  else { const n = rnd(1, 4); j.ok = String(n); ops = ['1', '2', '3', '4']; voz = '¿Cuántas veces suena? Escucha bien.'; j.suena = () => { for (let i = 0; i < n; i++) tono(784, .18, i * .5, 'sine'); }; }
  div.innerHTML = cabeceraJuego('Oído fino', '<span id="o-p">' + j.puntos + '</span> ⭐') + `<div class="pregunta"><button class="escuchar" onclick="S.juego.suena()">🔊</button></div><div class="opciones">${ops.map((o) => `<button class="opcion" data-v="${o}" onclick="oResp(this)">${modo === 'cuantos' ? '●'.repeat(+o) + '<small>' + o + '</small>' : o}</button>`).join('')}</div>`;
  hablar(voz); setTimeout(() => j.suena(), 2600);
}
function oResp(b) {
  const j = S.juego; if (!j || j.tipo !== 'oido') return;
  if (b.dataset.v === j.ok) { b.classList.add('bien'); j.puntos++; sonido('coin'); hablar(al(['¡Qué oído!', '¡Muy bien!', '¡Eso es!'])); setTimeout(oRonda, 1400); }
  else { b.classList.add('mal'); sonido('burbuja'); hablar('Escucha otra vez.'); setTimeout(() => { b.classList.remove('mal'); j.suena(); }, 900); }
}
/* Deporte con Lumi: Ava elige el deporte y hace los movimientos */
const DEPORTES = [
  ['Fútbol', '⚽', [['Chuta con la pierna derecha', '🦵'], ['Ahora con la izquierda', '🦶'], ['Corre en el sitio', '🏃‍♀️'], ['¡Salta y celebra el gol!', '🙌']]],
  ['Baile', '💃', [['Mueve las caderas', '💃'], ['Brazos arriba y abajo', '🙆‍♀️'], ['Da una vuelta', '🌀'], ['Aplaude al ritmo', '👏']]],
  ['Animales', '🐸', [['Salta como una rana', '🐸'], ['Estírate como una jirafa', '🦒'], ['Anda como un pingüino', '🐧'], ['A la pata coja como un flamenco', '🦩']]],
  ['Gimnasia', '🤸‍♀️', [['Saltos de estrella', '⭐'], ['Toca la punta de los pies', '🙇‍♀️'], ['Brazos de avión', '✈️'], ['Sentadillas de rana', '🐸']]],
  ['Natación', '🏊‍♀️', [['Nada a crol con los brazos', '🏊‍♀️'], ['Ahora a braza', '🤽‍♀️'], ['Patalea de pie', '🦵'], ['¡Sacude el agua!', '💦']]],
  ['Kárate', '🥋', [['Puñetazo al aire, despacito', '👊'], ['Patada hacia delante', '🦵'], ['Postura de grulla', '🦩'], ['Saludo de kárate', '🙇‍♀️']]]
];
function jDeporte() {
  S.juego = { tipo: 'deporte' };
  const div = document.querySelector('.juegos');
  div.innerHTML = cabeceraJuego('¡A moverse!') + `<div class="fichas-menu"><h3 style="text-align:center">¿Qué deporte hacemos?</h3><div class="fgrid">${DEPORTES.map((d, i) => `<button class="ficha-btn" style="background:${COL_F[i % COL_F.length]}" onclick="dEmpezar(${i})"><span style="font-size:52px">${d[1]}</span>${d[0]}</button>`).join('')}</div></div>`;
  hablar('¿Qué deporte hacemos hoy, Ava? ¡Elige!');
}
function dEmpezar(i) { S.juego = { tipo: 'deporte', d: DEPORTES[i], paso: 0 }; dPaso(); }
function dPaso() {
  const j = S.juego; if (!j || j.tipo !== 'deporte') return;
  clearInterval(S.jLoop);
  const div = document.querySelector('.juegos');
  if (j.paso >= j.d[2].length) { div.innerHTML = cabeceraJuego(j.d[0]) + `<div class="fin-ficha">${lumiImg(150, 'celebra')}<h2>¡Campeona de ${esc(j.d[0].toLowerCase())}!</h2><button class="botonazo" style="background:#FF8A3D;max-width:340px" onclick="jDeporte()">Otro deporte</button></div>`; confeti(60); sonido('premio'); hablar('¡Lo has hecho genial! ¡Eres una campeona!'); return; }
  const m = j.d[2][j.paso]; let s = 12;
  div.innerHTML = cabeceraJuego(j.d[0], (j.paso + 1) + ' de ' + j.d[2].length) + `<div class="dep-zona"><div class="dep-em">${m[1]}</div><h2>${esc(m[0])}</h2><div class="dep-cuenta" id="dep-c">${s}</div><div class="dep-lumi">${lumiImg(110, 'canta')}</div><button class="botonazo" style="background:#3FA556;max-width:340px" onclick="S.juego.paso++;dPaso()">¡Hecho! 💪</button></div>`;
  hablar(m[0] + '. ¡Vamos!');
  S.jLoop = setInterval(() => { s--; const c = $('dep-c'); if (c) c.textContent = Math.max(0, s); if (s > 0) tono(s <= 3 ? 880 : 520, .08, 0, 'square', .08); if (s === 0) { clearInterval(S.jLoop); sonido('ok'); hablar('¡Muy bien!'); setTimeout(() => { if (S.juego === j) { j.paso++; dPaso(); } }, 1200); } }, 1000);
}
/* Estatuas: suena la música, Ava baila; cuando para, ¡estatua! */
const MELODIA = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 659, 587];
/* 3.40 · Estatuas bien sincronizado: Lumi explica primero; luego suena SU música (la que elegís), y cuando para, ¡estatua! Dura 10 minutos */
function esperarVoz(cb, max) {
  const t0 = Date.now(); max = max || 12000;
  const mira = () => { if (!S.juego) return; const habla = document.body.classList.contains('lumi-habla') || (window.speechSynthesis && speechSynthesis.speaking); if (!habla && Date.now() - t0 > 700) cb(); else if (Date.now() - t0 > max) cb(); else setTimeout(mira, 200); };
  setTimeout(mira, 300);
}
function jEstatuas(cancionId) {
  const canciones = (S.d.medios || []).filter((m) => m.tipo === 'musica' && m.yt.indexOf('list:') !== 0);
  const div = document.querySelector('.juegos'); ytApi();
  if (cancionId === undefined && canciones.length) {
    S.juego = { tipo: 'elegir' };
    div.innerHTML = cabeceraJuego('Estatuas') + `<div class="mus-zona"><div class="es-lumi baila">${lumiImg(130, 'canta')}</div><h2>¿Con qué canción bailamos?</h2><div class="med-grid" style="width:100%">${canciones.map((m) => `<button class="med-c" onclick="jEstatuas('${m.id}')"><span class="med-img" style="background-image:url('https://i.ytimg.com/vi/${esc(m.yt)}/hqdefault.jpg')"></span><span class="med-t">${esc(m.titulo)}</span></button>`).join('')}<button class="med-c" onclick="jEstatuas('')"><span class="med-img">🎹</span><span class="med-t">La música de Lumi</span></button></div></div>`;
    hablar('¿Con qué canción bailamos?');
    return;
  }
  const yt = canciones.find((m) => m.id === cancionId) || null;
  S.juego = { tipo: 'estatuas', n: 0, rondas: 0, fin: Date.now() + 10 * 60000, yt, sonando: false };
  div.innerHTML = cabeceraJuego('Estatuas', '<span id="es-r">0</span> 🗿') + `<div class="dep-zona"><div class="es-lumi" id="es-l">${lumiImg(170, 'hola')}</div><h2 id="es-t">👂 Escucha a Lumi…</h2></div>${yt ? '<div class="es-yt"><div id="es-yt"></div></div>' : ''}`;
  if (yt) { const j0 = S.juego; ytApi().then(() => { if (!$('es-yt') || S.juego !== j0) return; j0.p = new YT.Player('es-yt', { width: '160', height: '90', videoId: yt.yt, playerVars: { autoplay: 0, playsinline: 1, controls: 0, rel: 0, disablekb: 1, fs: 0, iv_load_policy: 3, loop: 1, playlist: yt.yt, origin: location.origin },
    events: { onStateChange: (e) => { j0.sonando = e.data === 1; } } }); }); }
  hablar('Vamos a jugar a las estatuas. Cuando suene la música, ¡baila! Cuando pare, te quedas quieta como una estatua. ¿Preparada?');
  esperarVoz(() => { const t = $('es-t'); if (t) t.textContent = '¡Preparada…!'; setTimeout(esBaila, 900); });
}
function esYT(func) { const j = S.juego; try { if (j && j.p && j.p[func]) j.p[func](); } catch (e) {} }
function esEstadoYT() {}
function esBaila() {
  const j = S.juego; if (!j || j.tipo !== 'estatuas') return;
  const t = $('es-t'), l = $('es-l'); if (!t) return;
  if (Date.now() > j.fin) { esFin(); return; }
  t.textContent = '¡A BAILAR! 💃'; l.className = 'es-lumi baila'; l.innerHTML = lumiImg(170, 'canta');
  const dur = (6 + rnd(0, 10)) * 1000; clearInterval(S.jLoop); clearTimeout(j.tPara);
  if (j.yt && !j.melodia) {
    esYT('playVideo');
    /* Esperamos a que la canción suene de verdad (puede haber un anuncio al principio) antes de contar el tiempo */
    const t0 = Date.now();
    const espera = () => { if (S.juego !== j) return; if (j.sonando) { t.textContent = '¡A BAILAR! 💃'; j.tPara = setTimeout(esPara, dur); return; } if (Date.now() - t0 > 15000) { j.melodia = true; esYT('pauseVideo'); esMelodia(); t.textContent = '¡A BAILAR! 💃'; j.tPara = setTimeout(esPara, dur); return; } t.textContent = '🎵 Poniendo tu canción…'; setTimeout(espera, 300); };
    espera();
  } else { j.melodia = true; esMelodia(); j.tPara = setTimeout(esPara, dur); }
}
function esMelodia() { const j = S.juego; clearInterval(S.jLoop); S.jLoop = setInterval(() => { if (!S.juego) { clearInterval(S.jLoop); return; } tono(MELODIA[j.n++ % MELODIA.length], .22, 0, 'triangle', .18); if (j.n % 2 === 0) tono(130, .12, 0, 'sine', .25); }, 260); }
function esPara() {
  const j = S.juego; if (!j || j.tipo !== 'estatuas') return;
  clearInterval(S.jLoop); if (j.yt) esYT('pauseVideo');
  const t = $('es-t'), l = $('es-l'); if (!t) return;
  t.textContent = '¡ESTATUA! 🗿'; l.className = 'es-lumi quieta'; l.innerHTML = lumiImg(170, 'hola');
  j.rondas++; $('es-r').textContent = j.rondas;
  hablar('¡Estatua!');
  esperarVoz(() => setTimeout(() => {
    if (!S.juego) return; sonido('ok'); if (j.rondas % 4 === 0) confeti(25);
    if (Date.now() > j.fin) { esFin(); return; }
    const tt = $('es-t'); if (tt) tt.textContent = '¡Muy bien! Preparada…'; setTimeout(esBaila, 1200);
  }, 2200), 5000);
}
function esFin() {
  const j = S.juego; clearInterval(S.jLoop); if (j && j.yt) esYT('pauseVideo'); window.removeEventListener('message', esEstadoYT);
  const t = $('es-t'), l = $('es-l'); if (t) t.textContent = `¡Qué bien has bailado! ${j ? j.rondas : 0} estatuas 🗿`; if (l) { l.className = 'es-lumi baila'; l.innerHTML = lumiImg(170, 'celebra'); }
  confeti(40); hablar('¡Qué bien has bailado, Ava! ¡Eres una estatua campeona!'); try { if (j && j.p && j.p.destroy) j.p.destroy(); } catch (e) {} if (S.juego) S.juego.tipo = 'fin';
}

/* ===== 3.13 · Música con Lumi: abre vuestro Spotify y Lumi baila ===== */
function abrirMusica() {
  const l = (S.d.medios || []).filter((m) => m.tipo === 'musica');
  sonido('burbuja'); avaAhora('Música', 'eligiendo canción'); ytApi();
  const div = document.createElement('div'); div.className = 'pizarra musica';
  div.innerHTML = `<div class="barra-p"><b style="font-size:24px;flex:1">🎵 Mi música</b><button class="pbtn" onclick="cerrarMusica()">Salir</button></div><div class="mus-zona"><div class="es-lumi baila">${lumiImg(130, 'canta')}</div>
  ${gridMedios(l, 'musica')}
  ${esNoche() ? '' : `<div class="mus-grid" style="margin-top:10px"><button class="mus-btn" style="background:#C62828" onclick="cerrarMusica();abrirMelodica()"><span>🎹</span>Mi melódica</button><button class="mus-btn" style="background:#2A2150" onclick="cerrarMusica();bailarConLumi()"><span>🗿</span>Estatuas con Lumi</button></div>`}</div>`;
  document.body.appendChild(div);
  hablar(l.length ? '¿Qué canción te pongo?' : 'Todavía no tengo canciones. ¡Pídeselas a papá y mamá!');
}
/* 3.40 · Mis dibujos: solo lo que han elegido papá y mamá, dentro de la app */
function abrirDibujos(idDirecto) {
  const l = (S.d.medios || []).filter((m) => m.tipo === 'dibujos'), di = S.d.dibujos || {};
  sonido('burbuja'); avaAhora('Dibujos', 'eligiendo'); ytApi();
  const p0 = document.querySelector('.dibujos-p'); if (p0) p0.remove();
  const div = document.createElement('div'); div.className = 'pizarra musica dibujos-p';
  let aviso = '';
  if (!di.quedanSeg) {
    if (di.motivo === 'lengua') aviso = '✏️ ¡Primero una de letras y luego vemos dibujos!';
    else if (di.motivo === 'deberes') aviso = '📚 Primero los deberes. Cuando papá o mamá los aprueben, ¡a ver dibujos!';
    else if (di.motivo === 'dormir') aviso = '🌙 Ya es tarde. ¡Mañana más dibujos!';
    else if (di.motivo === 'estrellas') aviso = `⭐ Los dibujos cuestan ${di.precio} estrellas. ¡Haz una misión o una ficha!`;
  }
  div.innerHTML = `<div class="barra-p"><b style="font-size:24px;flex:1">📺 Mis dibujos</b>${di.quedanSeg ? `<span class="dib-tiempo" id="dib-t">⏱ ${Math.ceil(di.quedanSeg / 60)} min</span>` : ''}<button class="pbtn" onclick="cerrarDibujos()">Salir</button></div><div class="mus-zona">
  ${aviso ? `<div class="dib-aviso">${esc(aviso)}</div><div class="mus-grid"><button class="mus-btn" style="background:#7C5CFF" onclick="cerrarDibujos();abrirFichas()"><span>📝</span>Hacer una ficha</button><button class="mus-btn" style="background:#3F5BD9" onclick="cerrarDibujos();abrirMusica()"><span>🎵</span>Poner música</button></div>` : (di.quedanSeg ? '' : `<p class="dib-precio">${di.minutos} minutos de dibujos por ${di.precio} ⭐${di.fichaAntes ? '<br><small>Hoy no hay deberes… ¿y si antes haces una ficha?</small>' : ''}</p>`) + gridMedios(l, 'dibujos')}</div>`;
  document.body.appendChild(div);
  if (aviso) hablar(aviso.replace(/^\S+\s/, '')); else if (idDirecto) { const m = l.find((x) => x.id === idDirecto); if (m) verMedio(m.id); } else hablar(l.length ? '¿Qué quieres ver?' : 'Todavía no tengo dibujos guardados. ¡Pídeselos a papá y mamá!');
}
function cerrarDibujos() { pararVoz(); cerrarMedio(); const p = document.querySelector('.dibujos-p'); if (p) p.remove(); render(); }
function gridMedios(l, tipo) {
  if (!l.length) return '<p class="nota" style="text-align:center">Papá y mamá todavía no han elegido nada.</p>';
  const grupos = {}; l.forEach((m) => { (grupos[m.lista || 'Otros'] = grupos[m.lista || 'Otros'] || []).push(m); });
  return Object.keys(grupos).map((g) => `<div class="med-g"><b>${esc(g)}</b><div class="med-grid">${grupos[g].map((m) => `<button class="med-c" data-id="${m.id}" onclick="verMedio(this.dataset.id)"><span class="med-img" style="background-image:url('${m.yt.indexOf('list:') === 0 ? '' : 'https://i.ytimg.com/vi/' + esc(m.yt) + '/hqdefault.jpg'}')">${m.yt.indexOf('list:') === 0 ? (tipo === 'musica' ? '🎶' : '📚') : ''}</span><span class="med-t">${esc(m.titulo)}</span></button>`).join('')}</div></div>`).join('');
}
/* 3.42 · Reproductor con la API oficial de YouTube: arranca antes, sabemos cuándo suena y cuándo acaba */
function ytApi() {
  if (window.YT && YT.Player) return Promise.resolve();
  if (!ytApi.p) ytApi.p = new Promise((ok) => { const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (prev) try { prev(); } catch (e) {} ok(); }; const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc); });
  return ytApi.p;
}
function ytVars(m) {
  const v = { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, fs: 0, disablekb: 1, hl: 'es', origin: location.origin };
  if (m.yt.indexOf('list:') === 0) { v.listType = 'playlist'; v.list = m.yt.slice(5); }
  return v;
}
function verMedio(id) {
  const m = (S.d.medios || []).find((x) => x.id === id); if (!m) return;
  const di = S.d.dibujos || {};
  if (m.tipo === 'dibujos' && !di.quedanSeg && S.comoAva) { di.quedanSeg = (di.minutos || 30) * 60; S.d.dibujos = di; }
  if (m.tipo === 'dibujos' && !di.quedanSeg) {
    if (di.motivo) { abrirDibujos(); return; }
    /* Se cobra en segundo plano para que el vídeo empiece ya */
    preguntarAva(`¿Ver dibujos ${di.minutos} minutos por ${di.precio} estrellas?`, () => {
      di.quedanSeg = (di.minutos || 30) * 60; S.d.dibujos = di; sonido('coin'); verMedio(id);
      call('dibujos', {}, (r) => { if (r && r.dibujos) { S.d.yo = r.yo; S.d.dibujos = r.dibujos; MEDIO.fin2 = Date.now() + r.dibujos.quedanSeg * 1000; } }, true);
    });
    return;
  }
  pararVoz(); cerrarMedio();
  const esL = m.yt.indexOf('list:') === 0;
  const c = document.createElement('div'); c.id = 'medio'; c.className = 'medio-capa';
  c.innerHTML = `<div class="medio-caja"><div id="medio-f"></div><div class="medio-tapa arriba"></div><div class="medio-tapa logo"></div><div class="medio-carga" id="medio-carga">${lumiImg(120, 'canta')}<b>¡Ya va, Ava!</b></div></div><div class="medio-bar"><b>${esc(m.titulo)}</b><button class="pbtn" onclick="cerrarMedio(true)">✕ Cerrar</button></div>`;
  document.body.appendChild(c);
  call('viendo', { tipo: m.tipo, titulo: m.titulo }, () => {}, true);
  const quitaCarga = () => { const z = $('medio-carga'); if (z) z.remove(); };
  setTimeout(quitaCarga, 7000);
  ytApi().then(() => {
    if (!$('medio-f')) return;
    MEDIO.p = new YT.Player('medio-f', { width: '100%', height: '100%', videoId: esL ? undefined : m.yt, playerVars: ytVars(m),
      events: { onReady: (e) => { try { e.target.playVideo(); } catch (x) {} }, onStateChange: (e) => { if (e.data === 1 || e.data === 3) quitaCarga(); if (e.data === 0 && !esL) cerrarMedio(true); } } });
  });
  if (m.tipo === 'dibujos') { clearInterval(MEDIO.t); MEDIO.fin2 = Date.now() + (S.d.dibujos.quedanSeg || 0) * 1000; MEDIO.t = setInterval(() => { const q = Math.max(0, Math.round((MEDIO.fin2 - Date.now()) / 1000)); const z = $('dib-t'); if (z) z.textContent = '⏱ ' + Math.ceil(q / 60) + ' min'; if (!q) { clearInterval(MEDIO.t); cerrarMedio(); S.d.dibujos.quedanSeg = 0; const p = document.querySelector('.dibujos-p'); if (p) p.remove(); lumiDice('¡Se acabó el rato de dibujos, Ava! ¿Hacemos una ficha o jugamos a otra cosa?'); render(); } }, 1000); }
}
const MEDIO = {};
function cerrarMedio(volver) {
  try { if (MEDIO.p && MEDIO.p.destroy) MEDIO.p.destroy(); } catch (e) {} MEDIO.p = null;
  const c = $('medio'); if (c) c.remove();
  if (volver) { try { sonido('pop'); } catch (e) {} }
}
function preguntarAva(txt, si) {
  const c = document.createElement('div'); c.className = 'magia-capa'; c.id = 'preg-ava';
  c.innerHTML = `<div class="magia-tarj"><div class="magia-lumi">${lumiImg(110, 'hola')}</div><h2>${esc(txt)}</h2><div class="magia-resp"><button class="magia-ver" id="pa-si">¡Sí!</button><button class="magia-ver magia-no" id="pa-no">Ahora no</button></div></div>`;
  document.body.appendChild(c); hablar(txt);
  $('pa-si').onclick = () => { c.remove(); si(); }; $('pa-no').onclick = () => c.remove();
}
function ponerMusica(url, nombre) { avaAhora('Música', 'escuchando ' + nombre); hablar('¡Allá va! ' + nombre + '.'); setTimeout(() => { window.open(url, '_blank'); }, 900); }
function cerrarMusica() { pararVoz(); const p = document.querySelector('.musica'); if (p) p.remove(); render(); }
/* Las estatuas también se pueden jugar desde Música, gratis y sin contar como rato de juegos */
function bailarConLumi() {
  if (siNoche()) return;
  const div = document.createElement('div'); div.className = 'pizarra juegos'; document.body.appendChild(div);
  S.juegoLibre = true; jEstatuas();
  const sal = document.querySelector('.juegos .barra-p .pbtn'); if (sal) { sal.textContent = 'Salir'; sal.setAttribute('onclick', 'S.juegoLibre=false;cerrarJuegos()'); }
}

/* ---------- juegos de Ava (cuestan estrellas, duran un rato y tienen un máximo al día) ---------- */
const JUEGOS = [['deporte', '¡A moverse!', '🤸‍♀️', '#FF8A3D'], ['estatuas', 'Estatuas', '🗿', '#2A2150'], ['semaforo', 'Semáforo', '🚦', '#E0442B'], ['oido', 'Oído fino', '👂', '#2EA3A3'], ['parejas', 'Parejas', '🃏', '#7C5CFF'], ['globos', 'Globos', '🎈', '#E85D9A'], ['simon', 'Lumi canta', '🎵', '#3F5BD9'], ['topos', 'Topitos', '🐹', '#3FA556'], ['estrellas', 'Atrapa estrellas', '🌟', '#4D8DF7'], ['sombras', 'Sombras', '👤', '#8E2A4B'], ['cocina', 'Cocina de Lumi', '👩‍🍳', '#FF8FB1'], ['tienda', 'La tienda', '🛒', '#3FA556'], ['colorear', 'Colorear', '🎨', '#FFC23D']];
function abrirJuegos() {
  if (siNoche()) return;
  sonido('burbuja');
  const div = document.createElement('div'); div.className = 'pizarra juegos'; document.body.appendChild(div);
  pintarJuegos();
  call('estado', {}, (r) => { if (!r || !r.juegos || !document.querySelector('.juegos')) return; S.d = r; S.juegoFin = r.juegos.quedanSeg > 0 ? Date.now() + r.juegos.quedanSeg * 1000 : 0; if (!S.juego) pintarJuegos(); }, true);
}
function juegoQueda() { return S.juegoFin ? Math.max(0, Math.round((S.juegoFin - Date.now()) / 1000)) : 0; }
function pintarJuegos() {
  const div = document.querySelector('.juegos'); if (!div) return;
  const j = S.d.juegos || { precio: 2, minutos: 10, max: 2, veces: 0, quedanSeg: 0 };
  if (j.quedanSeg > 0 && !S.juegoFin) S.juegoFin = Date.now() + j.quedanSeg * 1000;
  clearInterval(S.jTimer); S.juego = null;
  if (juegoQueda() > 0) {
    div.innerHTML = `<div class="barra-p"><b style="font-size:24px;flex:1">Juegos</b><span class="j-tiempo" id="j-tiempo"></span><button class="pbtn" onclick="cerrarJuegos()">Salir</button></div><div class="fgrid juegos-menu">${JUEGOS.map((g) => `<button class="ficha-btn" style="background:${g[3]}" onclick="empezarJuego('${g[0]}')"><span style="font-size:52px">${g[2]}</span>${g[1]}</button>`).join('')}</div>`;
    S.jTimer = setInterval(relojJuegos, 1000); relojJuegos();
    avaAhora('Juegos', 'eligiendo juego');
    hablar('¿A qué jugamos, Ava?');
    return;
  }
  const estrellas = S.d.yo.saldo, quedan = j.max - j.veces;
  let msg, boton = '';
  if (j.cerrados) msg = 'Ahora los juegos están cerrados. ¡Pregunta a papá o a mamá!';
  else if (quedan <= 0) msg = '¡Hoy ya has jugado mucho! Mañana más juegos.';
  else if (j.precio && estrellas < j.precio) msg = `Para jugar necesitas ${j.precio} estrellas y tienes ${estrellas}. ¡Haz una misión o una ficha!`;
  else if (!j.precio) { msg = `¡Puedes jugar ${j.minutos} minutos!`; boton = `<button class="botonazo" style="background:#FF8A3D;max-width:420px" onclick="pagarJuegos()">¡A jugar! 🎮</button>`; }
  else { msg = `Jugar ${j.minutos} minutos cuesta ${j.precio} estrellas.`; boton = `<button class="botonazo" style="background:#FF8A3D;max-width:420px" onclick="pagarJuegos()">Usar ${'⭐'.repeat(Math.min(j.precio, 6))} y jugar</button>`; }
  div.innerHTML = `<div class="barra-p"><b style="font-size:24px;flex:1">Juegos</b><button class="pbtn" onclick="cerrarJuegos()">Salir</button></div><div class="fin-ficha">${lumiImg(140, 'piensa')}<h2>${msg}</h2><p>Tienes <b>${estrellas}</b> ⭐ · Hoy puedes jugar ${Math.max(0, quedan)} ${quedan === 1 ? 'vez' : 'veces'} más</p>${boton}</div>`;
  avaAhora('Juegos', 'mirando los juegos');
  hablar(msg.replace(/⭐/g, ''));
}
function pagarJuegos() {
  call('jugar', {}, (r) => { S.d = r; S.juegoFin = Date.now() + (r.juegos.quedanSeg || 0) * 1000; sonido('premio'); confeti(40); pintarJuegos(); });
}
function relojJuegos() {
  S.jSync = (S.jSync || 0) + 1;
  if (S.jSync % 20 === 0) call('estado', {}, (r) => { if (r && r.juegos) { S.d = r; S.juegoFin = Date.now() + r.juegos.quedanSeg * 1000; } }, true);
  const q = juegoQueda(), el = $('j-tiempo');
  if (el) el.textContent = `⏳ ${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`;
  if (q === 60) hablar('Queda un minuto de juegos, Ava.');
  if (q <= 0) { clearInterval(S.jTimer); S.juego = null; S.juegoFin = 0; finJuegos(); }
}
function finJuegos() {
  const div = document.querySelector('.juegos'); if (!div) return;
  div.innerHTML = `<div class="fin-ficha">${sticker3d('luna', 150)}<h2>¡Se acabó el rato de juegos!</h2><p>Lo has pasado genial. Ahora a descansar los ojos.</p><button class="botonazo" style="background:#3FA556;max-width:340px" onclick="cerrarJuegos()">Volver</button></div>`;
  sonido('ok'); hablar('¡Se acabó el rato de juegos, Ava! Ahora a descansar los ojos. ¿Dibujamos o jugamos con papá y mamá?');
  avaAhora('Juegos', 'se acabó el tiempo');
}
function cerrarJuegos() { clearInterval(S.jTimer); clearInterval(S.jLoop); try { if (S.juego) { clearTimeout(S.juego.tPara); if (S.juego.p && S.juego.p.destroy) S.juego.p.destroy(); } } catch (e) {} S.juego = null; pararVoz(); const p = document.querySelector('.juegos'); if (p) p.remove(); render(); }
function cabeceraJuego(nombre, extra) { return `<div class="barra-p"><b style="font-size:22px;flex:1">${nombre}${extra ? ' · ' + extra : ''}</b><span class="j-tiempo" id="j-tiempo"></span><button class="pbtn" onclick="pintarJuegos()">Otros juegos</button></div>`; }
function empezarJuego(id) {
  clearInterval(S.jLoop);
  const g = JUEGOS.find((x) => x[0] === id); avaAhora('Juegos', 'jugando a ' + g[1]);
  ({ parejas: jParejas, globos: jGlobos, simon: jSimon, topos: jTopos, estrellas: jEstrellas, sombras: jSombras, semaforo: jSemaforo, oido: jOido, deporte: jDeporte, estatuas: jEstatuas, cocina: jCocinaElegir, tienda: jTienda, helados: () => jHeladeria(1), colorear: () => { cerrarJuegos(); abrirColorear(); } })[id]();
  relojJuegos();
}
/* Parejas: memoria con dibujitos */
function jParejas(nivel) {
  nivel = nivel || 1;
  const n = Math.min(4 + nivel * 2, 10), ems = mezcla(['🐶', '🐱', '🦄', '🐸', '🐼', '🦊', '🐢', '🐙', '🦋', '🍓', '🌈', '⭐', '🍦', '🚀']).slice(0, n / 2);
  const cartas = mezcla(ems.slice(0, n / 2).concat(ems.slice(0, n / 2)));
  S.juego = { tipo: 'parejas', nivel, cartas, abiertas: [], hechas: 0, intentos: 0 };
  const div = document.querySelector('.juegos');
  div.innerHTML = cabeceraJuego('Parejas', 'nivel ' + nivel) + `<div class="pj-grid c${n > 8 ? 4 : n > 6 ? 4 : 3}">${cartas.map((e, i) => `<button class="pj-carta" data-i="${i}" onclick="pjTocar(this)"><span>${e}</span></button>`).join('')}</div>`;
  hablar('Busca las parejas iguales.');
}
function pjTocar(b) {
  const j = S.juego; if (!j || j.tipo !== 'parejas' || j.abiertas.length >= 2 || b.classList.contains('abierta')) return;
  b.classList.add('abierta'); sonido('tap'); j.abiertas.push(b);
  if (j.abiertas.length < 2) return;
  j.intentos++;
  const [a, c] = j.abiertas;
  if (j.cartas[a.dataset.i] === j.cartas[c.dataset.i]) {
    setTimeout(() => { a.classList.add('hecha'); c.classList.add('hecha'); j.abiertas = []; j.hechas++; sonido('coin');
      if (j.hechas === j.cartas.length / 2) { confeti(50); sonido('premio'); hablar(al(['¡Todas las parejas! ¡Qué memoria!', '¡Bravo, Ava! ¡Las has encontrado todas!'])); setTimeout(() => { if (S.juego && S.juego.tipo === 'parejas') jParejas(Math.min(j.nivel + 1, 3)); }, 2600); }
    }, 350);
  } else setTimeout(() => { a.classList.remove('abierta'); c.classList.remove('abierta'); j.abiertas = []; }, 900);
}
/* Globos: explota los globos antes de que se escapen */
function jGlobos() {
  S.juego = { tipo: 'globos', puntos: 0 };
  const div = document.querySelector('.juegos');
  div.innerHTML = cabeceraJuego('Globos', '<span id="g-pts">0</span> 🎈') + '<div class="g-cielo" id="g-cielo"></div>';
  hablar('¡Explota los globos tocándolos!');
  const cols = ['#FF5D73', '#FFC23D', '#4D8DF7', '#3FA556', '#7C5CFF', '#FF8A3D', '#E85D9A'];
  S.jLoop = setInterval(() => {
    const cielo = $('g-cielo'); if (!cielo || !S.juego || S.juego.tipo !== 'globos') { clearInterval(S.jLoop); return; }
    if (cielo.children.length > 9) return;
    const g = document.createElement('button'); g.className = 'globo';
    const dur = Math.max(3.2, 7 - S.juego.puntos / 12);
    g.style.left = rnd(4, 86) + '%'; g.style.background = al(cols); g.style.animationDuration = dur + 's';
    if (Math.random() < 0.15) { g.textContent = '⭐'; g.dataset.extra = '1'; }
    g.onpointerdown = () => { if (g.dataset.pum) return; g.dataset.pum = 1; g.classList.add('pum'); sonido(g.dataset.extra ? 'coin' : 'pop'); S.juego.puntos += g.dataset.extra ? 3 : 1; const pt = $('g-pts'); if (pt) pt.textContent = S.juego.puntos; if (S.juego.puntos % 10 === 0) hablar(al(['¡Muy bien!', '¡Qué rápida!', '¡Sigue así, Ava!'])); setTimeout(() => g.remove(), 250); };
    g.addEventListener('animationend', () => g.remove());
    cielo.appendChild(g);
  }, 750);
}
/* Lumi canta: repite la canción de colores (memoria y atención) */
const SIMON = [['#FF5D73', 392], ['#4D8DF7', 523], ['#FFC23D', 659], ['#3FA556', 784]];
function jSimon() {
  S.juego = { tipo: 'simon', seq: [], paso: 0, turno: false, record: 0 };
  const div = document.querySelector('.juegos');
  div.innerHTML = cabeceraJuego('Lumi canta', 'ronda <span id="s-ronda">1</span>') + `<div style="display:flex;justify-content:center">${lumiImg(90, 'canta')}</div><div class="s-grid">${SIMON.map((c, i) => `<button class="s-pad" id="s${i}" style="background:${c[0]}" onpointerdown="sTocar(${i})"></button>`).join('')}</div><p class="nota" style="text-align:center;font-size:18px" id="s-msg">Escucha y repite</p>`;
  hablar('Escucha la canción de colores y repítela.');
  setTimeout(sRonda, 1800);
}
function sNota(i) {
  const b = $('s' + i); if (b) { b.classList.add('luz'); setTimeout(() => b.classList.remove('luz'), 380); }
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'triangle'; o.frequency.value = SIMON[i][1]; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .4); o.start(t); o.stop(t + .42); } catch (e) {}
}
function sRonda() {
  const j = S.juego; if (!j || j.tipo !== 'simon') return;
  j.seq.push(rnd(0, 3)); j.paso = 0; j.turno = false;
  const r = $('s-ronda'); if (r) r.textContent = j.seq.length; const m = $('s-msg'); if (m) m.textContent = 'Escucha…';
  j.seq.forEach((n, k) => setTimeout(() => { if (S.juego === j) sNota(n); }, 600 + k * 650));
  setTimeout(() => { if (S.juego === j) { j.turno = true; const m2 = $('s-msg'); if (m2) m2.textContent = '¡Tu turno!'; } }, 600 + j.seq.length * 650);
}
function sTocar(i) {
  const j = S.juego; if (!j || j.tipo !== 'simon' || !j.turno) return;
  sNota(i);
  if (i !== j.seq[j.paso]) { j.turno = false; sonido('burbuja'); hablar(`¡Uy! Has llegado a la ronda ${j.seq.length}. ¡Otra vez!`); j.seq = []; setTimeout(sRonda, 2200); return; }
  j.paso++;
  if (j.paso === j.seq.length) { j.turno = false; if (j.seq.length % 3 === 0) { sonido('ok'); hablar(al(['¡Qué oído tienes!', '¡Genial, Ava!', '¡Eres una cantante!'])); } setTimeout(sRonda, 900); }
}

/* Atrapa estrellas: mueve la cesta con el dedo */
function jEstrellas() {
  S.juego = { tipo: 'estrellas', puntos: 0, x: 50, cosas: [] };
  const div = document.querySelector('.juegos');
  div.innerHTML = cabeceraJuego('Atrapa estrellas', '<span id="e-pts">0</span> 🌟') + '<div class="e-cielo" id="e-cielo"><div class="e-cesta" id="e-cesta">🧺</div></div>';
  hablar('Mueve la cesta con el dedo y atrapa las estrellas.');
  const cielo = $('e-cielo'), j = S.juego;
  const mover = (e) => { const r = cielo.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; j.x = Math.max(5, Math.min(95, (t.clientX - r.left) / r.width * 100)); e.preventDefault && e.cancelable && e.preventDefault(); };
  cielo.addEventListener('pointermove', mover); cielo.addEventListener('pointerdown', mover); cielo.addEventListener('touchmove', mover, { passive: false });
  let tick = 0;
  S.jLoop = setInterval(() => {
    if (!S.juego || S.juego !== j || !$('e-cielo')) { clearInterval(S.jLoop); return; }
    tick++;
    const vel = 0.9 + Math.min(1.6, j.puntos / 25);
    if (tick % Math.max(14, 34 - Math.floor(j.puntos / 3)) === 0) {
      const el = document.createElement('span'); el.className = 'e-cosa';
      const tipo = Math.random() < 0.12 ? '🍓' : Math.random() < 0.2 ? '🌟' : '⭐';
      el.textContent = tipo; cielo.appendChild(el);
      j.cosas.push({ el, x: rnd(5, 95), y: -6, v: tipo === '🌟' ? 3 : tipo === '🍓' ? 2 : 1 });
    }
    $('e-cesta').style.left = j.x + '%';
    j.cosas = j.cosas.filter((c) => {
      c.y += vel; c.el.style.left = c.x + '%'; c.el.style.top = c.y + '%';
      if (c.y > 82 && c.y < 92 && Math.abs(c.x - j.x) < 9) { j.puntos += c.v; const pt = $('e-pts'); if (pt) pt.textContent = j.puntos; sonido(c.v > 1 ? 'coin' : 'pop'); c.el.remove(); if (j.puntos % 15 < c.v) hablar(al(['¡Muy bien!', '¡Qué cesta más llena!', '¡Bravo, Ava!'])); return false; }
      if (c.y > 100) { c.el.remove(); return false; }
      return true;
    });
  }, 40);
}
/* Sombras: ¿de quién es esta sombra? */
const SOMBRAS = ['🐘', '🦒', '🐢', '🦋', '🐟', '🐰', '🦕', '🐌', '🦀', '🐙', '🦉', '🐧', '✈️', '🚲', '🍌', '🍐', '🎸', '☂️', '🌵', '🦄', '🐞', '🚀', '🍦'];
function jSombras(nivel) {
  nivel = nivel || 1;
  S.juego = { tipo: 'sombras', nivel, aciertos: (S.juego && S.juego.tipo === 'sombras' ? S.juego.aciertos : 0) };
  const n = nivel >= 3 ? 4 : 3, sel = mezcla(SOMBRAS).slice(0, n), ok = sel[0];
  S.juego.ok = ok;
  const div = document.querySelector('.juegos');
  div.innerHTML = cabeceraJuego('Sombras', '<span id="s-pts">' + S.juego.aciertos + '</span> ⭐') + `<div class="sombra-zona"><span class="sombra" id="sombra">${ok}</span></div><div class="opciones">${mezcla(sel).map((e) => `<button class="opcion" data-v="${e}" onclick="sombraToca(this)">${e}</button>`).join('')}</div>`;
  hablar('¿De quién es esta sombra?');
}
function sombraToca(b) {
  const j = S.juego; if (!j || j.tipo !== 'sombras') return;
  if (b.dataset.v === j.ok) {
    $('sombra').classList.add('revela'); b.classList.add('bien'); sonido('coin'); j.aciertos++;
    const pt = $('s-pts'); if (pt) pt.textContent = j.aciertos;
    hablar(al(['¡Sí! ¡Muy bien!', '¡Lo has adivinado!', '¡Qué vista tienes, Ava!']));
    setTimeout(() => { if (S.juego === j) jSombras(j.aciertos >= 8 ? 3 : j.aciertos >= 4 ? 2 : 1); }, 1300);
  } else { b.classList.add('mal'); b.disabled = true; sonido('burbuja'); hablar('Esa no. ¡Mira bien la forma!'); }
}

/* Topitos: toca a los animalitos cuando asoman */
function jTopos() {
  S.juego = { tipo: 'topos', puntos: 0 };
  const div = document.querySelector('.juegos');
  div.innerHTML = cabeceraJuego('Topitos', '<span id="t-pts">0</span> ⭐') + `<div class="t-grid">${Array.from({ length: 9 }, (_, i) => `<div class="t-hoyo"><button class="t-bicho" id="t${i}" onpointerdown="tTocar(${i})"></button></div>`).join('')}</div>`;
  hablar('¡Toca a los animalitos cuando salgan!');
  S.jLoop = setInterval(() => {
    const j = S.juego; if (!j || j.tipo !== 'topos') { clearInterval(S.jLoop); return; }
    const i = rnd(0, 8), b = $('t' + i); if (!b || b.classList.contains('fuera')) return;
    b.textContent = al(['🐹', '🐰', '🐻', '🐼', '🐨', '🦔']); b.classList.add('fuera');
    setTimeout(() => b.classList.remove('fuera'), Math.max(700, 1500 - j.puntos * 20));
  }, 800);
}
function tTocar(i) {
  const b = $('t' + i); if (!b || !b.classList.contains('fuera')) return;
  b.classList.remove('fuera'); sonido('pop'); S.juego.puntos++; const pt = $('t-pts'); if (pt) pt.textContent = S.juego.puntos;
  if (S.juego.puntos % 10 === 0) { sonido('coin'); hablar(al(['¡Qué rápida eres!', '¡Diez más!', '¡Bravo, Ava!'])); }
}

/* ---------- pizarra ---------- */
const PCOL = ['#2A2150', '#E0442B', '#FF7A59', '#FFC23D', '#3FA556', '#4D8DF7', '#7C5CFF', '#E85D9A', '#8B5A2B'];
const P = { color: PCOL[1], grosor: 8, goma: false, pasos: [] };
function abrirPizarra() {
  if (siNoche()) return;
  sonido('burbuja');
  const div = document.createElement('div'); div.className = 'pizarra musica';
  div.innerHTML = `<div class="barra-p"><b style="font-size:24px;flex:1">🎨 Pizarra</b><button class="pbtn" onclick="pCerrar()">Salir</button></div><div class="mus-zona"><div class="es-lumi baila">${lumiImg(120, 'canta')}</div><h2>¿Qué quieres hacer?</h2><div class="mus-grid"><button class="mus-btn" style="background:#E85D9A" onclick="pCerrar();pizarraLibre()"><span>✏️</span>Dibujo libre</button><button class="mus-btn" style="background:#FFC23D;color:#2A2150" onclick="abrirColorear()"><span>🖍️</span>Colorear</button></div></div>`;
  document.body.appendChild(div); hablar('¿Dibujo libre o colorear?');
}
function pizarraLibre() {
  sonido('burbuja');
  const div = document.createElement('div'); div.className = 'pizarra';
  div.innerHTML = `<div class="barra-p">${PCOL.map((c) => `<button class="pcol${c === P.color ? ' on' : ''}" style="background:${c}" data-c="${c}" onclick="pColor(this)" aria-label="Color"></button>`).join('')}
  <button class="pbtn" onclick="pGrosor(this)" id="pg">Fino</button><button class="pbtn" id="pgoma" onclick="pGoma()">Goma</button><button class="pbtn" onclick="pDeshacer()">Deshacer</button><button class="pbtn" onclick="pBorrar()">Borrar todo</button>
  <button class="pbtn verde" onclick="pGuardar()">Guardar</button><button class="pbtn" onclick="pCerrar()">Salir</button></div><canvas id="pz"></canvas>`;
  document.body.appendChild(div);
  avaAhora('Pizarra', 'dibujando');
  const cv = $('pz'), r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = r.width * dpr; cv.height = r.height * dpr;
  const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, r.width, r.height); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  P.pasos = [cv.toDataURL()];
  let dibujando = false, ult = null;
  const pos = (e) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  cv.addEventListener('pointerdown', (e) => { dibujando = true; ult = pos(e); cv.setPointerCapture(e.pointerId); trazo(ult, ult, e); });
  cv.addEventListener('pointermove', (e) => { if (!dibujando) return; const p = pos(e); trazo(ult, p, e); ult = p; });
  const fin = () => { if (dibujando) { dibujando = false; P.pasos.push(cv.toDataURL()); if (P.pasos.length > 15) P.pasos.shift(); } };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
  function trazo(a, b, e) {
    ctx.strokeStyle = P.goma ? '#fff' : P.color;
    ctx.lineWidth = (P.goma ? P.grosor * 3 : P.grosor) * (e.pressure && e.pointerType === 'pen' ? .5 + e.pressure : 1);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x + .01, b.y + .01); ctx.stroke();
  }
}
function pColor(b) { P.color = b.dataset.c; P.goma = false; document.querySelectorAll('.pcol').forEach((x) => x.classList.remove('on')); b.classList.add('on'); $('pgoma').classList.remove('on'); sonido('pop'); }
function pGrosor(b) { const g = [[4, 'Muy fino'], [8, 'Fino'], [16, 'Gordo'], [28, 'Muy gordo']]; const i = (g.findIndex((x) => x[0] === P.grosor) + 1) % g.length; P.grosor = g[i][0]; b.textContent = g[i][1]; sonido('pop'); }
function pGoma() { P.goma = !P.goma; $('pgoma').classList.toggle('on', P.goma); sonido('pop'); }
function pPintar(url) { const cv = $('pz'), ctx = cv.getContext('2d'), img = new Image(); img.onload = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, 0, 0); ctx.restore(); }; img.src = url; }
function pDeshacer() { if (P.pasos.length > 1) { P.pasos.pop(); pPintar(P.pasos[P.pasos.length - 1]); sonido('burbuja'); } }
function pBorrar() { if (P.pasos.length) { pPintar(P.pasos[0]); P.pasos = [P.pasos[0]]; sonido('burbuja'); } }
function pCerrar() { const p = document.querySelector('.pizarra'); if (p) p.remove(); render(); }
function pGuardar() {
  const cv = $('pz'), max = 1000, k = Math.min(1, max / Math.max(cv.width, cv.height));
  const c2 = document.createElement('canvas'); c2.width = Math.round(cv.width * k); c2.height = Math.round(cv.height * k);
  c2.getContext('2d').drawImage(cv, 0, 0, c2.width, c2.height);
  const data = c2.toDataURL('image/jpeg', .85);
  sonido('premio'); confeti(); hablar('¡Qué dibujo tan bonito! Se lo guardo a papá y a mamá.');
  call('dibujo', { data }, (r) => { S.d = r; toast('¡Dibujo guardado!'); });
}

/* ---------- qué está haciendo Ava (para que papá y mamá lo vean) ---------- */
let AH = { p: '', d: '' };
function avaAhora(pantalla, detalle) { if (!S.d || S.d.modo !== 'ava' || S.comoAva) return; AH = { p: pantalla, d: detalle || '' }; enviarAhora(); }
function enviarAhora() {
  if (!API || API === 'PENDIENTE' || !S.user || S.comoAva || S.user !== 'ava' || !S.token) return;
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: cuerpo('ahora', { pantalla: AH.p, detalle: AH.d }) }).catch(() => {});
}
setInterval(() => { if (S.d && S.d.modo === 'ava' && !document.hidden && AH.p) enviarAhora(); }, 30000);
document.addEventListener('visibilitychange', () => { if (S.d && S.d.modo === 'ava') { if (document.hidden) { AH = { p: 'Tablet en reposo', d: '' }; enviarAhora(); } else render(); } });
setInterval(() => { if (S.d && S.d.modo === 'adulto' && (S.tab === 'ava' || S.tab === 'tareas') && !document.hidden && !$('modal').classList.contains('show')) refrescar(true); }, 8000);

/* ---------- arranque ---------- */
setInterval(() => { if (S.user && S.d && !document.hidden && !$('modal').classList.contains('show') && !document.querySelector('.pizarra')) refrescar(true); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.user && S.d) refrescar(true); });
inicio();


/* ===================== 3.21 · APOYO EDUCATIVO (profe particular, academia, pedagoga…) ===================== */
const REL_EDUCA = [['particular', '📘', 'Profe particular'], ['academia', '🏫', 'Academia'], ['pedagogo', '🎓', 'Pedagogo/a'], ['refuerzo', '✏️', 'Refuerzo'], ['otro', '🧑‍🏫', 'Otro apoyo']];
const emoEduca = (r) => (REL_EDUCA.find((x) => x[0] === r) || [0, '🎓'])[1];
const txtEduca = (r) => (REL_EDUCA.find((x) => x[0] === r) || [0, 0, 'Apoyo educativo'])[2];
const COMO_T = { bien: '🙂 Bien', regular: '😐 Regular', costado: '😣 Le ha costado' };
function asignaturasDeCole(x) {
  const h = (x.cole && x.cole.horario) || {}, out = [];
  Object.keys(h).forEach((d) => (h[d] || []).forEach((a) => { if (a && a !== 'Recreo' && out.indexOf(a) < 0) out.push(a); }));
  return out.length ? out : ['Lengua', 'Matemáticas', 'Inglés', 'Ciencias'];
}
function panelEducaAdulto(x) {
  const eds = (x.apoyos || []).filter((a) => a.tipo === 'educativo'), ses = x.sesionesApoyo || [];
  if (!eds.length) return '';
  let h = `<div class="sec-t">🎓 Quién tiene acceso como apoyo educativo</div><div class="panel-j"><p class="nota" style="margin:0 0 8px">Profe particular, academia, pedagoga… Ve solo lo del cole de sus asignaturas. Nada de salud, documentos ni cosas de casa. Se añade desde una actividad › «Dar acceso».</p>`;
  h += `<div class="ap-lista">${eds.map((a) => `<button class="ap-p${a.activo && !a.caducado ? '' : ' off'}" data-id="${a.id}" onclick="formEduca(this.dataset.id)"><span class="ap-e">${emoEduca(a.relacion)}</span><b>${esc(a.nombre)}</b><small>${a.caducado ? 'acceso terminado' : !a.activo ? 'desactivado' : esc(a.asignaturas.join(', '))}</small></button>`).join('')}</div>`;
  eds.filter((a) => a.activo && !a.caducado).forEach((a) => {
    h += `<p class="nota" style="margin:6px 0 0">${emoEduca(a.relacion)} <b>${esc(a.nombre)}</b>${a.cuando ? ' · ' + esc(a.cuando) : ''}${a.hasta ? ' · hasta el ' + esc(fechaCorta(a.hasta)) : ''} · La tutora ${a.verProfe ? '<b>sí</b> ve que tiene apoyo' + (a.compartirProfe ? ' y lee las sesiones' : '') : '<b>no</b> lo ve'}</p>`;
  });
  if (ses.length) h += `<div class="ap-inf" style="margin-top:8px">${ses.slice(0, 4).map((z) => `<div><b>${esc(z.nombre)}</b> · ${esc(fechaCorta(z.fecha))}${z.asig ? ' · ' + esc(z.asig) : ''}: ${esc(z.trabajado)}${z.como ? ' · ' + COMO_T[z.como] : ''}${z.recomienda ? `<br><small>💡 Recomienda: ${esc(z.recomienda)}</small>` : ''}</div>`).join('')}</div>`;
  else if (eds.length) h += '<p class="nota" style="margin:8px 0 0">Cuando termine cada sesión, os contará aquí qué han trabajado.</p>';
  const act1 = eds.filter((a) => a.activo && !a.caducado);
  if (act1.length) {
    const ids = act1.map((a) => a.id), ch = (x.apoyoChat || []).filter((m) => ids.indexOf(m.de) >= 0 || ids.indexOf(m.para) >= 0).slice(-5);
    h += `<div class="chat-ap" style="margin-top:8px">${ch.map((m) => `<div class="ap-m ${ids.indexOf(m.de) >= 0 ? 'suyo' : 'nuestro'}"><b>${esc(m.nombre)}${m.paraNombre && ids.indexOf(m.de) < 0 ? ' → ' + esc(m.paraNombre) : ''}</b> ${esc(m.texto)}<small>${esc(String(m.ts).slice(5, 16))}</small></div>`).join('')}</div><div class="fila2">${act1.length > 1 ? `<select class="campo" id="ed-para" style="max-width:140px">${act1.map((a) => `<option value="${a.id}">${esc(a.nombre)}</option>`).join('')}</select>` : `<input type="hidden" id="ed-para" value="${act1[0].id}">`}<input class="campo" id="ed-t" placeholder="Escribir a ${esc(act1.length > 1 ? 'su apoyo' : act1[0].nombre)}…"><button class="btn" onclick="act('apoyoEscribe',{texto:$('ed-t').value,para:$('ed-para').value},'Enviado')">Enviar</button></div>`;
  }
  return h + '</div>';
}
function formEduca(id) {
  const x = S.d.avaExtra || {}, a = id ? (x.apoyos || []).find((p) => p.id === id) : { nombre: '', relacion: 'particular', permisos: ['temario', 'fichas'], activo: true, asignaturas: [], cuando: '', hasta: '', verProfe: false, compartirProfe: false };
  const P = x.permisosEduca || { temario: 'Ver por dónde van en clase, deberes y exámenes de sus asignaturas', fichas: 'Ver las fichas que hace en casa y en qué falla' };
  modal(`<h3>${id ? emoEduca(a.relacion) + ' ' + esc(a.nombre) : '🎓 Nuevo apoyo educativo'}</h3>
  <label class="lab">Nombre</label><input class="campo" id="fe-n" value="${esc(a.nombre)}" placeholder="Laura">
  <label class="lab">Quién es</label><select class="campo" id="fe-r">${REL_EDUCA.map((o) => `<option value="${o[0]}" ${a.relacion === o[0] ? 'selected' : ''}>${o[1]} ${o[2]}</option>`).join('')}</select>
  <label class="lab">Asignaturas que lleva</label><div class="fila-b">${asignaturasDeCole(x).map((s) => `<label class="chk" style="margin-right:10px"><input type="checkbox" class="fe-as" value="${esc(s)}" ${a.asignaturas.indexOf(s) >= 0 ? 'checked' : ''}> ${esc(s)}</label>`).join('')}</div>
  <label class="lab">Cuándo (opcional)</label><input class="campo" id="fe-c" value="${esc(a.cuando || '')}" placeholder="Martes y jueves a las 17:30">
  <label class="lab">Acceso hasta (opcional)</label><input class="campo" id="fe-h" type="date" value="${esc(a.hasta || '')}"><p class="nota" style="margin:2px 0 6px">Ese día deja de poder entrar sola, sin que tengáis que acordaros.</p>
  <label class="lab">PIN para entrar</label><input class="campo" id="fe-p" inputmode="numeric" maxlength="6" placeholder="${a.tienePin ? 'Déjalo vacío para no cambiarlo' : '6 números'}">
  <label class="lab">Teléfono (opcional)</label><input class="campo" id="fe-t" inputmode="tel" value="${esc(a.telefono || '')}">
  <label class="lab">Qué puede ver</label>${Object.keys(P).map((k) => `<label class="chk"><input type="checkbox" class="fe-perm" value="${k}" ${a.permisos.indexOf(k) >= 0 ? 'checked' : ''}> ${esc(P[k])}</label>`).join('')}
  <p class="nota">Siempre puede: ver el horario de sus asignaturas, contaros cada sesión y escribiros. Nunca ve la ficha de salud, los documentos de Ava, el dinero ni vuestras cosas.</p>
  <label class="lab">La tutora (solo lo cambiáis vosotros)</label>
  <label class="chk"><input type="checkbox" id="fe-vp" ${a.verProfe ? 'checked' : ''} onchange="$('fe-cp').disabled=!this.checked;if(!this.checked)$('fe-cp').checked=false"> La tutora puede ver que Ava tiene este apoyo (asignaturas y cuándo)</label>
  <label class="chk"><input type="checkbox" id="fe-cp" ${a.compartirProfe ? 'checked' : ''} ${a.verProfe ? '' : 'disabled'}> La tutora puede leer el resumen de las sesiones</label>
  <div class="segm" id="fe-a"><button data-v="si" class="${a.activo ? 'on' : ''}" onclick="segm(this)">Activado</button><button data-v="no" class="${a.activo ? '' : 'on'}" onclick="segm(this)">Desactivado</button></div>
  <button class="btn" data-id="${esc(id || '')}" onclick="guardaEduca(this.dataset.id)">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>${id ? `<button class="btn sec" data-id="${esc(id)}" onclick="invitar(this.dataset.id)">📤 Invitar con enlace y QR</button><button class="btn mal-b" data-id="${esc(id)}" onclick="eliminarApoyo(this.dataset.id)">🗑 Eliminar a ${esc(a.nombre)}</button>` : ''}`);
}
function guardaEduca(id) {
  const p = { id, tipo: 'educativo', nombre: $('fe-n').value.trim(), relacion: $('fe-r').value, pin: $('fe-p').value.trim(), telefono: $('fe-t').value, cuando: $('fe-c').value.trim(), hasta: $('fe-h').value, activo: valSegm('fe-a') === 'si',
    asignaturas: [...document.querySelectorAll('.fe-as:checked')].map((i) => i.value), permisos: [...document.querySelectorAll('.fe-perm:checked')].map((i) => i.value), verProfe: $('fe-vp').checked, compartirProfe: $('fe-vp').checked && $('fe-cp').checked };
  if (!p.nombre) { toast('Pon el nombre'); return; }
  if (!p.asignaturas.length) { toast('Elige al menos una asignatura'); return; }
  if (!p.permisos.length) p.permisos = ['ninguno'];
  cerrarModal(); act('apoyoGuardar', p, '✓ Guardado');
}
/* ----- pantalla de quien da el apoyo educativo ----- */
S.ses = { como: '' };
function renderEduca() {
  const d = S.d, tm = temaApoyo(); document.body.classList.toggle('letra-g', !!tm.grande);
  const TIPO = { deberes: '📚 Deberes', temario: '📖 Por dónde van', examen: '📝 Examen' };
  let h = `<div class="wrap apoyo${tm.oscuro ? ' osc' : ''}" style="--acc:${esc(tm.color)}"><header><div><div class="fecha">${esc(d.fechaTxt)}</div><h1>${emoEduca(d.yo.relacion)} Hola, ${esc(d.yo.nombre)}</h1></div><div class="fila-b"><button class="pbtn" onclick="formTemaApoyo()" aria-label="Colores">🎨</button><button class="pbtn" onclick="salir()">Salir</button></div></header>`;
  (d.avisos || []).forEach((a) => { h += `<div class="aviso oro"><b>${esc(a.asunto)}</b>${esc(a.texto)}</div>`; });
  if ((d.avisos || []).length) call('avisosLeidos', {}, () => {}, true);
  h += `<div class="ap-ahora">${lumiImg(80, 'hola')}<div><small>${esc(d.yo.relacionTxt)} de ${esc(d.alumna.nombre)}</small><b>${esc(d.alumna.clase || '')}${d.alumna.curso ? ' · ' + esc(d.alumna.curso) : ''}</b><span>${d.yo.cuando ? esc(d.yo.cuando) : ''}${d.yo.hasta ? (d.yo.cuando ? ' · ' : '') + 'Acceso hasta el ' + esc(fechaCorta(d.yo.hasta)) : ''}</span></div></div>`;
  h += `<div class="sec-t">📅 Sus asignaturas en el cole</div><div class="panel-j">${d.asignaturas.map((a) => `<div class="nota" style="margin:0 0 6px"><b>${esc(a.asig)}</b>${a.dias.length ? ' · ' + esc(a.dias.join(', ')) : ''}${a.profe ? ' · con ' + esc(a.profe) : ''}</div>`).join('')}</div>`;
  if (d.examenes && d.examenes.length) h += `<div class="sec-t">📝 Próximos exámenes</div><div class="panel-j">${d.examenes.map((c) => `<div class="nota" style="margin:0 0 6px"><b>${esc(c.asig)}${c.para ? ' · ' + esc(fechaCorta(c.para)) : ''}</b> ${esc(c.texto)}</div>`).join('')}</div>`;
  if (d.comunicados) h += `<div class="sec-t">📖 Por dónde van y deberes</div><div class="panel-j">${d.comunicados.filter((c) => c.tipo !== 'examen').slice(0, 10).map((c) => `<div class="nota" style="margin:0 0 6px">${TIPO[c.tipo] || ''} · <b>${esc(c.asig)}</b>: ${esc(c.texto)}<br><small>${esc(String(c.ts).slice(0, 10))}${c.para ? ' · para el ' + esc(fechaCorta(c.para)) : ''}</small></div>`).join('') || '<p class="nota">Cuando la profe cuente por dónde van o mande deberes de estas asignaturas, lo verás aquí y te avisaremos.</p>'}</div>`;
  if (d.practica) h += `<div class="sec-t">🍎 Lo que la profe pide practicar</div><div class="panel-j"><p style="margin:0">${esc(d.practica.texto)}</p><p class="nota" style="margin:4px 0 0">Hasta el ${esc(fechaCorta(d.practica.hasta))}</p></div>`;
  if (d.fichas) h += `<div class="sec-t">🧩 Fichas en casa (3 semanas)</div><div class="panel-j">${d.fichas.map((f) => `<div class="nota" style="margin:0 0 6px"><b>${esc(f.nombre)}</b> · ${esc(f.asig)} · ${f.pct}% de aciertos · nivel ${f.nivel}/${f.max}${f.fallos.length ? `<br><small>Falla en: ${esc(f.fallos.join(', '))}</small>` : ''}</div>`).join('') || '<p class="nota">Todavía no hay fichas de estas asignaturas.</p>'}</div>`;
  h += `<div class="sec-t">✍️ Contar la sesión de hoy</div><div class="panel-j inf">${formSesion()}</div>`;
  if ((d.sesiones || []).length) h += `<div class="sec-t">Tus últimas sesiones</div><div class="panel-j">${d.sesiones.map((z) => `<div class="nota" style="margin:0 0 6px"><b>${esc(fechaCorta(z.fecha))}${z.asig ? ' · ' + esc(z.asig) : ''}</b> ${esc(z.trabajado)}${z.como ? ' · ' + COMO_T[z.como] : ''}${z.recomienda ? `<br><small>💡 ${esc(z.recomienda)}</small>` : ''}</div>`).join('')}</div>`;
  h += `<div class="sec-t">📝 Mensajes con la familia</div><div class="panel-j"><div class="chat-ap">${(d.chat || []).slice(-10).map((m) => `<div class="ap-m ${m.de === d.yo.id ? 'suyo' : 'nuestro'}"><b>${esc(m.nombre)}</b> ${esc(m.texto)}<small>${esc(String(m.ts).slice(5, 16))}</small></div>`).join('')}</div><textarea class="campo" id="ed-t" rows="2" placeholder="Una duda, una idea para casa…"></textarea><button class="btn" onclick="act('apoyoEscribe',{texto:$('ed-t').value},'Enviado a la familia')">Enviar</button></div>`;
  h += `<p class="nota" style="text-align:center;margin-top:16px">🔒 Solo ves lo del cole de tus asignaturas. Los datos de la familia no salen de su app.</p></div>`;
  $('app').innerHTML = h;
}
function formSesion() {
  const d = S.d, as = d.asignaturas.map((a) => a.asig);
  return `${as.length > 1 ? `<select class="campo" id="se-a">${as.map((a) => `<option ${S.ses.asig === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>` : `<input type="hidden" id="se-a" value="${esc(as[0] || '')}">`}
  <div class="fila2"><textarea class="campo" id="se-t" rows="2" placeholder="Qué habéis trabajado">${esc(S.ses.t || '')}</textarea><button class="lis-mic mic" onclick="dictar('se-t')" aria-label="Dictar">🎤</button></div>
  <div class="inf-g"><small>Cómo ha ido</small><div>${Object.keys(COMO_T).map((k) => `<button class="inf-b${S.ses.como === k ? ' on' : ''}" onclick="S.ses.t=$('se-t').value;S.ses.r=$('se-r').value;S.ses.asig=$('se-a').value;S.ses.como=S.ses.como==='${k}'?'':'${k}';document.querySelector('.panel-j.inf').innerHTML=formSesion()">${COMO_T[k]}</button>`).join('')}</div></div>
  <input class="campo" id="se-r" placeholder="Qué recomiendas practicar en casa (opcional)" value="${esc(S.ses.r || '')}">
  <button class="btn" onclick="enviaSesion()">Enviar a la familia</button>`;
}
function enviaSesion() {
  const p = { asig: $('se-a').value, trabajado: $('se-t').value.trim(), como: S.ses.como, recomienda: $('se-r').value.trim() };
  if (!p.trabajado) { toast('Cuenta qué habéis trabajado'); return; }
  S.ses = { como: '' }; act('sesionApoyo', p, '✓ Enviado a la familia');
}


/* ===================== 3.22 · COLE: acceso de los profesores, quién ha entrado y avisos nuevos ===================== */
function nuevosCole(x) { const l = (x.cole && x.cole.comunicados) || [], v = localStorage.getItem('fm_cole_visto_' + S.user) || ''; return l.filter((c) => c.ts > v).length; }
function panelAccesoProfes(x) {
  const p = x.profe; if (!p) return '';
  let h = `<div class="sec-t">🔑 Acceso de los profesores</div><div class="panel-j">`;
  if (p.codigo === undefined) h += '<div class="aviso rojo" style="margin:0 0 8px"><b>Actualiza el servidor</b>Para ver y cambiar el código hace falta el servidor nuevo.</div>';
  if (!p.activo) return h + `<p class="nota" style="margin:0 0 8px">Ahora mismo ningún profesor tiene acceso. Al activarlo, la app crea un código (o pones tú uno) y os prepara la invitación. Verán solo la ficha de Ava para el cole, sus fichas, en qué falla y los deberes hechos en casa.</p>${p.existe && p.codigo ? `<p class="nota">Último código: <b>${esc(p.codigo)}</b> (desactivado)</p>` : ''}<button class="btn" onclick="formProfe()">${p.existe ? 'Activar de nuevo' : 'Activar el acceso'}</button></div>`;
  h += `<div class="invita"><div><small>Código para los profesores de Ava</small><b>${esc(p.codigo || '—')}</b></div><div class="fila-b"><button class="mini" onclick="compartirInvitacion()">📤 Mandar invitación</button><button class="mini gris" onclick="formProfe()">Cambiar o desactivar</button></div></div>`;
  const ac = p.accesos || [];
  h += `<div class="lab" style="margin-top:10px">Quién ha entrado con este código</div>${ac.length ? ac.map((a) => `<div class="nota" style="margin:2px 0">👩‍🏫 <b>${esc(a.nombre)}</b> · último acceso ${esc(fechaCorta(a.ultimo))} ${esc(String(a.ultimo).slice(11, 16))}</div>`).join('') : '<p class="nota" style="margin:2px 0">Todavía no ha entrado nadie.</p>'}`;
  return h + `<p class="nota" style="margin:8px 0 0">Si alguien no debería tener acceso, cambiad el código: el anterior deja de valer al momento. Más adelante, la dirección del centro gestionará los accesos de cada profesor y aquí veréis quién los tiene.</p></div>`;
}


/* ===================== 3.23 · VER LA PANTALLA DE AVA (modo prueba), EVALUACIÓN, SU ACTIVIDAD Y ACTIVIDADES ===================== */
function entrarComoAva() {
  call('verComoAva', {}, (r) => {
    S.dAdulto = S.d; S.comoAva = true; S.d = r;
    let b = $('banda-prueba'); if (!b) { b = document.createElement('div'); b.id = 'banda-prueba'; document.body.appendChild(b); }
    b.innerHTML = '👀 Estás viendo la pantalla de Ava · modo prueba, no cuenta nada <button onclick="salirComoAva()">Salir</button>'; b.className = 'show';
    render(); window.scrollTo(0, 0);
  });
}
function salirComoAva() {
  S.comoAva = false; ['.pizarra', '.fichas'].forEach((q) => document.querySelectorAll(q).forEach((e) => e.remove()));
  try { clearInterval(S.fTimer); pararVoz(); } catch (e) {}
  const b = $('banda-prueba'); if (b) b.className = '';
  if (S.dAdulto) S.d = S.dAdulto; S.dAdulto = null; document.body.className = document.body.className.replace(/\bmodo-ava\b/, '');
  S.tab = 'ava'; S.avaSec = 'aprende'; render(); refrescar(true);
}
const SEM_COL = { verde: ['🟢', 'Lo domina'], amarillo: ['🟡', 'Va bien'], rojo: ['🔴', 'Le cuesta'], gris: ['⚪', 'Pocas fichas aún'] };
function panelEvaluacion(x) {
  const e = x.evaluacion; if (!e) return '';
  let h = `<div class="sec-t">📊 Cómo va Ava (últimas 4 semanas)</div><div class="panel-j"><p class="eval-frase">${esc(e.frase)}</p>`;
  ['Lengua', 'Matemáticas'].forEach((a) => {
    const l = e.tipos.filter((t) => t.asig === a); if (!l.length) return;
    h += `<div class="lab">${a === 'Lengua' ? '📖' : '🔢'} ${a}</div><div class="sema">${l.map((t) => `<div class="sema-i ${t.color}"><span>${SEM_COL[t.color][0]}</span><div><b>${esc(t.nombre)}</b><small>${SEM_COL[t.color][1]} · ${t.pct}% · nivel ${t.nivel}/${t.max}${t.fallos.length ? ' · falla: ' + esc(t.fallos.slice(0, 3).join(', ')) : ''}</small>${t.consejo ? `<small class="cons">💡 ${esc(t.consejo)}</small>` : ''}</div></div>`).join('')}</div>`;
  });
  const sm = e.semanas || [];
  if (sm.some((w) => w.fichas)) {
    h += `<div class="lab">Semana a semana</div><div class="semanas">${sm.map((w) => `<div class="sem-c"><div class="barras"><i class="bl" style="height:${w.lengua || 0}%" title="Lengua ${w.lengua === null ? '-' : w.lengua + '%'}"></i><i class="bm" style="height:${w.mates || 0}%" title="Mates ${w.mates === null ? '-' : w.mates + '%'}"></i></div><small>${esc(fechaCorta(w.desde))}</small><small>${w.fichas} fichas</small></div>`).join('')}</div><p class="nota" style="margin:4px 0 0"><span class="lg bl"></span> Lengua <span class="lg bm"></span> Matemáticas · % de aciertos a la primera</p>`;
  }
  return h + '</div>';
}
function panelActividadAva(x) {
  const a = x.actividadAva; if (!a) return '';
  let h = `<details class="det"><summary>🕒 Lo que ha hecho Ava${a.primeraHoy ? ' · hoy desde las ' + esc(a.primeraHoy) : ''}</summary><div class="panel-j" style="margin-top:8px">`;
  if (a.ahora && a.ahora.haceSeg < 600) h += `<p class="nota" style="margin:0 0 6px">Ahora: <b>${esc(a.ahora.pantalla)}</b>${a.ahora.detalle ? ' · ' + esc(a.ahora.detalle) : ''} (${esc(a.ahora.hora)})</p>`;
  h += (a.eventos || []).map((e) => `<div class="log-i"><span>${e.icono}</span><div>${esc(e.txt)}<small>${esc(fechaCorta(e.ts))} ${esc(String(e.ts).slice(11, 16))}</small></div></div>`).join('') || '<p class="nota">Todavía no hay actividad.</p>';
  if ((a.dispositivos || []).length) h += `<div class="lab">Dispositivos de Ava</div>${a.dispositivos.map((d) => `<p class="nota" style="margin:2px 0">📱 ${esc(d.disp)} · último uso ${esc(fechaCorta(d.ultimo))} ${esc(String(d.ultimo).slice(11, 16))}</p>`).join('')}<p class="nota">Para quitar una tablet: Perfil › Seguridad.</p>`;
  return h + '</div></details>';
}
const DIAS_L = [['L', 'Lun'], ['M', 'Mar'], ['X', 'Mié'], ['J', 'Jue'], ['V', 'Vie'], ['S', 'Sáb'], ['D', 'Dom']];
function opcionesQuien(sel, conCole) {
  const aps = ((S.d.avaExtra || {}).apoyos || []).filter((a) => a.activo && a.tipo !== 'educativo');
  return `<option value="">— Sin asignar —</option>${conCole ? `<option value="cole" ${sel === 'cole' ? 'selected' : ''}>El cole se encarga</option>` : ''}<option value="enrique" ${sel === 'enrique' ? 'selected' : ''}>Papá</option><option value="maria" ${sel === 'maria' ? 'selected' : ''}>Mamá</option>${aps.map((a) => `<option value="${a.id}" ${sel === a.id ? 'selected' : ''}>${esc(a.nombre)}</option>`).join('')}`;
}
function panelActividades(x) {
  const l = x.actividades || [], av = x.avisosActividades || [];
  let h = `<div class="sec-t">🩰 Actividades de Ava</div><div class="panel-j"><p class="nota" style="margin:0 0 8px">Extraescolares y clases de apoyo. Salen en el calendario como citas y crean la tarea de llevarla o recogerla a quien toque.</p>`;
  if (av.length) h += av.map((a) => `<div class="aviso oro" style="margin:0 0 6px" data-id="${a.id}" onclick="formActividad(this.dataset.id)"><b>⚠️ ${esc(a.txt)}</b>${esc(fechaCorta(a.fecha))} · toca para asignar a alguien</div>`).join('');
  h += l.map((a) => `<div class="act-i${a.activa ? '' : ' off'}" data-id="${a.id}" onclick="formActividad(this.dataset.id)"><span class="act-e">${a.tipo === 'apoyo' ? '🎓' : '🩰'}</span><div><b>${esc(a.nombre)}</b><small>${DIAS_L.filter((d) => a.dias.indexOf(d[0]) >= 0).map((d) => d[1]).join(', ')} · ${esc(a.inicio)}–${esc(a.fin)} · ${a.lugar === 'cole' ? 'en el cole' : esc(a.donde || 'fuera')}</small><small>${a.lugar === 'fuera' ? 'Lleva: ' + esc(a.llevaNombre || '¿?') + ' · ' : ''}Recoge: ${esc(a.recogeNombre || '¿?')}${a.precio ? ' · ' + euros(a.precio) + '/mes' : ''}</small>${a.minutos ? `<small>🚗 ${a.minutos} min desde ${a.origen === 'casa' ? 'casa' : 'el cole'}</small>` : ''}</div><b>›</b></div>`).join('') || '<p class="nota">Todavía no hay actividades.</p>';
  return h + `<button class="mini" onclick="formActividad('')">＋ Añadir actividad</button></div>`;
}
function formActividad(id) {
  const x = S.d.avaExtra || {}, a = id ? (x.actividades || []).find((q) => q.id === id) : { nombre: '', tipo: 'extraescolar', dias: '', inicio: '16:00', fin: '17:00', lugar: 'cole', donde: '', lleva: 'cole', recoge: '', precio: 0, activa: true, apoyoId: '', nota: '', desde: '', hasta: '' };
  if (!a) return;
  const eds = (x.apoyos || []).filter((p) => p.tipo === 'educativo');
  modal(`<h3>${id ? '🩰 ' + esc(a.nombre) : '🩰 Nueva actividad'}</h3>
  <label class="lab">Qué es</label><input class="campo" id="ac-n" value="${esc(a.nombre)}" placeholder="Baile, inglés, natación, refuerzo…">
  <div class="segm" id="ac-tp"><button data-v="extraescolar" class="${a.tipo !== 'apoyo' ? 'on' : ''}" onclick="segm(this)">🩰 Extraescolar</button><button data-v="apoyo" class="${a.tipo === 'apoyo' ? 'on' : ''}" onclick="segm(this)">🎓 Apoyo educativo</button></div>
  <label class="lab">Días</label><div class="dias-sel" id="ac-d">${DIAS_L.map((d) => `<button class="${a.dias.indexOf(d[0]) >= 0 ? 'on' : ''}" data-v="${d[0]}" onclick="this.classList.toggle('on')">${d[1]}</button>`).join('')}</div>
  <div class="fila2"><label>Empieza<input class="campo" type="time" id="ac-i" value="${esc(a.inicio)}"></label><label>Acaba<input class="campo" type="time" id="ac-f" value="${esc(a.fin)}"></label></div>
  <label class="lab">Dónde</label><div class="segm" id="ac-l"><button data-v="cole" class="${a.lugar === 'cole' ? 'on' : ''}" onclick="segm(this)">🏫 En el cole</button><button data-v="fuera" class="${a.lugar !== 'cole' ? 'on' : ''}" onclick="segm(this)">📍 Fuera</button></div>
  <input class="campo" id="ac-w" value="${esc(a.donde)}" placeholder="Dirección o nombre del sitio (si es fuera): Polideportivo municipal…">
  <div class="fila2"><label>Calcular el viaje desde<select class="campo" id="ac-or"><option value="cole" ${a.origen !== 'casa' ? 'selected' : ''}>El cole</option><option value="casa" ${a.origen === 'casa' ? 'selected' : ''}>Casa</option></select></label><div>${a.direccion ? `<p class="nota" style="margin:22px 0 0">📍 ${esc(a.direccion)}${a.minutos ? ` · 🚗 ${a.minutos} min` : ''} · <a href="${esc(a.mapa)}" target="_blank" rel="noopener">Ver en Maps</a></p>` : '<p class="nota" style="margin:22px 0 0">Al guardar la buscamos en Google Maps y calculamos cuánto se tarda.</p>'}</div></div>
  <div class="fila2"><label>Quién la lleva<select class="campo" id="ac-ll">${opcionesQuien(a.lleva, true)}</select></label><label>Quién la recoge<select class="campo" id="ac-rr">${opcionesQuien(a.recoge, true)}</select></label></div>
  <p class="nota" style="margin-top:0">Si es en el cole justo al salir de clase, el cole la lleva. Si tiene dos seguidas en el cole, solo hace falta recogerla de la última.</p>
  <label class="lab">¿Quien da la clase entra en la app? (opcional)</label><div class="fila2"><select class="campo" id="ac-ap"><option value="">No, solo es el horario</option>${eds.map((p) => `<option value="${p.id}" ${a.apoyoId === p.id ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select><button class="mini" onclick="cerrarModal();formEduca('')">＋ Dar acceso</button></div><p class="nota" style="margin-top:0">La actividad es el horario (días, horas, quién la lleva). Dar acceso es para que el profe o la academia vea por dónde va Ava en el cole y os cuente cada sesión.</p>
  <div class="fila2"><label>Precio al mes (opcional)<input class="campo" id="ac-pr" inputmode="decimal" value="${a.precio || ''}"></label><label>Hasta (opcional)<input class="campo" type="date" id="ac-h" value="${esc(a.hasta)}"></label></div>
  <input class="campo" id="ac-no" value="${esc(a.nota)}" placeholder="Nota (qué llevar, teléfono del monitor…)">
  <label class="chk"><input type="checkbox" id="ac-on" ${a.activa ? 'checked' : ''}> Activa</label>
  <button class="btn" data-id="${esc(id || '')}" onclick="guardaActividad(this.dataset.id)">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>${id ? `<button class="btn mal-b" data-id="${esc(id)}" onclick="preguntar('Borrar actividad','Se quita del calendario y de las tareas que aún no se han hecho.','Borrar',()=>act('borrarActividad',{id:'${esc(id)}'},'Actividad borrada'))">🗑 Borrar actividad</button>` : ''}`);
}
function guardaActividad(id) {
  const p = { id, nombre: $('ac-n').value.trim(), tipo: valSegm('ac-tp'), dias: [...document.querySelectorAll('#ac-d button.on')].map((b) => b.dataset.v).join(''), inicio: $('ac-i').value, fin: $('ac-f').value, lugar: valSegm('ac-l'), donde: $('ac-w').value.trim(), origen: $('ac-or').value, lleva: $('ac-ll').value, recoge: $('ac-rr').value, apoyoId: $('ac-ap').value, precio: $('ac-pr').value, hasta: $('ac-h').value, nota: $('ac-no').value.trim(), activa: $('ac-on').checked };
  if (!p.nombre) { toast('Pon qué actividad es'); return; }
  if (!p.dias) { toast('Elige qué días'); return; }
  cerrarModal(); act('actividad', p, '✓ Actividad guardada');
}
function eliminarApoyo(id) {
  const a = ((S.d.avaExtra || {}).apoyos || []).find((p) => p.id === id); if (!a) return;
  preguntar('Eliminar a ' + a.nombre, 'Ya no podrá entrar y desaparece de la lista. Lo que escribió (notas, informes, sesiones) se queda en el historial.', 'Eliminar', () => act('apoyoEliminar', { id }, a.nombre + ' eliminado'));
}
/* QR de la invitación: se dibuja en el propio móvil (el enlace no sale a ningún servicio de fuera) */
function pintarQR(idEl, texto) {
  const dib = () => { try { const q = qrcode(0, 'M'); q.addData(texto); q.make(); const el = $(idEl); if (el) el.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); } catch (e) { const el = $(idEl); if (el) el.remove(); } };
  if (window.qrcode) { dib(); return; }
  const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; sc.onload = dib; sc.onerror = () => { const el = $(idEl); if (el) el.remove(); }; document.head.appendChild(sc);
}


/* ===================== 3.24 · ROPA, QUIÉN SE QUEDA CON AVA, AGENDA POR HORAS, HORARIOS AL DÍA, AVANCE POR ASIGNATURAS ===================== */
function tarjetaRopaHoy() {
  const r = S.d.ropaHoy; if (!r || !r.porPersona.length) return '';
  const h = (m) => Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) : '');
  return `<div class="ropa-hoy">🧺 <span><b>Ropa de hoy:</b> ${r.porPersona.map((p) => `${esc(p.nombre)} ${[p.lavadoras ? p.lavadoras + (p.lavadoras === 1 ? ' lavadora' : ' lavadoras') : '', p.secadoras ? p.secadoras + (p.secadoras === 1 ? ' secadora' : ' secadoras') : '', p.doblar ? 'doblar ' + p.doblar : ''].filter(Boolean).join(', ')}`).join(' · ')}<small>Lavadora ${h(r.lavadoMin)} · secadora ${h(r.secadoMin)}. Si hoy no cabe, la ropa atrasada pasa a mañana.</small></span></div>`;
}
function tarjetaQuienAva() {
  const x = S.d.avaExtra || {}, l = (x.cuidaAva || []).slice(0, 3); if (!l.length) return '';
  return `<div class="aviso rojo quien-ava"><b>🧸 ¿Quién se queda con Ava?</b>Ni papá ni mamá estáis:${l.map((c) => `<div class="qa-f"><span>${esc(c.fecha === S.d.fecha ? 'Hoy' : c.txt)} · ${esc(c.desde)}–${esc(c.hasta)}</span><button class="mini" data-f="${c.fecha}" data-d="${c.desde}" data-h="${c.hasta}" onclick="formCuidado(this.dataset.f,this.dataset.d,this.dataset.h)">Elegir quién</button></div>`).join('')}</div>`;
}
function formCuidado(f, de, ha, id) {
  const x = S.d.avaExtra || {}, c = id ? (x.cuidados || []).find((q) => q.id === id) : null;
  const aps = (x.apoyos || []).filter((a) => a.activo && a.tipo !== 'educativo');
  const sel = c ? c.quien : '';
  modal(`<h3>🧸 ¿Quién se queda con Ava?</h3><div class="fila3"><label>Día<input class="campo" type="date" id="cu-f" value="${esc(c ? c.fecha : f)}"></label><label>Desde<input class="campo" type="time" id="cu-d" value="${esc(c ? c.desde : de)}"></label><label>Hasta<input class="campo" type="time" id="cu-h" value="${esc(c ? c.hasta : ha)}"></label></div>
  <label class="lab">Quién</label><select class="campo" id="cu-q" onchange="$('cu-otro').style.display=this.value==='otro'?'block':'none'">${aps.map((a) => `<option value="${a.id}" ${sel === a.id ? 'selected' : ''}>${esc(a.nombre)}</option>`).join('')}<option value="enrique" ${sel === 'enrique' ? 'selected' : ''}>Papá (cambio de planes)</option><option value="maria" ${sel === 'maria' ? 'selected' : ''}>Mamá (cambio de planes)</option><option value="otro" ${sel.indexOf('txt:') === 0 ? 'selected' : ''}>Otra persona…</option></select>
  <input class="campo" id="cu-otro" placeholder="Nombre (Abuelo Lolo, la vecina…)" value="${esc(sel.indexOf('txt:') === 0 ? sel.slice(4) : '')}" style="display:${sel.indexOf('txt:') === 0 || !aps.length ? 'block' : 'none'}">
  <label class="lab">Dónde está Ava</label><div class="chips">${['En casa', 'En casa de los abuelos', 'En el parque', 'En casa de un amigo'].map((t) => `<button class="chip" onclick="$('cu-w').value=this.textContent">${t}</button>`).join('')}</div><input class="campo" id="cu-w" value="${esc(c ? c.donde : 'En casa')}">
  <input class="campo" id="cu-n" placeholder="Nota (opcional): cena a las 20:30, cuento y a dormir…" value="${esc(c ? c.nota : '')}">
  <p class="nota">Le avisamos a esa persona (si tiene la app) y al otro, para que sepáis siempre con quién y dónde está.</p>
  <button class="btn" onclick="guardaCuidado('${esc(id || '')}')">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>${id ? `<button class="btn mal-b" onclick="cerrarModal();act('borrarCuidado',{id:'${esc(id)}'},'Quitado')">Quitar</button>` : ''}`);
  if (!aps.length) $('cu-q').value = 'otro';
}
function guardaCuidado(id) {
  let q = $('cu-q').value; if (q === 'otro') { const n = $('cu-otro').value.trim(); if (!n) { toast('Pon el nombre'); return; } q = 'txt:' + n; }
  const p = { id, fecha: $('cu-f').value, desde: $('cu-d').value, hasta: $('cu-h').value, quien: q, donde: $('cu-w').value.trim() || 'En casa', nota: $('cu-n').value.trim() };
  cerrarModal(); act('cuidado', p, '🧸 Apuntado. Os avisamos a todos');
}
function aMinC(h) { const m = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return m ? +m[1] * 60 + +m[2] : -1; }
function hhmm(m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
function tramosC(t) { const out = [], re = /(\d{1,2})(?::(\d{2}))?\s*(?:-|a|–)\s*(\d{1,2})(?::(\d{2}))?/g; let m; while ((m = re.exec(String(t || ''))) !== null) out.push([+m[1] * 60 + +(m[2] || 0), +m[3] * 60 + +(m[4] || 0)]); return out; }
/* El horario de cada uno entra en la agenda como una cosa más, todo ordenado por horas */
function agendaOrdenada(evs, hs) {
  const l = evs.slice();
  hs.forEach((y) => {
    if (y.estado === 'trabaja') tramosC(y.horas).forEach((t) => l.push({ id: 'h', fecha: y.fecha, inicio: hhmm(t[0]), fin: hhmm(t[1]), titulo: 'Trabaja' + (y.lugar === 'casa' ? ' en casa 🏠' : ''), tipo: 'trabajo', quien: y.quien, origen: 'horario' }));
    if (y.ocio) { const tx = String(y.ocio).replace(/sin descanso|descanso/gi, '').replace(/\d{1,2}(:\d{2})?\s*(-|a|–)\s*\d{1,2}(:\d{2})?/g, '').trim() || 'Ocio'; tramosC(y.ocio).forEach((t) => l.push({ id: 'h', fecha: y.fecha, inicio: hhmm(t[0]), fin: hhmm(t[1]), titulo: tx.charAt(0).toUpperCase() + tx.slice(1), tipo: 'salida', quien: y.quien, origen: 'horario' })); }
  });
  return l.sort((a, b) => (a.inicio ? aMinC(a.inicio) : -1) - (b.inicio ? aMinC(b.inicio) : -1));
}
function panelHorariosAlDia(d) {
  const l = d.horariosAlDia || []; if (!l.length) return '';
  return `<div class="hor-al-dia">${l.map((u) => `<button class="had ${u.faltan.length ? 'falta' : 'ok'}" data-id="${u.id}" onclick="verHorarioDe(this.dataset.id)"><b>${esc(u.nombre)}</b><small>${u.empresa ? 'Sale de su calendario de trabajo' : u.faltan.length ? '⚠️ Le faltan ' + u.faltan.length + (u.faltan.length === 1 ? ' día' : ' días') : '✓ Al día esta semana'}</small><span>Ver horario ›</span></button>`).join('')}</div>`;
}
function verHorarioDe(id) {
  const u = (S.d.horariosAlDia || []).find((x) => x.id === id); if (!u) return;
  modal(`<h3>🗓️ Horario de ${esc(u.nombre)}</h3><ul class="lista">${u.dias.map((x) => `<li><span><b>${esc(x.txt)}</b><br><small class="nota">${x.estado === 'libra' ? 'Libra' : x.estado === 'trabaja' ? 'Trabaja ' + esc(x.horas || '') + (x.lugar === 'casa' ? ' (en casa)' : '') : u.empresa ? 'Según su calendario de trabajo' : 'Sin poner'}${x.ocio ? ' · ' + esc(x.ocio) : ''}</small></span></li>`).join('')}</ul>${u.id === S.d.yo.id ? '' : '<p class="nota">Si algo no cuadra, díselo por el chat de Nosotros. Cuando lo cambie, te llega un aviso.</p>'}<button class="btn sec" onclick="cerrarModal()">Cerrar</button>`);
}
/* ----- Avance por asignaturas (lo nuestro) junto a las notas del cole ----- */
const ESCALA = [[90, 'Sobresaliente', '#1F8A4C'], [75, 'Notable', '#3FA556'], [65, 'Bien', '#7AB648'], [50, 'Suficiente', '#E0A000'], [0, 'Necesita mejorar', '#D9534F']];
function panelAsignaturas(x) {
  const niv = x.fichasNivel || {}, max = x.fichasMax || {}, ev = (x.evaluacion || {}).tipos || [], notas = x.notasCole || {}, evs = Object.keys(notas), ult = evs[evs.length - 1];
  const bloque = (k, nom, ico, col) => {
    const fs = FICHAS.filter((f) => f[0] === k); let av = Math.round(100 * fs.reduce((s, f) => s + (niv[f[1]] || 1) / (max[f[1]] || 1), 0) / fs.length);
    const e = ev.filter((t) => FICHAS.find((f) => f[1] === t.tipo && f[0] === k) && t.veces >= 1), pct = e.length ? Math.round(e.reduce((s, t) => s + t.pct, 0) / e.length) : null;
    if (!e.length) av = 0; /* 3.65: sin fichas hechas, el avance es 0 % */
    const esc2 = pct === null ? null : ESCALA.find((q) => pct >= q[0]), nc = ult && notas[ult] ? notas[ult][nom] : '';
    return `<div class="asig-c"><div class="asig-top"><span class="asig-i" style="background:${col}">${ico}</span><b>${nom}</b>${esc2 ? `<span class="asig-n" style="background:${esc2[2]}">${esc2[1]}</span>` : '<span class="asig-n gris">Sin fichas aún</span>'}</div>
      <div class="asig-bar"><i style="width:${av}%;background:${col}"></i></div><small>Avance en el temario de 1º: <b>${av}%</b>${pct !== null ? ` · aciertos a la primera: <b>${pct}%</b>` : ''}</small>
      <small>🏫 Nota del cole${ult ? ' (' + esc(ult) + ')' : ''}: <b>${esc(nc || '—')}</b> <button class="mini gris" onclick="formNotaCole('${nom}')">${nc ? 'Cambiar' : 'Apuntar'}</button></small>${(() => { const ses = (x.sesionesApoyo || []).filter((z) => z.asig === nom).slice(0, 2); return ses.length ? `<small>🎓 Apoyo: ${ses.map((z) => esc(fechaCorta(z.fecha) + ' · ' + z.trabajado + (z.como ? ' (' + ({ bien: 'bien', regular: 'regular', costado: 'le ha costado' }[z.como]) + ')' : ''))).join(' · ')}</small>` : ''; })()}</div>`;
  };
  return `<div class="sec-t">🎒 Cómo va por asignaturas</div><div class="panel-j"><p class="nota" style="margin:0 0 8px">Nuestra evaluación sale de sus fichas en casa (nivel y aciertos). Al lado, la nota que os dé el cole, para compararlas.</p>${bloque('lengua', 'Lengua', '📖', '#E85D9A')}${bloque('mates', 'Matemáticas', '🔢', '#4D8DF7')}${(() => { const otras = []; evs.forEach((k) => Object.keys(notas[k]).forEach((a) => { if (['Lengua', 'Matemáticas'].indexOf(a) < 0 && otras.indexOf(a) < 0) otras.push(a); })); return otras.length ? `<div class="lab">Otras notas del cole (${esc(ult)})</div><p class="nota" style="margin:0">${otras.map((a) => esc(a) + ': <b>' + esc((notas[ult] || {})[a] || '—') + '</b>').join(' · ')}</p>` : ''; })()}<button class="mini gris" style="margin-top:8px" onclick="formNotaCole('')">＋ Apuntar notas del cole</button></div>`;
}
function formNotaCole(asig) {
  const asigs = asignaturasDeCole(S.d.avaExtra || {}), evs = ['1ª evaluación', '2ª evaluación', '3ª evaluación', 'Final'];
  modal(`<h3>🏫 Nota del cole</h3><label class="lab">Evaluación</label><select class="campo" id="nc-e">${evs.map((e) => `<option>${e}</option>`).join('')}</select><label class="lab">Asignatura</label><select class="campo" id="nc-a">${asigs.map((a) => `<option ${a === asig ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select><label class="lab">Nota</label><div class="chips">${['Sobresaliente', 'Notable', 'Bien', 'Suficiente', 'Insuficiente'].map((t) => `<button class="chip" onclick="$('nc-n').value=this.textContent">${t}</button>`).join('')}</div><input class="campo" id="nc-n" placeholder="O escríbela (vacío = borrar)"><button class="btn" onclick="const p={evaluacion:$('nc-e').value,asig:$('nc-a').value,nota:$('nc-n').value.trim()};cerrarModal();act('notaCole',p,'Nota apuntada')">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
/* ----- En directo: qué está haciendo Ava en la tablet (se actualiza solo mientras miras) ----- */
function txtDirecto(a) {
  if (!a || a.haceSeg > 180) return `<span class="punto-d off"></span><div><b>Ava no está usando la app ahora</b><small>Cuando la use, aquí verás en directo qué está haciendo.</small></div>`;
  return `<span class="punto-d"></span><div><b>En directo: ${esc(a.pantalla)}</b><small>${esc(a.detalle || '')} · ${esc(a.hora)}</small></div>`;
}
function vigilarDirecto() {
  clearInterval(S.tDirecto);
  S.tDirecto = setInterval(() => {
    if (S.tab !== 'ava' || S.avaSec !== 'aprende' || S.comoAva || document.hidden || !$('en-directo')) { clearInterval(S.tDirecto); return; }
    call('avaAhora', {}, (r) => { const z = $('en-directo'); if (z && r) z.innerHTML = txtDirecto(r.ahora); }, true);
  }, 10000);
}


/* ===================== 3.26 · WALKIE FAMILIAR (audios rápidos) Y LLAMADAS DENTRO DE LA APP ===================== */
let REC = null;
const WKA = {}, LL = {};
const yoId = () => (S.d && S.d.modo === 'ava' ? 'ava' : S.d && S.d.yo ? S.d.yo.id : S.user);
const nomW = (id) => (id === 'enrique' ? 'Papá' : id === 'maria' ? 'Mamá' : id === 'ava' ? 'Ava' : id === 'familia' ? 'Todos' : id);
function rapido(action, p, cb, err) {
  if (!API || API === 'PENDIENTE' || S.comoAva) return;
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: cuerpo(action, p) }).then((r) => r.json()).then((r) => { if (r && r.error) { if (err) err(r.error); else toast(r.error); return; } if (cb) cb(r); }).catch(() => { if (err) err('Sin conexión'); });
}
function renderSuave() { const a = document.activeElement; if (REC || LL.vivo || $('modal').classList.contains('show') || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || document.querySelector('.pizarra')) return; render(); }
async function grabar(btn, para) {
  if (REC) { REC.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Este aparato no deja grabar audio desde la app'); return; }
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }), tipo = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
    const op = { audioBitsPerSecond: 20000 }; if (tipo) op.mimeType = tipo;
    const mr = new MediaRecorder(st, op), trozos = [], t0 = Date.now();
    mr.ondataavailable = (e) => { if (e.data && e.data.size) trozos.push(e.data); };
    mr.onstop = () => {
      st.getTracks().forEach((t) => t.stop()); clearTimeout(mr._t); REC = null;
      const dur = Math.round((Date.now() - t0) / 1000); if (dur < 1) { toast('Muy cortito. Habla un poquito más'); render(); return; }
      const blob = new Blob(trozos, { type: mr.mimeType || 'audio/webm' }), fr = new FileReader();
      fr.onload = () => enviarW({ para, data: fr.result, dur }, { tipo: 'audio', dur });
      fr.readAsDataURL(blob);
    };
    mr.start(); REC = mr; mr._t = setTimeout(() => { if (REC) REC.stop(); }, 60000);
    btn.classList.add('grabando'); btn.innerHTML = S.d.modo === 'ava' ? '⏹' : '⏹ Toca para enviar'; if (navigator.vibrate) navigator.vibrate(60);
  } catch (e) { toast('No puedo usar el micrófono. Dale permiso en el navegador.'); }
}
function enviarW(p, prov) {
  const tmp = Object.assign({ id: 'tmp' + Date.now(), ts: new Date().toTimeString().slice(0, 5), de: yoId(), para: p.para, texto: p.texto || '', enviando: true }, prov);
  S.d.walkie = (S.d.walkie || []).concat([tmp]); if (p.data) WKA[tmp.id] = p.data; render();
  if (S.d.modo === 'ava') { sonido('pop'); toast('¡Enviado! 📻'); }
  rapido('wkEnviar', p, (r) => { S.d.walkie = r.walkie; S.wkN = r.wk; if (p.data) { const ult = r.walkie.filter((w) => w.de === yoId() && w.tipo === 'audio').slice(-1)[0]; if (ult) WKA[ult.id] = p.data; } renderSuave(); },
    (e) => { S.d.walkie = S.d.walkie.filter((w) => w.id !== tmp.id); render(); toast('No se ha podido enviar: ' + e); });
}
function oirW(id) {
  const tocar = (d) => { const au = new Audio(d); au.play().catch(() => toast('Toca otra vez para escucharlo')); };
  if (WKA[id]) { tocar(WKA[id]); const w = (S.d.walkie || []).find((x) => x.id === id); if (w && w.de !== yoId() && !w.escuchado) { w.escuchado = true; rapido('walkieOir', { id, marcar: true }, () => {}, () => {}); } return; }
  toast('▶️ Cargando…'); rapido('walkieOir', { id }, (r) => { if (r.data) { WKA[id] = r.data; tocar(r.data); } });
}
function precargar(lista) { (lista || []).filter((w) => w.tipo === 'audio' && w.de !== yoId() && !WKA[w.id]).slice(-3).forEach((w) => rapido('walkieOir', { id: w.id, pre: true }, (r) => { if (r.data) WKA[w.id] = r.data; }, () => {})); }
function burbujaW(w, yo) {
  let c;
  if (w.tipo === 'audio') c = `<button class="wk-play" onclick="oirW('${w.id}')">▶️ Audio · ${w.dur || 1} s${w.de !== yo && !w.escuchado ? ' · nuevo' : ''}</button>`;
  else if (w.tipo === 'llamada') c = w.n > 1 ? `<span>📞 ${w.n} llamadas ${w.de === yo ? 'sin contestar' : 'perdidas'}${w.de === yo ? '' : ' de ' + esc(nomW(w.de))} (${esc(String(w.ts0).slice(-5))}–${esc(String(w.ts).slice(-5))})</span>` : `<span>📞 ${w.de === yo ? 'Llamada sin contestar' : 'Llamada perdida'}</span>`;
  else c = `<span>${esc(w.texto)}</span>`;
  return `<div class="wk ${w.de === yo ? 'mio' : ''}"><small>${esc(nomW(w.de))} → ${esc(nomW(w.para))} · <b>${esc(diaW(w.ts))}</b> ${esc(String(w.ts).slice(-5))}</small>${c}${w.enviando ? '<small>⏳ enviando…</small>' : w.de === yo && w.escuchado ? '<small>✓✓ escuchado</small>' : ''}</div>`;
}
function panelWalkie(d) {
  const l = agruparLlamadas(d.walkie || []).slice(-8).reverse(); /* 3.66: lo más nuevo arriba */
  let h = `<div class="sec-t">📻 Walkie con Ava</div><div class="panel-j"><div class="wk-lista">${l.map((w) => burbujaW(w, d.yo.id)).join('') || '<p class="nota" style="margin:0">Mandaos audios sin WhatsApp: Ava tiene el botón en su tablet.</p>'}</div>`;
  h += `<div class="fila-b"><button class="btn wk-rec" onclick="grabar(this,'ava')">🎤 Mandar audio a Ava</button><button class="btn verde-b" onclick="iniciarLlamada('ava')">📹 Llamar a Ava</button></div><div class="fila2"><input class="campo" id="wk-t" placeholder="O escríbele (Lumi se lo lee)"><button class="btn" onclick="const t=$('wk-t').value.trim();if(t)enviarW({para:'ava',texto:t},{tipo:'texto'})">Enviar</button></div>`;
  return h + '<p class="nota" style="margin:6px 0 0">🔒 Va por vuestra propia app: Ava no puede hablar ni llamar a nadie más.</p></div>';
}
function avisoLlamada(d) {
  const yo = d.yo && d.yo.id, u = (d.walkie || []).filter((w) => w.de === 'ava' && w.para === yo).slice(-1)[0];
  if (!u || u.tipo !== 'llamada' || String(u.ts).slice(0, 10) !== new Date().toISOString().slice(0, 10)) return '';
  try { if (localStorage.getItem('fm_llq_' + yo) === u.id) return ''; } catch (e) {}
  const g = agruparLlamadas((d.walkie || []).filter((w) => w.de === 'ava' && w.para === yo)).slice(-1)[0] || u;
  return `<div class="aviso rojo aviso-x"><button class="x-cerrar" aria-label="Quitar aviso" onclick="try{localStorage.setItem('fm_llq_${esc(yo)}','${esc(u.id)}')}catch(e){};this.parentNode.remove()">✕</button><b>📞 ${g.n > 1 ? g.n + ' llamadas perdidas de Ava (' + esc(String(g.ts0).slice(-5)) + '–' + esc(String(g.ts).slice(-5)) + ')' : 'Ava te ha llamado (' + esc(String(u.ts).slice(-5)) + ')'}</b><button class="mini" style="margin-top:6px" onclick="iniciarLlamada('ava')">📹 Devolver la llamada</button></div>`;
}
function walkieAva(d) {
  let h = `<div class="panel"><h3>📻 Hablar con papá y mamá</h3><div class="contactos">`;
  (d.contactos || []).forEach((c) => {
    const nom = nomW(c.id) === c.id ? c.nombre : nomW(c.id);
    h += `<div class="contacto">${avatar(c, 56)}<b>${esc(nom)}</b><div class="cbots"><button class="cbot wk-rec" onclick="grabar(this,'${c.id}')" aria-label="Mandar audio a ${esc(nom)}">🎤</button><button class="cbot cverde" onclick="iniciarLlamada('${c.id}')" aria-label="Llamar a ${esc(nom)}">📞</button></div></div>`;
  });
  h += '</div><p class="nota" style="margin:6px 0 0">🎤 Toca, habla y vuelve a tocar para enviar · 📞 llamar</p>';
  const ult = (d.walkie || []).filter((w) => w.de !== 'ava' && w.tipo !== 'llamada').slice(-3).reverse();
  if (ult.length) h += `<div class="wk-ava">${ult.map((w) => w.tipo === 'audio' ? `<button class="wk-play grande${w.escuchado ? '' : ' nuevo'}" onclick="oirW('${w.id}')">▶️ Audio de ${esc(nomW(w.de))}${w.escuchado ? '' : ' ✨'}</button>` : `<button class="wk-play grande" data-t="${esc(w.texto)}" onclick="hablar(this.dataset.t)">💬 ${esc(nomW(w.de))}: ${esc(w.texto)}</button>`).join('')}</div>`;
  const perd = (d.walkie || []).filter((w) => w.para === 'ava' && w.tipo === 'llamada').slice(-1)[0];
  if (perd && (d.walkie || []).slice(-1)[0] === perd) h += `<button class="wk-play grande" style="background:#E0442B;margin-top:8px" onclick="iniciarLlamada('${perd.de}')">📞 ${esc(nomW(perd.de))} te ha llamado · Llamar</button>`;
  return h + '</div>';
}
/* --- Pulso: cada 3 s mira si hay llamada o audios nuevos (muy ligero) --- */
let PULSO = false;
function pulso() {
  if (PULSO || !S.d || !S.token || S.comoAva || document.hidden || (S.d.modo !== 'adulto' && S.d.modo !== 'ava')) return;
  if (S.wkN === undefined) S.wkN = S.d.wk;
  PULSO = true;
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: cuerpo('pulso', {}) }).then((r) => r.json()).then((r) => {
    if (!r || r.error) return;
    manejarLlamada(r.ll);
    if (r.wk !== undefined && r.wk !== S.wkN) { S.wkN = r.wk; cargarWalkie(); }
  }).catch(() => {}).finally(() => { PULSO = false; });
}
setInterval(pulso, 3000);
function cargarWalkie() {
  rapido('walkie', {}, (r) => {
    const antes = {}; (S.d.walkie || []).forEach((w) => { antes[w.id] = 1; });
    const yo = yoId(), nuevos = r.walkie.filter((w) => !antes[w.id] && w.de !== yo);
    S.d.walkie = r.walkie; S.wkN = r.wk; precargar(r.walkie);
    if (nuevos.length) {
      const n = nuevos[nuevos.length - 1];
      if (S.d.modo === 'ava') { sonido('ok'); setTimeout(() => hablar(n.tipo === 'audio' ? '¡Tienes un audio nuevo de ' + nomW(n.de).toLowerCase() + '!' : n.tipo === 'texto' ? nomW(n.de) + ' dice: ' + n.texto : ''), 500); }
      else { sonido('pop'); toast('📻 ' + nomW(n.de) + (n.tipo === 'audio' ? ' te ha mandado un audio' : n.tipo === 'llamada' ? ': llamada perdida' : ': ' + n.texto)); }
    }
    renderSuave();
  }, () => {});
}
/* --- Llamadas tipo teléfono: pantalla completa encima de la app, sin salir de ella --- */
let TIMBRE = null;
function timbre(tipo) {
  clearInterval(TIMBRE); TIMBRE = null; if (navigator.vibrate) navigator.vibrate(0);
  if (tipo === 'entrante') { const t = () => { tono(880, .3, 0, 'sine', .3); tono(698, .3, .35, 'sine', .3); tono(880, .3, .9, 'sine', .3); tono(698, .3, 1.25, 'sine', .3); if (navigator.vibrate) navigator.vibrate([500, 300, 500]); }; t(); TIMBRE = setInterval(t, 3000); }
  if (tipo === 'saliente') { const t = () => tono(425, 1.2, 0, 'sine', .12); t(); TIMBRE = setInterval(t, 4000); }
}
function capaLlamada() { let c = $('llamada'); if (!c) { c = document.createElement('div'); c.id = 'llamada'; document.body.appendChild(c); } return c; }
function caraLlamada(id) { const u = (S.d.contactos || []).concat(S.d.usuarios || []).find((x) => x.id === id) || { id, nombre: nomW(id) }; return avatar(u, 120); }
function pantallaLlamada(txt, sub, botones, id) {
  const c = capaLlamada(); c.className = 'll-capa';
  c.innerHTML = `<div class="ll-tarj"><div class="ll-cara">${caraLlamada(id)}</div><h2>${esc(txt)}</h2><p>${esc(sub || '')}</p><div class="ll-bots">${botones || ''}</div></div>`;
}
const BOT_COLGAR = '<button class="ll-b rojo" onclick="colgarYo()" aria-label="Colgar">📞</button>';
function nombreVer(id) { return S.d.modo === 'ava' ? nomW(id) : id === 'ava' ? 'Ava' : nomW(id); }
function iniciarLlamada(para) {
  if (LL.vivo) return;
  if (S.d && S.d.modo === 'ava') { /* 3.65: después de una llamada sin contestar, 2 minutos sin volver a llamar a esa persona (los audios sí) */
    let cd = 0; try { cd = Number(localStorage.getItem('fm_llcd_' + para) || 0); } catch (e) {}
    if (Date.now() < cd) { ocupadoAva(para, false); return; }
  }
  if (!S.d.videoActivo) { if (S.d.modo === 'ava') toast('Las llamadas aún no están listas. Díselo a papá o mamá.'); else modal('<h3>📹 Falta conectar las videollamadas</h3><p class="nota">Es un momento: tu usuario › Ajustes del sistema › 📹 Videollamadas con Ava › pega la clave de Daily y Guardar.</p><button class="btn" onclick="cerrarModal()">Entendido</button>'); return; }
  Object.keys(LL).forEach((k) => delete LL[k]); LL.vivo = true; LL.estado = 'saliente'; LL.con = para;
  LL.media = pedirMedia(); /* el iPhone solo deja encender la cámara en el mismo toque */
  pantallaLlamada('Llamando a ' + nombreVer(para) + '…', 'Esperando a que conteste', BOT_COLGAR, para); timbre('saliente');
  if (S.d.modo === 'ava') { clearTimeout(LL_T30); LL_T30 = setTimeout(() => { if (LL.vivo && LL.estado === 'saliente' && LL.con === para) ocupadoAva(para, true); }, 30000); }
  rapido('llamar', { para }, (r) => { if (!LL.vivo) { rapido('colgar', { id: r.llamada.id }, null, () => {}); return; } LL.id = r.llamada.id; unirse(r.llamada.url, r.token); },
    (e) => finLlamadaUI('No se ha podido llamar', e));
}
function manejarLlamada(ll) {
  if (!ll) return;
  const yo = yoId();
  if (ll.estado === 'sonando' && ll.para === yo && !LL.vivo && LL.ultima !== ll.id) {
    Object.keys(LL).forEach((k) => delete LL[k]); LL.vivo = true; LL.id = ll.id; LL.estado = 'entrante'; LL.con = ll.de;
    pantallaLlamada(nombreVer(ll.de) + (S.d.modo === 'ava' ? ' te está llamando' : ' te está llamando'), '📹 Videollamada', `<button class="ll-b rojo" onclick="colgarYo()" aria-label="No contestar">📞</button><button class="ll-b verde" onclick="contestar()" aria-label="Contestar">📞</button>`, ll.de);
    timbre('entrante'); if (S.d.modo === 'ava') setTimeout(() => { if (LL.estado === 'entrante') hablar(nomW(ll.de) + ' te está llamando'); }, 400);
    return;
  }
  if (!LL.vivo || LL.id !== ll.id) return;
  if (ll.estado === 'curso' && LL.estado === 'saliente') conectado();
  if (['fin', 'rechazada', 'cancelada', 'perdida'].indexOf(ll.estado) >= 0) {
    if (S.d.modo === 'ava' && LL.estado === 'saliente' && ll.estado !== 'fin') { ocupadoAva(LL.con, true); return; }
    const otro = nombreVer(LL.con);
    finLlamadaUI({ fin: 'Llamada terminada', rechazada: otro + ' no puede ahora', cancelada: 'Llamada perdida', perdida: LL.estado === 'saliente' ? otro + ' no contesta' : 'Llamada perdida' }[ll.estado], '');
  }
}
function contestar() {
  timbre(); LL.estado = 'conectando'; LL.media = pedirMedia();
  pantallaLlamada('Conectando…', nombreVer(LL.con), BOT_COLGAR, LL.con);
  rapido('contestar', { id: LL.id }, (r) => unirse(r.llamada.url, r.token), (e) => finLlamadaUI('Llamada perdida', e));
}
function pedirMedia() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('Este aparato no deja usar la cámara desde aquí'));
  const p = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } })
    .catch(() => navigator.mediaDevices.getUserMedia({ audio: true }).then((st) => { LL.sinCamara = true; return st; }));
  p.then((st) => { LL.stream = st; if (!LL.vivo) st.getTracks().forEach((t) => t.stop()); }).catch(() => {});
  return p;
}
function cargarDaily() {
  if (window.DailyIframe) return Promise.resolve();
  return new Promise((ok, mal) => { const src = ['https://unpkg.com/@daily-co/daily-js', 'https://cdn.jsdelivr.net/npm/@daily-co/daily-js/dist/daily-iframe.js']; let i = 0; const prueba = () => { const sc = document.createElement('script'); sc.src = src[i]; sc.crossOrigin = 'anonymous'; sc.onload = () => (window.DailyIframe ? ok() : mal()); sc.onerror = () => { i++; if (i < src.length) prueba(); else mal(); }; document.head.appendChild(sc); }; prueba(); });
}
function fallaLlamada(motivo) {
  const id = LL.id; if (id) rapido('colgar', { id }, null, () => {});
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const permiso = /permiso|NotAllowed|cámara/i.test(motivo);
  const ayuda = !permiso ? '' : ios ? ' · En el iPhone: Ajustes › Apps › Safari › Cámara y Micrófono › Permitir. Después cierra la app del todo y ábrela.' : ' · Toca el candado de la barra de direcciones › Permisos › Cámara y Micrófono › Permitir.';
  finLlamadaUI('No se ha podido conectar', motivo + ayuda, '', 9000);
}
function unirse(url, token) {
  Promise.all([LL.media.catch((e) => { throw new Error('Sin permiso de cámara o micrófono (' + (e && e.name || 'error') + ')'); }), cargarDaily().catch(() => { throw new Error('No se ha podido cargar la llamada. Revisa la conexión.'); })]).then(([st]) => {
    if (!LL.vivo) { st.getTracks().forEach((t) => t.stop()); return; }
    let v = $('ll-video'); if (!v) { v = document.createElement('div'); v.id = 'll-video'; document.body.appendChild(v); }
    v.innerHTML = `<video id="ll-rem" autoplay playsinline></video><audio id="ll-aud" autoplay></audio><div id="ll-espera">${caraLlamada(LL.con)}<p>${esc(nombreVer(LL.con))}</p></div><video id="ll-yo" autoplay playsinline muted></video><div class="ll-tiempo" id="ll-t">00:00</div>
      <div class="ll-ctrl"><button class="ll-c" id="ll-mic" onclick="llMic()" aria-label="Micrófono">🎙️</button><button class="ll-c" id="ll-cam" onclick="llCam()" aria-label="Cámara">📷</button><button class="ll-c" onclick="llGirar()" aria-label="Girar cámara">🔄</button><button class="ll-b rojo" onclick="colgarYo()" aria-label="Colgar">📞</button></div>`;
    const yo = $('ll-yo'); yo.srcObject = st; yo.play().catch(() => {}); if (LL.sinCamara) yo.style.display = 'none';
    const a = st.getAudioTracks()[0], vt = st.getVideoTracks()[0];
    const co = window.DailyIframe.createCallObject({ audioSource: a || true, videoSource: vt || false, subscribeToTracksAutomatically: true });
    LL.co = co;
    const pista = (e) => {
      if (!e || !e.participant || e.participant.local || !e.track) return;
      if (e.track.kind === 'video') { const r = $('ll-rem'); r.srcObject = new MediaStream([e.track]); r.play().catch(() => {}); $('ll-espera').style.display = 'none'; }
      if (e.track.kind === 'audio') { const au = $('ll-aud'); au.srcObject = new MediaStream([e.track]); au.play().catch(() => {}); }
      conectado();
    };
    co.on('track-started', pista);
    co.on('track-stopped', (e) => { if (e && e.participant && !e.participant.local && e.track && e.track.kind === 'video') $('ll-espera').style.display = ''; });
    co.on('participant-joined', () => conectado());
    co.on('participant-left', () => setTimeout(() => { if (LL.co === co && LL.estado === 'curso' && Object.keys(co.participants()).length <= 1) colgarYo(); }, 800));
    co.on('left-meeting', () => { if (LL.co === co) colgarYo(); });
    co.on('error', (e) => { if (LL.co === co) fallaLlamada('Se ha cortado: ' + ((e && (e.errorMsg || (e.error && e.error.msg))) || 'error de conexión')); });
    co.join({ url, token }).then(() => { if (Object.keys(co.participants()).length > 1) conectado(); }).catch((e) => fallaLlamada('Daily: ' + ((e && (e.errorMsg || e.message)) || String(e))));
  }).catch((e) => fallaLlamada(e && e.message ? e.message : 'No se ha podido abrir la llamada'));
}
function llMic() { if (!LL.co) return; const on = !LL.co.localAudio(); LL.co.setLocalAudio(on); $('ll-mic').classList.toggle('off', !on); }
function llCam() { if (!LL.co) return; const on = !LL.co.localVideo(); LL.co.setLocalVideo(on); $('ll-cam').classList.toggle('off', !on); $('ll-yo').style.visibility = on ? '' : 'hidden'; }
function llGirar() {
  if (!LL.co || LL.sinCamara) return; LL.cara = LL.cara === 'environment' ? 'user' : 'environment';
  navigator.mediaDevices.getUserMedia({ video: { facingMode: LL.cara, width: { ideal: 640 }, height: { ideal: 480 } } }).then((st) => {
    const nt = st.getVideoTracks()[0], vieja = LL.stream && LL.stream.getVideoTracks()[0];
    LL.co.setInputDevicesAsync({ videoSource: nt }).then(() => { if (vieja) { vieja.stop(); LL.stream.removeTrack(vieja); } LL.stream.addTrack(nt); const yo = $('ll-yo'); yo.srcObject = LL.stream; yo.style.transform = LL.cara === 'user' ? '' : 'none'; });
  }).catch(() => toast('No se ha podido girar la cámara'));
}
function conectado() {
  if (!LL.vivo || LL.estado === 'curso') return;
  timbre(); LL.estado = 'curso'; LL.t0 = Date.now(); const c = $('llamada'); if (c) c.className = 'll-capa oculta';
  clearInterval(LL.reloj); LL.reloj = setInterval(() => { const s = Math.floor((Date.now() - LL.t0) / 1000), el = $('ll-t'); if (el) el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); if (s === 28 * 60) toast('Quedan 2 minutos de llamada'); if (s >= 30 * 60) { colgarYo(); toast('Las llamadas duran como mucho 30 minutos. Podéis volver a llamar.'); } }, 1000);
}
function colgarYo() {
  if (!LL.vivo) return;
  const id = LL.id, era = LL.estado; if (id) rapido('colgar', { id }, null, () => {});
  finLlamadaUI(era === 'entrante' ? 'Llamada rechazada' : era === 'saliente' ? 'Llamada cancelada' : 'Llamada terminada', '');
}
function finLlamadaUI(txt, sub, botones, ms) {
  timbre(); clearInterval(LL.reloj); const co = LL.co; LL.co = null; LL.vivo = false; LL.ultima = LL.id; LL.estado = 'fin';
  if (co) { try { co.leave().catch(() => {}).finally(() => { try { co.destroy(); } catch (e) {} }); } catch (e) { try { co.destroy(); } catch (e2) {} } }
  const parar = (st) => { try { st.getTracks().forEach((t) => t.stop()); } catch (e) {} };
  if (LL.stream) parar(LL.stream); if (LL.media) LL.media.then(parar).catch(() => {});
  const v = $('ll-video'); if (v) v.remove();
  pantallaLlamada(txt, sub, (botones || '') + (ms ? '<button class="btn sec" style="max-width:280px" onclick="const c=$(\'llamada\');if(c)c.remove()">Cerrar</button>' : ''), LL.con); sonido('pop');
  setTimeout(() => { const c = $('llamada'); if (c && !LL.vivo) c.remove(); cargarWalkie(); }, ms || 2000);
}
function invitar(id) {
  cerrarModal();
  call('invitacion', { id }, (r) => {
    S.d = r; const v = r.invitacion; if (!v) return;
    const txt = `Hola, ${v.nombre}. Te invitamos a nuestra app familiar.\n\n1) Abre este enlace: ${v.enlace}\n2) Crea tu PIN de 6 números y ya estás dentro.\n\nEl enlace vale ${v.caduca} días y solo sirve una vez.`;
    modal(`<h3>📤 Invitación para ${esc(v.nombre)}</h3><p class="nota">Mándasela por WhatsApp o correo, o enséñale el QR. Abre el enlace, crea su PIN y ya está dentro. Vale ${v.caduca} días y una sola vez.</p><div id="qr-inv" class="qr-inv"></div><div class="invita" style="margin:8px 0"><div><small>Enlace</small><b style="font-size:13px;letter-spacing:0;word-break:break-all">${esc(v.enlace)}</b></div></div><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">WhatsApp</a><button class="btn sec" data-t="${esc(txt)}" onclick="navigator.clipboard.writeText(this.dataset.t).then(()=>toast('Copiado'))">Copiar mensaje</button><button class="btn sec" onclick="cerrarModal()">Cerrar</button>`);
    pintarQR('qr-inv', v.enlace);
  });
}
function pantallaInvitacion(cod) {
  $('app').innerHTML = '<div class="logo">' + logoSvg(110) + tituloLogo() + '<p class="nota">Comprobando la invitación…</p></div>';
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'verInv', p: { codigo: cod } }) }).then((r) => r.json()).then((r) => {
    if (r.error) { $('app').innerHTML = `<div class="logo">${logoSvg(110)}${tituloLogo()}<div class="aviso rojo" style="text-align:left"><b>Invitación no válida</b>${esc(r.error)}</div></div>`; return; }
    $('app').innerHTML = `<div class="logo">${logoSvg(110)}${tituloLogo()}<h2 style="margin:10px 0 4px">¡Bienvenido/a, ${esc(r.nombre)}!</h2><p class="nota">Crea tu PIN de 6 números. Con él entrarás siempre en este móvil.</p><input class="campo" id="inv-p" type="password" inputmode="numeric" maxlength="6" placeholder="6 números" style="max-width:240px;margin:8px auto;display:block;text-align:center;font-size:22px;letter-spacing:6px"><input class="campo" id="inv-p2" type="password" inputmode="numeric" maxlength="6" placeholder="Repítelo" style="max-width:240px;margin:0 auto 10px;display:block;text-align:center;font-size:22px;letter-spacing:6px"><button class="btn" style="max-width:240px" onclick="aceptarInv('${esc(cod)}')">Entrar</button></div>`;
  }).catch(() => { $('app').innerHTML = '<div class="logo"><p class="nota">Sin conexión. Inténtalo otra vez.</p></div>'; });
}
function aceptarInv(cod) {
  const p1 = $('inv-p').value.trim(), p2 = $('inv-p2').value.trim();
  if (!/^\d{6}$/.test(p1)) { toast('El PIN tiene que tener 6 números'); return; }
  if (p1 !== p2) { toast('Los dos PIN no coinciden'); return; }
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'aceptarInv', p: { codigo: cod, pin: p1 }, disp: nombreDispositivo() }) }).then((r) => r.json()).then((r) => {
    if (r.error) { toast(r.error); return; }
    S.user = r.user; S.token = r.token; S.pin = ''; guardarSesion(); history.replaceState(null, '', location.pathname); toast('¡Ya estás dentro!'); inicio();
  }).catch(() => toast('Sin conexión. Inténtalo otra vez.'));
}

/* ===================== 3.29 · MENSAJES MÁGICOS (Ratoncito Pérez, Papá Noel, Reyes) presentados por Lumi ===================== */
const MAGIA = { lista: null, t: 0, abierto: false };
const MAGIA_FORZAR = new URLSearchParams(location.search).get('magia');
/* 3.38 · Mensajes que se disparan solos tras un evento (carta o recado de Ava) */
function fechaEv(ts) { const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(ts || '')); return m ? new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) : null; }
function magiaExpandida() {
  const out = [], ev = (S.d && S.d.eventosMagia) || {};
  (MAGIA.lista || []).forEach((m) => {
    if (!m.trasEvento) { out.push(m); return; }
    const vistos = {}; let n = 0;
    (ev[m.trasEvento] || []).map(fechaEv).filter(Boolean).sort((a, b) => a - b).forEach((t) => {
      if (m.eventosDesde && t < new Date(m.eventosDesde)) return;
      const dia = t.toDateString(); if (vistos[dia]) return; vistos[dia] = 1;
      if (n >= (m.maxVeces || 1)) return; n++;
      let d = new Date(t.getTime() + ((m.minutos || 0) + (m.horas || 0) * 60) * 60000);
      const [h0, h1] = m.horario || [8, 21];
      if (d.getHours() < h0) d.setHours(h0, 0, 0, 0); else if (d.getHours() >= h1) { d.setDate(d.getDate() + 1); d.setHours(h0, 0, 0, 0); }
      const hasta = new Date(d.getTime() + (m.duraHoras || 48) * 3600000);
      if (m.hastaFecha && d > new Date(m.hastaFecha)) return;
      out.push(Object.assign({}, m, { id: m.id + '@' + t.getTime(), desde: d.toISOString(), hasta: hasta.toISOString() }));
    });
  });
  return out;
}
/* 3.39 · Encadenados: un vídeo que sale después de ver otro (trasVisto), y solo si Ava ha contestado que sí (trasSi) */
function magiaDesbloqueada(m) {
  if (!m.trasVisto) return true;
  if (!magiaVista(m.trasVisto)) return false;
  const t0 = m.trasSi ? magiaSi(m.trasVisto) : magiaVistaCuando(m.trasVisto);
  if (!t0) return false;
  return Date.now() - t0 >= (m.esperaMin || 0) * 60000;
}
function magiaActiva() {
  const l = magiaExpandida(), ahora = new Date();
  if (MAGIA_FORZAR) return l.find((m) => m.id === MAGIA_FORZAR) || l[0] || null;
  const act = l.filter((m) => (!m.para || m.para === 'ava') && new Date(m.desde) <= ahora && ahora < new Date(m.hasta) && magiaDesbloqueada(m));
  return act.find((m) => !magiaVista(m.id)) || act[0] || null;
}
function magiaVista(id) { try { return localStorage.getItem('fm_magia_' + id) === '1'; } catch (e) { return false; } }
function magiaVistaCuando(id) { try { return +localStorage.getItem('fm_magiat_' + id) || (magiaVista(id) ? 1 : 0); } catch (e) { return 0; } }
function magiaMarcar(id) { try { if (!magiaVista(id)) localStorage.setItem('fm_magiat_' + id, String(Date.now())); localStorage.setItem('fm_magia_' + id, '1'); } catch (e) {} }
function magiaSi(id) { try { return +localStorage.getItem('fm_si_' + id) || 0; } catch (e) { return 0; } }
function comprobarMagia() {
  const enAva = S.d && (S.d.modo === 'ava' || S.comoAva) && !LL.vivo;
  const b = $('magia-boton');
  if (!enAva) { if (b) b.remove(); return; }
  if (MAGIA.hablando || (MAGIA.pausa && Date.now() < MAGIA.pausa)) return; /* Lumi está terminando de hablar */
  if (!$('magia') && document.querySelector('iframe')) return; /* está viendo dibujos u oyendo música: el aviso espera a que cierre */
  const usar = () => {
    if (!MAGIA.abierto && !$('magia') && preguntaMagia()) return;
    const m = magiaActiva();
    if (!m) { if (b) b.remove(); return; }
    if ((!magiaVista(m.id) || (MAGIA_FORZAR && !MAGIA.forzadoVisto)) && !MAGIA.abierto && !$('magia')) { MAGIA.forzadoVisto = true; anunciarMagia(m); return; }
    if (!m.unaVez && !$('magia-boton') && !$('magia')) { const x = document.createElement('button'); x.id = 'magia-boton'; x.className = 'magia-boton'; x.innerHTML = '✨ Ver otra vez el mensaje ' + esc(m.de || ''); x.onclick = () => verMagia(m); document.body.appendChild(x); }
  };
  if (MAGIA.lista && Date.now() - MAGIA.t < 300000) return usar();
  fetch('magia.json?t=' + Date.now(), { cache: 'no-store' }).then((r) => r.json()).then((l) => { MAGIA.lista = Array.isArray(l) ? l : []; MAGIA.t = Date.now(); usar(); }).catch(() => {});
}
function vozCortaMagia(m) { return m.vozCorta || ('¡Ava! ¡Tienes un mensaje ' + (m.de || 'mágico') + '! ¡Dale al play!'); }
function callarOido() { try { if (ESCUCHA && ESCUCHA.cancelar) ESCUCHA.cancelar(); } catch (e) {} try { if (MAGIA.oreja) MAGIA.oreja(); } catch (e) {} }
function anunciarMagia(m, corto) {
  callarOido(); pararVoz();
  const c = document.createElement('div'); c.id = 'magia'; c.className = 'magia-capa' + (MAGIA.seguida ? ' seguida' : ''); MAGIA.seguida = false;
  /* La tablet no deja sonar nada hasta el primer toque: si aún no la ha tocado, primero toca a Lumi y así la oye entera */
  const ua = navigator.userActivation, lista = AUD_OK || (ua && ua.hasBeenActive);
  c.innerHTML = `<div class="magia-chispas"></div><div class="magia-tarj"><div class="magia-lumi">${lumiImg(130, 'celebra')}</div><h2>${esc(m.anuncio || '¡Tienes un mensaje mágico!')}</h2><p id="magia-p">${lista ? esc(m.sub || 'Toca para verlo') : '👆 ¡Toca a Lumi, que te quiere decir una cosa!'}</p><button class="magia-ver" id="magia-play" ${lista ? '' : 'style="visibility:hidden"'} onclick="verMagia(magiaActiva())">▶️ ¡Verlo!</button></div>`;
  document.body.appendChild(c);
  try { sonido('ok'); } catch (e) {}
  const larga = corto ? '¿Lo vemos entero? ¡Dale al play cuando quieras!' : (m.voz || m.anuncio || '¡Tienes un mensaje mágico!');
  /* 3.79 · Despertador: con «insiste», Lumi va soltando frases distintas cada pocos segundos hasta que Ava le da al play */
  const frases = m.insiste && !corto ? [larga].concat(m.insiste) : null, tope = m.repetir || 12; let ni = 0;
  precargaVideo(m.video);
  precargaVoz(larga, m.tono); if (frases) precargaVoz(frases[1], m.tono); if (m.despues) precargaVoz(m.despues, m.tono);
  let dicha = false;
  const decir = () => { try { if ($('magia') === c && !MAGIA.abierto) {
    if (frases) { lumiHablaMagia(frases[ni % frases.length], m.tono); ni++; precargaVoz(frases[ni % frases.length], m.tono); }
    else lumiHablaMagia(dicha ? vozCortaMagia(m) : larga, m.tono);
    dicha = true; } } catch (e) {} };
  const activar = () => { $('magia-play').style.visibility = ''; $('magia-p').textContent = m.sub || 'Toca para verlo'; decir(); };
  if (lista) setTimeout(decir, frases ? 200 : 600);
  else {
    const primero = () => { c.removeEventListener('click', primero); if ($('magia') === c && !dicha) activar(); };
    c.addEventListener('click', primero);
    pruebaSonido().then((ok) => { if (ok) primero(); });
  }
  clearInterval(MAGIA.rep);
  if (frases) {
    const lumi = c.querySelector('.magia-lumi'); lumi.classList.add('saltitos');
    lumi.addEventListener('click', () => { if (!dicha || VOZ_EST) return; if (ni >= tope) ni = 0; decir(); }); /* si la toca, vuelve a hablar */
    let q = 0; const seg = Math.max(4, m.insisteCada || 7);
    MAGIA.rep = setInterval(() => { if ($('magia') !== c || MAGIA.abierto) { clearInterval(MAGIA.rep); return; } if (!dicha || VOZ_EST) { q = 0; return; } if (++q < seg || ni >= tope) return; q = 0; decir(); }, 1000);
    return;
  }
  let n = 0;
  MAGIA.rep = setInterval(() => { if ($('magia') !== c || MAGIA.abierto) { clearInterval(MAGIA.rep); return; } if (!dicha || VOZ_EST) return; if (++n > tope) { clearInterval(MAGIA.rep); return; } decir(); }, Math.max(45, m.cada || 45) * 1000);
}
/* 3.79 · El vídeo se va descargando mientras Lumi habla, y el siguiente mientras se ve el anterior: arrancan al momento */
const VID = {};
function precargaVideo(u) {
  if (!u || VID[u]) return; VID[u] = 'bajando';
  fetch(u).then((r) => { if (!r.ok) throw new Error('sin vídeo'); return r.blob(); }).then((b) => { VID[u] = URL.createObjectURL(b); }).catch(() => { delete VID[u]; });
}
function fuenteVideo(u) { return VID[u] && VID[u] !== 'bajando' ? VID[u] : u; }
function sueltaVideo(u) { const x = VID[u]; if (x && x !== 'bajando') { delete VID[u]; setTimeout(() => { try { URL.revokeObjectURL(x); } catch (e) {} }, 4000); } }
function siguienteMagia(m) { return (MAGIA.lista || []).find((x) => x.trasVisto === m.id && !magiaVista(x.id)); }
function lumiHablaMagia(t, tono) { try { pararVoz(); } catch (e) {} window.HABLA_MAGIA = true; try { hablar(t, tono); } finally { window.HABLA_MAGIA = false; } }
function verMagia(m) {
  if (!m) return; callarOido(); try { melParar(); } catch (e) {}
  MAGIA.abierto = true; clearInterval(MAGIA.rep); MAGIA.actual = m; if (!m.unaVez) magiaMarcar(m.id);
  const a = $('magia'); if (a) a.remove(); const b = $('magia-boton'); if (b) b.remove();
  pararVoz(); /* Lumi se calla antes de que hable él */
  precargaVoz(fraseTras(m), m.tono);
  const sig = siguienteMagia(m); if (sig && !MAGIA.repeticion) setTimeout(() => { precargaVideo(sig.video); precargaVoz(sig.voz || sig.anuncio, sig.tono); }, 1500);
  const c = document.createElement('div'); c.id = 'magia'; c.className = 'magia-capa video';
  c.innerHTML = `<video id="magia-v" src="${esc(fuenteVideo(m.video))}" data-v="${esc(m.video)}" ${m.poster ? `poster="${esc(m.poster)}"` : ''} playsinline controls autoplay></video><button class="magia-cerrar" onclick="cerrarMagia()" aria-label="Cerrar">✕</button>`;
  document.body.appendChild(c);
  const v = $('magia-v'); v.onplay = () => pararVoz(); v.play().catch(() => {});
  v.ontimeupdate = () => { if (v.duration && v.currentTime > v.duration * 0.7) magiaMarcar(m.id); };
  v.onended = () => { magiaMarcar(m.id); v.onended = null; c.classList.add('sale'); setTimeout(() => { if ($('magia') === c) cerrarMagia(true); }, 420); }; /* se funde y se cierra solo */
  v.onerror = () => { if ($('magia') !== c) return; MAGIA.fallo = true; cerrarMagia(); };
}
function fraseTras(m) { return MAGIA.repeticion ? (m.otraVez || '¡Qué bonito! Cuando quieras verlo otra vez, pídemelo.') : (m.despues || '¡Qué emoción! ¿Has visto lo que te ha dicho?'); }
function cerrarMagia(acabado) {
  if (!MAGIA.abierto) return;
  const c = $('magia'), v = $('magia-v'); if (v) { v.onerror = v.onended = v.ontimeupdate = v.onplay = null; try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }
  if (c) c.remove(); MAGIA.abierto = false; const m = MAGIA.actual; if (m) sueltaVideo(m.video);
  if (MAGIA.fallo) { MAGIA.fallo = false; MAGIA.cola = []; MAGIA.elige = null; MAGIA.repeticion = false; MAGIA.pausa = Date.now() + 60000; lumiDice('Uy, el vídeo no se ha podido abrir. Creo que falla internet. Díselo a papá o a mamá y ahora lo intentamos otra vez.'); return; }
  /* Viene del selector: el siguiente de la cola, o le vuelve a preguntar */
  if (MAGIA.elige) {
    if (acabado && (MAGIA.cola || []).length) { verMagia(MAGIA.cola.shift()); return; }
    MAGIA.cola = []; elegirVideo(MAGIA.elige, true); return;
  }
  if (m && !magiaVista(m.id) && !MAGIA.repeticion) {
    /* lo ha cerrado antes de tiempo: se lo ofrece otra vez y, a la segunda, lo deja guardado para cuando lo pida */
    MAGIA.cortes = MAGIA.cortes || {}; MAGIA.cortes[m.id] = (MAGIA.cortes[m.id] || 0) + 1;
    if (MAGIA.cortes[m.id] < 2) { anunciarMagia(m, true); return; }
    magiaMarcar(m.id); MAGIA.hablando = true; lumiDice('Vale, te lo guardo. Cuando quieras verlo, me lo pides.');
  } else if (m && acabado && !MAGIA.repeticion) { lumiTrasVideo(m); return; }
  else if (m) { MAGIA.hablando = true; try { lumiDice(fraseTras(m), false, m.tono); } catch (e) {} }
  MAGIA.repeticion = false;
  trasVoz(() => { MAGIA.hablando = false; comprobarMagia(); }, 25000); /* el siguiente aviso espera a que Lumi acabe */
}

/* 3.79 · Lo que dice Lumi al terminar el vídeo, en su propia pantalla, y de ahí pasa sola a lo siguiente */
function lumiTrasVideo(m) {
  const f = fraseTras(m); MAGIA.hablando = true; S.lumiTexto = f;
  const c = document.createElement('div'); c.id = 'magia'; c.className = 'magia-capa tras';
  c.innerHTML = `<div class="magia-chispas"></div><div class="magia-tarj"><div class="magia-lumi">${lumiImg(150, 'celebra')}</div><p>${esc(f)}</p></div>`;
  document.body.appendChild(c);
  let hecho = false;
  const sigue = () => {
    if (hecho) return; hecho = true; pararVoz();
    const fin = () => { c.remove(); MAGIA.hablando = false; comprobarMagia(); MAGIA.seguida = false; };
    if ($('magia') !== c) { MAGIA.hablando = false; comprobarMagia(); return; }
    const x = magiaActiva();
    if (x && !magiaVista(x.id)) { MAGIA.seguida = true; MAGIA.t = Date.now(); fin(); } /* hay otro: cambia de pantalla sin pasar por el inicio */
    else { c.classList.add('sale'); setTimeout(fin, 300); }
  };
  setTimeout(() => c.addEventListener('click', sigue), 1500); /* si la toca, no espera a que acabe */
  lumiHablaMagia(f, m.tono); const t0 = Date.now();
  trasVoz(() => setTimeout(sigue, Math.max(350, 2600 - (Date.now() - t0))), 25000); /* sin voz, da tiempo a leerlo */
}

/* ===================== 3.78 · «QUIERO VER OTRA VEZ EL VÍDEO»: Lumi pregunta cuál y se lo enseña con fotos ===================== */
const PERSONAJES = [
  { k: 'noel', re: /papa noel|santa claus|\bnoel\b/, n: 'Papá Noel', de: 'de Papá Noel', em: '🎅' },
  { k: 'raton', re: /raton|perez/, n: 'el Ratoncito Pérez', de: 'del Ratoncito Pérez', em: '🐭' },
  { k: 'reyes', re: /reyes|rey mago|melchor|gaspar|baltasar/, n: 'los Reyes Magos', de: 'de los Reyes Magos', em: '👑' }];
function personajeDe(m) { const p = PERSONAJES.find((x) => String(m.id).indexOf(x.k) === 0); return p ? p.k : 'noel'; }
function personajePedido(t) { const x = sinTildes(t); return PERSONAJES.find((q) => q.re.test(x)) || null; }
function nocheMagica() { const h = new Date(Date.now() - 3 * 3600000), d = h.getDate(), m = h.getMonth() + 1; return (m === 12 && d === 24) || (m === 1 && d === 5); }
function personajeNoche() { return new Date(Date.now() - 3 * 3600000).getMonth() === 0 ? 'reyes' : 'noel'; }
/* Los que ya puede ver (los que aún no ha estrenado se los anuncia Lumi a su hora), del más antiguo al más nuevo */
function videosDe(k) {
  const ahora = new Date();
  return magiasParaVer().filter((m) => (!k || personajeDe(m) === k) && magiaDesbloqueada(m) && (magiaVista(m.id) || !(ahora < new Date(m.hasta)))).sort((a, b) => new Date(a.desde) - new Date(b.desde));
}
const ORDINAL = ['primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo'];
const NUMERO = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
/* Entiende «el último», «el segundo», «el de los elfos», «todos»… */
function elegirPorTexto(t, lista, soloClaro) {
  const x = sinTildes(t);
  const pts = lista.map((m) => (m.claves || []).filter((c) => x.indexOf(sinTildes(c)) >= 0).length), mx = Math.max(0, ...pts);
  if (mx > 0 && pts.filter((n) => n === mx).length === 1) return { m: lista[pts.indexOf(mx)] };
  if (/\btod[oa]s\b|\blos (dos|tres|cuatro|cinco|seis|siete|ocho|[2-9])\b|\bseguidos\b/.test(x)) return { todos: true };
  if (/\bultim|mas nuevo|el nuevo/.test(x)) return { m: lista[lista.length - 1] };
  if (/\bprimer|mas antiguo|el viejo/.test(x)) return { m: lista[0] };
  if (soloClaro) return null;
  if (/^\s*(no|nada|ninguno|ya esta|ya no)\b|salir|cerrar|dejalo|no quiero/.test(x)) return { cerrar: true };
  const o = [/\bun[oa]?\b|\b1\b/, /\bsegund|\bdos\b|\b2\b/, /\btercer|\btres\b|\b3\b/, /\bcuart|\bcuatro\b|\b4\b/, /\bquint|\bcinco\b|\b5\b/, /\bsext|\bseis\b|\b6\b/, /\bseptim|\bsiete\b|\b7\b/, /\boctav|\bocho\b|\b8\b/];
  for (let i = Math.min(o.length, lista.length) - 1; i >= 0; i--) if (o[i].test(x)) return { m: lista[i] };
  return null;
}
/* 3.80 · Cada uno con lo suyo: si hay vídeos de varios (Papá Noel, los Reyes, el Ratoncito), primero se elige de quién */
function sagas() {
  const g = {}; videosDe('').forEach((m) => { const k = personajeDe(m); (g[k] = g[k] || []).push(m); });
  return Object.keys(g).map((k) => ({ k, l: g[k], p: PERSONAJES.find((x) => x.k === k) })).sort((a, b) => new Date(b.l[b.l.length - 1].desde) - new Date(a.l[a.l.length - 1].desde));
}
function elegirSaga() {
  const gs = sagas(); if (gs.length < 2) { if (gs.length) verSaga(gs[0].k); return; }
  callarOido(); pararVoz(); const v0 = $('magia'); if (v0) v0.remove(); /* si venimos de otra pantalla de Lumi, cambia sin fundido */
  MAGIA.abierto = false; clearInterval(MAGIA.rep); MAGIA.elige = videosDe(''); MAGIA.sagas = gs; MAGIA.repeticion = true; MAGIA.cola = [];
  const c = document.createElement('div'); c.id = 'magia'; c.className = 'magia-capa elige' + (v0 ? ' seguida' : '');
  c.innerHTML = `<div class="magia-chispas"></div><div class="mv-cab">${lumiImg(64, 'hola')}<h2>¿De quién lo quieres ver?</h2></div>
  <div class="mv-g" style="--col:${gs.length}">${gs.map((g) => `<button class="mv-c" onclick="verSaga('${g.k}')"><span class="mv-i" style="background-image:url('${esc(g.l[g.l.length - 1].poster || '')}')"></span><b>${g.p.em} ${esc(g.p.n[0].toUpperCase() + g.p.n.slice(1))}</b><small class="mv-n">${g.l.length === 1 ? '1 vídeo' : g.l.length + ' vídeos'}</small></button>`).join('')}</div>
  <div class="mv-bots"><button class="pbtn morado" id="mv-mic" onclick="escuchaVideo()">🎤 Dímelo</button><button class="pbtn" onclick="cerrarElegir()">✕ Ya está</button></div>`;
  document.body.appendChild(c); MAGIA.fallosOido = 0;
  const ns = gs.map((g) => g.p.de); lumiHablaMagia('¿De quién lo quieres ver? ¿' + ns.slice(0, -1).map((x) => x[0].toUpperCase() + x.slice(1)).join(', ') + ' o ' + ns[ns.length - 1] + '?');
  if (S.usaMic || window.SR_USADO) trasVoz(() => { if ($('magia') === c) escuchaVideo(true); }, 25000);
}
function verSaga(k) {
  const l = videosDe(k); if (!l.length) return; sonido('pop'); MAGIA.sagas = null;
  if (l.length === 1) { MAGIA.elige = null; MAGIA.cola = []; MAGIA.repeticion = true; verMagia(l[0]); return; }
  elegirVideo(l);
}
function tituloVideo(m) { return m.titulo || ('Mensaje ' + (m.de || 'mágico')); }
function elegirVideo(lista, otro) {
  callarOido(); pararVoz(); const v0 = $('magia'); if (v0) v0.remove(); /* si venimos de otra pantalla de Lumi, cambia sin fundido */
  MAGIA.abierto = false; clearInterval(MAGIA.rep); MAGIA.elige = lista; MAGIA.sagas = null; MAGIA.repeticion = true; MAGIA.cola = [];
  const ks = [...new Set(lista.map(personajeDe))], p = ks.length === 1 ? PERSONAJES.find((x) => x.k === ks[0]) : null, n = lista.length;
  const c = document.createElement('div'); c.id = 'magia'; c.className = 'magia-capa elige' + (v0 ? ' seguida' : '');
  c.innerHTML = `<div class="magia-chispas"></div><div class="mv-cab">${lumiImg(64, 'hola')}<h2>${otro ? '¿Quieres ver otro?' : p ? p.em + ' ¿Cuál quieres ver?' : '¿Qué vídeo quieres ver?'}</h2></div>
  <div class="mv-g" style="--col:${n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 4}">${lista.map((m, i) => `<button class="mv-c" data-i="${i}" onclick="verElegido(${i})"><span class="mv-i" style="background-image:url('${esc(m.poster || '')}')"><i>${i + 1}</i></span><b>${m.emoji ? m.emoji + ' ' : ''}${esc(tituloVideo(m))}</b></button>`).join('')}</div>
  <div class="mv-bots">${n > 1 ? '<button class="pbtn verde" onclick="verTodos()">▶️ Todos seguidos</button>' : ''}<button class="pbtn morado" id="mv-mic" onclick="escuchaVideo()">🎤 Dímelo</button>${p && sagas().length > 1 ? '<button class="pbtn" onclick="elegirSaga()">↩ Otros</button>' : ''}<button class="pbtn" onclick="cerrarElegir()">✕ Ya está</button></div>`;
  document.body.appendChild(c);
  let f;
  if (otro) f = '¿Quieres ver otro, o ya está?';
  else {
    const cab = `Tengo ${NUMERO[n] || n} vídeos ${p ? p.de : 'mágicos'}. `;
    f = n <= 4 ? cab + lista.map((m, i) => `${i === n - 1 && n > 1 ? 'Y el último' : 'El ' + ORDINAL[i]}, ${m.corto || tituloVideo(m)}.`).join(' ') + ' ¿Cuál quieres ver?' : cab + `¿Cuál quieres ver? ¿El último, ${lista[n - 1].corto || tituloVideo(lista[n - 1])}? Toca la foto que quieras, o dímelo.`;
  }
  MAGIA.fallosOido = 0; lumiHablaMagia(f);
  if (S.usaMic || window.SR_USADO) trasVoz(() => { if ($('magia') === c) escuchaVideo(true); }, 25000);
}
function verElegido(i) { const m = (MAGIA.elige || [])[+i]; if (!m) return; sonido('pop'); MAGIA.repeticion = true; MAGIA.cola = []; verMagia(m); }
function verTodos() { const l = (MAGIA.elige || []).slice(); if (!l.length) return; sonido('pop'); MAGIA.repeticion = true; MAGIA.cola = l.slice(1); verMagia(l[0]); }
function cerrarElegir() {
  callarOido(); const c = $('magia'); if (c) c.remove(); MAGIA.elige = null; MAGIA.sagas = null; MAGIA.cola = []; MAGIA.repeticion = false; MAGIA.abierto = false;
  MAGIA.hablando = true; lumiDice(esNoche() ? 'Hasta mañana, Ava. ¡A dormir, que hoy es una noche mágica!' : 'Vale. Cuando quieras verlos otra vez, me lo pides.');
  trasVoz(() => { MAGIA.hablando = false; comprobarMagia(); }, 15000);
}
function escuchaVideo(solo) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, b = $('mv-mic');
  if (!SR || !b) { if (!solo) toast('Toca la foto del vídeo que quieras'); return; }
  if (MAGIA.oreja) { MAGIA.oreja(); return; }
  pararVoz(); S.usaMic = true;
  const r = new SR(); r.lang = 'es-ES'; r.interimResults = false; r.continuous = false; let fin = false;
  const parar = () => { if (fin) return; fin = true; MAGIA.oreja = null; clearTimeout(tm); try { r.abort(); } catch (e) {} const x = $('mv-mic'); if (x) { x.textContent = '🎤 Dímelo'; x.classList.remove('on'); } };
  const tm = setTimeout(parar, 12000); MAGIA.oreja = parar;
  b.textContent = '👂 Te escucho…'; b.classList.add('on');
  r.onresult = (e) => {
    const t = [...e.results].map((z) => z[0].transcript).join(' '); parar(); if (!MAGIA.elige || !$('magia')) return;
    const pj = personajePedido(t);
    if (MAGIA.sagas || (pj && MAGIA.elige.length && personajeDe(MAGIA.elige[0]) !== pj.k)) { /* ha dicho de quién lo quiere */
      if (pj && videosDe(pj.k).length) { verSaga(pj.k); return; }
      const gs = MAGIA.sagas, d = gs && elegirPorTexto(t, MAGIA.elige, true);
      if (d && d.m) { MAGIA.sagas = null; MAGIA.elige = videosDe(personajeDe(d.m)); verElegido(MAGIA.elige.indexOf(d.m)); return; }
      const o = gs && elegirPorTexto(t, gs.map((g) => g.l[0])); if (o && o.m) { verSaga(personajeDe(o.m)); return; }
    }
    const q = MAGIA.sagas ? (elegirPorTexto(t, []) || null) : elegirPorTexto(t, MAGIA.elige);
    if (!q || (MAGIA.sagas && !q.cerrar)) { if (++MAGIA.fallosOido > 2) { lumiHablaMagia('Toca la foto del vídeo que quieras, ¿vale?'); return; } lumiHablaMagia(MAGIA.sagas ? 'No te he entendido bien. ¿De quién lo quieres ver? También puedes tocar la foto.' : 'No te he entendido bien. Dime el primero, el último, o toca la foto.'); const c = $('magia'); trasVoz(() => { if ($('magia') === c) escuchaVideo(true); }, 9000); return; }
    if (q.cerrar) cerrarElegir(); else if (q.todos) verTodos(); else verElegido(MAGIA.elige.indexOf(q.m));
  };
  r.onerror = parar; r.onend = parar;
  try { r.start(); } catch (e) { parar(); }
}
setInterval(comprobarMagia, 20000); setTimeout(comprobarMagia, 1500);

/* 3.39 · Lumi le hace una pregunta a Ava un rato después de un vídeo (p. ej. "¿has visto ya todos los regalos?").
   Si dice que sí, se desbloquea el siguiente vídeo; si dice que todavía no, se lo vuelve a preguntar más tarde. */
function preguntaMagia() {
  if (MAGIA_FORZAR) return false;
  const ahora = Date.now();
  const m = (MAGIA.lista || []).find((x) => {
    const p = x.pregunta; if (!p || !magiaVista(x.id) || magiaSi(x.id)) return false;
    const fin = new Date(x.hasta).getTime() + (p.horasExtra || 6) * 3600000; if (ahora > fin) return false;
    const visto = magiaVistaCuando(x.id); if (ahora - visto < (p.tras || 15) * 60000) return false;
    let no = 0; try { no = +localStorage.getItem('fm_no_' + x.id) || 0; } catch (e) {}
    return ahora - no >= (p.reintentar || 10) * 60000;
  });
  if (!m) return false;
  const p = m.pregunta;
  const c = document.createElement('div'); c.id = 'magia'; c.className = 'magia-capa';
  c.innerHTML = `<div class="magia-chispas"></div><div class="magia-tarj"><div class="magia-lumi">${lumiImg(130, 'celebra')}</div><h2>${esc(p.texto)}</h2><div class="magia-resp"><button class="magia-ver" id="magia-si">${esc(p.si || '¡Sí!')}</button><button class="magia-ver magia-no" id="magia-no">${esc(p.no || 'Todavía no')}</button></div></div>`;
  document.body.appendChild(c);
  try { sonido('ok'); } catch (e) {}
  const decir = () => { try { if ($('magia') && !MAGIA.abierto) lumiHablaMagia(p.voz || p.texto, m.tono); } catch (e) {} };
  setTimeout(decir, 600); let n = 0; clearInterval(MAGIA.rep);
  MAGIA.rep = setInterval(() => { n++; if (!$('magia') || n > (p.repetir || 6)) { clearInterval(MAGIA.rep); return; } decir(); }, Math.max(45, p.cada || 60) * 1000);
  let oido = false;
  c.addEventListener('click', (e) => { if (!e.target.closest('button') && !oido) { oido = true; decir(); } });
  $('magia-si').onclick = () => {
    clearInterval(MAGIA.rep); try { localStorage.setItem('fm_si_' + m.id, String(Date.now())); } catch (e) {}
    c.remove(); MAGIA.t = Date.now(); setTimeout(comprobarMagia, 400);
  };
  $('magia-no').onclick = () => {
    clearInterval(MAGIA.rep); try { localStorage.setItem('fm_no_' + m.id, String(Date.now())); } catch (e) {}
    c.remove(); try { lumiDice(p.noDice || '¡Pues corre a verlos! Luego te lo vuelvo a preguntar.'); } catch (e) {}
  };
  return true;
}

/* 3.31 · Ava puede pedirle a Lumi que le vuelva a poner un mensaje mágico */
function sinTildes(x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function magiasParaVer() {
  const ahora = new Date();
  return magiaExpandida().filter((m) => (!m.para || m.para === 'ava') && new Date(m.desde) <= ahora && (m.verHasta ? ahora < new Date(m.verHasta) : ahora - new Date(m.desde) < 30 * 864e5))
    .sort((a, b) => new Date(b.desde) - new Date(a.desde));
}
function pideMagia(t) {
  const x = sinTildes(t), p = PERSONAJES.find((q) => q.re.test(x));
  /* atajo solo para peticiones claras de ver un vídeo; el resto lo contesta Lumi con su cabeza */
  if (/\b(manda|mandale|envia|enviale|escrib|dile|dirle|decirle|cuentale)/.test(x)) return false;
  const objeto = /\bvideos?\b|(el|los|tu|su|mis?|ese|un) mensajes?\b|\bpelis?\b/.test(x);
  const repetir = /otra vez|volver a ver|vuelve a poner|volver a poner|de nuevo|repite|repetir/.test(x);
  const verbo = repetir || /quiero ver|puedo ver|podemos ver|vamos a ver|\bver (el|los|un|unos|otro|mis|tus)\b|\bverl[oa]s?\b|ensena|ensename|\bpon(e|es|er|ernos|nos|me|melo|melos|le|lo|los|ga|gas|gan)?\b|\b(abre|abreme|saca|sacame)\b/.test(x);
  /* 3.81 · A los niños les sale «pone el vídeo a Papá Noel», «ponme Papá Noel» o solo «el vídeo de Papá Noel»: si la frase es corta y nombra a uno, es que lo quiere ver */
  const corta = x.trim().split(/\s+/).length <= 8 && !/\b(quien|cuando|como|por que|porque|cuanto|he visto|has visto|hemos visto|vi|vimos|gusto|gustado|hizo|hace|dijo|dice|no|carta|regalos?)\b/.test(x);
  const otraCosa = /cancion|musica|villancico|dibuj|colore|pintar|cuento|juego|jugar|ficha|foto|cabalgata/.test(x);
  const pedido = !!p && corta && !otraCosa && (objeto || (verbo && (p.k !== 'raton' || /ratoncito|perez/.test(x))));
  if (!pedido && (!verbo || !(objeto || (p && repetir)))) return false;
  /* «un vídeo de gatitos» no es un mensaje mágico: eso lo lleva Lumi */
  if (!p && !/magic|mensaje|otra vez|de nuevo|volver/.test(x)) { const de = /\b(?:videos?|pelis?) (?:de|del|sobre|con) ([a-z]+)/.exec(x); if (de && !['lumi', 'antes', 'ayer', 'hoy', 'esta', 'este', 'los', 'la', 'el'].includes(de[1])) return false; }
  const seguir = () => {
    const l = videosDe(p ? p.k : '');
    S.chat.push({ q: 'nina', t }); S.usaMic = S.usaMic || !!window.SR_USADO;
    const di = (r, luego) => { S.chat.push({ q: 'lumi', t: r }); pintarChat(); hablar(r); if (luego) trasVoz(luego, 9000); };
    if (!l.length && p && p.k === 'reyes' && (MAGIA.lista || []).some((m) => personajeDe(m) === 'reyes' && new Date(m.desde) > new Date())) { const n = nochesHasta(1, 6); di('Los Reyes Magos todavía vienen de camino, con los camellos. Su vídeo llega la noche del 5 de enero. ' + (n > 1 ? 'Faltan ' + n + ' noches de dormir.' : '¡Ya falta poquísimo!'), sigueCharla); return; }
    if (!l.length) { di(p ? 'Ese vídeo ya lo tienen guardadito papá y mamá. ¡Pídeselo a ellos y te lo enseñan!' : 'Ahora mismo no tengo ningún vídeo mágico guardado, Ava. Si buscas uno de antes, pídeselo a papá o a mamá, que ellos los tienen todos.'); return; }
    if (l.length === 1) { di('Vale, aquí tienes el vídeo ' + (l[0].de || 'mágico') + '.', () => { MAGIA.elige = null; MAGIA.repeticion = true; verMagia(l[0]); }); return; }
    const e = elegirPorTexto(t, l, true);
    if (e && e.m) { di('¡Marchando! Te pongo ' + (e.m.corto || 'ese vídeo') + '.', () => { MAGIA.elige = videosDe(personajeDe(e.m)); MAGIA.cola = []; MAGIA.repeticion = true; verMagia(e.m); }); return; }
    pintarChat();
    if (!p && sagas().length > 1) { elegirSaga(); return; } /* nunca se mezclan los de Papá Noel con los de los Reyes */
    if (e && e.todos) { MAGIA.elige = l; verTodos(); return; }
    elegirVideo(l);
  };
  if (MAGIA.lista) seguir(); else fetch('magia.json?t=' + Date.now(), { cache: 'no-store' }).then((r) => r.json()).then((l) => { MAGIA.lista = Array.isArray(l) ? l : []; MAGIA.t = Date.now(); seguir(); }).catch(() => { MAGIA.lista = []; seguir(); });
  return true;
}

/* 3.33 · Cuenta atrás de Papá Noel y Reyes en la pantalla de Ava */
function nochesHasta(m, d) {
  const h = new Date(); h.setHours(12, 0, 0, 0);
  let y = h.getFullYear(); if (m === 1 && h.getMonth() === 11) y++; if (m === 12 && h.getMonth() === 0) y--;
  return Math.round((new Date(y, m - 1, d, 12) - h) / 864e5);
}
function cuentaNavidad() {
  const h = new Date(), mes = h.getMonth() + 1, dia = h.getDate();
  if (!((mes === 12) || (mes === 1 && dia <= 6))) return '';
  const n = nochesHasta(12, 25), r = nochesHasta(1, 6), partes = [];
  if (n > 0) partes.push(`<button class="navi-chip" onclick="hablar('¡Faltan ${n} noches de dormir para que venga Papá Noel!')">🎅 <b>${n}</b> ${n === 1 ? 'noche' : 'noches'} para Papá Noel</button>`);
  else if (n === 0) partes.push('<span class="navi-chip">🎄 ¡Hoy es Navidad!</span>');
  if (r > 0) partes.push(`<button class="navi-chip reyes" onclick="hablar('¡Faltan ${r} noches de dormir para que vengan los Reyes Magos!')">👑 <b>${r}</b> ${r === 1 ? 'noche' : 'noches'} para los Reyes</button>`);
  else if (r === 0) partes.push('<span class="navi-chip reyes">👑 ¡Hoy es el día de Reyes!</span>');
  const ch = (S.d && S.d.cartasHechas) || {}, f0 = new Date(), hoyS = f0.getFullYear() + '-' + String(f0.getMonth() + 1).padStart(2, '0') + '-' + String(f0.getDate()).padStart(2, '0');
  if (hoyS < CARTAS_DESDE) return partes.length ? `<div class="navi-cuenta">${partes.join('')}</div>` : '';
  if (n > 0 && ch.noel === false) partes.push(`<button class="navi-chip carta" onclick="empezarCarta('Papá Noel')">✉️ ¡Escribe tu carta a Papá Noel!</button>`);
  else if (r > 0 && ch.reyes === false) partes.push(`<button class="navi-chip carta" onclick="empezarCarta('los Reyes Magos')">✉️ ¡Escribe tu carta a los Reyes!</button>`);
  return partes.length ? `<div class="navi-cuenta">${partes.join('')}</div>` : '';
}
const CARTAS_DESDE = '2026-12-13'; /* la carta se pide desde el vídeo de Papá Noel del día 13 */
function empezarCarta(a) { abrirLumi(); setTimeout(() => { const i = $('chat-t'); if (i) { i.value = 'Lumi, quiero escribir mi carta a ' + a; enviarLumi(); } }, 700); }

/* 3.34 · Cartas a Papá Noel y los Reyes dictadas a Lumi, para imprimir */
function panelCartas(d) {
  const l = d.cartasMagia || []; if (!l.length) return '';
  return `<div class="sec-t">💌 Cartas de Ava</div><div class="panel-j">${l.slice(0, 6).map((c) => `<div class="carta-fila"><div><b>Para ${esc(c.para)}</b><small>${esc(fechaCorta(c.fecha))}</small><p>${esc(String(c.texto).slice(0, 110))}${String(c.texto).length > 110 ? '…' : ''}</p></div><button class="mini" data-id="${esc(c.id)}" onclick="imprimirCarta(this.dataset.id)">🖨️ Imprimir</button></div>`).join('')}<p class="nota" style="margin:6px 0 0">Ava se las dicta a Lumi. Al imprimir puedes guardarla también como PDF.</p></div>`;
}
/* 3.40 · Cuando Ava escribe su carta, os sale al abrir la app con el botón para descargarla en PDF */
function cartaNueva(d) {
  const l = (d.cartasMagia || []).filter((c) => { try { return !localStorage.getItem('fm_cartaok_' + d.yo.id + '_' + c.id); } catch (e) { return false; } });
  return l[0] || null;
}
function avisoCarta(d) {
  const c = cartaNueva(d); if (!c) return '';
  /* 3.69: la ventana sale sola solo la primera vez; luego sigue el aviso en Hoy y en Ava → Cartas */
  let vista = false; try { vista = !!localStorage.getItem('fm_cartapop_' + d.yo.id + '_' + c.id); } catch (e) {}
  if (!S.cartaVista && !vista) { S.cartaVista = c.id; try { localStorage.setItem('fm_cartapop_' + d.yo.id + '_' + c.id, '1'); } catch (e) {} setTimeout(() => verCartaNueva(c.id), 600); }
  return `<div class="aviso-cartaN aviso-x"><button class="x-cerrar" aria-label="Quitar aviso" onclick="cartaOk('${esc(c.id)}');this.parentNode.remove()">✕</button><b>💌 ¡Ava ha escrito su carta a ${esc(c.para)}!</b><span>${esc(String(c.texto).slice(0, 90))}${String(c.texto).length > 90 ? '…' : ''}</span><div class="fila-b"><button class="mini" onclick="verCartaNueva('${esc(c.id)}')">👀 Verla</button><button class="mini verde" onclick="descargarCarta('${esc(c.id)}')">📄 Descargar la carta (PDF)</button></div></div>`;
}
function verCartaNueva(id) {
  const c = (S.d.cartasMagia || []).find((x) => x.id === id); if (!c || $('modal').classList.contains('show')) return;
  modal(`<h3>💌 Carta de Ava a ${esc(c.para)}</h3><p class="nota">${esc(fechaCorta(c.fecha))} · escrita con Lumi</p><div class="carta-prev">${esc(c.texto)}</div><button class="btn" onclick="cerrarModal();descargarCarta('${esc(id)}')">📄 Descargar la carta (PDF)</button><button class="btn sec" onclick="cerrarModal()">Luego</button>`);
}
function cartaOk(id) { try { localStorage.setItem('fm_cartaok_' + S.d.yo.id + '_' + id, '1'); } catch (e) {} }
function descargarCarta(id) {
  const c = (S.d.cartasMagia || []).find((x) => x.id === id); if (!c) return;
  cartaOk(id); try { localStorage.setItem('fm_carta_imprimir', JSON.stringify(c)); } catch (e) {}
  const u = 'carta.html?pdf=1&id=' + encodeURIComponent(c.id), w = window.open(u, '_blank'); if (!w) location.href = u;
  setTimeout(renderSuave, 800);
}
function imprimirCarta(id) {
  const c = (S.d.cartasMagia || []).find((x) => x.id === id); if (!c) return;
  try { localStorage.setItem('fm_carta_imprimir', JSON.stringify(c)); } catch (e) {}
  const w = window.open('carta.html?id=' + encodeURIComponent(c.id), '_blank');
  if (!w) location.href = 'carta.html?id=' + encodeURIComponent(c.id);
}

/* ===================== 3.43 · COLOREAR: libro de dibujos para pintar, con rueda de colores ===================== */
const LAM = (cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><g fill="none" stroke="#1d1a2b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${cuerpo}</g></svg>`;
const LAMINAS = [
  ['Mariposa', '🦋', LAM('<ellipse cx="140" cy="110" rx="70" ry="60"/><ellipse cx="260" cy="110" rx="70" ry="60"/><ellipse cx="150" cy="205" rx="50" ry="45"/><ellipse cx="250" cy="205" rx="50" ry="45"/><circle cx="140" cy="110" r="22"/><circle cx="260" cy="110" r="22"/><circle cx="150" cy="205" r="15"/><circle cx="250" cy="205" r="15"/><ellipse cx="200" cy="160" rx="16" ry="85"/><path d="M193 80 Q170 30 150 25"/><path d="M207 80 Q230 30 250 25"/><circle cx="148" cy="24" r="9"/><circle cx="252" cy="24" r="9"/>')],
  ['Casa', '🏠', LAM('<rect x="110" y="130" width="180" height="140"/><path d="M95 135 L200 50 L305 135 Z"/><rect x="180" y="195" width="45" height="75"/><rect x="128" y="155" width="40" height="40"/><path d="M148 155 V195 M128 175 H168"/><rect x="235" y="155" width="40" height="40"/><path d="M255 155 V195 M235 175 H275"/><rect x="240" y="65" width="22" height="45"/><circle cx="345" cy="55" r="28"/><path d="M10 272 H390"/><circle cx="60" cy="235" r="30"/><rect x="54" y="262" width="12" height="10"/>')],
  ['Pez', '🐟', LAM('<ellipse cx="190" cy="150" rx="110" ry="70"/><path d="M295 150 L370 95 L360 150 L370 205 Z"/><circle cx="130" cy="130" r="16"/><circle cx="130" cy="130" r="6"/><path d="M175 85 Q200 40 240 88"/><path d="M190 215 Q205 250 235 210"/><path d="M160 95 Q150 150 160 205"/><path d="M215 92 Q205 150 215 208"/><circle cx="60" cy="80" r="14"/><circle cx="45" cy="40" r="9"/><circle cx="75" cy="20" r="6"/>')],
  ['Flor', '🌷', LAM('<circle cx="200" cy="100" r="30"/><ellipse cx="200" cy="40" rx="24" ry="32"/><ellipse cx="200" cy="160" rx="24" ry="32"/><ellipse cx="140" cy="100" rx="32" ry="24"/><ellipse cx="260" cy="100" rx="32" ry="24"/><ellipse cx="158" cy="58" rx="22" ry="28" transform="rotate(-45 158 58)"/><ellipse cx="242" cy="58" rx="22" ry="28" transform="rotate(45 242 58)"/><ellipse cx="158" cy="142" rx="22" ry="28" transform="rotate(45 158 142)"/><ellipse cx="242" cy="142" rx="22" ry="28" transform="rotate(-45 242 142)"/><rect x="194" y="192" width="12" height="90"/><path d="M194 245 Q140 220 130 250 Q160 265 194 255 Z"/><path d="M206 230 Q260 200 272 230 Q240 248 206 240 Z"/><path d="M40 285 H360"/>')],
  ['Cohete', '🚀', LAM('<path d="M200 25 Q255 80 250 200 H150 Q145 80 200 25 Z"/><circle cx="200" cy="110" r="25"/><path d="M150 160 L110 225 L152 210 Z"/><path d="M250 160 L290 225 L248 210 Z"/><path d="M165 200 Q200 290 235 200 Z"/><path d="M180 205 Q200 255 220 205"/><path d="M60 60 l8 18 l18 3 l-14 12 l4 18 l-16 -10 l-16 10 l4 -18 l-14 -12 l18 -3 Z"/><path d="M330 120 l6 14 l14 2 l-10 9 l3 14 l-13 -8 l-13 8 l3 -14 l-10 -9 l14 -2 Z"/><circle cx="320" cy="40" r="14"/>')],
  ['Helado', '🍦', LAM('<path d="M150 150 L200 285 L250 150 Z"/><path d="M165 175 L235 175 M178 210 L222 210 M163 160 L215 245 M237 160 L185 245"/><circle cx="200" cy="130" r="48"/><circle cx="200" cy="70" r="40"/><circle cx="200" cy="28" r="12"/><path d="M200 16 Q210 0 222 4"/><path d="M160 150 Q172 168 185 150 Q198 170 212 150 Q226 168 240 150"/>')],
  ['Gato', '🐱', LAM('<ellipse cx="210" cy="215" rx="85" ry="60"/><circle cx="160" cy="120" r="62"/><path d="M110 85 L112 35 L145 65 Z"/><path d="M210 85 L208 35 L175 65 Z"/><circle cx="138" cy="112" r="10"/><circle cx="182" cy="112" r="10"/><path d="M152 135 L168 135 L160 146 Z"/><path d="M160 146 Q150 158 140 152 M160 146 Q170 158 180 152"/><path d="M290 220 Q350 210 340 150 Q335 125 320 130"/><path d="M100 140 H60 M102 150 H62 M220 140 H260 M218 150 H258"/><ellipse cx="160" cy="272" rx="22" ry="12"/><ellipse cx="250" cy="272" rx="22" ry="12"/>')],
  ['Arcoíris', '🌈', LAM('<path d="M40 240 A160 160 0 0 1 360 240 L335 240 A135 135 0 0 0 65 240 Z"/><path d="M65 240 A135 135 0 0 1 335 240 L310 240 A110 110 0 0 0 90 240 Z"/><path d="M90 240 A110 110 0 0 1 310 240 L285 240 A85 85 0 0 0 115 240 Z"/><path d="M115 240 A85 85 0 0 1 285 240 L260 240 A60 60 0 0 0 140 240 Z"/><path d="M20 260 Q20 225 55 228 Q65 200 95 215 Q125 210 120 245 Q130 275 95 272 H45 Q20 275 20 260 Z"/><path d="M280 260 Q280 225 315 228 Q325 200 355 215 Q385 210 380 245 Q390 275 355 272 H305 Q280 275 280 260 Z"/>')],
  ['Coche', '🚗', LAM('<path d="M40 200 V160 Q45 140 80 138 L125 90 Q140 75 170 75 H250 Q280 75 300 100 L330 138 Q365 142 365 170 V200 Z"/><path d="M135 135 L165 95 H200 V135 Z"/><path d="M215 135 V95 H250 Q268 95 280 110 L300 135 Z"/><circle cx="110" cy="205" r="35"/><circle cx="110" cy="205" r="14"/><circle cx="295" cy="205" r="35"/><circle cx="295" cy="205" r="14"/><rect x="340" y="160" width="20" height="14"/><path d="M10 245 H390"/>')],
  ['Unicornio', '🦄', LAM('<ellipse cx="220" cy="200" rx="95" ry="55"/><path d="M140 175 Q110 120 125 85 Q140 60 170 70 Q200 80 190 120 Q185 150 170 175"/><path d="M135 80 L120 25 L155 70"/><circle cx="150" cy="95" r="7"/><path d="M175 80 Q215 75 210 120 Q205 140 185 150"/><rect x="150" y="245" width="20" height="40"/><rect x="190" y="248" width="20" height="38"/><rect x="250" y="248" width="20" height="38"/><rect x="285" y="243" width="20" height="40"/><path d="M312 185 Q360 170 355 230 Q345 250 330 240 Q340 205 312 205"/>')],
  ['Sol', '☀️', LAM('<circle cx="200" cy="150" r="70"/><circle cx="175" cy="135" r="9"/><circle cx="225" cy="135" r="9"/><path d="M170 170 Q200 195 230 170"/><path d="M200 50 L185 20 H215 Z"/><path d="M200 250 L185 280 H215 Z"/><path d="M100 150 L70 135 V165 Z"/><path d="M300 150 L330 135 V165 Z"/><path d="M130 80 L108 55 L135 58 Z"/><path d="M270 80 L292 55 L265 58 Z"/><path d="M130 220 L108 245 L135 242 Z"/><path d="M270 220 L292 245 L265 242 Z"/>')],
  ['Luna y estrellas', '🌙', LAM('<path d="M210 40 A110 110 0 1 0 290 230 A90 90 0 1 1 210 40 Z"/><circle cx="190" cy="140" r="8"/><path d="M175 185 Q195 200 215 185"/><path d="M320 60 l8 18 l18 3 l-14 12 l4 18 l-16 -10 l-16 10 l4 -18 l-14 -12 l18 -3 Z"/><path d="M80 70 l6 14 l14 2 l-10 9 l3 14 l-13 -8 l-13 8 l3 -14 l-10 -9 l14 -2 Z"/><path d="M340 190 l6 14 l14 2 l-10 9 l3 14 l-13 -8 l-13 8 l3 -14 l-10 -9 l14 -2 Z"/>')],
  ['Nube con lluvia', '🌧️', LAM('<path d="M90 160 Q60 160 62 130 Q65 100 100 105 Q110 60 160 65 Q190 30 240 55 Q290 45 300 95 Q345 95 340 135 Q338 165 300 160 Z"/><path d="M120 190 Q110 210 120 220 Q132 210 120 190 Z"/><path d="M180 200 Q170 220 180 230 Q192 220 180 200 Z"/><path d="M240 190 Q230 210 240 220 Q252 210 240 190 Z"/><path d="M290 205 Q280 225 290 235 Q302 225 290 205 Z"/><path d="M150 245 Q140 265 150 275 Q162 265 150 245 Z"/><path d="M215 250 Q205 270 215 280 Q227 270 215 250 Z"/>')],
  ['Árbol', '🌳', LAM('<rect x="180" y="180" width="40" height="100"/><circle cx="200" cy="110" r="70"/><circle cx="140" cy="150" r="45"/><circle cx="260" cy="150" r="45"/><circle cx="175" cy="95" r="10"/><circle cx="230" cy="120" r="10"/><circle cx="150" cy="150" r="10"/><circle cx="255" cy="160" r="10"/><path d="M40 285 H360"/><path d="M330 285 Q320 255 340 245 Q355 260 345 285"/>')],
  ['Manzana', '🍎', LAM('<path d="M200 90 Q260 50 300 100 Q340 170 290 240 Q250 290 200 260 Q150 290 110 240 Q60 170 100 100 Q140 50 200 90 Z"/><path d="M200 90 Q195 50 210 30"/><path d="M210 55 Q250 30 270 55 Q240 75 210 55 Z"/><path d="M130 130 Q120 160 130 180"/>')],
  ['Fresa', '🍓', LAM('<path d="M200 270 Q100 200 110 120 Q120 80 200 85 Q280 80 290 120 Q300 200 200 270 Z"/><path d="M150 85 L165 50 L190 80 L200 40 L210 80 L235 50 L250 85 Q200 105 150 85 Z"/><path d="M160 130 l4 8 M200 125 l4 8 M240 130 l4 8 M180 165 l4 8 M220 165 l4 8 M200 205 l4 8 M165 195 l4 8 M235 195 l4 8"/>')],
  ['Sandía', '🍉', LAM('<path d="M50 120 H350 A150 150 0 0 1 50 120 Z"/><path d="M75 120 H325 A125 125 0 0 1 75 120 Z"/><ellipse cx="150" cy="160" rx="6" ry="10"/><ellipse cx="200" cy="185" rx="6" ry="10"/><ellipse cx="250" cy="160" rx="6" ry="10"/><ellipse cx="175" cy="210" rx="6" ry="10"/><ellipse cx="225" cy="210" rx="6" ry="10"/>')],
  ['Tarta', '🎂', LAM('<rect x="90" y="170" width="220" height="90" rx="10"/><rect x="120" y="110" width="160" height="60" rx="10"/><path d="M90 195 Q117 215 145 195 Q172 215 200 195 Q227 215 255 195 Q282 215 310 195"/><rect x="150" y="70" width="12" height="40"/><rect x="194" y="70" width="12" height="40"/><rect x="238" y="70" width="12" height="40"/><path d="M156 70 Q146 55 156 40 Q166 55 156 70 Z"/><path d="M200 70 Q190 55 200 40 Q210 55 200 70 Z"/><path d="M244 70 Q234 55 244 40 Q254 55 244 70 Z"/><path d="M60 262 H340"/>')],
  ['Magdalena', '🧁', LAM('<path d="M120 160 L145 270 H255 L280 160 Z"/><path d="M160 160 L170 270 M200 160 V270 M240 160 L230 270"/><path d="M110 160 Q100 120 140 115 Q140 75 185 80 Q200 45 230 75 Q275 75 265 115 Q305 120 290 160 Z"/><circle cx="200" cy="50" r="16"/><path d="M200 34 Q205 18 220 14"/>')],
  ['Regalo', '🎁', LAM('<rect x="90" y="130" width="220" height="140"/><rect x="80" y="100" width="240" height="40"/><rect x="185" y="100" width="30" height="170"/><path d="M200 100 Q140 40 130 80 Q130 105 200 100 Z"/><path d="M200 100 Q260 40 270 80 Q270 105 200 100 Z"/>')],
  ['Globos', '🎈', LAM('<ellipse cx="140" cy="100" rx="50" ry="62"/><ellipse cx="250" cy="90" rx="50" ry="62"/><ellipse cx="200" cy="150" rx="45" ry="56"/><path d="M135 162 l-6 10 h12 Z"/><path d="M245 152 l-6 10 h12 Z"/><path d="M200 206 l-6 10 h12 Z"/><path d="M135 172 Q170 230 200 285 M245 162 Q220 230 200 285 M200 216 V285"/>')],
  ['Barco', '⛵', LAM('<path d="M70 200 H330 L290 250 H110 Z"/><rect x="195" y="40" width="10" height="160"/><path d="M190 50 L100 185 H190 Z"/><path d="M210 60 L300 185 H210 Z"/><path d="M205 40 L250 25 L205 15 Z"/><path d="M20 265 Q60 250 100 265 Q140 280 180 265 Q220 250 260 265 Q300 280 340 265 Q370 255 390 262"/><circle cx="150" cy="225" r="8"/><circle cx="200" cy="225" r="8"/><circle cx="250" cy="225" r="8"/>')],
  ['Avión', '✈️', LAM('<path d="M40 150 Q40 125 80 125 H300 Q360 125 370 150 Q360 175 300 175 H80 Q40 175 40 150 Z"/><path d="M170 125 L230 50 H260 L230 125 Z"/><path d="M170 175 L230 250 H260 L230 175 Z"/><path d="M70 125 L50 80 H75 L105 125 Z"/><circle cx="300" cy="145" r="10"/><circle cx="265" cy="145" r="10"/><circle cx="230" cy="145" r="10"/><circle cx="195" cy="145" r="10"/>')],
  ['Tren', '🚂', LAM('<rect x="40" y="130" width="150" height="90"/><rect x="60" y="80" width="70" height="50"/><rect x="200" y="140" width="150" height="80"/><rect x="150" y="70" width="30" height="60"/><path d="M140 70 H190 L180 50 H150 Z"/><circle cx="80" cy="235" r="25"/><circle cx="150" cy="235" r="25"/><circle cx="240" cy="235" r="25"/><circle cx="310" cy="235" r="25"/><rect x="220" y="155" width="40" height="30"/><rect x="290" y="155" width="40" height="30"/><path d="M190 190 H200 M10 262 H390"/>')],
  ['Bicicleta', '🚲', LAM('<circle cx="100" cy="200" r="60"/><circle cx="300" cy="200" r="60"/><circle cx="100" cy="200" r="10"/><circle cx="300" cy="200" r="10"/><path d="M100 200 L170 120 H270 L300 200 M170 120 L200 200 L270 120 M200 200 H100"/><path d="M160 105 H200 M270 120 L260 85 H300"/>')],
  ['Castillo', '🏰', LAM('<rect x="100" y="120" width="200" height="160"/><path d="M100 120 V95 H125 V120 M150 120 V95 H175 V120 M225 120 V95 H250 V120 M275 120 V95 H300 V120"/><rect x="40" y="90" width="60" height="190"/><rect x="300" y="90" width="60" height="190"/><path d="M35 90 L70 30 L105 90 Z"/><path d="M295 90 L330 30 L365 90 Z"/><path d="M170 280 V210 Q200 170 230 210 V280 Z"/><rect x="130" y="150" width="30" height="35"/><rect x="240" y="150" width="30" height="35"/><path d="M70 30 V10 L95 18 L70 25"/><path d="M330 30 V10 L355 18 L330 25"/>')],
  ['Corona', '👑', LAM('<path d="M70 230 L60 90 L135 160 L200 70 L265 160 L340 90 L330 230 Z"/><rect x="70" y="230" width="260" height="35"/><circle cx="200" cy="180" r="20"/><circle cx="125" cy="195" r="14"/><circle cx="275" cy="195" r="14"/><circle cx="60" cy="88" r="10"/><circle cx="200" cy="66" r="10"/><circle cx="340" cy="88" r="10"/>')],
  ['Muñeco de nieve', '⛄', LAM('<circle cx="200" cy="215" r="65"/><circle cx="200" cy="115" r="45"/><rect x="165" y="40" width="70" height="40"/><rect x="150" y="78" width="100" height="10"/><circle cx="185" cy="108" r="6"/><circle cx="215" cy="108" r="6"/><path d="M200 120 L235 128 L200 132 Z"/><path d="M160 150 Q200 170 240 150 L245 165 Q200 185 155 165 Z"/><circle cx="200" cy="200" r="7"/><circle cx="200" cy="230" r="7"/><path d="M140 190 L85 150 M260 190 L315 150"/>')],
  ['Árbol de Navidad', '🎄', LAM('<path d="M200 30 L260 110 H230 L290 190 H255 L320 260 H80 L145 190 H110 L170 110 H140 Z"/><rect x="180" y="260" width="40" height="30"/><circle cx="185" cy="105" r="9"/><circle cx="230" cy="160" r="9"/><circle cx="160" cy="175" r="9"/><circle cx="250" cy="230" r="9"/><circle cx="140" cy="235" r="9"/><circle cx="200" cy="215" r="9"/><path d="M200 8 l6 13 l14 2 l-10 9 l3 14 l-13 -7 l-13 7 l3 -14 l-10 -9 l14 -2 Z"/>')],
  ['Calcetín navideño', '🧦', LAM('<rect x="140" y="30" width="110" height="40" rx="8"/><path d="M150 70 H240 V190 Q240 260 170 265 Q110 268 100 230 Q95 195 150 185 Z"/><path d="M150 120 H240 M150 160 H240"/><circle cx="195" cy="140" r="10"/>')],
  ['Bola de Navidad', '🔴', LAM('<circle cx="200" cy="170" r="100"/><rect x="180" y="55" width="40" height="22"/><path d="M200 55 Q185 25 200 15 Q215 25 200 55"/><path d="M105 140 Q200 110 295 140"/><path d="M103 195 Q200 225 297 195"/><path d="M150 168 l6 10 l-6 10 l-6 -10 Z M200 168 l6 10 l-6 10 l-6 -10 Z M250 168 l6 10 l-6 10 l-6 -10 Z"/>')],
  ['Reno', '🦌', LAM('<ellipse cx="230" cy="200" rx="85" ry="45"/><path d="M150 190 Q120 150 135 115 Q145 90 175 100 Q195 110 185 140 Q180 160 170 175"/><circle cx="140" cy="118" r="10"/><circle cx="160" cy="105" r="5"/><path d="M160 95 L150 55 L130 45 M150 55 L165 35 M175 95 L195 55 L215 45 M195 55 L180 35"/><rect x="165" y="235" width="16" height="45"/><rect x="200" y="238" width="16" height="42"/><rect x="250" y="238" width="16" height="42"/><rect x="285" y="232" width="16" height="45"/><path d="M315 190 Q335 180 330 165"/>')],
  ['Perro', '🐶', LAM('<ellipse cx="220" cy="210" rx="90" ry="50"/><circle cx="140" cy="130" r="55"/><path d="M95 105 Q70 150 90 175 Q110 160 105 120 Z"/><path d="M185 105 Q210 150 190 175 Q170 160 175 120 Z"/><circle cx="125" cy="125" r="8"/><circle cx="160" cy="125" r="8"/><ellipse cx="142" cy="150" rx="12" ry="9"/><path d="M142 160 Q130 175 120 168 M142 160 Q155 175 165 168"/><rect x="160" y="245" width="20" height="35"/><rect x="250" y="245" width="20" height="35"/><path d="M305 195 Q345 170 340 140"/>')],
  ['Conejo', '🐰', LAM('<ellipse cx="200" cy="210" rx="75" ry="65"/><circle cx="200" cy="120" r="50"/><ellipse cx="175" cy="45" rx="15" ry="45"/><ellipse cx="225" cy="45" rx="15" ry="45"/><circle cx="183" cy="112" r="7"/><circle cx="217" cy="112" r="7"/><path d="M193 130 H207 L200 138 Z"/><path d="M200 138 Q190 150 180 145 M200 138 Q210 150 220 145"/><circle cx="270" cy="230" r="18"/><ellipse cx="165" cy="270" rx="25" ry="12"/><ellipse cx="235" cy="270" rx="25" ry="12"/>')],
  ['Pájaro', '🐦', LAM('<ellipse cx="200" cy="160" rx="90" ry="65"/><circle cx="270" cy="110" r="40"/><path d="M305 105 L345 115 L305 125 Z"/><circle cx="280" cy="100" r="7"/><path d="M160 140 Q200 120 230 160 Q190 190 150 170 Z"/><path d="M115 150 L50 120 L70 170 L60 200 L120 180"/><path d="M180 222 V265 L165 275 M180 265 L195 275 M220 222 V265 L205 275 M220 265 L235 275"/>')],
  ['Búho', '🦉', LAM('<ellipse cx="200" cy="170" rx="95" ry="110"/><circle cx="160" cy="120" r="32"/><circle cx="240" cy="120" r="32"/><circle cx="160" cy="120" r="12"/><circle cx="240" cy="120" r="12"/><path d="M190 145 L200 165 L210 145 Z"/><path d="M110 75 L120 45 L150 75 M290 75 L280 45 L250 75"/><path d="M140 200 Q160 215 180 200 M180 225 Q200 240 220 225 M220 200 Q240 215 260 200"/><path d="M110 170 Q70 210 115 250 M290 170 Q330 210 285 250"/><path d="M170 280 l-10 12 M185 280 v14 M215 280 v14 M230 280 l10 12"/>')],
  ['Tortuga', '🐢', LAM('<path d="M90 200 Q100 90 200 85 Q300 90 310 200 Z"/><path d="M150 200 L170 140 H230 L250 200 M170 140 L150 100 M230 140 L250 100 M200 140 V88"/><rect x="80" y="200" width="240" height="20" rx="10"/><circle cx="345" cy="175" r="32"/><circle cx="352" cy="165" r="6"/><ellipse cx="120" cy="240" rx="20" ry="14"/><ellipse cx="280" cy="240" rx="20" ry="14"/><path d="M80 210 L55 220 L80 225"/>')],
  ['Caracol', '🐌', LAM('<path d="M70 250 H330 Q360 250 350 225 L300 225"/><circle cx="200" cy="160" r="80"/><path d="M200 160 m-50 0 a50 50 0 1 1 50 50 a30 30 0 1 1 -30 -30 a12 12 0 1 1 12 12"/><path d="M280 225 Q320 220 320 170 Q320 140 340 140 Q360 140 355 175 Q350 230 300 240"/><path d="M325 145 L315 105 M345 142 L355 105"/><circle cx="315" cy="100" r="7"/><circle cx="356" cy="100" r="7"/>')],
  ['Mariquita', '🐞', LAM('<ellipse cx="200" cy="165" rx="110" ry="95"/><path d="M200 70 V260"/><circle cx="200" cy="72" r="45"/><circle cx="185" cy="65" r="7"/><circle cx="215" cy="65" r="7"/><circle cx="145" cy="130" r="18"/><circle cx="255" cy="130" r="18"/><circle cx="135" cy="200" r="18"/><circle cx="265" cy="200" r="18"/><circle cx="175" cy="235" r="12"/><circle cx="225" cy="235" r="12"/><path d="M180 30 L165 5 M220 30 L235 5"/>')],
  ['Abeja', '🐝', LAM('<ellipse cx="200" cy="175" rx="100" ry="70"/><path d="M150 112 Q140 175 150 238 M200 105 V245 M250 112 Q260 175 250 238"/><circle cx="105" cy="160" r="40"/><circle cx="95" cy="150" r="7"/><path d="M95 175 Q105 185 115 175"/><ellipse cx="180" cy="80" rx="40" ry="30"/><ellipse cx="250" cy="80" rx="40" ry="30"/><path d="M300 175 L330 175"/><path d="M90 122 L75 90 M110 120 L118 85"/>')],
  ['Dinosaurio', '🦕', LAM('<path d="M60 230 Q60 150 160 150 Q230 150 260 120 Q270 60 300 40 Q340 30 345 60 Q340 80 315 80 Q300 120 300 180 Q300 230 250 235 Q310 240 380 225 Q330 260 250 255 L240 285 H215 L220 255 H140 L135 285 H110 L112 250 Q60 250 60 230 Z"/><circle cx="320" cy="55" r="6"/><path d="M150 150 L165 125 L180 150 M190 148 L205 122 L220 145 M228 138 L245 112 L255 128"/>')],
  ['Elefante', '🐘', LAM('<ellipse cx="220" cy="170" rx="110" ry="80"/><circle cx="120" cy="130" r="60"/><path d="M80 110 Q30 130 50 200 Q70 230 95 180 Q80 150 95 130"/><path d="M85 165 Q60 230 75 270 Q90 280 95 265 Q85 225 110 185"/><circle cx="125" cy="115" r="8"/><rect x="140" y="230" width="35" height="50"/><rect x="200" y="235" width="35" height="45"/><rect x="260" y="235" width="35" height="45"/><path d="M330 160 Q355 170 350 200"/>')],
  ['Pulpo', '🐙', LAM('<path d="M110 170 Q100 60 200 55 Q300 60 290 170 Z"/><circle cx="165" cy="125" r="14"/><circle cx="235" cy="125" r="14"/><path d="M180 150 Q200 165 220 150"/><path d="M110 170 Q90 230 60 240 Q90 250 130 200"/><path d="M140 175 Q130 250 105 275 Q150 270 165 185"/><path d="M180 178 Q185 260 175 285 Q210 270 205 180"/><path d="M220 178 Q235 260 245 285 Q270 260 240 178"/><path d="M260 175 Q290 250 310 270 Q320 240 280 172"/><path d="M290 170 Q320 220 345 230 Q330 200 300 160"/>')],
  ['Ballena', '🐳', LAM('<path d="M50 180 Q50 90 170 90 Q300 90 320 170 L370 130 L360 190 L380 240 L320 200 Q290 250 170 250 Q50 250 50 180 Z"/><circle cx="120" cy="150" r="10"/><path d="M80 200 Q170 225 280 195"/><path d="M160 90 Q150 50 130 45 M160 90 Q165 45 185 35 M160 90 Q175 60 200 55"/>')],
  ['Oso', '🐻', LAM('<ellipse cx="200" cy="215" rx="85" ry="70"/><circle cx="200" cy="110" r="60"/><circle cx="148" cy="60" r="22"/><circle cx="252" cy="60" r="22"/><circle cx="180" cy="100" r="8"/><circle cx="220" cy="100" r="8"/><ellipse cx="200" cy="130" rx="25" ry="18"/><ellipse cx="200" cy="122" rx="9" ry="6"/><ellipse cx="200" cy="220" rx="45" ry="40"/><ellipse cx="150" cy="275" rx="28" ry="14"/><ellipse cx="250" cy="275" rx="28" ry="14"/>')],
  ['Pato', '🦆', LAM('<path d="M70 190 Q60 260 200 260 Q320 260 330 190 Q300 205 240 190 Q260 140 230 105 Q200 75 160 95 Q130 115 150 165 Q100 170 70 190 Z"/><path d="M150 112 Q110 115 100 130 Q130 140 160 128"/><circle cx="185" cy="115" r="7"/><path d="M200 200 Q240 195 270 215 Q235 230 200 220 Z"/><path d="M20 275 Q100 260 200 275 Q300 290 380 272"/>')],
  ['Gallina', '🐔', LAM('<ellipse cx="200" cy="190" rx="100" ry="75"/><circle cx="130" cy="110" r="42"/><path d="M105 75 Q110 50 125 65 Q132 45 145 65 Q160 55 155 78"/><path d="M90 110 L65 120 L90 128 Z"/><path d="M98 135 Q95 155 108 150"/><circle cx="125" cy="105" r="7"/><path d="M190 170 Q240 150 270 190 Q230 215 190 200 Z"/><path d="M295 170 Q340 150 330 120 M300 190 Q350 190 355 160"/><path d="M180 262 V285 M220 262 V285"/>')],
  ['Cerdito', '🐷', LAM('<ellipse cx="210" cy="180" rx="115" ry="80"/><circle cx="120" cy="150" r="55"/><path d="M90 105 L85 70 L115 95 M140 98 L150 65 L160 100"/><ellipse cx="95" cy="165" rx="22" ry="17"/><circle cx="88" cy="165" r="4"/><circle cx="102" cy="165" r="4"/><circle cx="115" cy="135" r="7"/><circle cx="145" cy="135" r="7"/><rect x="140" y="245" width="25" height="35"/><rect x="190" y="250" width="25" height="30"/><rect x="250" y="250" width="25" height="30"/><rect x="290" y="240" width="25" height="40"/><path d="M325 170 q20 -10 15 10 q-5 15 15 10"/>')],
  ['Ratón', '🐭', LAM('<ellipse cx="220" cy="200" rx="100" ry="60"/><circle cx="130" cy="150" r="45"/><circle cx="105" cy="105" r="28"/><circle cx="160" cy="100" r="28"/><circle cx="120" cy="145" r="6"/><circle cx="150" cy="145" r="6"/><circle cx="92" cy="165" r="9"/><path d="M90 175 H55 M92 182 L58 195 M95 168 L60 155"/><path d="M318 200 Q370 200 360 150 Q355 120 330 125"/><ellipse cx="170" cy="258" rx="22" ry="10"/><ellipse cx="270" cy="258" rx="22" ry="10"/>')],
  ['Princesa', '👸', LAM('<circle cx="200" cy="85" r="45"/><path d="M165 45 L170 15 L190 35 L200 10 L210 35 L230 15 L235 45 Z"/><circle cx="185" cy="82" r="6"/><circle cx="215" cy="82" r="6"/><path d="M188 102 Q200 112 212 102"/><path d="M155 85 Q140 150 165 160 M245 85 Q260 150 235 160"/><path d="M180 130 H220 L230 180 H170 Z"/><path d="M170 180 H230 L300 285 H100 Z"/><path d="M180 140 L130 200 M220 140 L270 200"/><path d="M140 230 Q200 250 260 230"/>')],
  ['Hada', '🧚', LAM('<circle cx="200" cy="80" r="35"/><circle cx="188" cy="78" r="5"/><circle cx="212" cy="78" r="5"/><path d="M190 95 Q200 103 210 95"/><path d="M175 120 H225 L245 220 H155 Z"/><path d="M175 125 Q100 60 90 120 Q90 175 170 150 Z"/><path d="M225 125 Q300 60 310 120 Q310 175 230 150 Z"/><path d="M170 160 Q115 210 135 230 Q160 230 175 175 Z"/><path d="M230 160 Q285 210 265 230 Q240 230 225 175 Z"/><path d="M185 220 V280 M215 220 V280"/><path d="M240 150 L300 40"/><path d="M300 40 l5 11 l12 2 l-9 8 l2 12 l-10 -6 l-10 6 l2 -12 l-9 -8 l12 -2 Z"/>')],
  ['Camión', '🚚', LAM('<rect x="30" y="90" width="200" height="130"/><path d="M230 130 H310 L360 180 V220 H230 Z"/><path d="M245 145 H300 L335 180 H245 Z"/><circle cx="90" cy="230" r="30"/><circle cx="90" cy="230" r="11"/><circle cx="300" cy="230" r="30"/><circle cx="300" cy="230" r="11"/><path d="M60 120 H200 M60 150 H200 M60 180 H200"/><path d="M10 262 H390"/>')],
  ['Casa del árbol', '🛖', LAM('<rect x="180" y="190" width="40" height="95"/><circle cx="200" cy="120" r="95"/><rect x="140" y="110" width="120" height="80"/><path d="M130 112 L200 60 L270 112 Z"/><rect x="185" y="140" width="30" height="50"/><rect x="150" y="125" width="25" height="25"/><path d="M230 190 L250 285 M240 210 H252 M243 235 H256 M247 260 H260"/><path d="M40 285 H360"/>')],
  ['Cohete espacial y planeta', '🪐', LAM('<circle cx="120" cy="170" r="70"/><ellipse cx="120" cy="170" rx="120" ry="25"/><circle cx="100" cy="150" r="12"/><circle cx="145" cy="195" r="8"/><path d="M300 40 Q330 70 328 140 H272 Q270 70 300 40 Z"/><circle cx="300" cy="90" r="14"/><path d="M272 115 L250 160 L272 150 Z M328 115 L350 160 L328 150 Z"/><path d="M282 140 Q300 200 318 140 Z"/><circle cx="360" cy="250" r="8"/><circle cx="230" cy="40" r="6"/><circle cx="40" cy="40" r="7"/>')],
  ['Mar y peces', '🐠', LAM('<path d="M10 60 Q60 40 110 60 Q160 80 210 60 Q260 40 310 60 Q350 75 390 60"/><path d="M60 140 Q100 105 140 140 Q100 175 60 140 Z"/><path d="M140 140 L165 120 V160 Z"/><circle cx="80" cy="135" r="5"/><path d="M230 200 Q280 160 330 200 Q280 240 230 200 Z"/><path d="M330 200 L360 175 V225 Z"/><circle cx="255" cy="195" r="5"/><path d="M40 290 Q50 230 70 290 M80 290 Q95 220 105 290 M300 290 Q310 240 325 290"/><circle cx="200" cy="120" r="8"/><circle cx="215" cy="95" r="5"/><path d="M150 270 Q200 230 250 270 Z"/>')]
];
const CZ = { color: '#E0442B', grosor: 14, herr: 'cubo', pasos: [], lam: 0 };
const CZ_COL = ['#E0442B', '#FF7A59', '#FFC23D', '#FFE36E', '#3FA556', '#8BD17C', '#4D8DF7', '#7FD3F7', '#7C5CFF', '#E85D9A', '#FFB3D1', '#8B5A2B', '#2A2150', '#9E9E9E', '#FFFFFF'];
function abrirColorear(i) {
  const p0 = document.querySelector('.pizarra'); if (p0) p0.remove();
  sonido('burbuja'); avaAhora('Pizarra', 'coloreando');
  const div = document.createElement('div'); div.className = 'pizarra colorear';
  if (i === undefined) {
    div.innerHTML = `<div class="barra-p"><b style="font-size:24px;flex:1">🎨 ¿Qué quieres colorear?</b><button class="pbtn" onclick="pCerrar()">Salir</button></div><div class="mus-zona"><div class="lam-grid">${LAMINAS.map((l, k) => `<button class="lam-c" onclick="abrirColorear(${k})"><span class="lam-img">${l[2]}</span><b>${l[1]} ${esc(l[0])}</b></button>`).join('')}</div></div>`;
    document.body.appendChild(div); hablar('¿Qué dibujo quieres colorear?'); return;
  }
  CZ.lam = i; CZ.herr = 'cubo';
  div.innerHTML = `<div class="barra-p cz-barra"><button class="pbtn" onclick="abrirColorear()">‹ Dibujos</button><button class="czh on" data-h="cubo" onclick="czHerr(this)">🪣 Rellenar</button><button class="czh" data-h="pincel" onclick="czHerr(this)">🖌️ Pincel</button><button class="czh" data-h="goma" onclick="czHerr(this)">🧽 Goma</button><span class="cz-gros">${[6, 14, 28].map((g) => `<button class="czg${g === CZ.grosor ? ' on' : ''}" data-g="${g}" onclick="czGros(this)"><i style="width:${g * .7 + 4}px;height:${g * .7 + 4}px"></i></button>`).join('')}</span><button class="pbtn" onclick="czDeshacer()">↩️</button><button class="pbtn verde" onclick="czGuardar()">Guardar</button><button class="pbtn" onclick="pCerrar()">Salir</button></div>
  <div class="cz-pal"><button class="cz-rueda" id="cz-act" style="background:${CZ.color}" onclick="czRueda()" aria-label="Rueda de colores">🎨</button>${CZ_COL.map((c) => `<button class="cz-c${c === CZ.color ? ' on' : ''}" style="background:${c}" data-c="${c}" onclick="czColor(this.dataset.c)"></button>`).join('')}</div>
  <div class="cz-hoja" id="cz-hoja"><canvas id="cz"></canvas><canvas id="cz-l"></canvas></div>`;
  document.body.appendChild(div);
  const hoja = $('cz-hoja'), r = hoja.getBoundingClientRect(), k = Math.min(1.5, window.devicePixelRatio || 1);
  const W = Math.round(r.width * k), H = Math.round(r.height * k), cv = $('cz'), cl = $('cz-l');
  [cv, cl].forEach((c) => { c.width = W; c.height = H; });
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  /* 3.45 · Las rayas se dibujan directamente (sin cargar imagen), así el cubo funciona en cualquier tablet */
  czRayas(cl, LAMINAS[i][2]); CZ.muro = cl.getContext('2d').getImageData(0, 0, W, H).data;
  CZ.pasos = [ctx.getImageData(0, 0, W, H)]; CZ.k = k;
  let pinta = false, ult = null;
  const pos = (e) => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * k, y: (e.clientY - b.top) * k }; };
  cv.addEventListener('pointerdown', (e) => {
    const p = pos(e); cv.setPointerCapture(e.pointerId);
    if (CZ.herr === 'cubo') { czRellenar(Math.round(p.x), Math.round(p.y)); return; }
    pinta = true; ult = p; czTrazo(ult, p);
  });
  cv.addEventListener('pointermove', (e) => { if (!pinta) return; const p = pos(e); czTrazo(ult, p); ult = p; });
  const fin = () => { if (pinta) { pinta = false; czPaso(); } };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
  hablar(al(['¡A colorear! Elige un color y toca dentro del dibujo.', '¡Qué bonito va a quedar! Toca un color y luego el dibujo.']));
}
function czRayas(cl, svg) {
  const W = cl.width, H = cl.height, c = cl.getContext('2d'), s = Math.min(W / 400, H / 300) * .94;
  c.clearRect(0, 0, W, H); c.save(); c.translate((W - 400 * s) / 2, (H - 300 * s) / 2); c.scale(s, s);
  c.strokeStyle = '#1d1a2b'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml'), n = (e, a) => parseFloat(e.getAttribute(a)) || 0;
  doc.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon').forEach((e) => {
    let p; const t = e.tagName.toLowerCase();
    if (t === 'path') p = new Path2D(e.getAttribute('d'));
    else { p = new Path2D();
      if (t === 'rect') p.rect(n(e, 'x'), n(e, 'y'), n(e, 'width'), n(e, 'height'));
      else if (t === 'circle') p.arc(n(e, 'cx'), n(e, 'cy'), n(e, 'r'), 0, Math.PI * 2);
      else if (t === 'ellipse') p.ellipse(n(e, 'cx'), n(e, 'cy'), n(e, 'rx'), n(e, 'ry'), 0, 0, Math.PI * 2);
      else if (t === 'line') { p.moveTo(n(e, 'x1'), n(e, 'y1')); p.lineTo(n(e, 'x2'), n(e, 'y2')); }
      else { const v = (e.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number); for (let k = 0; k + 1 < v.length; k += 2) k ? p.lineTo(v[k], v[k + 1]) : p.moveTo(v[k], v[k + 1]); if (t === 'polygon') p.closePath(); }
    }
    c.stroke(p);
  });
  c.restore();
}
function czPaso() { const cv = $('cz'); CZ.pasos.push(cv.getContext('2d').getImageData(0, 0, cv.width, cv.height)); if (CZ.pasos.length > 12) CZ.pasos.splice(1, 1); }
function czTrazo(a, b) { const ctx = $('cz').getContext('2d'); ctx.strokeStyle = CZ.herr === 'goma' ? '#fff' : CZ.color; ctx.lineWidth = CZ.grosor * CZ.k * (CZ.herr === 'goma' ? 1.6 : 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x + .01, b.y + .01); ctx.stroke(); }
function czHex(c) { const m = /^#?([0-9a-f]{6})$/i.exec(c); const n = parseInt(m ? m[1] : 'ffffff', 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
/* Rellenar: pinta la zona tocada hasta las rayas del dibujo */
function czRellenar(x, y) {
  const cv = $('cz'), W = cv.width, H = cv.height, ctx = cv.getContext('2d'), muro = CZ.muro;
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  if (!muro) return;
  const im = ctx.getImageData(0, 0, W, H), d = im.data, i0 = (y * W + x) * 4;
  if (muro && muro[i0 + 3] > 90) return;
  const [r0, g0, b0] = [d[i0], d[i0 + 1], d[i0 + 2]], [r, g, b] = czHex(CZ.color);
  if (Math.abs(r0 - r) + Math.abs(g0 - g) + Math.abs(b0 - b) < 6) return;
  const igual = (i) => (!muro || muro[i + 3] <= 90) && Math.abs(d[i] - r0) + Math.abs(d[i + 1] - g0) + Math.abs(d[i + 2] - b0) < 60;
  const hecho = new Uint8Array(W * H), pila = [[x, y]];
  while (pila.length) {
    let [px, py] = pila.pop(); let i = py * W + px;
    while (px >= 0 && !hecho[i] && igual(i * 4)) { px--; i--; } px++; i++;
    let arriba = false, abajo = false;
    while (px < W && !hecho[i] && igual(i * 4)) {
      hecho[i] = 1; const q = i * 4; d[q] = r; d[q + 1] = g; d[q + 2] = b; d[q + 3] = 255;
      if (py > 0) { const u = i - W; if (!hecho[u] && igual(u * 4)) { if (!arriba) { pila.push([px, py - 1]); arriba = true; } } else arriba = false; }
      if (py < H - 1) { const v = i + W; if (!hecho[v] && igual(v * 4)) { if (!abajo) { pila.push([px, py + 1]); abajo = true; } } else abajo = false; }
      px++; i++;
    }
  }
  /* Tapa el filito blanco que queda pegado a las rayas */
  for (let yy = 1; yy < H - 1; yy++) for (let xx = 1; xx < W - 1; xx++) { const i = yy * W + xx; if (hecho[i] || !muro || muro[i * 4 + 3] < 20) continue; if (hecho[i - 1] || hecho[i + 1] || hecho[i - W] || hecho[i + W]) { const q = i * 4; d[q] = r; d[q + 1] = g; d[q + 2] = b; } }
  ctx.putImageData(im, 0, 0); czPaso(); sonido('pop');
}
function czHerr(b) { CZ.herr = b.dataset.h; document.querySelectorAll('.czh').forEach((x) => x.classList.toggle('on', x === b)); sonido('pop'); }
function czGros(b) { CZ.grosor = +b.dataset.g; document.querySelectorAll('.czg').forEach((x) => x.classList.toggle('on', x === b)); if (CZ.herr === 'cubo') czHerr(document.querySelector('.czh[data-h="pincel"]')); }
function czColor(c) { CZ.color = c; const a = $('cz-act'); if (a) a.style.background = c; document.querySelectorAll('.cz-c').forEach((x) => x.classList.toggle('on', x.dataset.c === c)); if (CZ.herr === 'goma') czHerr(document.querySelector('.czh[data-h="cubo"]')); sonido('pop'); }
function czDeshacer() { if (CZ.pasos.length > 1) { CZ.pasos.pop(); $('cz').getContext('2d').putImageData(CZ.pasos[CZ.pasos.length - 1], 0, 0); sonido('burbuja'); } }
/* Rueda de colores: toca el color que quieras y elige si más claro o más oscuro */
function czRueda() {
  const c = document.createElement('div'); c.className = 'magia-capa'; c.id = 'cz-rd';
  c.innerHTML = `<div class="magia-tarj cz-rd"><h2>Elige tu color</h2><canvas id="cz-w" width="280" height="280"></canvas><label class="cz-luz">🌙<input type="range" id="cz-v" min="15" max="100" value="100">☀️</label><div class="cz-prev" id="cz-p"></div><div class="magia-resp"><button class="magia-ver" onclick="czColor(document.getElementById('cz-p').dataset.c||CZ.color);document.getElementById('cz-rd').remove()">¡Este!</button></div></div>`;
  document.body.appendChild(c);
  const cv = $('cz-w'), ctx = cv.getContext('2d'), R = 140;
  const pinta = (v) => { const im = ctx.createImageData(280, 280); for (let y = 0; y < 280; y++) for (let x = 0; x < 280; x++) { const dx = x - R, dy = y - R, d = Math.sqrt(dx * dx + dy * dy); if (d > R) continue; const h = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, sat = d / R; const [r, g, b] = hsv(h, sat, v / 100); const q = (y * 280 + x) * 4; im.data[q] = r; im.data[q + 1] = g; im.data[q + 2] = b; im.data[q + 3] = 255; } ctx.putImageData(im, 0, 0); };
  let sel = null; const v = $('cz-v');
  const elegir = (x, y) => { const dx = x - R, dy = y - R, d = Math.min(R, Math.sqrt(dx * dx + dy * dy)); sel = [(Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, d / R]; mostrar(); };
  const mostrar = () => { if (!sel) return; const [r, g, b] = hsv(sel[0], sel[1], v.value / 100), hx = '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join(''); const p = $('cz-p'); p.style.background = hx; p.dataset.c = hx; };
  pinta(100); v.oninput = () => { pinta(v.value); mostrar(); };
  cv.addEventListener('pointerdown', (e) => { const b = cv.getBoundingClientRect(); elegir((e.clientX - b.left) * 280 / b.width, (e.clientY - b.top) * 280 / b.height); sonido('pop'); });
  cv.addEventListener('pointermove', (e) => { if (!e.buttons && e.pointerType === 'mouse') return; const b = cv.getBoundingClientRect(); elegir((e.clientX - b.left) * 280 / b.width, (e.clientY - b.top) * 280 / b.height); });
}
function hsv(h, s, v) { const f = (n) => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255); }; return [f(5), f(3), f(1)]; }
function czGuardar() {
  const cv = $('cz'), cl = $('cz-l'), max = 1000, k = Math.min(1, max / Math.max(cv.width, cv.height));
  const c2 = document.createElement('canvas'); c2.width = Math.round(cv.width * k); c2.height = Math.round(cv.height * k);
  const x = c2.getContext('2d'); x.drawImage(cv, 0, 0, c2.width, c2.height); x.drawImage(cl, 0, 0, c2.width, c2.height);
  sonido('premio'); confeti(); hablar('¡Qué bonito lo has coloreado! Se lo guardo a papá y a mamá.');
  call('dibujo', { data: c2.toDataURL('image/jpeg', .85) }, (r) => { S.d = r; toast('¡Dibujo guardado!'); });
}

/* ===================== 3.43 · LA HELADERÍA DE LUMI: colores, contar, leer y sumar ===================== */
const SABORES = [['fresa', '#FF8FB1', 'de fresa'], ['chocolate', '#7B4A2E', 'de chocolate'], ['vainilla', '#FFF1C9', 'de vainilla'], ['menta', '#9FE3C1', 'de menta'], ['limon', '#FFE86B', 'de limón'], ['mora', '#9C6BD3', 'de mora']];
const TOPPINGS = [['nada', '', 'sin nada'], ['cereza', '🍒', 'con una cereza'], ['chispas', '✨', 'con chispas de colores'], ['sirope', '🍫', 'con sirope de chocolate']];
const CLIENTES = ['🐻', '🐰', '🦊', '🐼', '🐸', '🐱', '🐶', '🦁', '🐷', '🐨', '🐯', '🐵'];
function jHeladeria(nivel) {
  const j = S.juego && S.juego.tipo === 'helados' ? S.juego : { tipo: 'helados', nivel: nivel || 1, bien: 0, total: 0 };
  if (nivel) j.nivel = nivel;
  S.juego = j;
  const nB = j.nivel === 1 ? rnd(1, 2) : rnd(2, 3);
  j.pedido = { base: al(['cono', 'tarrina']), bolas: Array.from({ length: nB }, () => SABORES[rnd(0, j.nivel === 1 ? 3 : 5)][0]), top: TOPPINGS[rnd(0, 3)][0], cliente: al(CLIENTES) };
  j.hecho = { base: '', bolas: [], top: 'nada' };
  if (j.nivel >= 3) j.pedido.precio = j.pedido.bolas.length + (j.pedido.top !== 'nada' ? 1 : 0) + (j.pedido.base === 'cono' ? 1 : 0);
  pintaHeladeria(); hablar(frasePedido(j.pedido, true));
}
function frasePedido(p, conHola) {
  const cuenta = {}; p.bolas.forEach((b) => { cuenta[b] = (cuenta[b] || 0) + 1; });
  const partes = Object.keys(cuenta).map((b) => (cuenta[b] === 1 ? 'una bola' : cuenta[b] === 2 ? 'dos bolas' : 'tres bolas') + ' ' + SABORES.find((s) => s[0] === b)[2]);
  const lista = partes.length > 1 ? partes.slice(0, -1).join(', ') + ' y ' + partes[partes.length - 1] : partes[0];
  return (conHola ? al(['¡Hola! Quiero ', '¡Buenas! Me pones ', '¡Hola, heladera! Quiero ']) : '') + (p.base === 'cono' ? 'un cono' : 'una tarrina') + ' con ' + lista + ', ' + TOPPINGS.find((t) => t[0] === p.top)[2] + '.';
}
function svgHelado(h, peq) {
  const W = 160, cx = 80; let s = '';
  const n = h.bolas.length, baseY = h.base === 'tarrina' ? 150 : 140;
  h.bolas.forEach((b, i) => { const col = SABORES.find((x) => x[0] === b)[1], y = baseY - 18 - i * 34; s += `<circle cx="${cx}" cy="${y}" r="30" fill="${col}" stroke="#5a4636" stroke-width="2.5"/><circle cx="${cx - 10}" cy="${y - 10}" r="7" fill="#fff" opacity=".45"/>`; });
  const topY = baseY - 18 - (n - 1) * 34 - 28;
  if (n && h.top === 'sirope') s += `<path d="M${cx - 26} ${topY + 14} Q${cx - 18} ${topY + 34} ${cx - 10} ${topY + 16} Q${cx} ${topY + 40} ${cx + 10} ${topY + 16} Q${cx + 18} ${topY + 32} ${cx + 26} ${topY + 14} Q${cx} ${topY - 6} ${cx - 26} ${topY + 14} Z" fill="#5b3420"/>`;
  if (n && h.top === 'chispas') ['#E0442B', '#4D8DF7', '#FFC23D', '#3FA556', '#E85D9A', '#7C5CFF'].forEach((c, k) => { s += `<rect x="${cx - 20 + k * 7}" y="${topY + 8 + (k % 2) * 8}" width="7" height="3" rx="1.5" fill="${c}" transform="rotate(${k * 37} ${cx - 17 + k * 7} ${topY + 10})"/>`; });
  if (n && h.top === 'cereza') s += `<path d="M${cx} ${topY - 2} Q${cx + 6} ${topY - 22} ${cx + 18} ${topY - 26}" stroke="#3a7a2a" stroke-width="3" fill="none"/><circle cx="${cx}" cy="${topY + 2}" r="10" fill="#D7263D" stroke="#7a1020" stroke-width="2"/>`;
  if (h.base === 'cono') s += `<path d="M${cx - 30} ${baseY - 8} L${cx} 230 L${cx + 30} ${baseY - 8} Z" fill="#E9B46A" stroke="#9a6a2a" stroke-width="2.5"/><path d="M${cx - 22} ${baseY + 8} L${cx + 14} ${baseY + 58} M${cx + 22} ${baseY + 8} L${cx - 14} ${baseY + 58} M${cx - 26} ${baseY + 2} L${cx + 26} ${baseY + 2}" stroke="#b98440" stroke-width="2"/>`;
  if (h.base === 'tarrina') s += `<path d="M${cx - 44} ${baseY - 6} H${cx + 44} L${cx + 34} 225 H${cx - 34} Z" fill="#7FD3F7" stroke="#2b6f8f" stroke-width="2.5"/><path d="M${cx - 40} ${baseY + 12} H${cx + 40}" stroke="#fff" stroke-width="4" opacity=".7"/>`;
  if (!h.base && !n) s += `<text x="${cx}" y="130" text-anchor="middle" font-size="16" fill="#8E86B5">Elige cono o tarrina</text>`;
  return `<svg viewBox="0 0 ${W} 240" class="${peq ? 'hel-peq' : 'hel-svg'}">${s}</svg>`;
}
function pintaHeladeria() {
  const j = S.juego, p = j.pedido, div = document.querySelector('.juegos'); if (!div) return;
  const verPedido = j.nivel === 1 ? svgHelado(p, true) : `<p class="hel-txt">${esc(frasePedido(p, false))}</p>`;
  div.innerHTML = cabeceraJuego('🍦 Heladería de Lumi', `nivel ${j.nivel} · ${j.bien} 😋`) + `<div class="hel-zona">
  <div class="hel-cliente"><span class="hel-cara">${p.cliente}</span><div class="hel-bocadillo">${verPedido}<button class="mini gris" onclick="hablar(frasePedido(S.juego.pedido,true))">🔊 Otra vez</button></div></div>
  <div class="hel-mostrador"><div class="hel-hecho" id="hel-hecho">${svgHelado(j.hecho)}</div>
  <div class="hel-btns"><div class="hel-fila">${[['cono', '🍦 Cono'], ['tarrina', '🥣 Tarrina']].map((b) => `<button class="hel-b${j.hecho.base === b[0] ? ' on' : ''}" onclick="helBase('${b[0]}')">${b[1]}</button>`).join('')}</div>
  <div class="hel-fila">${SABORES.slice(0, j.nivel === 1 ? 4 : 6).map((s) => `<button class="hel-sab" style="background:${s[1]}" onclick="helBola('${s[0]}')" aria-label="${s[2]}"><span>${s[0] === 'limon' ? 'limón' : s[0]}</span></button>`).join('')}</div>
  <div class="hel-fila">${TOPPINGS.map((t) => `<button class="hel-b${j.hecho.top === t[0] ? ' on' : ''}" onclick="helTop('${t[0]}')">${t[1] || '🚫'} ${t[0] === 'nada' ? 'Nada' : t[0] === 'cereza' ? 'Cereza' : t[0] === 'chispas' ? 'Chispas' : 'Sirope'}</button>`).join('')}</div>
  <div class="hel-fila"><button class="hel-b" onclick="jCocinaElegir()">↩️ Cambiar de cocina</button><button class="hel-b" onclick="helQuitar()">↩️ Quitar</button><button class="hel-b hel-servir" onclick="helServir()">¡Servir! 🛎️</button></div></div></div></div>`;
}
function helBase(b) { S.juego.hecho.base = b; sonido('pop'); pintaHeladeria(); }
function helBola(b) { const h = S.juego.hecho; if (!h.base) { hablar('Primero elige: ¿cono o tarrina?'); return; } if (h.bolas.length >= 3) { hablar('¡Uy! Más de tres bolas se caen.'); return; } h.bolas.push(b); sonido('burbuja'); pintaHeladeria(); }
function helTop(t) { S.juego.hecho.top = t; sonido('pop'); pintaHeladeria(); }
function helQuitar() { const h = S.juego.hecho; if (h.top !== 'nada') h.top = 'nada'; else if (h.bolas.length) h.bolas.pop(); else h.base = ''; sonido('burbuja'); pintaHeladeria(); }
function helServir() {
  const j = S.juego, p = j.pedido, h = j.hecho;
  const ord = (l) => l.slice().sort().join(',');
  let fallo = '';
  if (h.base !== p.base) fallo = p.base === 'cono' ? '¡Yo quería un cono!' : '¡Yo quería una tarrina!';
  else if (h.bolas.length !== p.bolas.length) fallo = `¡Yo quería ${p.bolas.length === 1 ? 'una bola' : p.bolas.length === 2 ? 'dos bolas' : 'tres bolas'}! Cuéntalas otra vez.`;
  else if (ord(h.bolas) !== ord(p.bolas)) fallo = '¡Uy, algún sabor no es el que pedí! Mira bien los colores.';
  else if (h.top !== p.top) fallo = p.top === 'nada' ? '¡Lo quería sin nada encima!' : '¡Me falta lo de encima! ' + TOPPINGS.find((t) => t[0] === p.top)[2] + '.';
  if (fallo) { sonido('error'); hablar(fallo); return; }
  if (j.nivel >= 3 && !j.pagado) { helCobrar(); return; }
  j.bien++; j.total++; j.pagado = false; sonido('premio'); confeti(20);
  hablar(al(['¡Mmm, qué rico! ¡Gracias!', '¡Está buenísimo! ¡Eres la mejor heladera!', '¡Justo lo que quería!']));
  if (j.bien % 4 === 0 && j.nivel < 3) { setTimeout(() => { hablar('¡Subes de nivel! Ahora los pedidos son más difíciles.'); jHeladeria(j.nivel + 1); }, 2200); return; }
  setTimeout(() => { if (S.juego === j) jHeladeria(); }, 2200);
}
/* Nivel 3: cobrar. Cada bola 1 €, el cono 1 €, lo de encima 1 € */
function helCobrar() {
  const j = S.juego, p = j.pedido, ok = p.precio, ops = mezcla([...new Set([ok, ok + 1, Math.max(1, ok - 1), ok + 2])].slice(0, 3));
  const div = document.querySelector('.hel-btns'); if (!div) return;
  div.innerHTML = `<p class="hel-txt">¿Cuánto cuesta? 🍨 Cada bola 1 €${p.base === 'cono' ? ', el cono 1 €' : ', la tarrina gratis'}${p.top !== 'nada' ? ', lo de encima 1 €' : ''}.</p><div class="hel-fila">${ops.map((n) => `<button class="hel-b hel-euro" onclick="helPaga(${n})">${n} €</button>`).join('')}</div>`;
  hablar('¿Cuánto cuesta? Cuenta: cada bola un euro' + (p.base === 'cono' ? ', el cono un euro' : '') + (p.top !== 'nada' ? ' y lo de encima otro euro' : '') + '.');
}
function helPaga(n) { const j = S.juego; if (n !== j.pedido.precio) { sonido('error'); hablar('Mmm, cuenta otra vez con los dedos.'); return; } j.pagado = true; sonido('coin'); helServir(); }

/* ===================== 3.44 · COCINA DE LUMI: heladería, pizzería y pastelería (colores, contar, leer y sumar) ===================== */
const RECETAS_C = {
  pizza: { nombre: '🍕 Pizzería de Lumi', que: 'una pizza',
    pasos: [{ k: 'masa', t: 'uno', ops: [['fina', 'Masa fina', '#F3D08A'], ['gorda', 'Masa gorda', '#E2A955']] },
      { k: 'salsa', t: 'uno', ops: [['tomate', 'Tomate', '#D9412B'], ['nata', 'Nata', '#FFF4D2']] },
      { k: 'ing', t: 'varios', max: 4, ops: [['queso', 'Queso', '#FFD54A'], ['jamon', 'Jamón', '#F48FB1'], ['champi', 'Champiñón', '#A1887F'], ['aceituna', 'Aceitunas', '#3E3E3E'], ['pimiento', 'Pimiento', '#43A047'], ['pina', 'Piña', '#FFE03A'], ['maiz', 'Maíz', '#F9A825']] }],
    frase: (p) => `una pizza de ${p.masa === 'fina' ? 'masa fina' : 'masa gorda'}, con salsa de ${p.salsa}, con ${listaY(p.ing.map((x) => RECETAS_C.pizza.pasos[2].ops.find((o) => o[0] === x)[1].toLowerCase()))}`,
    precio: (p) => 2 + p.ing.length, precioTxt: 'La pizza 2 €, y cada ingrediente 1 €' },
  pastel: { nombre: '🎂 Pastelería de Lumi', que: 'una tarta',
    pasos: [{ k: 'bizcocho', t: 'uno', ops: [['chocolate', 'Chocolate', '#7B4A2E'], ['vainilla', 'Vainilla', '#F6E3A8'], ['fresa', 'Fresa', '#F7A1B9']] },
      { k: 'crema', t: 'uno', ops: [['rosa', 'Crema rosa', '#FF9EC4'], ['blanca', 'Crema blanca', '#FFFFFF'], ['azul', 'Crema azul', '#8FD3FF'], ['marron', 'Crema de chocolate', '#8A5434']] },
      { k: 'deco', t: 'uno', ops: [['corazones', '❤️ Corazones', '#E0442B'], ['estrellas', '⭐ Estrellas', '#FFC23D'], ['chispas', '✨ Chispas', '#7C5CFF'], ['fresas', '🍓 Fresas', '#D7263D']] },
      { k: 'velas', t: 'contar', min: 1, max: 7 }],
    frase: (p) => `una tarta de ${p.bizcocho}, con ${RECETAS_C.pastel.pasos[1].ops.find((o) => o[0] === p.crema)[1].toLowerCase()}, decorada con ${p.deco} y con ${p.velas} ${p.velas === 1 ? 'vela' : 'velas'}`,
    precio: (p) => 3 + p.velas, precioTxt: 'La tarta 3 €, y cada vela 1 €' }
};
function listaY(l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : (l[0] || 'nada'); }
function jCocinaElegir() {
  S.juego = { tipo: 'cocina-elegir' };
  const div = document.querySelector('.juegos');
  div.innerHTML = cabeceraJuego('👩‍🍳 Cocina de Lumi') + `<div class="mus-zona"><div class="es-lumi baila">${lumiImg(120, 'celebra')}</div><h2>¿Qué quieres cocinar hoy?</h2><div class="mus-grid"><button class="mus-btn" style="background:#FF8FB1" onclick="jHeladeria(1)"><span>🍦</span>Helados</button><button class="mus-btn" style="background:#E0442B" onclick="jCocina('pizza',1)"><span>🍕</span>Pizzas</button><button class="mus-btn" style="background:#7C5CFF" onclick="jCocina('pastel',1)"><span>🎂</span>Tartas</button></div></div>`;
  hablar('¿Qué quieres cocinar hoy? ¿Helados, pizzas o tartas?');
}
function jCocina(rec, nivel) {
  const R = RECETAS_C[rec];
  const j = S.juego && S.juego.tipo === 'cocina' && S.juego.rec === rec ? S.juego : { tipo: 'cocina', rec, nivel: nivel || 1, bien: 0 };
  if (nivel) j.nivel = nivel; S.juego = j; j.pagado = false;
  const p = { cliente: al(CLIENTES) }, h = {};
  R.pasos.forEach((ps) => {
    if (ps.t === 'uno') { p[ps.k] = al(ps.ops)[0]; h[ps.k] = ''; }
    if (ps.t === 'varios') { const n = j.nivel === 1 ? rnd(1, 2) : j.nivel === 2 ? rnd(2, 3) : rnd(2, 4); p[ps.k] = mezcla(ps.ops.map((o) => o[0])).slice(0, n); h[ps.k] = []; }
    if (ps.t === 'contar') { p[ps.k] = rnd(ps.min, j.nivel === 1 ? 4 : ps.max); h[ps.k] = 0; }
  });
  j.pedido = p; j.hecho = h; pintaCocina();
  hablar(al(['¡Hola! Quiero ', '¡Buenas! Me preparas ', '¡Hola, cocinera! Quiero ']) + R.frase(p) + '.');
}
function svgPizza(h, peq) {
  const R = RECETAS_C.pizza, cx = 120, cy = 120, col = (k, v) => ((R.pasos.find((x) => x.k === k).ops.find((o) => o[0] === v)) || [])[2];
  let s = h.masa ? `<circle cx="${cx}" cy="${cy}" r="${h.masa === 'gorda' ? 112 : 106}" fill="${col('masa', h.masa)}" stroke="#a9742f" stroke-width="3"/>` : `<circle cx="${cx}" cy="${cy}" r="106" fill="#f3f0ea" stroke="#ccc" stroke-dasharray="8 6" stroke-width="3"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="15" fill="#8E86B5">Elige la masa</text>`;
  if (h.masa && h.salsa) s += `<circle cx="${cx}" cy="${cy}" r="${h.masa === 'gorda' ? 92 : 94}" fill="${col('salsa', h.salsa)}"/>`;
  const sitios = [[0, -55], [48, -25], [40, 40], [-15, 60], [-55, 15], [-38, -42], [10, 5], [62, 12], [-62, -10], [20, -70]];
  (h.ing || []).forEach((g, gi) => sitios.slice(0, 7).forEach(([dx, dy], k) => {
    const x = cx + dx + ((gi * 13 + k * 7) % 17) - 8, y = cy + dy + ((gi * 11 + k * 5) % 15) - 7;
    if (g === 'queso') s += `<circle cx="${x}" cy="${y}" r="11" fill="#FFD54A" opacity=".95"/>`;
    if (g === 'jamon') s += `<rect x="${x - 9}" y="${y - 8}" width="18" height="16" rx="5" fill="#F48FB1" stroke="#c9507a"/>`;
    if (g === 'champi') s += `<path d="M${x - 9} ${y} A9 9 0 0 1 ${x + 9} ${y} Z" fill="#A1887F" stroke="#6d4c41"/><rect x="${x - 3}" y="${y}" width="6" height="7" fill="#EFEBE9" stroke="#6d4c41"/>`;
    if (g === 'aceituna') s += `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#2b2b2b" stroke-width="5"/>`;
    if (g === 'pimiento') s += `<path d="M${x - 10} ${y + 4} Q${x} ${y - 10} ${x + 10} ${y + 4}" fill="none" stroke="#43A047" stroke-width="5" stroke-linecap="round"/>`;
    if (g === 'pina') s += `<path d="M${x} ${y - 9} L${x + 9} ${y + 7} L${x - 9} ${y + 7} Z" fill="#FFE03A" stroke="#c9a400"/>`;
    if (g === 'maiz') s += `<circle cx="${x - 4}" cy="${y}" r="4" fill="#F9A825"/><circle cx="${x + 4}" cy="${y + 3}" r="4" fill="#F9A825"/>`;
  }));
  return `<svg viewBox="0 0 240 240" class="${peq ? 'coc-peq' : 'coc-svg'}">${s}</svg>`;
}
function svgTarta(h, peq) {
  const R = RECETAS_C.pastel, col = (k, v) => ((R.pasos.find((x) => x.k === k).ops.find((o) => o[0] === v)) || [])[2];
  let s = '<ellipse cx="120" cy="215" rx="105" ry="16" fill="#E9E4FA" stroke="#b9b0d9" stroke-width="2"/>';
  if (h.bizcocho) s += `<rect x="40" y="120" width="160" height="90" rx="10" fill="${col('bizcocho', h.bizcocho)}" stroke="#5a4636" stroke-width="2.5"/><path d="M40 165 H200" stroke="#fff" stroke-width="5" opacity=".6"/>`;
  else s += '<text x="120" y="160" text-anchor="middle" font-size="15" fill="#8E86B5">Elige el bizcocho</text>';
  if (h.bizcocho && h.crema) s += `<path d="M36 125 Q36 108 55 108 H185 Q204 108 204 125 V132 Q192 150 180 132 Q168 152 156 132 Q144 150 132 132 Q120 152 108 132 Q96 150 84 132 Q72 152 60 132 Q48 150 36 132 Z" fill="${col('crema', h.crema)}" stroke="#7a6a8a" stroke-width="2"/>`;
  if (h.bizcocho && h.deco) { const e = { corazones: '❤️', estrellas: '⭐', chispas: '✨', fresas: '🍓' }[h.deco]; [60, 95, 130, 165].forEach((x) => { s += `<text x="${x}" y="192" font-size="22" text-anchor="middle">${e}</text>`; }); }
  const n = h.velas || 0; for (let i = 0; i < n; i++) { const x = 120 - (n - 1) * 11 + i * 22; s += `<rect x="${x - 4}" y="72" width="8" height="38" rx="3" fill="${['#4D8DF7', '#E85D9A', '#3FA556', '#FFC23D'][i % 4]}" stroke="#555" stroke-width="1"/><path d="M${x} 72 Q${x - 7} 60 ${x} 50 Q${x + 7} 60 ${x} 72 Z" fill="#FFB300" stroke="#e65100" stroke-width="1"/>`; }
  return `<svg viewBox="0 0 240 240" class="${peq ? 'coc-peq' : 'coc-svg'}">${s}</svg>`;
}
function svgCocina(rec, h, peq) { return rec === 'pizza' ? svgPizza(h, peq) : svgTarta(h, peq); }
function pintaCocina() {
  const j = S.juego, R = RECETAS_C[j.rec], p = j.pedido, div = document.querySelector('.juegos'); if (!div) return;
  const ver = j.nivel === 1 ? svgCocina(j.rec, p, true) : `<p class="hel-txt">${esc(R.frase(p).charAt(0).toUpperCase() + R.frase(p).slice(1))}.</p>`;
  let bots = '';
  R.pasos.forEach((ps) => {
    if (ps.t === 'contar') { bots += `<div class="hel-fila coc-cont"><b>🕯️ Velas:</b><button class="hel-b" onclick="cocCont('${ps.k}',-1)">−</button><span class="coc-n">${j.hecho[ps.k]}</span><button class="hel-b" onclick="cocCont('${ps.k}',1)">+</button></div>`; return; }
    bots += `<div class="hel-fila">${ps.ops.map((o) => { const on = ps.t === 'uno' ? j.hecho[ps.k] === o[0] : j.hecho[ps.k].indexOf(o[0]) >= 0; return `<button class="hel-b coc-op${on ? ' on' : ''}" onclick="cocElige('${ps.k}','${o[0]}')"><i style="background:${o[2]}"></i>${esc(o[1])}</button>`; }).join('')}</div>`;
  });
  div.innerHTML = cabeceraJuego(R.nombre, `nivel ${j.nivel} · ${j.bien} 😋`) + `<div class="hel-zona"><div class="hel-cliente"><span class="hel-cara">${p.cliente}</span><div class="hel-bocadillo">${ver}<button class="mini gris" onclick="hablar('Quiero '+RECETAS_C[S.juego.rec].frase(S.juego.pedido)+'.')">🔊 Otra vez</button></div></div>
  <div class="hel-mostrador"><div class="hel-hecho">${svgCocina(j.rec, j.hecho)}</div><div class="hel-btns">${bots}<div class="hel-fila"><button class="hel-b" onclick="jCocinaElegir()">↩️ Cambiar de cocina</button><button class="hel-b hel-servir" onclick="cocServir()">¡Servir! 🛎️</button></div></div></div></div>`;
}
function cocElige(k, v) { const j = S.juego, ps = RECETAS_C[j.rec].pasos.find((x) => x.k === k); if (ps.t === 'uno') j.hecho[k] = j.hecho[k] === v ? '' : v; else { const l = j.hecho[k], i = l.indexOf(v); if (i >= 0) l.splice(i, 1); else if (l.length < (ps.max || 4)) l.push(v); else hablar('¡Ya hay muchos! Quita alguno.'); } sonido('pop'); pintaCocina(); }
function cocCont(k, d) { const j = S.juego, ps = RECETAS_C[j.rec].pasos.find((x) => x.k === k); j.hecho[k] = Math.max(0, Math.min(ps.max, j.hecho[k] + d)); sonido(d > 0 ? 'pop' : 'burbuja'); pintaCocina(); }
function cocServir() {
  const j = S.juego, R = RECETAS_C[j.rec], p = j.pedido, h = j.hecho; let fallo = '';
  for (const ps of R.pasos) {
    if (ps.t === 'uno' && h[ps.k] !== p[ps.k]) { const o = ps.ops.find((x) => x[0] === p[ps.k]); fallo = h[ps.k] ? `¡Uy! Yo quería ${o[1].toLowerCase().replace(/^[^a-záéíóú]+/i, '')}.` : `¡Te falta elegir ${ps.k === 'deco' ? 'la decoración' : ps.k === 'masa' ? 'la masa' : ps.k === 'salsa' ? 'la salsa' : ps.k === 'crema' ? 'la crema' : 'el bizcocho'}!`; break; }
    if (ps.t === 'varios' && h[ps.k].slice().sort().join() !== p[ps.k].slice().sort().join()) { fallo = h[ps.k].length !== p[ps.k].length ? `Yo quería ${p[ps.k].length} ${p[ps.k].length === 1 ? 'ingrediente' : 'ingredientes'}. ¡Cuéntalos!` : '¡Algún ingrediente no es el que pedí! Mira bien.'; break; }
    if (ps.t === 'contar' && h[ps.k] !== p[ps.k]) { fallo = `Quería ${p[ps.k]} ${p[ps.k] === 1 ? 'vela' : 'velas'} y hay ${h[ps.k]}. ¡Cuéntalas!`; break; }
  }
  if (fallo) { sonido('error'); hablar(fallo); return; }
  if (j.nivel >= 3 && !j.pagado) { cocCobrar(); return; }
  j.bien++; sonido('premio'); confeti(20); hablar(al(['¡Qué pinta tan rica! ¡Gracias!', '¡Está perfecto! ¡Eres una gran cocinera!', '¡Justo como lo quería!']));
  if (j.bien % 4 === 0 && j.nivel < 3) { setTimeout(() => { hablar('¡Subes de nivel!'); jCocina(j.rec, j.nivel + 1); }, 2200); return; }
  setTimeout(() => { if (S.juego === j) jCocina(j.rec); }, 2200);
}
function cocCobrar() {
  const j = S.juego, R = RECETAS_C[j.rec], ok = R.precio(j.pedido), ops = mezcla([...new Set([ok, ok + 1, Math.max(1, ok - 1), ok + 2])].slice(0, 3));
  const div = document.querySelector('.hel-btns'); if (!div) return;
  div.innerHTML = `<p class="hel-txt">¿Cuánto cuesta? ${esc(R.precioTxt)}.</p><div class="hel-fila">${ops.map((n) => `<button class="hel-b hel-euro" onclick="cocPaga(${n})">${n} €</button>`).join('')}</div>`;
  hablar('¿Cuánto cuesta? ' + R.precioTxt.replace(/€/g, 'euros') + '.');
}
function cocPaga(n) { const j = S.juego; if (n !== RECETAS_C[j.rec].precio(j.pedido)) { sonido('error'); hablar('Mmm, cuenta otra vez con los dedos.'); return; } j.pagado = true; sonido('coin'); cocServir(); }

/* ===================== 3.44 · LA TIENDA DE LUMI: Ava es la cajera o va a comprar (sumar, pagar y devolver el cambio) ===================== */
const PRODUCTOS = [['manzana', '🍎', 1], ['platano', '🍌', 1], ['pan', '🍞', 1], ['zanahorias', '🥕', 1], ['leche', '🥛', 2], ['galletas', '🍪', 2], ['zumo', '🧃', 2], ['chocolate', '🍫', 2], ['queso', '🧀', 3], ['huevos', '🥚', 3], ['fresas', '🍓', 3], ['helado', '🍨', 3]];
const NOM_P = { manzana: 'una manzana', platano: 'un plátano', pan: 'una barra de pan', zanahorias: 'zanahorias', leche: 'leche', galletas: 'galletas', zumo: 'un zumo', chocolate: 'chocolate', queso: 'queso', huevos: 'huevos', fresas: 'fresas', helado: 'un helado' };
function jTienda() {
  S.juego = { tipo: 'tienda-elegir' };
  const div = document.querySelector('.juegos');
  div.innerHTML = cabeceraJuego('🛒 La tienda de Lumi') + `<div class="mus-zona"><div class="es-lumi baila">${lumiImg(120, 'celebra')}</div><h2>¿A qué jugamos?</h2><div class="mus-grid"><button class="mus-btn" style="background:#3FA556" onclick="tCajera(1)"><span>🧑‍💼</span>Soy la cajera</button><button class="mus-btn" style="background:#4D8DF7" onclick="tCompra(1)"><span>🛒</span>Voy a comprar</button></div></div>`;
  hablar('¿Quieres ser la cajera de la tienda o vas tú a comprar?');
}
function tagP(p, gr) { return `<div class="t-prod${gr ? ' gr' : ''}"><span>${p[1]}</span><b>${p[2]} €</b></div>`; }
/* Cajera: suma lo que trae el cliente; en el nivel 3 también devuelve el cambio */
function tCajera(nivel) {
  const j = S.juego && S.juego.tipo === 'cajera' ? S.juego : { tipo: 'cajera', nivel: nivel || 1, bien: 0 };
  if (nivel) j.nivel = nivel; S.juego = j;
  const n = j.nivel === 1 ? rnd(1, 2) : rnd(2, 3), cosas = mezcla(PRODUCTOS.slice()).filter((p) => j.nivel > 1 || p[2] <= 2).slice(0, n);
  const total = cosas.reduce((a, p) => a + p[2], 0), paga = j.nivel >= 3 ? (total < 5 ? 5 : 10) : total;
  j.c = { cliente: al(CLIENTES), cosas, total, paga, paso: 'total' };
  tPintaCajera(); hablar('¡Hola! Me llevo ' + listaY(cosas.map((p) => NOM_P[p[0]])) + '. ¿Cuánto es?');
}
function tPintaCajera() {
  const j = S.juego, c = j.c, div = document.querySelector('.juegos'); if (!div) return;
  const ok = c.paso === 'total' ? c.total : c.paga - c.total, ops = mezcla([...new Set([ok, ok + 1, Math.max(0, ok - 1), ok + 2])].slice(0, 3));
  div.innerHTML = cabeceraJuego('🧑‍💼 Soy la cajera', `nivel ${j.nivel} · ${j.bien} 😊`) + `<div class="hel-zona"><div class="hel-cliente"><span class="hel-cara">${c.cliente}</span><div class="hel-bocadillo"><p class="hel-txt">${c.paso === 'total' ? '¿Cuánto es todo?' : `Te pago con ${c.paga} €. ¿Cuánto me devuelves?`}</p>${c.paso === 'cambio' ? `<div class="t-billete">💶 ${c.paga} €</div>` : ''}</div></div>
  <div class="t-cinta">${c.cosas.map((p) => tagP(p, true)).join('<span class="t-mas">+</span>')}${c.paso === 'cambio' ? `<span class="t-mas">=</span><div class="t-prod gr"><span>🧾</span><b>${c.total} €</b></div>` : ''}</div>
  <div class="hel-fila" style="justify-content:center">${ops.map((n) => `<button class="hel-b hel-euro" onclick="tCajeraResp(${n})">${n} €</button>`).join('')}</div></div>`;
}
function tCajeraResp(n) {
  const j = S.juego, c = j.c, ok = c.paso === 'total' ? c.total : c.paga - c.total;
  if (n !== ok) { sonido('error'); hablar(c.paso === 'total' ? 'Mmm, suma otra vez los precios con los dedos.' : 'Cuenta desde ' + c.total + ' hasta ' + c.paga + '. ¿Cuántos saltos?'); return; }
  sonido('coin');
  if (c.paso === 'total' && j.nivel >= 3) { c.paso = 'cambio'; tPintaCajera(); hablar('¡Eso es, ' + c.total + ' euros! Te pago con ' + c.paga + ' euros. ¿Cuánto me devuelves?'); return; }
  j.bien++; confeti(20); hablar(al(['¡Gracias, cajera! ¡Hasta luego!', '¡Qué rápida! ¡Adiós!', '¡Perfecto! ¡Hasta mañana!']));
  if (j.bien % 4 === 0 && j.nivel < 3) { setTimeout(() => { hablar('¡Subes de nivel!'); tCajera(j.nivel + 1); }, 2000); return; }
  setTimeout(() => { if (S.juego === j) tCajera(); }, 2000);
}
/* Compradora: coge lo de la lista y paga justo con monedas */
function tCompra(nivel) {
  const j = S.juego && S.juego.tipo === 'compra' ? S.juego : { tipo: 'compra', nivel: nivel || 1, bien: 0 };
  if (nivel) j.nivel = nivel; S.juego = j;
  const n = j.nivel === 1 ? 2 : 3, lista = mezcla(PRODUCTOS.slice()).filter((p) => j.nivel > 1 || p[2] <= 2).slice(0, n);
  j.c = { lista, cesta: [], mesa: [], paso: 'coger' };
  tPintaCompra(); hablar('Mamá te ha dado esta lista: ' + listaY(lista.map((p) => NOM_P[p[0]])) + '. ¡Cógelo de las estanterías!');
}
function tPintaCompra() {
  const j = S.juego, c = j.c, div = document.querySelector('.juegos'); if (!div) return;
  const total = c.cesta.reduce((a, id) => a + PRODUCTOS.find((p) => p[0] === id)[2], 0), mesa = c.mesa.reduce((a, b) => a + b, 0);
  const listaHtml = c.lista.map((p) => `<span class="t-li${c.cesta.indexOf(p[0]) >= 0 ? ' ok' : ''}">${j.nivel === 1 ? p[1] : ''} ${esc(NOM_P[p[0]])}</span>`).join('');
  let h = cabeceraJuego('🛒 Voy a comprar', `nivel ${j.nivel} · ${j.bien} 😊`) + `<div class="hel-zona"><div class="t-lista">📝 <b>Mi lista:</b> ${listaHtml}</div>`;
  if (c.paso === 'coger') {
    h += `<div class="t-estante">${PRODUCTOS.map((p) => `<button class="t-prod${c.cesta.indexOf(p[0]) >= 0 ? ' en' : ''}" onclick="tCoger('${p[0]}')"><span>${p[1]}</span><b>${p[2]} €</b></button>`).join('')}</div>
    <div class="t-cesta">🧺 ${c.cesta.map((id) => PRODUCTOS.find((p) => p[0] === id)[1]).join(' ') || '<small>Vacía</small>'}</div><div class="hel-fila" style="justify-content:center"><button class="hel-b hel-servir" onclick="tACaja()">Ir a pagar 💳</button></div>`;
  } else {
    const monedas = j.nivel === 1 ? [1] : [1, 2];
    h += `<div class="t-cinta">${c.cesta.map((id) => tagP(PRODUCTOS.find((p) => p[0] === id), true)).join('<span class="t-mas">+</span>')}</div><p class="hel-txt" style="text-align:center">Son <b>${total} €</b>. Pon las monedas justas:</p>
    <div class="t-mesa">${c.mesa.map((m, i) => `<button class="t-moneda m${m}" onclick="tQuitarMoneda(${i})">${m}€</button>`).join('') || '<small>Toca las monedas de tu monedero</small>'}</div><p class="nota" style="text-align:center">En la mesa: <b>${mesa} €</b></p>
    <div class="hel-fila" style="justify-content:center">${monedas.map((m) => `<button class="t-moneda grande m${m}" onclick="tMoneda(${m})">${m}€</button>`).join('')}</div><div class="hel-fila" style="justify-content:center"><button class="hel-b hel-servir" onclick="tPagar()">¡Pagar!</button></div>`;
  }
  div.innerHTML = h + '</div>';
}
function tCoger(id) { const c = S.juego.c, i = c.cesta.indexOf(id); if (i >= 0) c.cesta.splice(i, 1); else c.cesta.push(id); sonido('pop'); tPintaCompra(); }
function tACaja() {
  const c = S.juego.c, falta = c.lista.filter((p) => c.cesta.indexOf(p[0]) < 0), sobra = c.cesta.filter((id) => !c.lista.some((p) => p[0] === id));
  if (falta.length) { sonido('error'); hablar('¡Te falta ' + NOM_P[falta[0][0]] + '! Mira bien la lista.'); return; }
  if (sobra.length) { sonido('error'); hablar('¡Uy! ' + NOM_P[sobra[0]].charAt(0).toUpperCase() + NOM_P[sobra[0]].slice(1) + ' no está en la lista. Déjalo en su sitio.'); return; }
  c.paso = 'pagar'; sonido('ok'); tPintaCompra(); hablar('¡Muy bien! Ahora a pagar. Suma los precios y pon las monedas justas.');
}
function tMoneda(m) { S.juego.c.mesa.push(m); sonido('coin'); tPintaCompra(); }
function tQuitarMoneda(i) { S.juego.c.mesa.splice(i, 1); sonido('burbuja'); tPintaCompra(); }
function tPagar() {
  const j = S.juego, c = j.c, total = c.cesta.reduce((a, id) => a + PRODUCTOS.find((p) => p[0] === id)[2], 0), mesa = c.mesa.reduce((a, b) => a + b, 0);
  if (mesa !== total) { sonido('error'); hablar(mesa < total ? 'Te falta dinero. Son ' + total + ' euros y has puesto ' + mesa + '.' : 'Has puesto de más. Son ' + total + ' euros y has puesto ' + mesa + '. Quita alguna moneda.'); return; }
  j.bien++; sonido('premio'); confeti(25); hablar(al(['¡Justo! ¡Gracias por tu compra!', '¡Perfecto! ¡Qué bien sabes pagar!', '¡Muy bien! Ya tienes la compra.']));
  if (j.bien % 4 === 0 && j.nivel < 2) { setTimeout(() => { hablar('¡Subes de nivel! Ahora hay monedas de dos euros.'); tCompra(j.nivel + 1); }, 2200); return; }
  setTimeout(() => { if (S.juego === j) tCompra(); }, 2200);
}

/* 3.50: bloquear scroll de fondo solo mientras una actividad está abierta. */
function fm350Overlay(){document.body.classList.toggle('fm350-overlay',!!document.querySelector('.pizarra,.medio-capa'));}
new MutationObserver(fm350Overlay).observe(document.body,{childList:true});
fm350Overlay();
function formMision350(id){
  const t=(S.d.avaHoy||[]).find(x=>x.id===id);
  if(!t||t.estado!=='pendiente'||!S.d.misiones350)return;
  modal(`<h3>Editar misión de Ava</h3><label class="lab">Misión</label><input class="campo" id="m350-n" maxlength="120" value="${esc(t.nombre)}"><label class="lab">Estrellas</label><input class="campo" id="m350-m" type="number" min="1" max="20" value="${Number(t.monedas)||1}"><label class="lab">Hora opcional</label><input class="campo" id="m350-h" type="time" value="${esc(t.hora||'')}"><button class="btn" data-id="${esc(id)}" onclick="guardarMision350(this.dataset.id)">Guardar</button><button class="btn sec" data-id="${esc(id)}" onclick="quitarMision350(this.dataset.id)">Quitar de hoy</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardarMision350(id){const p={id,nombre:$('m350-n').value.trim(),monedas:Number($('m350-m').value),hora:$('m350-h').value};if(!p.nombre||!Number.isInteger(p.monedas)||p.monedas<1||p.monedas>20){toast('Revisa la misión y las estrellas');return;}call('editarMision350',p,r=>{cerrarModal();S.d=r;render();toast('Misión actualizada');});}
function quitarMision350(id){if(!confirm('¿Quitar esta misión pendiente de hoy?'))return;call('editarMision350',{id,quitar:true},r=>{cerrarModal();S.d=r;render();toast('Misión quitada de hoy');});}

/* Limitar gestos de zoom involuntarios únicamente en el entorno infantil. */
/* 3.51 · Sin zoom en ninguna pantalla (tablet, ordenador y móvil): se ve como una app, no como una web */
function fmAvaGesture(e){if(e.cancelable)e.preventDefault();}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['+','-','=','0','Add','Subtract'].includes(e.key))e.preventDefault();});
['gesturestart','gesturechange','gestureend'].forEach(n=>document.addEventListener(n,fmAvaGesture,{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches.length>1)fmAvaGesture(e);},{passive:false});
document.addEventListener('wheel',e=>{if(e.ctrlKey)fmAvaGesture(e);},{passive:false});

/* Retratos locales: nunca se publican ni se solicitan sin una sesión familiar. */
function fmRetratosLocales(){
  try{const x=JSON.parse(localStorage.getItem('fm_retratos_familia')||'{}');const r={};for(const id of ['enrique','maria','ava'])if(typeof x[id]==='string'&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x[id])&&x[id].length<300000)r[id]=x[id];return r;}catch(e){return {};}
}
function fmGuardarRetratos(){
  if(!S.token||!S.d||S.comoAva||!['adulto','ava'].includes(S.d.modo))return;
  const r=fmRetratosLocales();let cambio=false;
  for(const u of [S.d.yo,S.d.otro,S.d.ava]){
    if(!u||!['enrique','maria','ava'].includes(u.id))continue;
    if(typeof u.foto==='string'&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(u.foto)&&u.foto.length<300000&&r[u.id]!==u.foto){r[u.id]=u.foto;cambio=true;}
  }
  if(cambio)try{localStorage.setItem('fm_retratos_familia',JSON.stringify(r));}catch(e){}
}


/* ================= 3.52 · Portada nueva de Hoy: tarjetas por día y cuadros de acceso ================= */
const FM_MARIPOSA = '<svg class="pt-mari" viewBox="0 0 120 110" aria-hidden="true"><ellipse cx="44" cy="44" rx="30" ry="36" fill="#FFC23D" transform="rotate(-20 44 44)"/><ellipse cx="80" cy="44" rx="30" ry="36" fill="#FF8FB8" transform="rotate(20 80 44)"/><ellipse cx="48" cy="84" rx="18" ry="20" fill="#7C5CFF" transform="rotate(25 48 84)"/><ellipse cx="76" cy="84" rx="18" ry="20" fill="#3FA556" transform="rotate(-25 76 84)"/><rect x="57" y="30" width="10" height="70" rx="5" fill="#2A2150"/><path d="M60 32 Q52 14 44 12 M64 32 Q72 14 80 12" stroke="#2A2150" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
const FM_ICO = {
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  tareas: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>',
  ava: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.4l6.1-.8z"/>',
  dinero: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M3 10h18"/>',
  listas: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  nos: '<path d="M4 5h16v11H9l-5 4z"/>'
};
function cargarPortada() {
  const d = S.d, desde = masDias(d.fecha, 1), hasta = masDias(d.fecha, 3);
  if (S.ptPidiendo || (S.calHoy && S.calHoy.desde === desde)) return;
  S.ptPidiendo = true;
  call('cal', { desde, hasta }, (r) => { S.ptPidiendo = false; if (r && r.eventos) { S.calHoy = { desde, eventos: r.eventos, horario: r.horario || [] }; try { localStorage.setItem('fm_calhoy_' + (S.user || ''), JSON.stringify(S.calHoy)); } catch (e) {} if (S.tab === 'hoy' && !$('modal').classList.contains('show')) { const y = window.scrollY; render(); window.scrollTo(0, y); } } }, true);
  setTimeout(() => { S.ptPidiendo = false; }, 20000);
}
function ptDia(f, evs, i, cargando) {
  const fd = fD(f), dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const et = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : 'Pasado mañana';
  const titulo = fd.getDate() + ' de ' + MESES[fd.getMonth()];
  const max = 4, l = evs.slice(0, max);
  let h = `<button class="pt-dia pt-c${i % 4}" onclick="calDiaDesdeHoy('${f}')"><span class="pt-et">${i < 3 ? et + ' · ' : ''}${dias[fd.getDay()]}</span><span class="pt-fecha">${titulo}</span><span class="pt-evs">`;
  if (!l.length) h += cargando ? `<span class="pt-vacio">⏳ Cargando…</span>` : `<span class="pt-vacio">Día tranquilo: nada en el calendario</span>`;
  l.forEach((e) => { h += `<span class="pt-ev"><i style="background:${colorEv(e)}"></i><span><b>${esc(e.titulo)}</b><small>${esc(quienTxt(e.quien))}${e.inicio ? ' · ' + esc(e.inicio) + (e.fin ? ' – ' + esc(e.fin) : '') : ' · todo el día'}</small></span></span>`; });
  if (evs.length > max) h += `<span class="pt-mas">y ${evs.length - max} más</span>`;
  return h + `</span>${i === 0 ? FM_MARIPOSA : ''}</button>`;
}
function calDiaDesdeHoy(f) { S.tab = 'cal'; S.calVista = 'dia'; S.calFecha = f; S.cal = null; render(); window.scrollTo(0, 0); }
function ptIrTareas() { S.tarVer = 'mias'; irTab('tareas'); }
function portadaHoy() {
  const d = S.d; if (!d || !d.yo) return '';
  cargarPortada();
  const dias = [[d.fecha, agendaOrdenada((d.eventosHoy || []).filter((e) => e.origen !== 'horario'), [])]];
  /* 3.70: mientras llegan los datos, lo último guardado; si no hay nada guardado, «Cargando…» (nunca «Día tranquilo» por error) */
  const fresco = S.calHoy && S.calHoy.desde === masDias(d.fecha, 1);
  let c = fresco ? S.calHoy : null;
  if (!c) { try { c = JSON.parse(localStorage.getItem('fm_calhoy_' + (S.user || '')) || 'null'); } catch (e) {} }
  if (!c) { const m = calCacheLeer(masDias(d.fecha, 1), masDias(d.fecha, 3)); if (m && m.eventos) c = { eventos: m.eventos, horario: m.horario || [] }; }
  const tiene = (f) => c && (c.desde ? c.desde <= f && f <= masDias(c.desde, 2) : true);
  for (let i = 1; i <= 3; i++) {
    const f = masDias(d.fecha, i);
    dias.push([f, tiene(f) ? agendaOrdenada(c.eventos.filter((e) => e.fecha === f && e.origen !== 'horario'), (c.horario || []).filter((y) => y.fecha === f)) : [], !fresco && !tiene(f)]);
  }
  let h = '<section class="portada"><div class="pt-carrusel" onscroll="ptPuntos(this)">' + dias.map((x, i) => ptDia(x[0], x[1], i, x[2] || (i === 0 && S.dViejo && !(x[1] || []).length))).join('') + '</div>';
  h += '<div class="pt-puntos" aria-hidden="true">' + dias.map((x, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('') + '</div>';
  const mias = (d.hoy || []).filter((t) => t.quien === d.yo.id), hechas = mias.filter((t) => t.estado !== 'pendiente').length;
  const av = d.avaHoy || [], avHechas = av.filter((t) => t.estado === 'aprobada').length;
  const compra = d.listas ? d.listas.items.filter((x) => x.estado === 'falta' && x.lista === 'compra').length : null;
  const nos = typeof sinLeerPareja === 'function' ? sinLeerPareja() : 0;
  const semana = (d.eventosHoy || []).length;
  const cuadro = (ico, color, tit, txt, accion) => `<button class="pt-cuadro" onclick="${accion}"><span class="pt-ct"><b>${tit}</b><small>${txt}</small></span><span class="pt-ico ${color}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FM_ICO[ico]}</svg></span></button>`;
  h += '<div class="pt-cuadros">';
  h += cuadro('cal', 'morado', 'Calendario', semana ? semana + (semana === 1 ? ' plan hoy' : ' planes hoy') : 'Ver día, semana y mes', "irTab('cal')");
  h += cuadro('tareas', 'verde', 'Mis tareas', `${hechas} de ${mias.length} hechas · ${d.yo.saldo} monedas`, 'ptIrTareas()');
  h += cuadro('ava', 'oro', 'Ava', `${avHechas} de ${av.length} misiones · ${d.ava ? d.ava.saldo : 0} estrellas`, "irTab('ava')");
  h += cuadro('dinero', 'verde', 'Dinero', 'Caja: ' + (typeof d.caja === 'number' ? euros(d.caja) : '—'), "irTab('dinero')");
  h += cuadro('listas', 'oro', 'Listas', compra === null ? 'Compra y notas' : (compra ? 'Compra: ' + compra + (compra === 1 ? ' cosa' : ' cosas') : 'Compra al día'), "irTab('listas')");
  h += cuadro('nos', 'rosa', 'Pareja', nos ? nos + (nos === 1 ? ' mensaje nuevo' : ' mensajes nuevos') : 'Chat y planes', "irTab('nos')");
  return h + '</div></section>';
}
function ptPuntos(el) { const i = Math.round(el.scrollLeft / Math.max(1, el.firstElementChild ? el.firstElementChild.offsetWidth + 12 : 1)); el.parentNode.querySelectorAll('.pt-puntos i').forEach((p, k) => p.classList.toggle('on', k === i)); }


/* ================= 3.53 · Tareas de Ava, Día por horas y Mi horario nuevo ================= */
function tareasAvaLista() {
  const av = (S.d.avaHoy || []).slice().sort(ordenHora);
  const est = { pendiente: 'sin hacer', esperando: 'por revisar', aprobada: '★ hecha', caducada: 'no hecha', saltada: 'quitada hoy' };
  let h = `<div class="sec-t">Misiones de Ava <span>${av.filter((t) => t.estado === 'aprobada').length}/${av.length}</span></div>`;
  if (!av.length) return h + '<div class="vacio">Ava no tiene misiones hoy.</div>';
  h += av.map((t) => `<div class="tarea${t.estado === 'aprobada' ? ' hecha' : ''}"><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">${esc(t.hora || 'Cuando pueda')} · ${t.monedas || 1} ★</div></div><span class="etq ${t.estado === 'esperando' ? 'oro' : 'gris'}">${est[t.estado] || esc(t.estado)}</span></div>`).join('');
  return h + `<button class="btn sec" onclick="irTab('ava')">Revisar y validar en Ava</button>`;
}
const hmTxt = (x) => Math.floor(x) + ':' + String(Math.round((x % 1) * 60)).padStart(2, '0');
const aHoras = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? Number(m[1]) + Number(m[2]) / 60 : null; };
const durTxt = (x) => { const h = Math.floor(x + 1e-6), m = Math.round((x - h) * 60); return (h ? h + ' h' : '') + (m ? (h ? ' ' : '') + m + ' min' : ''); };
function quienEv(e) {
  const ll = e.lleva, n = (id) => quienTxt(id);
  if (e.quien === 'ava' && ll) return 'Ava · ' + (ll === 'juntos' ? 'con ' + S.d.yo.nombre + ' y ' + S.d.otro.nombre : ll === 'familia' ? 'con toda la familia' : 'con ' + n(ll));
  if (e.quien === 'juntos' || ll === 'juntos') return S.d.yo.nombre + ' y ' + S.d.otro.nombre;
  if (e.quien === 'todos' || e.quien === 'familia') return 'Toda la familia';
  return n(e.quien);
}
function diaPorHoras(f, lista) {
  const d = S.d; S.calQuien = S.calQuien || d.yo.id;
  const q = S.calQuien, todos = q === 'todos';
  const pers = [[d.yo.id, d.yo.nombre, d.yo.color], [d.otro.id, d.otro.nombre, d.otro.color], ['ava', 'Ava', '#E0A100'], ['todos', 'Todos', '#7C5CFF']];
  let h = `<div class="dh-pers">${pers.map((p) => `<button class="${q === p[0] ? 'on' : ''}" onclick="S.calQuien='${p[0]}';render()"><i style="background:${p[2]}"></i>${esc(p[1])}</button>`).join('')}</div>`;
  const deEl = (e) => todos || e.quien === q || e.quien === 'familia' || e.lleva === q || (q !== 'ava' && (e.quien === 'juntos' || e.lleva === 'juntos' || e.lleva === 'familia'));
  const conHora = lista.filter((e) => aHoras(e.inicio) !== null), todoDia = lista.filter((e) => aHoras(e.inicio) === null && deEl(e));
  const items = conHora.filter(deEl).map((e) => { const a = aHoras(e.inicio), b = aHoras(e.fin); return { e, a, b: b && b > a ? b : a + 1 }; }).sort((x, y) => x.a - y.a);
  let H0 = 8, H1 = 22; items.forEach((x) => { H0 = Math.min(H0, Math.floor(x.a)); H1 = Math.max(H1, Math.ceil(x.b)); });
  const libres = []; let t = H0;
  const esHoy = f === d.fecha, ahora = new Date().getHours() + new Date().getMinutes() / 60;
  items.slice().sort((x, y) => x.a - y.a).forEach((x) => { if (x.a - t >= 0.5) libres.push([t, x.a]); t = Math.max(t, x.b); });
  if (H1 - t >= 0.5) libres.push([t, H1]);
  const nom = todos ? 'todos' : (pers.find((p) => p[0] === q) || [0, ''])[1];
  h += `<div class="dh-huecos"><b>${todos ? 'Huecos en los que estáis todos libres' : 'Huecos libres de ' + esc(nom)}</b><div>${libres.length ? libres.map((l) => `<span>${hmTxt(l[0])} – ${hmTxt(l[1])} · ${durTxt(l[1] - l[0])}</span>`).join('') : '<span>Día completo, sin huecos</span>'}</div></div>`;
  if (todoDia.length) h += '<div class="dh-todo">' + todoDia.map((e) => `<span style="border-left-color:${colorEv(e)}">${esc(e.titulo)} · ${esc(quienTxt(e.quien))}</span>`).join('') + '</div>';
  const PX = 46;
  h += `<div class="dh-linea" style="height:${(H1 - H0) * PX}px">`;
  for (let x = H0; x <= H1; x++) h += `<div class="dh-hora" style="top:${(x - H0) * PX}px"><span>${x}:00</span></div>`;
  if (!todos) libres.forEach((l) => { h += `<button class="dh-libre" style="top:${(l[0] - H0) * PX + 2}px;height:${(l[1] - l[0]) * PX - 5}px" onclick="formEvento('${f}',{inicio:'${hmTxt(l[0]).padStart(5, '0')}',fin:'${hmTxt(l[1]).padStart(5, '0')}',quien:'${q === 'ava' ? 'ava' : q}'})">Libre · ${durTxt(l[1] - l[0])}<small> · toca para añadir</small></button>`; });
  /* carriles: si dos cosas coinciden, se ponen una al lado de la otra */
  /* 3.58: los carriles se calculan por grupos que se pisan, así lo que no coincide va a lo ancho */
  const carril = [], grupoN = []; let gIni = 0, gFin = -1, fin = [];
  const cerrar = (hasta) => { for (let k = gIni; k < hasta; k++) grupoN[k] = Math.max(1, fin.length); };
  items.forEach((x, i) => {
    if (x.a >= gFin - 1e-6) { cerrar(i); gIni = i; fin = []; gFin = -1; }
    let c = fin.findIndex((v) => v <= x.a + 1e-6); if (c < 0) { c = fin.length; fin.push(0); } fin[c] = x.b; carril.push(c); gFin = Math.max(gFin, x.b);
  });
  cerrar(items.length);
  items.forEach((x, i) => {
    const nC = grupoN[i] || 1, e = x.e, col = colorEv(e), w = `calc((100% - 56px) / ${nC} - 4px)`, l = `calc(52px + ${carril[i]} * ((100% - 56px) / ${nC}))`;
    h += `<div class="dh-ev" style="top:${(x.a - H0) * PX + 1}px;height:${Math.max(22, (x.b - x.a) * PX - 3)}px;left:${l};width:${w};border-left-color:${col};background:${col}1c"${e.origen === 'familia' ? ` onclick="editaEvento('${esc(e.id)}')"` : ''}><b>${esc(e.titulo)}</b><small>${hmTxt(x.a)} – ${hmTxt(x.b)} · ${esc(quienEv(e))}${e.origen === 'empresa' ? ' · Efecto Mariposa' : ''}</small></div>`;
  });
  if (esHoy && ahora >= H0 && ahora <= H1) h += `<div class="dh-ahora" style="top:${(ahora - H0) * PX}px"></div>`;
  return h + '</div>';
}
/* ----- Mi horario 3.53 ----- */
function tabHorario() {
  const d = S.d; S.horQuien = S.horQuien || d.yo.id; S.horSem = S.horSem || 0;
  const q = S.horQuien, mio = q === d.yo.id, per = mio ? d.yo : d.otro, color = per.color || '#4D8DF7';
  let h = panelHorariosAlDia(d);
  h += `<div class="hr-pers">${[d.yo, d.otro].map((u) => `<button class="${q === u.id ? 'on' : ''}" style="${q === u.id ? 'background:' + esc(u.color) + ';border-color:' + esc(u.color) : ''}" onclick="S.horQuien='${u.id}';render()">${esc(u.id === d.yo.id ? 'Yo (' + u.nombre + ')' : u.nombre)}</button>`).join('')}</div>`;
  if (q !== 'enrique') h += `<label class="btn hr-subir">📄 Subir horario del trabajo (PDF o foto)<input type="file" accept="application/pdf,image/*" style="display:none" onchange="subirHorarioTrabajo(this,'${esc(q)}')"></label>`;
  const sem = d.semana || [], corte = sem.findIndex((x, i) => i > 0 && x.letra === 'L'), semanas = [sem.slice(0, corte < 0 ? sem.length : corte), corte < 0 ? [] : sem.slice(corte)];
  if (!semanas[1].length) S.horSem = 0;
  const dias = semanas[S.horSem] || [];
  h += `<div class="calnav"><button onclick="S.horSem=0;render()" aria-label="Esta semana" ${S.horSem === 0 ? 'disabled style="opacity:.35"' : ''}>‹</button><div style="text-align:center"><b>${S.horSem === 0 ? 'Esta semana' : 'Semana que viene'}</b><div class="nota" style="margin:0">${dias.length ? esc(dias[0].txt) + ' – ' + esc(dias[dias.length - 1].txt) : ''}</div></div><button onclick="S.horSem=1;render()" aria-label="Semana que viene" ${S.horSem === 1 || !semanas[1].length ? 'disabled style="opacity:.35"' : ''}>›</button></div>`;
  const esE = q === 'enrique';
  h += `<div class="hr-info" style="background:${color}18;color:${oscuro(color)}">${mio ? (esE ? 'Lo marcado <b>Auto</b> viene solo de tu calendario de Efecto Mariposa. Aquí solo añades lo que falte: oficina en casa, pádel, médico…' : 'Toca un botón rápido en cada día y listo. Si un día es distinto, toca «+ Añadir» y pon las horas.') : 'Así tiene la semana ' + esc(per.nombre) + '. Solo puede cambiarla ' + esc(per.nombre) + '.'}</div>`;
  const emp = (S.cal && S.cal.eventos) ? S.cal.eventos.filter((e) => e.origen === 'empresa' && e.quien === q) : [];
  dias.forEach((s) => {
    const x = s[q] || {}, auto = emp.filter((e) => e.fecha === s.fecha && aHoras(e.inicio) !== null);
    const tr = (x.estado === 'trabaja' ? tramosC(x.horas || '') : []).map((t) => [hhmm(t[0]), hhmm(t[1])]);
    const oc = x.ocio ? tramosC(x.ocio).map((t) => [hhmm(t[0]), hhmm(t[1])]) : [];
    const bar = (a, b, c, rayas) => { const A = aHoras(a), B = aHoras(b); if (A === null || B === null) return ''; return `<i style="left:${(A - 7) / 16 * 100}%;width:${Math.max(1, (B - A) / 16 * 100)}%;background:${c}${rayas ? ';background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.35) 0 4px,transparent 4px 8px)' : ''}"></i>`; };
    let horas = 0; tr.concat(auto.map((e) => [e.inicio, e.fin || e.inicio])).forEach((t) => { const A = aHoras(t[0]), B = aHoras(t[1]); if (A !== null && B !== null && B > A) horas += B - A; });
    const vacio = !x.estado && !auto.length && !x.ocio;
    const estado = x.estado === 'libra' ? 'Libra' : vacio ? 'Sin poner' : horas ? (Math.round(horas * 10) / 10 + ' h') : 'Libre';
    const estC = estado === 'Libra' || estado === 'Libre' ? 'verde' : vacio ? 'oro' : '';
    h += `<div class="hr-dia${s.fecha === d.fecha ? ' hoy' : ''}"><div class="hr-top"><div class="hr-nom"><b>${['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][fD(s.fecha).getDay()]}</b><small>${fD(s.fecha).getDate()} ${MESES[fD(s.fecha).getMonth()].slice(0, 3)}${s.fecha === d.fecha ? ' · hoy' : ''}</small></div><div class="hr-bar">${tr.map((t) => bar(t[0], t[1], color)).join('')}${auto.map((e) => bar(e.inicio, e.fin || e.inicio, color, true)).join('')}${oc.map((t) => bar(t[0], t[1], '#3FA556')).join('')}</div><span class="hr-est ${estC}">${estado}</span></div><div class="hr-chips">`;
    auto.forEach((e) => { h += `<span class="hr-chip auto">Auto · ${esc(e.inicio)}${e.fin ? '–' + esc(e.fin) : ''} ${esc(e.titulo)}</span>`; });
    tr.forEach((t) => { h += `<span class="hr-chip" style="background:${color}22;color:${oscuro(color)}">${t[0]}–${t[1]} ${x.lugar === 'casa' ? 'En casa' : 'Trabajo'}</span>`; });
    oc.forEach((t) => { h += `<span class="hr-chip ocio">Ocio · ${t[0]}–${t[1]}</span>`; });
    if (mio) {
      if (vacio || !x.estado) {
        (d.yo.rapidos || []).forEach((p) => { h += `<button class="hr-rap" data-f="${s.fecha}" data-h="${esc(p.horas)}" onclick="act('horario',{fecha:this.dataset.f,estado:'trabaja',horas:this.dataset.h},'Guardado')">${esc(p.nombre)}</button>`; });
        if (x.estado !== 'libra') h += `<button class="hr-rap" data-f="${s.fecha}" onclick="act('horario',{fecha:this.dataset.f,estado:'libra'},'Día libre')">Libro</button>`;
      }
      h += `<button class="hr-rap mas" data-f="${s.fecha}" onclick="editarDiaHorario(this.dataset.f)">${vacio ? '+ Otras horas' : '+ Añadir'}</button>`;
    }
    h += '</div></div>';
  });
  return h;
}
function editarDiaHorario(f) {
  const d = S.d, s = (d.semana || []).find((x) => x.fecha === f) || {}, x = s[d.yo.id] || {};
  const oc = String(x.ocio || '');
  modal(`<h3>${esc(s.txt || f)}</h3>
  <label class="lab">Ese día</label><div class="segm" id="hd-e"><button data-v="trabaja" class="${x.estado !== 'libra' ? 'on' : ''}" onclick="segm(this)">Trabajo</button><button data-v="libra" class="${x.estado === 'libra' ? 'on' : ''}" onclick="segm(this)">Libro</button></div>
  <label class="lab">Horas de trabajo</label><div class="hr-chips" style="margin-bottom:6px">${(d.yo.rapidos || []).map((p) => `<button class="hr-rap" data-h="${esc(p.horas)}" onclick="$('hd-h').value=this.dataset.h">${esc(p.nombre)}</button>`).join('')}</div>
  <input class="campo" id="hd-h" value="${esc(x.horas || '')}" placeholder="Ej. 9:30-13:30 y 17:30-21:30">
  <label class="lab">¿Dónde?</label><div class="segm" id="hd-l"><button data-v="fuera" class="${(x.lugar || 'fuera') === 'fuera' ? 'on' : ''}" onclick="segm(this)">Fuera de casa</button><button data-v="casa" class="${x.lugar === 'casa' ? 'on' : ''}" onclick="segm(this)">En casa</button></div>
  <label class="lab">Ocio o citas (pádel, médico…)</label><input class="campo" id="hd-o" value="${esc(oc)}" placeholder="Ej. 19:00-20:30 pádel">
  <button class="btn" onclick="guardaDiaHorario('${f}')">Guardar</button>
  ${x.estado || x.ocio ? `<button class="btn peligro" onclick="cerrarModal();act('horario',{fecha:'${f}',borrar:true},'Día borrado')">Borrar este día</button>` : ''}
  <button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaDiaHorario(f) {
  const est = valSegm('hd-e'), p = { fecha: f, estado: est, lugar: valSegm('hd-l'), ocio: $('hd-o').value.trim() };
  if (est === 'trabaja') { p.horas = $('hd-h').value.trim(); if (!p.horas) { toast('Pon las horas de trabajo'); return; } }
  cerrarModal();
  const y = ((S.cal || {}).horario || []).find((x) => x.fecha === f && x.quien === (S.horQuien || S.d.yo.id));
  const txtH = (x) => !x ? 'Sin horario apuntado' : x.estado === 'libra' ? '🌴 Libra' + (x.ocio ? ' · ' + x.ocio : '') : '💼 Trabaja ' + (x.horas || '') + (x.lugar === 'casa' ? ' (en casa)' : '') + (x.ocio ? ' · ' + x.ocio : '');
  confirmarCambio(f, [txtH(y)], [txtH(p)], () => act('horario', p, 'Horario cambiado ✅'));
}


/* ================= 3.54 · ¿En qué se han ido las monedas? (últimos 7 días) ================= */
function verMonedas(q) {
  const d = S.d, u = q === d.yo.id ? d.yo : d.otro;
  modal(`<div style="text-align:center;padding:20px">${typeof lumiImg === 'function' ? lumiImg(70, 'piensa') : ''}<p class="nota">Mirando las monedas de ${esc(u.nombre)}…</p></div>`);
  call('monedasHist', { quien: q }, (r) => {
    if (!r || r.error) { modal(`<h3>Monedas de ${esc(u.nombre)}</h3><p class="nota">${r && r.error ? esc(r.error) : 'Actualiza el servidor a la 3.51 para ver esto.'}</p><button class="btn sec" onclick="cerrarModal()">Cerrar</button>`); return; }
    const max = Math.max(1, ...r.grupos.map((g) => Math.abs(g.total)));
    const fmt = (f) => { const x = fD(f); return ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][x.getDay()] + ' ' + x.getDate(); };
    let h = `<h3>Monedas de ${esc(u.nombre)}</h3><p class="nota" style="margin-top:-4px">Últimos 7 días</p>
    <div class="mh-res"><div><small>Tiene</small><b>${r.saldo}</b></div><div class="mh-mas"><small>Ganadas</small><b>+${r.ganado}</b></div><div class="mh-menos"><small>Gastadas</small><b>−${r.gastado}</b></div></div>`;
    if (!r.grupos.length) h += '<p class="nota" style="text-align:center;padding:14px">Esta semana no ha ganado ni gastado monedas.</p>';
    else h += '<div class="mh-gr">' + r.grupos.map((g) => `<div class="mh-g"><span>${esc(g.nombre)} <small>· ${g.veces} ${g.veces === 1 ? 'vez' : 'veces'}</small></span><i><em class="${g.total < 0 ? 'menos' : 'mas'}" style="width:${Math.round(Math.abs(g.total) / max * 100)}%"></em></i><b class="${g.total < 0 ? 'neg' : 'pos'}">${g.total > 0 ? '+' : '−'}${Math.abs(g.total)}</b></div>`).join('') + '</div>';
    if (r.lista.length) {
      h += `<details class="mh-det"><summary>Ver el detalle (${r.lista.length})</summary>` + r.lista.map((m) => `<div class="mh-l"><span><small>${fmt(m.fecha)}</small>${esc(m.motivo)}</span><b class="${m.n < 0 ? 'neg' : 'pos'}">${m.n > 0 ? '+' : '−'}${Math.abs(m.n)}</b></div>`).join('') + '</details>';
    }
    modal(h + '<button class="btn sec" onclick="cerrarModal()">Cerrar</button>');
  }, true);
}


/* ================= 3.56 · Agenda de Ava: dónde está ahora, su día y su semana ================= */
function pdfAImagen(f) {
  const cargar = () => new Promise((ok, ko) => { if (window.pdfjsLib) return ok(); const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; sc.onload = ok; sc.onerror = ko; document.head.appendChild(sc); });
  return cargar().then(async () => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise, pg = await pdf.getPage(1);
    const v0 = pg.getViewport({ scale: 1 }), esc2 = Math.min(3, 2000 / Math.max(v0.width, v0.height)), v = pg.getViewport({ scale: esc2 });
    const cv = document.createElement('canvas'); cv.width = v.width; cv.height = v.height;
    const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
    await pg.render({ canvasContext: cx, viewport: v }).promise;
    return cv.toDataURL('image/jpeg', 0.88);
  });
}
function bloquesAvaDia(f) {
  const x = S.d.avaExtra || {}, c = x.cole || {}, L = 'DLMXJVS'[fD(f).getDay()], out = [];
  const fin = ['S', 'D'].indexOf(L) >= 0, sinCole = f === S.d.fecha && S.d.ava.sinCole;
  if (!fin && !sinCole) {
    const ficha = c.ficha || {};
    if (ficha.desayuno) out.push(['07:00', '09:00', 'Desayuno y acogida en el cole', 'cole']);
    const dia = (c.horario || {})[L];
    if (dia && dia.length) FRANJAS_COLE.forEach((fr, i) => { if (dia[i]) out.push([fr[0], fr[1], dia[i], 'cole']); });
    else out.push(['09:00', '14:00', 'Clase en el cole', 'cole']);
    const cd = String(ficha.comedorDias || '').toUpperCase();
    if ((c.comedor || {}).si && (!cd || cd.indexOf(L) >= 0)) out.push(['14:00', '16:00', 'Comedor', 'comedor']);
  }
  (x.actividades || []).filter((a) => a.activa !== 'no' && String(a.dias || '').indexOf(L) >= 0 && (!a.desde || f >= a.desde) && (!a.hasta || f <= a.hasta) && !(sinCole && a.lugar === 'cole'))
    .forEach((a) => out.push([a.inicio, a.fin, a.nombre + (a.lugar === 'cole' ? ' (en el cole)' : a.donde ? ' · ' + a.donde : ''), 'act', a]));
  return out.sort((p, q) => aMin(p[0]) - aMin(q[0]));
}
function verAgendaAva() {
  const d = S.d, x = d.avaExtra || {}, c = x.cole || {}, hoyF = d.fecha, now = new Date(), m = now.getHours() * 60 + now.getMinutes();
  const hoyB = bloquesAvaDia(hoyF), ahora = hoyB.find((b) => m >= aMin(b[0]) && m < aMin(b[1]));
  const ah = x.ahora, tab = ah && ah.haceSeg < 90 && ah.pantalla !== 'Tablet en reposo';
  const quien = (a) => a ? [a.lleva && a.lleva !== 'cole' ? 'lleva ' + quienTxt(a.lleva) : '', a.recoge && a.recoge !== 'cole' ? 'recoge ' + quienTxt(a.recoge) : ''].filter(Boolean).join(' · ') : '';
  let h = `<h3>📅 Agenda de ${esc(d.ava.nombre)}</h3>`;
  h += `<div class="ag-ahora"><small>AHORA</small><b>${ahora ? esc(ahora[2]) : (d.ava.sinCole ? 'Hoy no hay cole' : m < 7 * 60 || m >= 21 * 60 ? 'En casa, descansando' : 'En casa o con la familia')}</b><span>${ahora ? 'Hasta las ' + esc(ahora[1]) : ''}${tab ? ` · 📱 En la tablet: ${esc(ah.pantalla)}` : ''}</span></div>`;
  if (c.menuHoy) h += `<div class="ag-menu">🍽️ <b>Hoy come:</b> ${esc(c.menuHoy)}</div>`;
  h += '<div class="ag-sec">Hoy</div>';
  h += hoyB.length ? '<div class="ag-lista">' + hoyB.map((b) => `<div class="ag-f ${b[3]}${b === ahora ? ' ya' : ''}${aMin(b[1]) <= m ? ' pasado' : ''}"><span>${esc(b[0])}–${esc(b[1])}</span><b>${esc(b[2])}</b>${quien(b[4]) ? `<small>${esc(quien(b[4]))}</small>` : ''}</div>`).join('') + '</div>' : '<p class="nota">Hoy no tiene nada apuntado: día en casa.</p>';
  h += '<div class="ag-sec">Esta semana</div><div class="ag-sem">';
  const lun = masDias(hoyF, -((fD(hoyF).getDay() + 6) % 7));
  for (let i = 0; i < 7; i++) {
    const f = masDias(lun, i), bl = bloquesAvaDia(f), cole = bl.filter((b) => b[3] === 'cole'), com = bl.find((b) => b[3] === 'comedor'), acts = bl.filter((b) => b[3] === 'act');
    const menu = ((c.menuSemana || []).find((q) => q.fecha === f) || {}).menu;
    h += `<div class="ag-d${f === hoyF ? ' hoy' : ''}"><div class="ag-dn"><b>${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][i]}</b><small>${fD(f).getDate()}</small></div><div class="ag-dc">`;
    if (cole.length) h += `<span class="ag-t cole">🏫 Cole ${esc(cole[0][0])}–${esc(cole[cole.length - 1][1])}</span>`;
    if (com) h += `<span class="ag-t comedor">🍽️ Comedor hasta las 16:00</span>`;
    acts.forEach((b) => { h += `<span class="ag-t act">🩰 ${esc(b[0])} ${esc(b[2])}${quien(b[4]) ? ' · ' + esc(quien(b[4])) : ''}</span>`; });
    if (!bl.length) h += '<span class="ag-t libre">🏠 En casa</span>';
    if (menu) h += `<small class="ag-mn">${esc(menu)}</small>`;
    h += '</div></div>';
  }
  h += '</div><button class="btn sec" onclick="cerrarModal()">Cerrar</button>';
  modal(h);
}

/* 3.57 · Menú del comedor cargado desde comedor.json (una vez por mes) */
async function cargarComedorAuto() {
  try {
    if (!S.d || !S.d.avaExtra || !S.d.fecha) return;
    const r = await fetch('comedor.json?v=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
    const j = await r.json(), clave = 'fm_comedor_' + j.mes + '_' + Object.keys(j.dias).length;
    if (localStorage.getItem(clave)) return;
    const sem = ((S.d.avaExtra || {}).cole || {}).menuSemana || [], hoyF = S.d.fecha;
    const yaEsta = (f) => (sem.find((q) => q.fecha === f) || {}).menu === j.dias[f];
    const dias = Object.keys(j.dias).filter((f) => f >= hoyF && !yaEsta(f));
    for (const f of dias) await new Promise((ok) => call('menuDia', { fecha: f, texto: j.dias[f] }, (st) => { if (st) S.d = st; ok(); }, true));
    localStorage.setItem(clave, '1');
    if (dias.length) { render(); toast('🍽️ Menú del comedor apuntado'); }
  } catch (e) {}
}
setInterval(() => { if (S.d && !window.__fmCom) { window.__fmCom = 1; cargarComedorAuto(); } }, 3000);

/* 3.59 · Pádel con monedas: cuenta atrás */
function tarjetaPadel(p) {
  if (!p || (!p.proximos.length && !p.deuda)) return '';
  const pr = p.proximos[0];
  let h = `<div class="padel-c${p.deuda ? ' deuda' : ' ok'}" onclick="verMonedas(S.d.yo.id)"><div class="pc-t"><b>🎾 Pádel</b><span>${p.coste} monedas cada partido</span></div>`;
  h += p.deuda ? `<div class="pc-g">Estás en <b>−${p.deuda}</b></div><small>Te faltan <b>${p.deuda}</b> monedas para volver a 0. Tareas de casa y listo. Mientras estés en negativo, tú no puedes canjear cartas.</small>` : `<small>✅ Estás al día: te quedan ${p.saldo} monedas.</small>`;
  if (pr) h += `<div class="pc-n">Próximo: <b>${esc(pr.txt)}${pr.inicio ? ' · ' + esc(pr.inicio) : ''}</b> · ya descontado (−${pr.coste})${p.proximos.length > 1 ? ` <small>(+${p.proximos.length - 1} más estas dos semanas)</small>` : ''}</div>`;
  return h + '</div>';
}

/* 3.61 · Carta exclusiva de pádel (se juega sola desde el calendario) */
function descCarta(c) { return /2 horas|horas para m/i.test(c.nombre) ? 'Solo 2 horas para ti, para hacer lo que quieras' : c.descripcion; }
function cartaPadel(p) {
  if (!p) return '';
  const pr = p.proximos[0];
  return `<div class="sec-t">Tu carta de pádel</div><div class="carta-padel" onclick="verMonedas(S.d.yo.id)">
    <div class="cp-pista"><i></i><i></i><span>🎾</span></div>
    <div class="cp-txt"><b>Pádel</b><span class="cp-pr">${p.coste} monedas</span>
    <small>Se juega sola: en cuanto apuntas un pádel en tu calendario, se descuenta. Si lo borras antes, te las devuelve.</small>
    <div class="cp-est">${pr ? `Próximo: <b>${esc(pr.txt)}${pr.inicio ? ' · ' + esc(pr.inicio) : ''}</b> · ya descontado` : 'Sin pádel apuntado estas dos semanas'}</div>
    ${p.deuda ? `<div class="cp-deu">Estás en −${p.deuda} · te faltan ${p.deuda} monedas</div><small>Mientras estés en negativo, tú no puedes canjear cartas.</small>` : `<div class="cp-ok">✅ Al día · te quedan ${p.saldo}</div>`}</div></div>`;
}

/* ===== 3.64 · Abrir rápido aunque haya poca cobertura ===== */
function claveUltimo() { return 'fm_ultimo_' + (S.user || ''); }
let FM_ULT_T = 0;
function guardarUltimo(r) {
  S.dViejo = false; avisoActualizando(false);
  if (!window.__fmPre && r.yo) { window.__fmPre = 1; setTimeout(precargarCal, 100); }
  if (Date.now() - FM_ULT_T < 20000) return; FM_ULT_T = Date.now();
  try { const t = JSON.stringify({ t: Date.now(), d: r }); if (t.length < 2500000) localStorage.setItem(claveUltimo(), t); } catch (e) { try { localStorage.removeItem(claveUltimo()); } catch (e2) {} }
}
function leerUltimo() {
  try { const o = JSON.parse(localStorage.getItem(claveUltimo()) || 'null'); if (!o || !o.d || Date.now() - o.t > 3 * 864e5) return null; return o.d; } catch (e) { return null; }
}
function avisoActualizando(on, txt) {
  let el = document.getElementById('fm-act');
  if (!on) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'fm-act'; document.body.appendChild(el); }
  el.textContent = txt || '⏳ Actualizando…';
}
let FM_REINT = 0;
function sinCobertura(action) {
  if (action === 'usuarios' && S.d) return;
  if (S.d) { avisoActualizando(true, '📶 Sin cobertura: ves lo último guardado. Reintentando…'); }
  else toast('Hay poca cobertura. Lo intento otra vez…');
  clearTimeout(FM_REINT);
  FM_REINT = setTimeout(() => { if (action === 'usuarios' && !S.d) inicio(); else refrescar(true); }, 10000);
}

/* 3.65 · «Despertar a Ava» y «Ava» siempre con mayúscula en los nombres de tareas */
function arreglarNombresTareas(o, n) {
  n = n || 0; if (!o || typeof o !== 'object' || n > 5) return;
  if (Array.isArray(o)) { o.forEach((x) => arreglarNombresTareas(x, n + 1)); return; }
  if (typeof o.nombre === 'string' && ('estado' in o || 'hora' in o)) o.nombre = o.nombre.replace(/despegar\s+(a\s+)?ava/ig, 'Despertar a Ava').replace(/\bava\b/g, 'Ava');
  Object.keys(o).forEach((k) => { const v = o[k]; if (v && typeof v === 'object' && k !== 'foto') arreglarNombresTareas(v, n + 1); });
}

/* 3.65 · Caché del calendario (por rango de días), en memoria y en el móvil */
const FM_CALC = {};
function calCacheLeer(a, b) {
  const k = a + '|' + b; if (FM_CALC[k]) return FM_CALC[k];
  let o = {}; try { o = JSON.parse(localStorage.getItem('fm_cal_' + (S.user || '')) || '{}'); } catch (e) {}
  if (o[k] && Date.now() - o[k].t < 7 * 864e5) return (FM_CALC[k] = o[k].d);
  /* 3.66: si hay guardado un rango más grande que lo cubre (el mes), se recorta al momento */
  const todos = Object.assign({}, ...Object.keys(o).filter((x) => Date.now() - o[x].t < 7 * 864e5).map((x) => ({ [x]: o[x].d })), FM_CALC);
  const kk = Object.keys(todos).find((x) => { const [a2, b2] = x.split('|'); return a2 <= a && b2 >= b; });
  if (!kk) return null;
  const src = todos[kk], r = {};
  Object.keys(src).forEach((p) => { const v = src[p]; r[p] = Array.isArray(v) && v.length && v[0] && typeof v[0] === 'object' && 'fecha' in v[0] ? v.filter((x) => x.fecha >= a && x.fecha <= b) : v; });
  r.desde = a; r.hasta = b; return r;
}
/* Al abrir la app, se guarda por detrás el calendario de este mes y el siguiente: así abre al momento */
function precargarCal() {
  if (!S.d || !S.d.fecha || S.d.modo === 'ava') return;
  const f = S.d.fecha, d = fD(f);
  [0, 1].forEach((m, i) => setTimeout(() => {
    const ini = iso(new Date(d.getFullYear(), d.getMonth() + m, 1)), fin = iso(new Date(d.getFullYear(), d.getMonth() + m + 1, 0));
    const a = masDias(ini, -((fD(ini).getDay() + 6) % 7)), b = masDias(fin, (7 - fD(fin).getDay()) % 7);
    call('cal', { desde: a, hasta: b }, (r) => { if (r && !r.error) calCacheGuardar(a, b, r); }, true);
  }, 6000 + i * 5000));
}
function calCacheGuardar(a, b, r) {
  const k = a + '|' + b; FM_CALC[k] = r;
  try {
    const clave = 'fm_cal_' + (S.user || ''), o = JSON.parse(localStorage.getItem(clave) || '{}'); o[k] = { t: Date.now(), d: r };
    Object.keys(o).sort((x, y) => o[y].t - o[x].t).slice(8).forEach((x) => delete o[x]);
    const t = JSON.stringify(o); if (t.length < 1500000) localStorage.setItem(clave, t); else localStorage.removeItem(clave);
  } catch (e) {}
}

/* 3.65 · Walkie de Ava: si no contestan en 30 s, Lumi le propone un audio; 2 min sin volver a llamar a esa persona */
let LL_T30 = 0;
function ocupadoAva(para, colgar) {
  clearTimeout(LL_T30);
  try { localStorage.setItem('fm_llcd_' + para, String(Date.now() + 120000)); } catch (e) {}
  const nom = nomW(para), a = /mam|mar[ií]a|abuela|tía|tia/i.test(nom) ? 'a' : 'o';
  const txt = `${nom} está ocupad${a} ahora, ¿le dejas un audio?`;
  const boton = `<button class="btn wk-rec ll-audio" onclick="grabar(this,'${esc(para)}')">🎤 Grabar un audio para ${esc(nom)}</button>`;
  if (colgar && LL.vivo) { const id = LL.id; if (id) rapido('colgar', { id }, null, () => {}); finLlamadaUI(txt, 'Toca el botón y habla. Vuelve a tocar para enviarlo.', boton, 60000); }
  else { Object.keys(LL).forEach((k) => delete LL[k]); LL.con = para; pantallaLlamada(txt, 'Toca el botón y habla. Vuelve a tocar para enviarlo.', boton + '<button class="btn sec" style="max-width:280px" onclick="const c=$(\'llamada\');if(c)c.remove()">Cerrar</button>', para); }
  setTimeout(() => { try { hablar(txt); } catch (e) {} }, 500);
}
/* Llamadas perdidas seguidas de la misma persona, en un solo aviso: «5 llamadas perdidas de Ava (19:49–19:53)» */
function tsMs(ts) { const m = /(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)/.exec(String(ts || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() : 0; }
function diaW(ts) {
  const m = /(\d{4})-(\d\d)-(\d\d)/.exec(String(ts || '')); if (!m) return '';
  const f = m[0], hoyF = S.d.fecha, ayer = masDias(hoyF, -1);
  return f === hoyF ? 'Hoy' : f === ayer ? 'Ayer' : +m[3] + ' ' + (MESES[+m[2] - 1] || '').slice(0, 3);
}
function agruparLlamadas(lista) {
  const out = [];
  lista.forEach((w) => {
    const u = out[out.length - 1];
    /* 3.66: solo se juntan las que están a menos de 10 minutos entre sí */
    if (w.tipo === 'llamada' && u && u.tipo === 'llamada' && u.de === w.de && u.para === w.para && Math.abs(tsMs(w.ts) - tsMs(u.ts)) < 10 * 60000) { u.n = (u.n || 1) + 1; u.ts = w.ts; u.id = w.id; return; }
    out.push(w.tipo === 'llamada' ? Object.assign({ n: 1, ts0: w.ts }, w) : w);
  });
  return out;
}

function fichaPrimeroLengua() { sonido('burbuja'); hablar('¡Primero una de letras! Luego puedes hacer esta.'); toast('✏️ Primero una de letras'); }

/* 3.65 · Racha semanal en Hoy */
function tarjetaRacha(r) {
  if (!r) return '';
  const n = r.semanas || 0, fuego = n ? '🔥'.repeat(Math.min(n, 5)) : '🔥';
  const est = r.fallos ? `<span class="rc-mal">⚠ ${r.fallos} sin hacer a su hora esta semana: este domingo no hay premio</span>` : `<span class="rc-ok">✅ Vas limpio: el domingo +${r.premio}</span>`;
  return `<div class="racha-c${r.fallos ? ' mal' : ''}"><div class="rc-n"><b>${fuego}</b><span>Racha: <b>${n}</b> ${n === 1 ? 'semana' : 'semanas'}</span></div>${est}${r.rota ? `<small>💔 Se rompió tu racha de ${r.rota} ${r.rota === 1 ? 'semana' : 'semanas'}</small>` : ''}</div>`;
}
/* 3.65 · «Tu día» visual: mañana · tarde · noche */
function icoTarea(n) {
  const t = String(n || '').toLowerCase();
  const M = [[/lavadora|secadora|ropa|tender|doblar|plancha/, '🧺'], [/desayuno|cena|comida|cocinar|merienda/, '🍳'], [/llevar|recoger|cole/, '🚗'], [/ducha|baño de ava|pijama/, '🛁'], [/deberes|leer|ficha/, '📚'],
    [/barrer|fregar|aspirar|suelo/, '🧹'], [/baño|wc|váter/, '🚽'], [/cama|ventilar/, '🛏️'], [/basura|reciclaje/, '🗑️'], [/lavavajillas|platos/, '🍽️'], [/compra/, '🛒'], [/ava|despertar|vestir|preparar a/, '👧'], [/perro|gato|planta/, '🌱']];
  const x = M.find((m) => m[0].test(t)); return x ? x[1] : '🔹';
}
function tuDiaVisual(a) {
  let d = null; try { d = JSON.parse(String(a.texto).slice(7)); } catch (e) {}
  if (!d) return '';
  const fila = (x) => `<div class="td-f"><span class="td-h">${esc(x.h || '·')}</span><span class="td-i">${x.h ? icoTarea(x.n) : '📌'}</span><span class="td-n">${esc(x.n)}</span>${x.m ? `<span class="td-m">+${x.m}</span>` : ''}</div>`;
  /* 3.72: si es el de hoy, con el reparto de ahora (no el de la mañana) */
  if (S.d && String(a.ts || '').slice(0, 10) === S.d.fecha && S.d.hoy) {
    const yo = S.d.yo.id, mias = S.d.hoy.filter((t) => t.quien === yo && t.estado === 'pendiente');
    d.tareas = mias.map((t) => ({ h: t.hora || '', n: t.nombre, m: t.monedas || 0 }));
    d.urgente = (S.d.atrasadas || []).filter((t) => t.quien === yo).map((t) => ({ h: '', n: t.nombre, atr: t.dias || 1 })).concat(mias.filter((t) => t.conflicto).map((t) => ({ h: t.hora, n: t.nombre })));
    d.enJuego = mias.reduce((s2, t) => s2 + (Number(t.monedas) || 0), 0); d.saldo = S.d.yo.saldo; if (S.d.yo.racha) d.racha = S.d.yo.racha.semanas;
  }
  const tramos = [['🌅', 'Mañana', (x) => x.h && x.h < '14:00'], ['🌆', 'Tarde', (x) => x.h >= '14:00' && x.h < '20:00'], ['🌙', 'Noche', (x) => x.h >= '20:00'], ['📌', 'Cuando puedas', (x) => !x.h]];
  let h = `<div class="av-item tudia${a.leido ? '' : ' nuevo'}"><div class="td-top"><b>☀️ Tu día</b><small>${esc(a.ts)}</small></div>`;
  h += `<div class="td-kpi"><div><b>${d.enJuego}</b><small>🪙 en juego hoy</small></div><div><b class="${d.saldo < 0 ? 'neg' : ''}">${d.saldo}</b><small>monedas</small></div><div><b>${d.racha}</b><small>🔥 racha</small></div></div>`;
  if (d.rota) h += `<div class="td-rota">💔 Se rompió tu racha de ${d.rota} ${d.rota === 1 ? 'semana' : 'semanas'}</div>`;
  if ((d.urgente || []).length) h += `<div class="td-urg"><b>⚠ Lo primero</b>${d.urgente.map((x) => `<div class="td-f"><span class="td-h">${x.atr ? 'hace ' + x.atr + ' d' : esc(x.h || '')}</span><span class="td-i">${icoTarea(x.n)}</span><span class="td-n">${esc(x.n)}</span></div>`).join('')}</div>`;
  tramos.forEach(([ic, nom, f]) => { const l = (d.tareas || []).filter(f); if (l.length) h += `<div class="td-b"><div class="td-bt">${ic} ${nom}</div>${l.map(fila).join('')}</div>`; });
  if (!(d.tareas || []).length) h += '<div class="td-b"><div class="td-bt">🎉 Hoy no tienes tareas asignadas</div></div>';
  if ((d.agenda || []).length) h += `<div class="td-b ag"><div class="td-bt">📅 Agenda</div>${d.agenda.map((x) => `<div class="td-f"><span class="td-h">${esc(x.h || 'Día')}</span><span class="td-n">${esc(x.n)}</span></div>`).join('')}</div>`;
  return h + '</div>';
}

/* ================= 3.66 · La app se organiza sola ================= */
/* «🔄 Recalcular»: primero reparte sola; lo que no cabe o está atrasado, una a una con botones grandes */
function rcNecesitan(d) {
  const yo = d.yo.id;
  const l = d.hoy.filter((t) => t.estado === 'pendiente' && t.quien !== 'ava' && (t.conflicto || t.quien === 'reparto' || (t.valida === 'rechazada' && t.quien === yo)))
    .concat((d.atrasadas || []).filter((t) => t.quien !== 'ava' && (t.quien === yo || t.quien === 'reparto' || t.quien === 'juntos')));
  const v = {}; return l.filter((t) => !v[t.id] && (v[t.id] = 1)).map((t) => t.id);
}
/* 3.67: se abre al momento con lo que hay; el reparto y las respuestas se guardan por detrás */
let RC_COLA = Promise.resolve();
function rcEnviar(a, p) {
  RC_COLA = RC_COLA.then(() => new Promise((ok) => { call(a, p, (r) => { if (r && (r.yo || r.hoy)) { S.d = r; if (!$('modal').classList.contains('show')) render(); } ok(); }, true); setTimeout(ok, 40000); }));
}
function recalcularPreguntas() {
  cerrarModal();
  S.rcLista = rcNecesitan(S.d); S.rcN = S.rcLista.length;
  RC_COLA = RC_COLA.then(() => new Promise((ok) => {
    call('replanificar', {}, (r) => {
      if (r && r.yo) {
        S.d = r; const siguen = rcNecesitan(r), actual = S.rcLista[0];
        S.rcLista = S.rcLista.filter((id) => id === actual || siguen.indexOf(id) >= 0).concat(siguen.filter((id) => S.rcLista.indexOf(id) < 0 && !(S.rcHechos || {})[id]));
        S.rcN = Object.keys(S.rcHechos || {}).length + S.rcLista.length;
        if (!$('modal').classList.contains('show')) { render(); if (S.rcLista.length && S.rcAbierto) rcPaso(); else if (S.rcAbierto && !S.rcLista.length) { S.rcAbierto = false; toast('✅ Todo organizado: nada que decidir'); } }
      }
      ok();
    }, true);
    setTimeout(ok, 40000);
  }));
  S.rcHechos = {}; S.rcAbierto = true;
  if (!S.rcLista.length) { toast('🔄 Recolocando… Si algo no cabe, te pregunto'); S.rcAbierto = true; return; }
  rcPaso();
}
function rcTarea(id) { const d = S.d; return d.hoy.concat(d.atrasadas || []).find((t) => t.id === id); }
function rcPaso() {
  let t = null;
  while (S.rcLista.length && !(t = rcTarea(S.rcLista[0]))) S.rcLista.shift();
  if (!t) { cerrarModal(); S.rcAbierto = false; toast('✅ Listo: todo organizado'); render(); return; }
  const d = S.d, n = Math.max(1, S.rcN - S.rcLista.length + 1), apl = t.aplazada || 0;
  const motivo = t.valida === 'rechazada' ? `${esc(d.otro.nombre)} no puede` : t.dias ? `Atrasada ${t.dias} ${t.dias === 1 ? 'día' : 'días'}` : t.quien === 'reparto' ? 'No cabe hoy en ningún hueco' : `${esc(quienTxt(t.quien))} está ocupado a esa hora`;
  modal(`<div class="rc"><div class="rc-top"><span>${n} de ${S.rcN}</span><button class="rc-x" aria-label="Cerrar" onclick="rcLuego()">✕</button></div>
    <div class="rc-ico">${icoTarea(t.nombre)}</div><h3>${esc(t.nombre)}</h3>
    <p class="rc-mot">${t.hora ? esc(t.hora) + ' · ' : ''}${motivo}${apl ? ` · <b>aplazada ${apl}/2</b>` : ''}</p>
    <div class="rc-b"><button class="rc-q yo" onclick="rcDecidir('yo')">🙋 Yo</button><button class="rc-q otro" onclick="rcDecidir('otro')">${esc(d.otro.nombre)}</button>
    <button class="rc-q cui" onclick="rcDecidir('cuidadora')">👩‍🍼 Cuidadora</button>${apl < 2 ? `<button class="rc-q apl" onclick="rcAplazar()">📅 Aplazar</button>` : '<div class="rc-max">Ya se aplazó 2 veces: hoy hay que hacerla</div>'}</div><button class="btn sec rc-luego" onclick="rcLuego()">Luego</button></div>`);
}
function rcAplazar() {
  const f = S.d.fecha;
  modal(`<div class="rc"><div class="rc-top"><span>¿A qué día?</span><button class="x-cerrar" onclick="rcPaso()">←</button></div>
    <div class="rc-b"><button class="rc-q apl" onclick="rcDecidir('aplazar',{dias:1})">Mañana</button><button class="rc-q apl" onclick="rcDecidir('aplazar',{dias:2})">Pasado mañana</button>
    <label class="rc-q dia">📆 Elegir día<input type="date" min="${masDias(f, 1)}" onchange="rcDecidir('aplazar',{fecha:this.value})"></label></div></div>`);
}
function rcDecidir(que, extra) {
  const id = S.rcLista[0]; if (!id) return;
  S.rcHechos = S.rcHechos || {}; S.rcHechos[id] = 1; S.rcLista.shift(); sonido('pop');
  rcEnviar('decidir', Object.assign({ id, que }, extra || {}));
  rcPaso();
}
/* Pasar una tarea: «No puedo» (el otro acepta, sin penalización) o «No quiero» (carta de 8 monedas) */
function pasarTarea(id) {
  const d = S.d, t = buscarTarea(id); if (!t) return;
  const puedeCarta = d.yo.saldo >= 8 && !d.bloqueos.length;
  modal(`<div class="rc"><div class="rc-top"><span>Pasar a ${esc(d.otro.nombre)}</span><button class="x-cerrar" onclick="cerrarModal()">✕</button></div><div class="rc-ico">${icoTarea(t.nombre)}</div><h3>${esc(t.nombre)}</h3>
    <div class="rc-b"><button class="rc-q otro" data-id="${id}" onclick="cerrarModal();act('relevo',{id:this.dataset.id},'Petición enviada a ${esc(d.otro.nombre)}')">🙏 No puedo<small>trabajo, cita o imprevisto · ${esc(d.otro.nombre)} tiene que aceptar · no pierdes nada</small></button>
    <button class="rc-q apl" data-id="${id}" ${puedeCarta ? '' : 'disabled'} onclick="cerrarModal();act('pasarNoQuiero',{id:this.dataset.id},'Carta usada: ahora es de ${esc(d.otro.nombre)}')">🃏 No quiero<small>${puedeCarta ? 'carta «Cambiar una tarea hoy» · −8 monedas' : 'necesitas 8 monedas (y no estar bloqueado)'}</small></button></div></div>`);
}
/* Tareas adelantadas */
function verAdelantar() {
  const l = (S.d.yo.proximas || []);
  if (!l.length) { toast('No hay nada que adelantar ahora'); return; }
  const man = l.filter((x) => x.fecha !== S.d.fecha), hoyL = l.filter((x) => x.fecha === S.d.fecha);
  const fila = (x, i) => `<button class="adel-f" onclick="hacerAdelantada(${i})"><span>${icoTarea(x.nombre)}</span><b>${esc(x.nombre)}</b><small>${esc(x.hora || '')}</small><i>+${x.monedas}</i></button>`;
  S.adelL = l;
  modal(`<h3>⏩ Dejar hecho algo de antes</h3><p class="nota">Si ya lo has hecho o preparado, márcalo: suma sus monedas y ese día ya no vuelve a salir.</p>
    ${hoyL.length ? '<div class="sec-t">Más tarde hoy</div>' + hoyL.map((x) => fila(x, l.indexOf(x))).join('') : ''}${man.length ? '<div class="sec-t">Mañana</div>' + man.map((x) => fila(x, l.indexOf(x))).join('') : ''}
    <button class="btn sec" onclick="cerrarModal()">Cerrar</button>`);
}
function hacerAdelantada(i) { const x = S.adelL[i]; if (!x) return; cerrarModal(); act('adelantar', x.id ? { id: x.id } : { tareaId: x.tareaId, fecha: x.fecha }, '⏩ ¡Adelantada! Cuando ' + S.d.otro.nombre + ' la valide, suma sus monedas'); }

function rcLuego() { S.rcAbierto = false; S.rcLista = []; cerrarModal(); render(); }

/* 3.67: si el servidor no trae recomendación, se calcula aquí (la primera, de Lengua) */
function recFichas(fi) {
  let r = (fi.recomendadas || []).filter((t) => FICHAS.find((f) => f[1] === t));
  const ab = (fi.abiertas || []).filter((t) => FICHAS.find((f) => f[1] === t)), esL = (t) => (FICHAS.find((f) => f[1] === t) || [])[0] === 'lengua';
  if (!r.length) { const L = ['bd', 'silabas', 'letras', 'leer', 'ordenar', 'rimas', 'frases'].filter((t) => ab.indexOf(t) >= 0), M = ab.filter((t) => !esL(t)); r = [L[0], M[0], L[1]].filter(Boolean); }
  const l1 = r.find(esL) || ab.find(esL); if (l1) r = [l1].concat(r.filter((t) => t !== l1));
  return r.slice(0, 3);
}

/* 3.68 · Las recomendaciones de Lumi nunca vacías, ni para los padres ni en la tablet de Ava */
function normFichasInfo(fi) {
  fi = fi || {};
  const ids = FICHAS.map((f) => f[1]), nuevas = ['rimas', 'frases', 'reloj', 'decenas'];
  let ab = (fi.abiertas || []).filter((t) => ids.indexOf(t) >= 0);
  if (!ab.length) ab = ids.filter((t) => nuevas.indexOf(t) < 0);
  fi.abiertas = ab; fi.dominadas = (fi.dominadas || []).filter((t) => ids.indexOf(t) >= 0);
  fi.recomendadas = recFichas(fi);
  if (!fi.primeraLengua) fi.primeraLengua = fi.recomendadas[0] || 'bd';
  return fi;
}
function normFichas(r) {
  try {
    if (r.avaExtra) r.avaExtra.fichasInfo = normFichasInfo(r.avaExtra.fichasInfo);
    if (r.modo === 'ava' || r.fichasInfo) r.fichasInfo = normFichasInfo(r.fichasInfo);
  } catch (e) {}
}

/* 3.72 · Resumen de la noche visual */
function resumenVisual(a) {
  let d = null; try { d = JSON.parse(String(a.texto).slice(9)); } catch (e) {}
  if (!d) return '';
  let h = `<div class="av-item tudia rsn${a.leido ? '' : ' nuevo'}"><div class="td-top"><b>🌙 Resumen del día</b><small>${esc(a.ts)}</small></div><div class="rs-p">`;
  (d.personas || []).forEach((p) => {
    const pct = p.total ? Math.round(p.hechas / p.total * 100) : 100, ud = p.rol === 'nina' ? '⭐' : '🪙';
    h += `<div class="rs-c"><div class="rs-n"><b>${esc(p.nombre)}</b><span>${p.hechas}/${p.total} hechas</span></div><div class="rs-bar"><i style="width:${pct}%;background:${esc(p.color || '#7C5CFF')}"></i></div>
      <div class="rs-m"><span class="${p.hoy < 0 ? 'neg' : 'pos'}">${p.hoy >= 0 ? '+' : ''}${p.hoy} ${ud} hoy</span><span>${ud} ${p.saldo}</span></div>`;
    if (p.pend.length) h += '<div class="rs-l">' + p.pend.map((x) => `<div class="td-f"><span class="td-h">${esc(x.h || '·')}</span><span class="td-i">${x.h ? icoTarea(x.n) : '📌'}</span><span class="td-n">${esc(x.n)}</span>${x.pasa ? '<span class="rs-pasa">→ mañana</span>' : ''}</div>`).join('') + '</div>';
    else h += '<div class="rs-ok">🎉 ¡Todo hecho!</div>';
    h += '</div>';
  });
  h += '</div>';
  if ((d.validar || []).length) h += `<div class="td-b"><div class="td-bt">✅ Validar antes de dormir</div>${d.validar.map((v) => `<div class="rs-v"><b>${esc(v.nombre)}:</b> ${esc(v.l.join(', '))}</div>`).join('')}<small class="rs-s">Lo que no validéis esta noche cuenta solo.</small></div>`;
  if ((d.bloqueos || []).length) h += `<div class="td-rota">🔒 ${esc(d.bloqueos.join(' · '))}</div>`;
  if ((d.fichas || []).length) h += `<div class="td-b"><div class="td-bt">📝 Fichas de Ava</div><div class="rs-fi">${d.fichas.map((x) => `<span>${esc(x.n)} <b>${x.a}/${x.t}</b></span>`).join('')}</div></div>`;
  if (d.mensajeAva) h += `<button class="btn sec rs-msg" onclick="cerrarModal();formMensajeAva()">💌 Dejarle un mensaje a Ava para mañana</button>`;
  return h + '</div>';
}

/* ================= 3.74 · Cambios de horario con confirmación ================= */
function evTxt(e) {
  if (!e) return '';
  const h = e.inicio ? e.inicio + (e.fin ? '–' + e.fin : '') : 'Todo el día';
  return h + ' · ' + (e.titulo || e.t || '');
}
function evPorId(id) {
  const l = ((S.cal || {}).eventos || []).concat(S.d.eventosHoy || []);
  return l.find((e) => e.id === id) || null;
}
function evsQueChocan(f, ini, fin, q) {
  const c = (S.cal && S.cal.eventos) ? S.cal : calCacheLeer(f, f) || {}, a = ini ? aMin(ini) : 0, b = fin ? aMin(fin) : (ini ? aMin(ini) + 60 : 24 * 60);
  return (c.eventos || []).filter((e) => e.fecha === f && e.inicio && e.origen !== 'horario' && (e.quien === q || e.lleva === q || e.lleva === 'juntos' || e.quien === 'familia') && aMin(e.inicio) < b && aMin(e.fin || e.inicio) > a);
}
function confirmarCambio(f, antes, ahora, onSi, onNo, nuevo) {
  const li = (l, vacio) => l.length ? l.map((x) => `<div class="cb-i">${esc(x)}</div>`).join('') : `<div class="cb-i vacio">${vacio}</div>`;
  S.cbSi = onSi; S.cbNo = onNo || null;
  modal(`<div class="cb"><div class="cb-t">📅 ${esc(textoDiaCorto(f))}</div>
    <div class="cb-b antes${nuevo ? ' sigue' : ''}"><small>${nuevo ? 'A esa hora ya tienes' : 'Tenías esto'}</small>${li(antes, 'Nada a esa hora')}</div><div class="cb-fl">${nuevo ? '➕' : '⬇️'}</div>
    <div class="cb-b ahora"><small>${nuevo ? 'Se añade' : 'Ahora'}</small>${li(ahora, 'Nada (se quita)')}</div>
    <h3>¿Lo cambio?</h3><div class="rc-b"><button class="rc-q otro" onclick="cerrarModal();const f=S.cbSi;S.cbSi=null;f&&f()">✅ Sí, cámbialo</button><button class="rc-q apl" style="background:#8A8399" onclick="cerrarModal();const f=S.cbNo;S.cbNo=null;f&&f();toast('Lo dejo como estaba')">✋ No</button></div></div>`);
}
function textoDiaCorto(f) { try { return f === S.d.fecha ? 'Hoy' : f === masDias(S.d.fecha, 1) ? 'Mañana' : fD(f).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return f; } }
function confirmarPropuestas(l) {
  const a = l.shift(); if (!a) return;
  const sig = () => setTimeout(() => confirmarPropuestas(l), 300);
  if (a.tipo === 'evento') confirmarCambio(a.fecha, evsQueChocan(a.fecha, a.inicio, a.fin, a.quien || S.d.yo.id).map(evTxt), [evTxt(a)], () => call('aplicarPropuesta', { a }, (r) => { S.d = r; S.cal = null; render(); toast('Cambiado ✅'); sig(); }), sig, true);
  else confirmarCambio(a.fecha, ['Tu horario de ese día'], [a.estado === 'borrar' ? 'Sin horario' : a.estado === 'libra' ? '🌴 Libra' : '💼 Trabaja ' + (a.horas || '') + (a.lugar === 'casa' ? ' (en casa)' : '')], () => call('aplicarPropuesta', { a }, (r) => { S.d = r; S.cal = null; render(); toast('Cambiado ✅'); sig(); }), sig);
}
/* Cambios que llegan del calendario: tarjeta arriba en Hoy (y en Avisos) hasta que se conteste */
const cbFmt = (x) => String(x).replace(/^(\d\d:\d\d)-(\d\d:\d\d) /, '$1–$2 · ');
function cambioHtml(c) {
  return `<div class="cb-card"><b>📅 Ha cambiado tu calendario · ${esc(c.txt || '')}</b>
    <div class="cb-b antes"><small>Tenías esto</small>${(c.antes || []).length ? c.antes.map((x) => `<div class="cb-i">${esc(cbFmt(x))}</div>`).join('') : '<div class="cb-i vacio">Nada</div>'}</div>
    <div class="cb-b ahora"><small>Ahora</small>${(c.ahora || []).length ? c.ahora.map((x) => `<div class="cb-i">${esc(cbFmt(x))}</div>`).join('') : '<div class="cb-i vacio">Nada (se ha quitado)</div>'}</div>
    <p class="cb-p">¿Recoloco el día? (recorto la oficina y reparto las tareas que choquen)</p>
    <div class="fila2"><button class="btn" onclick="responderCambio('${esc(c.id)}',true)">✅ Sí, cámbialo</button><button class="btn sec" onclick="responderCambio('${esc(c.id)}',false)">✋ No</button></div></div>`;
}
function tarjetasCambio() { return ((S.d.yo || {}).cambios || []).map(cambioHtml).join(''); }
function responderCambio(id, si) {
  cerrarModal();
  call('cambioHorario', { id, si }, (r) => { S.d = r; S.cal = null; render(); toast(si ? '✅ Día recolocado' : 'Lo dejo como estaba'); });
}
function cambioAviso(a) {
  let c = null; try { c = JSON.parse(String(a.texto).slice(8)); } catch (e) {}
  if (!c) return '';
  const pend = ((S.d.yo || {}).cambios || []).some((x) => x.id === c.id);
  return `<div class="av-item${a.leido ? '' : ' nuevo'}">${pend ? cambioHtml(c) : `<b>📅 Cambio de calendario · ${esc(c.txt || '')}</b><span class="nota">Ya contestado.</span>`}</div>`;
}

/* ================= 3.75 · Horario del trabajo desde el planning (PDF o foto) ================= */
function pdfAImagenes(f, max) {
  const cargar = () => new Promise((ok, ko) => { if (window.pdfjsLib) return ok(); const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; sc.onload = ok; sc.onerror = ko; document.head.appendChild(sc); });
  return cargar().then(async () => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise, out = [];
    for (let n = 1; n <= Math.min(pdf.numPages, max || 4); n++) {
      const pg = await pdf.getPage(n), v0 = pg.getViewport({ scale: 1 }), e = Math.min(3, 2200 / Math.max(v0.width, v0.height)), v = pg.getViewport({ scale: e });
      const cv = document.createElement('canvas'); cv.width = v.width; cv.height = v.height; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
      await pg.render({ canvasContext: cx, viewport: v }).promise; out.push(cv.toDataURL('image/jpeg', 0.85));
    }
    return out;
  });
}
async function subirHorarioTrabajo(inp, q) {
  const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return;
  modal(`<div style="text-align:center;padding:20px">${typeof lumiImg === 'function' ? lumiImg(80, 'piensa') : ''}<h3>Leyendo el horario…</h3><p class="nota">Busco a ${esc(nombreDe(q))} en el planning. Tarda unos segundos.</p></div>`);
  try {
    const t0 = Date.now(); S.hrT = { kb: Math.round(f.size / 1024) };
    S.hrTexto = ''; S.hrImgs = [];
    if (/pdf/i.test(f.type)) { S.hrTexto = await pdfATexto(f, 6); if (S.hrTexto.length < 50) S.hrImgs = await pdfAImagenes(f, 4); }
    else S.hrImgs = [await comprimirA(f, 1600)];
    S.hrT.preparar = Date.now() - t0; S.hrT.envioKb = Math.round((S.hrTexto.length + S.hrImgs.join('').length) / 1024);
    S.hrQ = q; S.hrResp = []; leerHorarioIA();
  } catch (e) { cerrarModal(); toast('No he podido abrir el archivo'); }
}
function nombreDe(q) { const d = S.d; return q === d.yo.id ? d.yo.nombre : q === d.otro.id ? d.otro.nombre : q; }
function leerHorarioIA() {
  const t1 = Date.now();
  call('leerHorario', { imgs: S.hrTexto ? [] : S.hrImgs, texto: S.hrTexto, quien: S.hrQ, respuestas: S.hrResp }, (r) => {
    const L = r && r.lectura; if (!L) { cerrarModal(); return; }
    S.hrT.total = Date.now() - t1; S.hrT.ia = L.ms || 0; S.hrT.modo = L.modo;
    S.hrL = L; S.hrDudas = (L.dudas || []).slice();
    if (S.hrDudas.length) hrDuda(); else hrConfirmar();
  });
}
/* Si algo no queda claro, se pregunta a ella, una cosa cada vez */
function hrDuda() {
  const du = S.hrDudas[0];
  if (!du) { modal(`<div style="text-align:center;padding:20px">${typeof lumiImg === 'function' ? lumiImg(80, 'piensa') : ''}<h3>Vuelvo a leerlo con tus respuestas…</h3></div>`); leerHorarioIA(); return; }
  const n = S.hrResp.length + 1;
  modal(`<div class="rc"><div class="rc-top"><span>Duda ${n}</span><button class="rc-x" onclick="cerrarModal()">✕</button></div><div class="rc-ico">🤔</div>
    <h3>${esc(du.pregunta)}</h3>${du.fecha ? `<p class="rc-mot">${esc(textoDiaCorto(du.fecha))}</p>` : ''}
    <div class="rc-b">${(du.opciones || []).slice(0, 4).map((o, i) => `<button class="rc-q ${['yo', 'otro', 'apl', 'cui'][i]}" data-r="${esc(o)}" onclick="hrResponder(this.dataset.r)">${esc(o)}</button>`).join('')}</div>
    <input class="campo" id="hr-otra" placeholder="O escríbelo tú (ej. M = 9:30 a 14:30)" style="margin-top:10px"><button class="btn sec" onclick="const v=$('hr-otra').value.trim();if(v)hrResponder(v)">Responder</button></div>`);
}
function hrResponder(v) { const du = S.hrDudas.shift(); S.hrResp.push({ pregunta: (du.fecha ? du.fecha + ' · ' : '') + du.pregunta, respuesta: v }); hrDuda(); }
function hrConfirmar() {
  const L = S.hrL, dias = L.dias || [];
  if (!dias.length) { modal(`<h3>No he encontrado a ${esc(L.nombre)}</h3><p class="nota">Prueba con una foto más nítida o dime cómo sale su nombre en el planning.</p><button class="btn" onclick="cerrarModal()">Vale</button>`); return; }
  const txt = (d) => d.estado === 'libra' ? '🌴 Libra' + (d.nota ? ' · ' + d.nota : '') : '💼 ' + String(d.horas || '').replace(/,/g, ' y ').replace(/-/g, '–');
  modal(`<div class="cb"><div class="cb-t" style="text-transform:none">📄 Horario de ${esc(nombreDe(L.quien))}${L.persona ? ` <small>(en el planning: ${esc(L.persona)})</small>` : ''}</div>
    <div class="hr-tabla">${dias.map((d, i) => `<div class="hr-f${L.antes[i] && L.antes[i] !== txt(d).replace(/^💼 /, 'Trabaja ') ? ' cambia' : ''}"><b>${esc(textoDiaCorto(d.fecha))}</b>${L.antes[i] ? `<s>${esc(L.antes[i])}</s>` : '<s></s>'}<span>${esc(txt(d))}</span></div>`).join('')}</div>
    <p class="hr-tiempo">⏱ ${hrTiempos()}</p><h3>¿Lo pongo así?</h3><div class="rc-b"><button class="rc-q otro" onclick="hrGuardar()">✅ Sí, ponlo</button><button class="rc-q apl" style="background:#8A8399" onclick="cerrarModal();toast('No he cambiado nada')">✋ No</button></div></div>`);
}
function hrGuardar() {
  const L = S.hrL; cerrarModal();
  call('guardarHorarioLote', { quien: L.quien, dias: L.dias, turnos: L.turnos || {} }, (r) => { S.d = r; S.cal = null; render(); toast('✅ Horario puesto: ' + L.dias.length + ' días'); });
}

/* 3.76 · El texto del PDF (los que salen de Excel lo llevan): mucho más ligero y rápido que mandar fotos */
function pdfATexto(f, max) {
  const cargar = () => new Promise((ok, ko) => { if (window.pdfjsLib) return ok(); const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; sc.onload = ok; sc.onerror = ko; document.head.appendChild(sc); });
  return cargar().then(async () => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise; let out = '';
    for (let n = 1; n <= Math.min(pdf.numPages, max || 6); n++) {
      const pg = await pdf.getPage(n), tc = await pg.getTextContent(), filas = [];
      tc.items.forEach((it) => { const t = String(it.str || '').trim(); if (!t) return; const x = it.transform[4], y = it.transform[5]; let fila = filas.find((r) => Math.abs(r.y - y) < 3); if (!fila) { fila = { y, c: [] }; filas.push(fila); } fila.c.push([x, t]); });
      filas.sort((a, b) => b.y - a.y);
      out += (n > 1 ? '\n--- página ' + n + ' ---\n' : '') + filas.map((r) => r.c.sort((a, b) => a[0] - b[0]).map((c) => c[1]).join(' | ')).join('\n') + '\n';
    }
    return out.trim();
  });
}
function hrTiempos() {
  const t = S.hrT || {}, sg = (ms) => (Math.round((ms || 0) / 100) / 10).toString().replace('.', ',') + ' s';
  return `Archivo ${t.kb} KB · preparar ${sg(t.preparar)} · enviar ${t.envioKb} KB (${t.modo === 'texto' ? 'texto' : 'fotos'}) · lectura IA ${sg(t.ia)} · total ${sg(t.total)}`;
}

/* ===================== 3.77 · MELÓDICA CON LUMI: aprender canciones trocito a trocito ===================== */
const NOTA_BASE = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };
const NOTA_NOM = ['Do', 'Do#', 'Re', 'Mib', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'Sib', 'Si'];
const NOTA_COL = { 0: '#E53935', 2: '#FB8C00', 4: '#F2B705', 5: '#43A047', 7: '#29B6F6', 9: '#3949AB', 11: '#8E24AA' };
const MEL = { cancion: null, frases: [], fi: 0, ni: 0, modo: '', lento: false, ctx: null, mic: null, tocando: 0, ok: 0 };
function colNota(m) { const pc = ((m % 12) + 12) % 12; return NOTA_COL[pc] || NOTA_COL[pc - 1] || '#999'; }
function nomNota(m) { return NOTA_NOM[((m % 12) + 12) % 12]; }
function parseNotas(txt) {
  return String(txt || '').split('/').map((fr) => fr.trim().split(/\s+/).filter(Boolean).map((t) => {
    if (t === '~') return { silencio: true, dur: 1 };
    const m = /^(do|re|mi|fa|sol|la|si)(#|b)?('|_)?([-.:]*)$/i.exec(t); if (!m) return null;
    let midi = 60 + NOTA_BASE[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] === "'" ? 12 : m[3] === '_' ? -12 : 0);
    let dur = 1; for (const c of m[4] || '') { if (c === '-') dur += 1; else if (c === '.') dur += 0.5; else if (c === ':') dur -= 0.5; }
    return { midi, dur: Math.max(0.25, dur) };
  }).filter(Boolean)).filter((f) => f.length);
}
function melAudio() { if (!MEL.ctx) MEL.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (MEL.ctx.state === 'suspended') MEL.ctx.resume(); return MEL.ctx; }
/* Sonido parecido a una melódica: lengüeta (diente de sierra + cuadrada) suavizada, con un poco de vibrato */
function tocarNota(midi, seg, cuando) {
  const c = melAudio(), t0 = cuando || c.currentTime, f = 440 * Math.pow(2, (midi - 69) / 12);
  const o1 = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), vib = c.createOscillator(), vg = c.createGain();
  o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = f; o2.frequency.value = f * 1.003;
  vib.frequency.value = 5; vg.gain.value = f * 0.004; vib.connect(vg); vg.connect(o1.frequency); vg.connect(o2.frequency);
  lp.type = 'lowpass'; lp.frequency.value = Math.min(4000, f * 5); lp.Q.value = 0.7;
  const mx = c.createGain(); mx.gain.value = 0.5; o1.connect(lp); o2.connect(mx); mx.connect(lp); lp.connect(g); g.connect(c.destination);
  const fin = t0 + Math.max(0.12, seg);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.04); g.gain.setValueAtTime(0.16, fin - 0.06); g.gain.exponentialRampToValueAtTime(0.0001, fin);
  [o1, o2, vib].forEach((o) => { o.start(t0); o.stop(fin + 0.05); });
}
function melPulso() { const c = MEL.cancion || {}; return 60 / ((c.tempo || 110) * (MEL.lento ? 0.65 : 1)); }
function abrirMelodica(id) {
  if (siNoche()) return;
  const l = S.d.canciones || [];
  const p0 = document.querySelector('.melodica'); if (p0) p0.remove();
  sonido('burbuja'); avaAhora('Melódica', 'eligiendo canción');
  const div = document.createElement('div'); div.className = 'pizarra melodica';
  div.innerHTML = `<div class="barra-p"><b style="font-size:24px;flex:1" id="mel-tit">🎹 Mi melódica</b><button class="pbtn" id="mel-volver" style="display:none" onclick="melLista()">Canciones</button><button class="pbtn" onclick="cerrarMelodica()">Salir</button></div><div id="mel-cuerpo" class="mel-cuerpo"></div>`;
  document.body.appendChild(div);
  const c = id && l.find((x) => x.id === id);
  if (c) melEmpezar(c.id); else { melLista(); hablar('¿Qué canción aprendemos con la melódica?'); }
}
function melLista() {
  melParar(); MEL.cancion = null; $('mel-volver').style.display = 'none'; $('mel-tit').textContent = '🎹 Mi melódica';
  const l = S.d.canciones || [];
  $('mel-cuerpo').innerHTML = `<div class="mel-lista">${l.map((c) => `<button class="mus-btn" style="background:${c.navidad ? '#C62828' : c.origen === 'papas' ? '#3F5BD9' : '#2EA3A3'}" data-id="${esc(c.id)}" onclick="melEmpezar(this.dataset.id)"><span>${c.navidad ? '🎄' : c.origen === 'papas' ? '🏫' : '🎵'}</span>${esc(c.titulo)}</button>`).join('')}</div>${melTeclado()}`;
}
function melEmpezar(id) {
  const c = (S.d.canciones || []).find((x) => x.id === id); if (!c) return;
  melParar(); MEL.cancion = c; MEL.frases = parseNotas(c.notas); MEL.fi = 0; MEL.ni = 0; MEL.modo = '';
  $('mel-volver').style.display = ''; $('mel-tit').textContent = '🎹 ' + c.titulo;
  avaAhora('Melódica', c.titulo);
  melPintar();
  hablar('¡Vamos con ' + c.titulo + '! La aprendemos trocito a trocito. Primero te la toco yo.');
  setTimeout(() => melEscuchar(true), 3200);
}
function melTeclado() {
  const blancas = [55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79], negras = [56, 58, 61, 63, 66, 68, 70, 73, 75, 78];
  let h = '<div class="mel-teclado">';
  blancas.forEach((m, i) => { h += `<button class="mel-b" data-m="${m}" style="--c:${colNota(m)}" onpointerdown="melTecla(${m})"><i></i><span>${nomNota(m)}${m >= 72 ? "'" : ''}</span></button>`; });
  negras.forEach((m) => { const i = blancas.indexOf(m - 1); h += `<button class="mel-n" data-m="${m}" style="left:calc(${(i + 1) * (100 / 15)}% - 2.2%)" onpointerdown="melTecla(${m})"></button>`; });
  return h + '</div>';
}
function melPintar() {
  const fr = MEL.frases, f = fr[MEL.fi] || [];
  $('mel-cuerpo').innerHTML = `<div class="mel-trocitos">${fr.map((x, i) => `<span class="${i < MEL.fi ? 'hecho' : i === MEL.fi ? 'ahora' : ''}">${i < MEL.fi ? '⭐' : i + 1}</span>`).join('')}</div>
  <div class="mel-notas" id="mel-notas">${f.map((n, i) => n.silencio ? '<b class="mel-sil">·</b>' : `<b data-i="${i}" class="${i < MEL.ni && MEL.modo === 'tu' ? 'ok' : ''}" style="--c:${colNota(n.midi)};--w:${0.8 + n.dur * 0.35}">${nomNota(n.midi)}${n.midi >= 72 ? "'" : n.midi < 60 ? '<small>grave</small>' : ''}</b>`).join('')}</div>
  <div class="mel-msg" id="mel-msg">${MEL.modo === 'tu' ? (MEL.mic ? '🎤 Te escucho: toca la nota que brilla' : '👆 Toca la nota que brilla') : 'Escucha y mira las teclas'}</div>
  <div class="mel-bots"><button class="pbtn" onclick="melMover(-1)" ${MEL.fi ? '' : 'disabled'}>◀</button><button class="pbtn verde" onclick="melEscuchar()">🔊 Escuchar</button><button class="pbtn morado" onclick="melTuTurno()">🎹 ¡Me toca!</button><button class="pbtn ${MEL.lento ? 'on' : ''}" onclick="MEL.lento=!MEL.lento;melPintar()">🐢 ${MEL.lento ? 'Despacio' : 'Normal'}</button><button class="pbtn" onclick="melTodo()">🎶 Entera</button><button class="pbtn" onclick="melMover(1)" ${MEL.fi < fr.length - 1 ? '' : 'disabled'}>▶</button></div>
  ${melTeclado()}`;
  if (MEL.modo === 'tu') melMarcar();
}
function melMarcar() {
  document.querySelectorAll('.mel-teclado .brilla,.mel-notas .actual').forEach((e) => e.classList.remove('brilla', 'actual'));
  const f = MEL.frases[MEL.fi] || []; while (f[MEL.ni] && f[MEL.ni].silencio) MEL.ni++;
  const n = f[MEL.ni]; if (!n) return;
  const k = document.querySelector(`.mel-teclado [data-m="${n.midi}"]`); if (k) k.classList.add('brilla');
  const b = document.querySelector(`#mel-notas [data-i="${MEL.ni}"]`); if (b) b.classList.add('actual');
}
function melIluminar(midi, i, seg) {
  const k = document.querySelector(`.mel-teclado [data-m="${midi}"]`), b = document.querySelector(`#mel-notas [data-i="${i}"]`);
  [k, b].forEach((e) => { if (e) { e.classList.add('suena'); setTimeout(() => e.classList.remove('suena'), seg * 900); } });
}
function melTocarFrase(f, alAcabar) {
  const c = melAudio(), p = melPulso(), id = ++MEL.tocando; let t = c.currentTime + 0.15, acc = 0;
  f.forEach((n, i) => {
    const seg = n.dur * p;
    if (!n.silencio) { tocarNota(n.midi, seg * 0.92, t); setTimeout(() => { if (MEL.tocando === id) melIluminar(n.midi, i, seg); }, (acc + 0.15) * 1000); }
    t += seg; acc += seg;
  });
  setTimeout(() => { if (MEL.tocando === id && alAcabar) alAcabar(); }, (acc + 0.4) * 1000);
}
function melEscuchar(primera) {
  pararVoz(); MEL.modo = ''; melMicOff(); melPintar();
  melTocarFrase(MEL.frases[MEL.fi] || [], () => { const m = $('mel-msg'); if (m) m.textContent = primera ? '¡Ahora tú! Pulsa «¡Me toca!»' : 'Pulsa «¡Me toca!» cuando quieras'; if (primera) hablar('¡Ahora tú! Pulsa «Me toca».'); });
}
function melTodo() { pararVoz(); MEL.modo = ''; melMicOff(); melPintar(); const todo = [].concat(...MEL.frases.map((f) => f.concat([{ silencio: true, dur: 0.5 }]))); melTocarFrase(todo, () => {}); }
function melMover(d) { melParar(); MEL.fi = Math.max(0, Math.min(MEL.frases.length - 1, MEL.fi + d)); MEL.ni = 0; MEL.modo = ''; melPintar(); }
function melTuTurno() {
  pararVoz(); MEL.tocando++; MEL.modo = 'tu'; MEL.ni = 0; melPintar();
  melMicOn();
}
function melTecla(m) {
  tocarNota(m, 0.35);
  const k = document.querySelector(`.mel-teclado [data-m="${m}"]`); if (k) { k.classList.add('suena'); setTimeout(() => k.classList.remove('suena'), 300); }
  if (MEL.modo === 'tu') melComprobar(m);
}
function melComprobar(m, porMic) {
  const f = MEL.frases[MEL.fi] || [], n = f[MEL.ni]; if (!n) return;
  const igual = porMic ? ((m - n.midi) % 12 + 12) % 12 === 0 : m === n.midi;
  if (!igual) { if (!porMic) { const e = $('mel-msg'); if (e) e.textContent = 'Casi… busca la tecla que brilla ✨'; } return; }
  const b = document.querySelector(`#mel-notas [data-i="${MEL.ni}"]`); if (b) b.classList.add('ok');
  MEL.ni++; while (f[MEL.ni] && f[MEL.ni].silencio) MEL.ni++;
  if (MEL.ni >= f.length) melTrocitoHecho(); else melMarcar();
}
function melTrocitoHecho() {
  melMicOff(); MEL.modo = 'fin'; sonido('premio');
  const ult = MEL.fi >= MEL.frases.length - 1;
  document.querySelectorAll('.mel-teclado .brilla').forEach((e) => e.classList.remove('brilla'));
  const e = $('mel-msg'); if (e) e.textContent = ult ? '🎉 ¡Te sabes la canción entera!' : '⭐ ¡Trocito conseguido!';
  if (ult) { hablar(al(['¡Bravo, Ava! ¡Ya te sabes la canción entera! ¿Se la tocamos a papá y a mamá?', '¡Lo has conseguido! Eres una artista. ¡Papá Noel va a estar orgulloso!'])); if (typeof confeti === 'function') try { confeti(); } catch (x) {} return; }
  hablar(al(['¡Muy bien, Ava! Vamos con el siguiente trocito.', '¡Genial! Te ha salido perfecto. ¡Siguiente!', '¡Qué bien suena! Sigamos.']));
  setTimeout(() => { if (MEL.modo !== 'fin' || !document.querySelector('.melodica')) return; MEL.fi++; MEL.ni = 0; MEL.modo = ''; melPintar(); melEscuchar(); }, 3500);
}
/* Escucha la melódica de verdad por el micrófono y reconoce la nota (por autocorrelación) */
async function melMicOn() {
  if (MEL.mic) return;
  try {
    const c = melAudio(), st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (MEL.modo !== 'tu') { st.getTracks().forEach((t) => t.stop()); return; }
    const src = c.createMediaStreamSource(st), an = c.createAnalyser(); an.fftSize = 2048; src.connect(an);
    const buf = new Float32Array(an.fftSize); let ult = -1, veces = 0, espera = 0;
    MEL.mic = { st, an, t: setInterval(() => {
      if (MEL.modo !== 'tu') return;
      an.getFloatTimeDomainData(buf);
      const f = detectarTono(buf, c.sampleRate);
      if (!f) { ult = -1; veces = 0; return; }
      const m = Math.round(69 + 12 * Math.log2(f / 440));
      if (m === ult) veces++; else { ult = m; veces = 1; }
      if (veces === 3 && Date.now() > espera) { espera = Date.now() + 250; melComprobar(m, true); }
    }, 45) };
    const e = $('mel-msg'); if (e) e.textContent = '🎤 Te escucho: toca la nota que brilla';
  } catch (e) { const m = $('mel-msg'); if (m) m.textContent = '👆 Toca la nota que brilla en la pantalla'; }
}
function melMicOff() { if (!MEL.mic) return; clearInterval(MEL.mic.t); try { MEL.mic.st.getTracks().forEach((t) => t.stop()); } catch (e) {} MEL.mic = null; }
function detectarTono(b, sr) {
  const n = b.length; let rms = 0; for (let i = 0; i < n; i++) rms += b[i] * b[i]; rms = Math.sqrt(rms / n); if (rms < 0.015) return 0;
  const minL = Math.floor(sr / 1400), maxL = Math.floor(sr / 150), N = n - maxL; let mejor = 0, lag = 0; const c = new Float32Array(maxL + 2);
  for (let l = minL; l <= maxL; l++) { let s = 0, e1 = 0, e2 = 0; for (let i = 0; i < N; i++) { s += b[i] * b[i + l]; e1 += b[i] * b[i]; e2 += b[i + l] * b[i + l]; } c[l] = s / Math.sqrt(e1 * e2 + 1e-9); }
  for (let l = minL + 1; l < maxL; l++) if (c[l] > mejor) mejor = c[l];
  if (mejor < 0.8) return 0;
  for (let l = minL + 1; l < maxL; l++) if (c[l] >= 0.93 * mejor && c[l] >= c[l - 1] && c[l] >= c[l + 1]) { lag = l; break; }
  if (!lag) return 0;
  const a = c[lag - 1], bb = c[lag], cc = c[lag + 1], d = (a - cc) / (2 * (a - 2 * bb + cc) || 1);
  return sr / (lag + (isFinite(d) ? d : 0));
}
function melParar() { MEL.tocando++; melMicOff(); }
function cerrarMelodica() { melParar(); pararVoz(); const p = document.querySelector('.melodica'); if (p) p.remove(); MEL.modo = ''; render(); }

/* Papá y mamá: canciones del cole para la melódica */
function panelCancionesAdulto(x) {
  const l = (x.canciones || []);
  return `<div class="sec-t">🎹 Melódica de Ava</div><div class="panel-j"><p class="nota" style="margin:0 0 8px">Ava aprende las canciones con Lumi trocito a trocito, y la app la escucha tocar. Añadid las del cole copiando las notas de la hoja.</p>
  ${l.map((c) => `<div class="med-a"><span class="med-a-i">${c.navidad ? '🎄' : c.origen === 'base' || !c.origen ? '🎵' : c.origen === 'lumi' ? '💬' : '🏫'}</span><div><b>${esc(c.titulo)}</b><small class="nota">${esc(String(c.notas).slice(0, 60))}…</small></div>${c.origen === 'papas' || c.origen === 'lumi' ? `<button class="mini gris" data-id="${esc(c.id)}" onclick="if(confirm('¿Borrar esta canción?'))act('borrarCancion',{id:this.dataset.id},'Canción borrada')">🗑</button>` : ''}</div>`).join('')}
  <button class="btn" style="margin-top:8px" onclick="formCancion()">＋ Añadir una canción del cole</button></div>`;
}
function formCancion() {
  modal(`<h3>Canción para la melódica</h3><label class="lab">Nombre</label><input class="campo" id="cn-t" placeholder="Ej. Campana sobre campana">
  <label class="lab">Notas (como en la hoja del cole)</label><textarea class="campo" id="cn-n" rows="4" placeholder="Do Re Mi Do / Do Re Mi Do / Mi Fa Sol-"></textarea>
  <p class="nota">Separadas por espacios. <b>/</b> separa los trocitos. <b>Do'</b> = Do agudo, <b>Sol_</b> = Sol grave. Un guion alarga la nota (<b>Sol-</b>) y dos puntos la acortan (<b>Sol:</b>). Fa# o Sib para las alteraciones.</p>
  <button class="pbtn" onclick="const t=parseNotas($('cn-n').value);if(!t.length){toast('Escribe alguna nota');return;}const c=melAudio();let k=c.currentTime+.1;t.flat().forEach(n=>{if(!n.silencio)tocarNota(n.midi,n.dur*.5,k);k+=n.dur*.55;})">🔊 Probar cómo suena</button>
  <button class="btn" onclick="act('cancion',{titulo:$('cn-t').value,notas:$('cn-n').value},'✓ Canción añadida');cerrarModal()">Guardar</button>`);
}
