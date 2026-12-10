/* Familia Mariposa · pantallas · v2.0.0 */
'use strict';

const API = (window.FM_CONFIG || {}).API_URL;
const S = { user: null, pin: '', d: null, tab: 'hoy', users: [], buf: '', pend: null, cal: null, calVista: 'semana', calFecha: null, mas: 'menu' };
const COLORES = ['#8E2A4B', '#7C5CFF', '#3FA556', '#7BD389', '#4D8DF7', '#2EC4B6', '#E85D9A', '#FF7A59', '#FFC23D', '#1F1B3A'];
const TIPOS_EV = [['trabajo', 'Trabajo', '#8E2A4B'], ['reunion', 'Reunión', '#7C5CFF'], ['cita', 'Médico o cita', '#E85D9A'], ['salida', 'Salida o plan', '#3FA556'], ['cole', 'Cole o extraescolar', '#E0A000'], ['otro', 'Otro', '#4D8DF7']];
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
  return { cuidadora: 'la cuidadora', juntos: 'los dos', familia: 'Familia', ava: 'Ava', reparto: 'sin asignar' }[id] || id;
}
function quienTxt(id) { if (!S.d || !S.d.yo) return id; if (id === S.d.yo.id) return S.d.yo.nombre; return nombreDe(id); }

/* ---------- sesión y servidor ---------- */
function guardarSesion() { try { localStorage.setItem('fm_user', S.user); localStorage.setItem('fm_pin', S.pin); } catch (e) {} }
function leerSesion() { try { S.user = localStorage.getItem('fm_user'); S.pin = localStorage.getItem('fm_pin') || ''; } catch (e) {} }
function salir() { try { localStorage.removeItem('fm_user'); localStorage.removeItem('fm_pin'); } catch (e) {} S.user = null; S.pin = ''; S.d = null; cerrarModal(); pantallaQuien(); }

function call(action, p, cb, silencioso) {
  if (!API || API === 'PENDIENTE') { $('app').innerHTML = '<div class="logo">' + logoSvg(120) + tituloLogo() + '<p class="nota">Falta conectar el servidor.</p></div>'; return; }
  if (!silencioso) barra(true);
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, user: S.user, pin: S.pin, p: p || {} }) })
    .then((r) => r.json())
    .then((r) => {
      barra(false);
      if (r && r.error) {
        toast(r.error);
        if (r.badPin) { salir(); return; }
        if (action !== 'estado' && action !== 'usuarios' && action !== 'cal') refrescar(true);
        return;
      }
      if (cb) cb(r);
    })
    .catch((e) => { barra(false); if (!silencioso) toast('Sin conexión. Inténtalo otra vez.'); });
}
function act(a, p, msg, efecto) { call(a, p, (r) => { S.d = r; render(); if (msg) toast(msg); if (efecto) efecto(); }); }
function refrescar(silencioso) { call('estado', {}, (r) => { S.d = r; if (!$('modal').classList.contains('show') && !document.querySelector('.pizarra')) render(); }, silencioso); }

function modal(h) { $('modal').innerHTML = '<div class="mbox">' + h + '</div>'; $('modal').className = 'show'; }
function cerrarModal() { $('modal').className = ''; $('modal').innerHTML = ''; S.pend = null; }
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
function elegirVoz() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices().filter((v) => /^es/i.test(v.lang));
  VOZ = vs.find((v) => /es-ES/i.test(v.lang) && /m[oó]nica|paulina|helena|elvira|lucia|google/i.test(v.name)) || vs.find((v) => /es-ES/i.test(v.lang)) || vs[0] || null;
}
if ('speechSynthesis' in window) { elegirVoz(); speechSynthesis.onvoiceschanged = elegirVoz; }
function hablar(t) {
  try {
    if (!('speechSynthesis' in window) || !t) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'es-ES'; if (VOZ) u.voice = VOZ; u.rate = 0.95; u.pitch = 1.25;
    speechSynthesis.speak(u);
  } catch (e) {}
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
  if (c && c.euros) return `<div class="billete" style="max-width:${Math.max(size, 120)}px"><small>VALE CANJEABLE</small><span class="eur">${esc(euros(c.euros))}</span><small>CAJA FAMILIAR</small></div>`;
  const id = c ? (c.cartaId || c.id) : '';
  return `<svg class="sticker" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">${STICKERS[id] || STICKERS.estrella}</svg>`;
}

/* ---------- entrada ---------- */
function inicio() {
  leerSesion();
  call('usuarios', {}, (r) => { S.users = r.usuarios; if (S.user) refrescar(); else pantallaQuien(); });
}
function pantallaQuien() {
  let h = '<div class="logo">' + logoSvg(130) + tituloLogo() + '<div class="nota">¿Quién eres?</div></div><div class="quien">';
  S.users.forEach((u) => { h += `<button data-id="${esc(u.id)}" onclick="elegir(this.dataset.id)">${avatar(u, 88)}${esc(u.nombre)}</button>`; });
  $('app').innerHTML = h + '</div>';
}
function elegir(id) {
  const u = S.users.find((x) => x.id === id); if (!u) return;
  if (u.rol !== 'adulto') { S.user = id; S.pin = ''; guardarSesion(); refrescar(); return; }
  S.buf = ''; S.elegido = id; pantallaPin();
}
function pantallaPin() {
  const u = S.users.find((x) => x.id === S.elegido);
  let h = `<div class="logo">${avatar(u, 88)}<h2>Hola, ${esc(u.nombre)}</h2><div class="nota">Tu PIN de 4 cifras</div></div><div class="pin"><div class="puntos">`;
  for (let i = 0; i < 4; i++) h += `<i class="${i < S.buf.length ? 'on' : ''}"></i>`;
  h += '</div><div class="teclado">';
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', 'b'].forEach((k) => {
    if (k === 'x') h += '<button onclick="pantallaQuien()" style="font-size:15px">Volver</button>';
    else if (k === 'b') h += '<button onclick="teclaPin(-1)" style="font-size:15px">Borrar</button>';
    else h += `<button onclick="teclaPin(${k})">${k}</button>`;
  });
  $('app').innerHTML = h + '</div></div>';
}
function teclaPin(k) {
  if (k === -1) S.buf = S.buf.slice(0, -1); else if (S.buf.length < 4) S.buf += String(k);
  pantallaPin();
  if (S.buf.length === 4) { S.user = S.elegido; S.pin = S.buf; call('estado', {}, (r) => { guardarSesion(); S.d = r; render(); }); }
}
function render() { if (!S.d) return; if (S.d.modo === 'ava') renderAva(); else renderAdulto(); }

/* ================= ADULTOS ================= */
const TABS = [['hoy', 'Hoy', 'M4 12l5 5L20 6'], ['cal', 'Calendario', 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4'], ['cartas', 'Cartas', 'M4 6h11v14H4zM9 3h11v14'], ['ava', 'Ava', 'M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z'], ['mas', 'Más', 'M5 12h.01M12 12h.01M19 12h.01']];
function renderAdulto() {
  const d = S.d, yo = d.yo, ot = d.otro;
  let h = `<div class="adulto" style="--c:${esc(yo.color)};--cd:${oscuro(yo.color)}">`;
  h += `<header class="top"><div><div class="sub">${esc(d.diaTxt)}</div><div class="hola">Hola, ${esc(yo.nombre)}</div></div><button class="avbtn" onclick="perfil()" aria-label="Mi perfil">${avatar(yo, 50)}</button></header>`;
  h += `<div class="saldos"><div class="saldo" style="background:${claro(yo.color)}"><b style="color:${oscuro(yo.color)}">TÚ</b><span style="color:${oscuro(yo.color)}">${yo.saldo} <small>monedas</small></span></div>`;
  h += `<div class="saldo" style="background:${claro(ot.color)}"><b style="color:${oscuro(ot.color)}">${esc(String(ot.nombre).toUpperCase())}</b><span style="color:${oscuro(ot.color)}">${ot.saldo} <small>monedas</small></span></div></div>`;
  h += '<main>' + ({ hoy: tabHoy, cal: tabCal, cartas: tabCartas, ava: tabAva, mas: tabMas })[S.tab]() + '</main>';
  if (S.tab === 'hoy') h += '<button class="fab" onclick="nuevoMenu()" aria-label="Añadir">+</button>';
  h += '<nav class="abajo"><div>';
  TABS.forEach((t) => {
    let n = 0;
    if (t[0] === 'ava') n = d.avaHoy.filter((x) => x.estado === 'esperando').length;
    if (t[0] === 'cartas') n = d.cartasRecibidas.length;
    h += `<button class="${S.tab === t[0] ? 'on' : ''}" data-t="${t[0]}" onclick="irTab(this.dataset.t)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${t[2]}"/></svg>${t[1]}${n ? `<span class="punto">${n}</span>` : ''}</button>`;
  });
  $('app').innerHTML = h + '</div></nav></div>';
  if (S.tab === 'cal' && !S.cal) cargarCal();
}
function irTab(t) { S.tab = t; if (t === 'cal') S.cal = null; if (t === 'mas') S.mas = 'menu'; render(); window.scrollTo(0, 0); }

/* ----- HOY ----- */
const ordenHora = (a, b) => { const x = aMin(a.hora), y = aMin(b.hora); return (x < 0 ? 9999 : x) - (y < 0 ? 9999 : y); };
function horaAhoraMin() { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
function filaMia(t, marcaAhora) {
  const hecho = ['hecha', 'rescatada', 'cuidadora'].includes(t.estado);
  const extra = { relevo: 'pediste relevo', cuidadora: 'la cuidadora', rescatada: 'te rescató ' + nombreDe(t.hechoPor) }[t.estado] || (t.hechoPor === 'juntos' ? 'juntos' : '');
  let h = `<div class="tarea${hecho ? ' ok' : ''}${marcaAhora ? ' ahora' : ''}">`;
  h += `<button class="check" ${['pendiente', 'hecha'].includes(t.estado) && t.hechoPor !== 'juntos' ? '' : 'disabled '}data-id="${t.id}" onclick="marcar(this.dataset.id)" aria-label="Marcar hecha">${hecho ? '✓' : ''}</button>`;
  h += `<div class="tinfo"><div class="tnom">${esc(t.nombre)}${marcaAhora ? '<span class="etq ahora">AHORA</span>' : ''}${t.auto ? '<span class="etq gris">te tocó</span>' : ''}</div><div class="thora">${esc(t.hora || 'Durante el día')}${extra ? ' · ' + esc(extra) : ''}</div></div>`;
  h += `<span class="coin">+${t.monedas}</span>`;
  if (t.estado === 'pendiente') h += `<button class="mas" data-id="${t.id}" onclick="opciones(this.dataset.id)" aria-label="Más opciones">⋯</button>`;
  return h + '</div>';
}
function filaSuya(t) {
  const d = S.d; let accion = '', info = t.hora || 'Durante el día';
  if (t.estado === 'relevo') { accion = `<button class="mini verde" data-id="${t.id}" onclick="marcar(this.dataset.id)">Hacerla +${t.monedas}</button>`; info += ' · te pide relevo'; }
  else if (t.estado === 'pendiente' && t.rescatable) accion = `<button class="mini oro" data-id="${t.id}" onclick="rescate(this.dataset.id)">Rescatar +${t.monedas * 2}</button>`;
  else if (t.estado === 'pendiente') info += ' · aún a tiempo';
  else if (t.estado === 'hecha') info += t.hechoPor === 'juntos' ? ' · juntos' : ' · hecha';
  else if (t.estado === 'rescatada') info += ' · la rescató ' + nombreDe(t.hechoPor);
  else if (t.estado === 'cuidadora') info += ' · la cuidadora';
  const ok = ['hecha', 'rescatada', 'cuidadora'].includes(t.estado);
  return `<div class="tarea${ok ? ' ok' : ''}" style="--c:${esc(d.otro.color)}"><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">${esc(info)}</div></div>${accion || `<span class="coin">${t.monedas}</span>`}</div>`;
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
function tabHoy() {
  const d = S.d; let h = '';
  if (d.yo.pinDefecto) h += `<div class="aviso oro"><b>Cambia tu PIN</b>Aún tienes el PIN de prueba. Toca tu foto, arriba, para cambiarlo.</div>`;
  if (d.bloqueos.length) h += `<div class="aviso rojo"><b>Canjes bloqueados para toda la familia</b>Hay tareas pasadas de plazo: ${esc(d.bloqueos.join(', '))}. Ponedlas al día para volver a jugar cartas y canjear.</div>`;
  d.cartasRecibidas.forEach((c) => { h += `<button class="aviso-carta" data-id="${c.id}" onclick="abrirCarta(this.dataset.id)">${sticker({ id: 'estrella' }, 44)}<span>¡Te ha llegado una carta de ${esc(nombreDe(c.de))}!<br><small style="font-weight:500">Toca para rascar</small></span></button>`; });

  const conf = d.hoy.filter((t) => t.conflicto);
  if (conf.length) {
    h += '<div class="sec-t">Hay que decidir</div>';
    conf.sort(ordenHora).forEach((t) => {
      const motivo = t.quien === 'reparto' ? 'Nadie está libre a esa hora' : `${quienTxt(t.quien)} está ocupado a esa hora`;
      h += `<div class="tarea atras"><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">${esc(t.hora || '')} · ${esc(motivo)}</div></div><button class="mini" data-id="${t.id}" onclick="act('tomar',{id:this.dataset.id},'¡Te encargas tú!')">Yo</button><button class="mini gris" data-id="${t.id}" onclick="act('cuidadora',{id:this.dataset.id},'Anotado: cuidadora o abuelos')">Cuidadora</button></div>`;
    });
  }
  if (d.eventosHoy.length) {
    h += '<div class="sec-t">Agenda de hoy</div><div class="agenda">';
    d.eventosHoy.forEach((e) => { h += `<div class="chip" style="border-left-color:${colorTipo(e.tipo)}"><b>${esc(e.inicio ? e.inicio + (e.fin ? '–' + e.fin : '') : 'Todo el día')} · ${esc(quienTxt(e.quien))}</b>${esc(e.titulo)}</div>`; });
    h += '</div>';
  }
  if (d.atrasadas.length) { h += '<div class="sec-t">Atrasadas</div>' + d.atrasadas.map(filaAtrasada).join(''); }

  const mias = d.hoy.filter((t) => t.quien === d.yo.id).sort(ordenHora);
  const ahoraM = horaAhoraMin();
  const sig = mias.find((t) => t.estado === 'pendiente' && (aMin(t.hora) < 0 || aMin(t.hora) >= ahoraM - 30));
  h += `<div class="sec-t">Tus tareas de hoy <span>${mias.filter((t) => t.estado !== 'pendiente').length}/${mias.length}</span></div>`;
  h += mias.length ? mias.map((t) => filaMia(t, sig && t.id === sig.id && aMin(t.hora) >= 0)).join('') : '<div class="vacio">Hoy no tienes nada asignado.</div>';
  const suyas = d.hoy.filter((t) => t.quien === d.otro.id).sort(ordenHora);
  h += `<div class="sec-t">Tareas de ${esc(d.otro.nombre)} <span>${suyas.filter((t) => t.estado !== 'pendiente').length}/${suyas.length}</span></div>`;
  h += suyas.length ? suyas.map(filaSuya).join('') : `<div class="vacio">${esc(d.otro.nombre)} no tiene tareas hoy.</div>`;
  return h;
}
function buscarTarea(id) { const d = S.d; return d.hoy.concat(d.atrasadas, d.avaHoy).find((t) => t.id === id); }
function marcar(id) {
  const t = buscarTarea(id); if (!t) return;
  const sube = t.estado === 'pendiente' || t.estado === 'relevo';
  act('hecha', { id }, sube ? `+${t.monedas} monedas` : 'Desmarcada', () => { if (sube) { sonido('coin'); confeti(18); } });
}
function rescate(id) {
  const t = buscarTarea(id), x = t.dias >= 1 ? t.mult : 2;
  preguntar('¿Rescatar esta tarea?', `Haces <b>${esc(t.nombre)}</b> por ${esc(S.d.otro.nombre)}. Tú ganas ${t.monedas * x} monedas y ${esc(S.d.otro.nombre)} pierde ${t.monedas}.`, 'Sí, la rescato', () => {
    act('rescatar', { id }, `¡Rescate! +${t.monedas * x}`, () => { sonido('premio'); confeti(); });
  });
}
function opciones(id) {
  const t = buscarTarea(id), d = S.d;
  let h = `<h3>${esc(t.nombre)}</h3>`;
  h += `<button class="btn" data-id="${id}" onclick="cerrarModal();act('juntos',{id:this.dataset.id},'¡Hecha entre los dos!',()=>{sonido('ok');confeti(25)})">La hemos hecho juntos (+${t.monedas} cada uno)</button>`;
  if (t.quien === d.yo.id && t.estado === 'pendiente') h += `<button class="btn sec" data-id="${id}" onclick="cerrarModal();act('relevo',{id:this.dataset.id},'Relevo pedido. Le llega un aviso.')">Pedir relevo a ${esc(d.otro.nombre)} (pagas ${t.monedas})</button>`;
  if (t.estado === 'pendiente') h += `<button class="btn sec" data-id="${id}" onclick="cerrarModal();act('cuidadora',{id:this.dataset.id},'Anotado: cuidadora o abuelos')">La hace la cuidadora o los abuelos (sin monedas)</button>`;
  h += '<button class="btn sec" onclick="cerrarModal()">Cancelar</button>';
  modal(h);
}
function nuevoMenu() {
  modal(`<h3>Añadir</h3><button class="btn" onclick="formTarea()">Una tarea</button><button class="btn sec" onclick="formEvento()">Algo en el calendario</button><button class="btn sec" onclick="formNota()">Una nota</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function formTarea() {
  const d = S.d;
  modal(`<h3>Nueva tarea</h3>
  <label class="lab">Qué hay que hacer</label><input class="campo" id="nt-n" placeholder="Ej. Llevar a Ava al médico">
  <label class="lab">Para quién</label><div class="segm" id="nt-p">${[['yo', 'Para mí'], ['otro', d.otro.nombre], ['auto', 'Que reparta la app'], ['ava', 'Ava']].map((x, i) => `<button data-v="${x[0]}" class="${i === 0 ? 'on' : ''}" onclick="segm(this)">${esc(x[1])}</button>`).join('')}</div>
  <div class="fila2"><div><label class="lab">Día</label><input class="campo" id="nt-f" type="date" value="${d.fecha}"></div><div><label class="lab">Hora (opcional)</label><input class="campo" id="nt-h" type="time"></div></div>
  <label class="lab">Monedas</label><div class="segm" id="nt-m">${[1, 2, 3].map((n) => `<button data-v="${n}" class="${n === 1 ? 'on' : ''}" onclick="segm(this)">${n}</button>`).join('')}</div>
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
  const d = fD(f), ini = iso(new Date(d.getFullYear(), d.getMonth(), 1)), fin = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
  return [masDias(ini, -((fD(ini).getDay() + 6) % 7)), masDias(fin, (7 - fD(fin).getDay()) % 7)];
}
function cargarCal() { const [a, b] = rangoCal(); call('cal', { desde: a, hasta: b }, (r) => { S.cal = r; render(); }, true); }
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
  if (!d.calEmpresa) h += `<div class="aviso azul"><b>Calendario de empresa sin conectar</b>Cuando lo compartas con la cuenta familiar, tus servicios y reuniones aparecerán aquí solos.</div>`;
  if (S.calVista === 'horario') return h + tabHorario();
  const [a, b] = rangoCal();
  let tit = S.calVista === 'dia' ? diaLargo(f) : (S.calVista === 'semana' ? `${diaCorto(a)} – ${diaCorto(b)}` : `${MESES[fD(f).getMonth()][0].toUpperCase() + MESES[fD(f).getMonth()].slice(1)} ${fD(f).getFullYear()}`);
  h += `<div class="calnav"><button onclick="calMover(-1)" aria-label="Anterior">‹</button><b>${esc(tit)}</b><button onclick="calMover(1)" aria-label="Siguiente">›</button></div>`;
  h += `<button class="btn sec" onclick="formEvento('${S.calVista === 'dia' ? f : d.fecha}')">+ Añadir al calendario</button>`;
  if (!S.cal) return h + '<p class="nota" style="text-align:center;margin-top:20px">Cargando…</p>';
  const c = S.cal, evDia = (x) => c.eventos.filter((e) => e.fecha === x), taDia = (x) => c.tareas.filter((t) => t.fecha === x);
  if (S.calVista === 'mes') {
    const mesAct = fD(f).getMonth();
    h += '<div class="mes" style="margin-top:12px">' + ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => `<div class="dsem">${x}</div>`).join('');
    for (let x = a; x <= b; x = masDias(x, 1)) {
      const evs = evDia(x);
      h += `<button class="${fD(x).getMonth() !== mesAct ? 'fuera' : ''} ${x === d.fecha ? 'hoy' : ''}" onclick="calDia('${x}')">${fD(x).getDate()}<span class="pts">${evs.slice(0, 4).map((e) => `<i style="background:${colorTipo(e.tipo)}"></i>`).join('')}</span></button>`;
    }
    h += '</div><p class="nota" style="margin-top:8px">' + TIPOS_EV.map((t) => `<span style="color:${t[2]}">●</span> ${t[1]}`).join(' · ') + '</p>';
    return h;
  }
  const dias = []; for (let x = a; x <= b; x = masDias(x, 1)) dias.push(x);
  dias.forEach((x) => {
    const evs = evDia(x), ts = taDia(x), hs = c.horario.filter((y) => y.fecha === x);
    h += `<div class="semdia ${x === d.fecha ? 'hoy' : ''}"><h4><span>${esc(S.calVista === 'dia' ? 'Agenda' : diaCorto(x))}</span>${S.calVista === 'semana' ? `<button class="mini gris" onclick="calDia('${x}')">Ver día</button>` : ''}</h4>`;
    if (hs.length) h += '<div class="horas-d">' + hs.map((y) => `<span class="etq gris">${esc(quienTxt(y.quien))}: ${y.estado === 'libra' ? 'libra' : 'trabaja ' + esc(y.horas || '')}</span>`).join('') + '</div>';
    if (!evs.length) h += '<div class="nota">Nada en el calendario.</div>';
    evs.forEach((e) => {
      h += `<div class="ev"><span class="hr">${esc(e.inicio || 'Día')}</span><span class="bar" style="background:${colorTipo(e.tipo)}"></span><div>${esc(e.titulo)}<small>${esc(quienTxt(e.quien))}${e.fin ? ' · hasta ' + esc(e.fin) : ''}${e.origen === 'empresa' ? ' · Efecto Mariposa' : ''}${e.nota && e.origen !== 'empresa' ? ' · ' + esc(e.nota) : ''}</small></div>${e.origen === 'familia' ? `<button class="mas" data-id="${e.id}" onclick="editaEvento(this.dataset.id)" aria-label="Editar">⋯</button>` : ''}</div>`;
    });
    if (S.calVista === 'dia' && ts.length) {
      h += '<div class="sec-t">Tareas</div><ul class="lista">' + ts.sort(ordenHora).map((t) => `<li><span>${esc(t.hora || '—')} ${esc(t.nombre)}</span><span>${esc(quienTxt(t.quien))}</span></li>`).join('') + '</ul>';
    } else if (ts.length) h += `<div class="nota" style="margin-top:4px">${ts.length} tareas de casa</div>`;
    h += '</div>';
  });
  return h;
}
function formEvento(fecha, e) {
  e = e || {}; const d = S.d;
  const quienes = [[d.yo.id, d.yo.nombre], [d.otro.id, d.otro.nombre], ['familia', 'Familia'], ['ava', 'Ava']];
  modal(`<h3>${e.id ? 'Editar' : 'Añadir al calendario'}</h3>
  <label class="lab">Qué es</label><input class="campo" id="ev-t" value="${esc(e.titulo || '')}" placeholder="Ej. Médico de Ava, ruta por la sierra…">
  <label class="lab">Tipo</label><div class="segm" id="ev-tipo">${TIPOS_EV.map((t) => `<button data-v="${t[0]}" class="${(e.tipo || 'otro') === t[0] ? 'on' : ''}" onclick="segm(this)">${t[1]}</button>`).join('')}</div>
  <label class="lab">De quién</label><div class="segm" id="ev-q">${quienes.map((q) => `<button data-v="${q[0]}" class="${(e.quien || d.yo.id) === q[0] ? 'on' : ''}" onclick="segm(this)">${esc(q[1])}</button>`).join('')}</div>
  <label class="lab">Día</label><input class="campo" id="ev-f" type="date" value="${esc(e.fecha || fecha || d.fecha)}">
  <div class="fila2"><div><label class="lab">Empieza</label><input class="campo" id="ev-i" type="time" value="${esc(e.inicio || '')}"></div><div><label class="lab">Termina</label><input class="campo" id="ev-fin" type="time" value="${esc(e.fin || '')}"></div></div>
  <p class="nota">Sin hora = todo el día. Una salida de toda la familia el día entero no penaliza las tareas de ese día.</p>
  <label class="lab">Nota</label><input class="campo" id="ev-n" value="${esc(e.nota || '')}" placeholder="Opcional">
  <button class="btn" onclick="guardaEvento('${esc(e.id || '')}')">Guardar</button>
  ${e.id ? `<button class="btn peligro" onclick="borraEvento('${esc(e.id)}')">Borrar</button>` : ''}
  <button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function editaEvento(id) { const e = S.cal.eventos.find((x) => x.id === id); if (e) formEvento(e.fecha, e); }
function guardaEvento(id) {
  const t = $('ev-t').value.trim(); if (!t) { toast('Escribe qué es'); return; }
  const [a, b] = S.tab === 'cal' ? rangoCal() : [S.d.fecha, S.d.fecha];
  const p = { id, titulo: t, tipo: valSegm('ev-tipo'), quien: valSegm('ev-q'), fecha: $('ev-f').value, inicio: $('ev-i').value, fin: $('ev-fin').value, nota: $('ev-n').value, desde: a, hasta: b };
  cerrarModal();
  call('evento', p, (r) => { toast('Guardado en el calendario'); if (S.tab === 'cal') { S.cal = r; render(); } refrescar(true); });
}
function borraEvento(id) {
  const [a, b] = rangoCal(); cerrarModal();
  call('borrarEvento', { id, desde: a, hasta: b }, (r) => { S.cal = r; render(); toast('Borrado'); refrescar(true); });
}
function tabHorario() {
  const d = S.d;
  let h = '<p class="nota">Marca qué días trabajas o libras y tus horas. Con esto la app reparte las tareas a quien está en casa. El domingo por la tarde te avisa si falta algo.</p>';
  d.semana.forEach((s) => {
    const mi = s[d.yo.id] || {}, su = s[d.otro.id] || {};
    const suTxt = su.estado ? (su.estado === 'libra' ? 'libra' : 'trabaja ' + (su.horas || '')) : 'sin poner';
    h += `<div class="dia"><div class="dfila"><span class="dnom">${esc(s.txt)}</span>`;
    h += `<button class="pill${mi.estado === 'trabaja' ? ' on' : ''}" data-f="${s.fecha}" data-e="trabaja" onclick="setDia(this)">Trabajo</button>`;
    h += `<button class="pill${mi.estado === 'libra' ? ' on' : ''}" data-f="${s.fecha}" data-e="libra" onclick="setDia(this)">Libro</button></div>`;
    if (mi.estado === 'trabaja') h += `<input class="horas" data-f="${s.fecha}" placeholder="Ej. 9:30-13:30 y 17:30-21:30" value="${esc(mi.horas || '')}" onchange="setHoras(this)">`;
    h += `<div class="dotro">${esc(d.otro.nombre)}: ${esc(suTxt)}</div></div>`;
  });
  return h;
}
function setDia(b) { act('horario', { fecha: b.dataset.f, estado: b.dataset.e }); }
function setHoras(i) { act('horario', { fecha: i.dataset.f, horas: i.value }, 'Guardado'); }

/* ----- CARTAS ----- */
function tabCartas() {
  const d = S.d;
  let h = `<p class="nota">Tienes <b>${d.yo.saldo} monedas</b> y en la caja hay <b>${euros(d.caja)}</b>. La primera carta del día gana: quien la recibe no puede contraatacar hasta mañana, y no se puede rechazar.</p>`;
  if (d.bloqueos.length) h += `<div class="aviso rojo"><b>Cartas bloqueadas</b>Primero hay que ponerse al día: ${esc(d.bloqueos.join(', '))}.</div>`;
  if (d.bloqueado) h += `<div class="aviso oro"><b>Hoy jugó primero ${esc(d.otro.nombre)}</b>Mañana podrás jugar tú.</div>`;
  d.cartasRecibidas.forEach((c) => { h += `<button class="aviso-carta" data-id="${c.id}" onclick="abrirCarta(this.dataset.id)">${sticker({ id: 'estrella' }, 44)}<span>Carta de ${esc(nombreDe(c.de))} sin rascar</span></button>`; });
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
  const d = S.d, puede = !d.bloqueos.length && !d.bloqueado && d.yo.saldo >= c.coste && (!c.euros || d.caja >= c.euros);
  return `<div class="carta${c.euros ? ' dinero' : ''}">${sticker(c, 84)}<b>${esc(c.nombre)}</b><span class="nota">${esc(c.descripcion)}</span><span class="precio">${c.coste} monedas</span><button class="mini" ${puede ? '' : 'disabled '}data-id="${c.id}" onclick="mandarCarta(this.dataset.id)">Mandar a ${esc(d.otro.nombre)}</button></div>`;
}
function mandarCarta(id) {
  const c = S.d.catalogo.find((x) => x.id === id);
  preguntar('Mandar carta', `<span style="display:flex;justify-content:center">${sticker(c, 90)}</span><b>${esc(c.nombre)}</b> para ${esc(S.d.otro.nombre)}. Te cuesta ${c.coste} monedas${c.euros ? ' y ' + euros(c.euros) + ' de la caja' : ''}.`, 'Mandarla', () => {
    act('jugarCarta', { cartaId: id }, '¡Carta mandada!', () => { sonido('ok'); confeti(25); });
  });
}
function abrirCarta(id) {
  const c = S.d.cartasRecibidas.find((x) => x.id === id), cat = S.d.catalogo.find((x) => x.id === c.cartaId) || {};
  modal(`<h3 style="text-align:center">Carta de ${esc(nombreDe(c.de))}</h3><div class="rasca-zona"><div class="dentro"><div id="stk">${sticker(cat.id ? cat : { id: 'estrella' }, 120)}</div><h2>${esc(cat.mensaje || c.nombre)}</h2><div class="nota">${esc(c.nombre)} · ${esc(c.coste)} monedas</div></div><canvas id="rasca" width="290" height="360"></canvas></div><p class="nota" style="text-align:center">Rasca con el dedo</p><button class="btn" id="rascaOk" style="display:none" onclick="cerrarModal();render()">¡Entendido!</button>`);
  iniciarRasca(id);
}
function iniciarRasca(id) {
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
      $('stk').classList.add('salta'); sonido('premio'); confeti(); $('rascaOk').style.display = 'flex';
      call('rascar', { id }, (r) => { S.d = r; }, true);
    }
  };
  cv.addEventListener('mousedown', (e) => { abajo = true; raspa(e); });
  cv.addEventListener('touchstart', (e) => { abajo = true; raspa(e); }, { passive: false });
  cv.addEventListener('mousemove', raspa); cv.addEventListener('touchmove', raspa, { passive: false });
  window.addEventListener('mouseup', () => { abajo = false; }); cv.addEventListener('touchend', () => { abajo = false; });
}

/* ----- AVA (vista de adultos) ----- */
function tabAva() {
  const d = S.d;
  let h = `<p class="nota">${esc(d.ava.nombre)} tiene <b>${d.ava.saldo} estrellas</b>.${d.ava.animo ? ` Hoy se siente: <b>${esc(d.ava.animo)}</b>.` : ''}</p>`;
  const esp = d.avaHoy.filter((t) => t.estado === 'esperando');
  h += '<div class="sec-t">Por revisar</div>';
  h += esp.length ? esp.map((t) => `<div class="tarea"><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">Dice que ya está hecha</div></div><button class="mini verde" data-id="${t.id}" onclick="act('aprobarAva',{id:this.dataset.id,ok:true},'Estrella para Ava',()=>sonido('coin'))">Aprobar</button><button class="mini gris" data-id="${t.id}" onclick="act('aprobarAva',{id:this.dataset.id,ok:false},'Vuelve a pendiente')">No</button></div>`).join('') : '<div class="vacio">Nada por revisar ahora.</div>';
  h += '<div class="sec-t">Su día</div><ul class="lista">';
  d.avaHoy.forEach((t) => { h += `<li><span>${esc(t.nombre)}</span><span>${({ pendiente: 'sin hacer', esperando: 'por revisar', aprobada: '★ hecha', caducada: 'no hecha' })[t.estado] || t.estado}</span></li>`; });
  h += '</ul>';
  if (d.dibujos.length) h += '<div class="sec-t">Sus últimos dibujos</div><div class="dibujos">' + d.dibujos.map((x) => `<img src="${esc(x.url)}" alt="Dibujo de Ava del ${esc(x.fecha)}" loading="lazy">`).join('') + '</div>';
  h += '<div class="sec-t">Su tienda</div>';
  d.tienda.forEach((p) => {
    const ok = !d.bloqueos.length && d.ava.saldo >= p.estrellas && (!p.euros || d.caja >= p.euros);
    h += `<div class="tarea"><div class="tinfo"><div class="tnom">${esc(p.nombre)}</div><div class="thora">${p.estrellas} estrellas${p.euros ? ' · ' + euros(p.euros) + ' de la caja' : ''}</div></div><button class="mini" ${ok ? '' : 'disabled '}data-id="${p.id}" onclick="canjear(this.dataset.id)">Canjear</button></div>`;
  });
  return h;
}
function canjear(id) {
  const p = S.d.tienda.find((x) => x.id === id);
  preguntar('Canjear premio', `<b>${esc(p.nombre)}</b> por ${p.estrellas} estrellas de Ava.`, 'Canjear', () => act('canjearAva', { id }, '¡Premio canjeado!', () => confeti()));
}

/* ----- MÁS ----- */
function tabMas() {
  const d = S.d;
  if (S.mas === 'caja') return volver() + tabCaja();
  if (S.mas === 'notas') return volver() + tabNotas();
  if (S.mas === 'reglas') return volver() + tabReglas();
  return `<button class="btn sec" onclick="S.mas='caja';render()">Caja del juego · ${euros(d.caja)}</button>
  <button class="btn sec" onclick="S.mas='notas';render()">Notas${d.notas.length ? ' (' + d.notas.length + ')' : ''}</button>
  <button class="btn sec" onclick="perfil()">Mi perfil: foto, color y PIN</button>
  <button class="btn sec" onclick="S.mas='reglas';render()">Cómo se juega</button>
  <button class="btn sec" onclick="salir()">Cambiar de usuario</button>
  <p class="nota" style="text-align:center;margin-top:20px">Familia Mariposa · versión ${esc(d.version || '')}</p>`;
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
function tabReglas() {
  return `<h3 style="margin-top:8px">Cómo se juega</h3><ul class="lista">
  <li><span><b>Tareas.</b> Cada mañana la app reparte las tareas compartidas según quién está en casa. Marcarlas te da monedas.</span></li>
  <li><span><b>Rescatar.</b> Si el otro no hace una tarea a su hora y la haces tú, cobras el doble y él pierde lo que valía. Si lleva 3 días o más atrasada, cobras el triple.</span></li>
  <li><span><b>Juntos.</b> Si la hacéis entre los dos, cada uno cobra lo normal.</span></li>
  <li><span><b>Relevo.</b> Si sabes que no llegas, pide relevo: pagas lo que vale y el otro lo cobra al hacerla.</span></li>
  <li><span><b>Cuidadora o abuelos.</b> Si la hace otra persona, nadie gana ni pierde.</span></li>
  <li><span><b>Sin hacer.</b> Lo diario que se queda sin hacer resta sus monedas por la noche. La ropa y las limpiezas pasan al día siguiente como atrasadas.</span></li>
  <li><span><b>Bloqueo.</b> Si algo pasa de su plazo (la ropa, 2 días), se bloquean las cartas y los canjes de toda la familia hasta ponerse al día.</span></li>
  <li><span><b>Cartas.</b> La primera carta del día gana: no se puede rechazar ni contraatacar ese día.</span></li>
  <li><span><b>Caja.</b> 100 € al mes cada uno. Sin dinero en la caja, no hay vales con dinero.</span></li></ul>`;
}
function perfil() {
  const yo = S.d.yo;
  let h = `<div style="display:flex;flex-direction:column;align-items:center;gap:10px">${avatar(yo, 96)}<h3>${esc(yo.nombre)}</h3></div>`;
  h += '<label class="btn">Cambiar mi foto<input type="file" accept="image/*" style="display:none" onchange="subirFoto(this)"></label>';
  h += '<div class="sec-t">Mi color</div><div class="colores">';
  COLORES.forEach((c) => { h += `<button class="${c === yo.color ? 'on' : ''}" style="background:${c}" data-c="${c}" onclick="cerrarModal();act('color',{color:this.dataset.c},'Color cambiado')" aria-label="Color ${c}"></button>`; });
  h += '</div><div class="sec-t">Cambiar mi PIN</div><div class="fila2"><input class="campo" id="pa" type="password" inputmode="numeric" maxlength="4" placeholder="PIN actual"><input class="campo" id="pn" type="password" inputmode="numeric" maxlength="4" placeholder="PIN nuevo"></div><button class="btn" onclick="cambiaPin()">Guardar PIN</button>';
  h += '<button class="btn sec" onclick="salir()">Cambiar de usuario</button><button class="btn sec" onclick="cerrarModal()">Cerrar</button>';
  modal(h);
}
function cambiaPin() {
  const a = $('pa').value, n = $('pn').value;
  if (!/^\d{4}$/.test(n)) { toast('El PIN nuevo tiene que tener 4 números'); return; }
  call('pin', { actual: a, nuevo: n }, (r) => { S.pin = n; guardarSesion(); S.d = r; cerrarModal(); render(); toast('PIN cambiado'); });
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
const TCOL = ['#8E2A4B', '#4D8DF7', '#3FA556', '#E0A000', '#7C5CFF', '#2EA3A3', '#E85D9A', '#5E6AD2'];
const CARAS = [['feliz', 'Feliz', 'M8 14c1.5 2 6.5 2 8 0'], ['normal', 'Normal', 'M8 15h8'], ['triste', 'Triste', 'M8 16c1.5-2 6.5-2 8 0'], ['enfadada', 'Enfadada', 'M8 16c1.5-1 6.5-1 8 0M7 7l3 1M17 7l-3 1']];
const FRASES = {
  vest: ['¡Qué guapa vas, Ava!', 'Ya estás vestida. ¡Hoy va a ser un gran día!', '¡Lista y preciosa! Vamos a por la siguiente misión.', '¡Bien hecho! Vestida como una campeona.'],
  dient: ['¡Dientes súper limpios!', '¡Qué sonrisa más brillante!', 'Ni un bichito en tus dientes. ¡Genial!', '¡Cepillado de campeona!'],
  desayun: ['¡Qué rico el desayuno!', 'Barriga llena, energía a tope.', '¡Ñam ñam! Ya tienes fuerzas para todo el día.', '¡Desayuno de campeonas!'],
  mochila: ['¡Mochila lista! Nada se te olvida.', '¡Qué organizada eres!', 'Mochila preparada. ¡Al cole!'],
  deber: ['¡Deberes terminados! Eres muy lista.', '¡Qué bien trabajas, Ava!', 'Deberes hechos. ¡Ahora a jugar un poquito!'],
  ropa: ['¡Buf! Menos mal que te has quitado esa ropa.', '¡Ropa al cesto! Así da gusto.', '¡Canasta! La ropa sucia, a su sitio.'],
  jugu: ['¡Qué ordenado está todo!', 'Juguetes en su casa. ¡Muy bien!', '¡Habitación de revista!'],
  duch: ['¡Qué bien hueles! Ya estás limpia y lista para mañana.', '¡Pijama puesto! A descansar como una reina.', 'Limpita y calentita. ¡Genial!'],
  general: ['¡Muy bien hecho, Ava!', '¡Eres una campeona!', '¡Genial! Vamos a por la siguiente.', '¡Lo has conseguido!']
};
const icono = (n) => { n = String(n).toLowerCase(); const x = ICONOS.find((i) => n.includes(i[0])); return x ? x[1] : 'M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z'; };
function frase(n) {
  n = String(n).toLowerCase();
  const k = Object.keys(FRASES).find((x) => n.includes(x)) || 'general', l = FRASES[k];
  const dia = new Date().getDate();
  return l[(dia + Math.floor(Math.random() * l.length)) % l.length];
}
function renderAva() {
  const d = S.d, hr = new Date().getHours();
  const saludo = hr < 13 ? '¡Buenos días' : (hr < 20 ? '¡Buenas tardes' : '¡Buenas noches');
  const hechas = d.tareas.filter((t) => t.estado !== 'pendiente').length;
  let h = `<div class="ava"><header><div class="yo">${avatar(d.yo, 66)}<div><div class="ahola">${saludo}, ${esc(d.yo.nombre)}!</div><div class="asub">Misiones de hoy: ${hechas} de ${d.tareas.length}</div></div></div><div class="estrellas" id="mis-estrellas">${STAR} ${d.yo.saldo}</div></header>`;
  h += '<div class="agrid">';
  d.tareas.forEach((t, i) => {
    const cls = t.estado === 'aprobada' ? ' ok' : (t.estado === 'esperando' ? ' espera' : '');
    const txt = t.estado === 'aprobada' ? '¡Conseguido! +1 estrella' : (t.estado === 'esperando' ? 'Esperando a papá o mamá' : 'Toca cuando acabes');
    h += `<button class="atile${cls}" ${t.estado === 'aprobada' ? 'disabled ' : ''}data-id="${t.id}" onclick="avaToca(this.dataset.id)"><span class="ic" style="background:${TCOL[i % TCOL.length]}"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icono(t.nombre)}"/></svg></span>${esc(t.nombre)}<small>${txt}</small></button>`;
  });
  if (!d.tareas.length) h += '<div class="panel">¡Hoy no hay misiones!</div>';
  h += '</div><div class="alado">';
  h += `<button class="botonazo" style="background:#E85D9A" onclick="abrirPizarra()"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"/></svg>Pizarra para dibujar</button>`;
  if (d.eventos && d.eventos.length) h += '<div class="panel"><h3>Hoy</h3>' + d.eventos.map((e) => `<div class="premio si" style="background:#FFF4D6;color:#2A2150"><span>${esc(e.titulo)}</span><b>${esc(e.inicio || '')}</b></div>`).join('') + '</div>';
  h += '<div class="panel"><h3>¿Cómo estás hoy?</h3><div class="caras">';
  CARAS.forEach((c) => { h += `<button class="${d.animo === c[0] ? 'on' : ''}" data-e="${c[0]}" onclick="avaCara(this.dataset.e)"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#2A2150" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".8" fill="#2A2150"/><circle cx="15" cy="10" r=".8" fill="#2A2150"/><path d="${c[2]}"/></svg>${c[1]}</button>`; });
  h += `</div></div><div class="panel tienda"><h3>Mi tienda · tienes ${d.yo.saldo}</h3>`;
  d.tienda.forEach((p) => { const si = d.yo.saldo >= p.estrellas; h += `<div class="premio${si ? ' si' : ''}"><span>${esc(p.nombre)}<small>${si ? '¡Te llega!' : 'Te faltan ' + (p.estrellas - d.yo.saldo)}</small></span><b>${p.estrellas}</b></div>`; });
  h += '</div></div><button class="salir" onclick="salir()">Cambiar de usuario</button></div>';
  $('app').innerHTML = h;
}
function avaToca(id) {
  const t = S.d.tareas.find((x) => x.id === id), va = t.estado === 'pendiente';
  if (va) { sonido('ok'); confeti(30); hablar(frase(t.nombre)); } else sonido('burbuja');
  act('avaTarea', { id }, va ? 'Ahora papá o mamá lo revisan' : '');
}
const CARA_FRASE = { feliz: '¡Qué bien! Me encanta verte feliz.', normal: 'Vale. Si quieres, cuéntaselo a papá o a mamá.', triste: 'Oh, vaya. Ve a darle un abrazo a papá o a mamá.', enfadada: 'Respira hondo tres veces. Luego se lo cuentas a papá o a mamá.' };
function avaCara(e) { sonido('burbuja'); hablar(CARA_FRASE[e]); act('avaAnimo', { estado: e }, 'Gracias por contarlo'); }

/* ---------- pizarra ---------- */
const PCOL = ['#2A2150', '#E0442B', '#FF7A59', '#FFC23D', '#3FA556', '#4D8DF7', '#7C5CFF', '#E85D9A', '#8B5A2B'];
const P = { color: PCOL[1], grosor: 8, goma: false, pasos: [] };
function abrirPizarra() {
  sonido('burbuja');
  const div = document.createElement('div'); div.className = 'pizarra';
  div.innerHTML = `<div class="barra-p">${PCOL.map((c) => `<button class="pcol${c === P.color ? ' on' : ''}" style="background:${c}" data-c="${c}" onclick="pColor(this)" aria-label="Color"></button>`).join('')}
  <button class="pbtn" onclick="pGrosor(this)" id="pg">Fino</button><button class="pbtn" id="pgoma" onclick="pGoma()">Goma</button><button class="pbtn" onclick="pDeshacer()">Deshacer</button><button class="pbtn" onclick="pBorrar()">Borrar todo</button>
  <button class="pbtn verde" onclick="pGuardar()">Guardar</button><button class="pbtn" onclick="pCerrar()">Salir</button></div><canvas id="pz"></canvas>`;
  document.body.appendChild(div);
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

/* ---------- arranque ---------- */
setInterval(() => { if (S.user && S.d && !document.hidden && !$('modal').classList.contains('show') && !document.querySelector('.pizarra')) refrescar(true); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.user && S.d) refrescar(true); });
inicio();
