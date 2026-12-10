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
        const lento = /servicio|service|timed out|tiempo|spreadsheet|hojas de c|internal|interno|bloqueo|lock/i.test(r.error);
        toast(lento ? 'Google ha tardado un poco. Comprobando que se ha guardado…' : r.error);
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
    if (!('speechSynthesis' in window) || !t) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(t).replace(/\s+/g, ' '));
    u.lang = 'es-ES'; if (VOZ) u.voice = VOZ; u.rate = 1.0; u.pitch = 1.15;
    u.onstart = () => document.body.classList.add('lumi-habla');
    u.onend = () => document.body.classList.remove('lumi-habla');
    speechSynthesis.speak(u);
  } catch (e) {}
}
// Voz natural de Google (si hay clave de voz); si falla, usa la del dispositivo
const AUD = new Audio(); let VOZ_ID = 0;
const SILENCIO = 'data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjI5LjEwMAAAAAAAAAAAAAAA//tQxAADB8AhSmxhIIEVCSiJrDCQBTcu3UrAIwUdkRgQbFAZC1CQEwTJ9mjRvBA4UOLD8nKVOWfh+UlK3z/177OXrfOdKl7pyn3Xf//WreyTRUoAWgBgkOAGbZHBgG1OF6zM82DWbZaUmMBptgQhGjsyYqc9ae9XFz280948NMBWInljyzsNRFLPWdnZGWrddDsjK1unuSrVN9jJsK8KuQtQCtMBjCEtImISdNKJOopIpBFpNSMbIHCSRpRR5iakjTiyzLhchUUBwCgyKiweBv/7UsQbg8isVNoMPMjAAAA0gAAABEVFGmgqK////9bP/6XCykxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq';
let AUD_OK = false;
document.addEventListener('pointerdown', () => { if (AUD_OK) return; AUD_OK = true; try { AUD.src = SILENCIO; AUD.play().catch(() => {}); } catch (e) {} }, { capture: true });
AUD.onended = () => document.body.classList.remove('lumi-habla');
function pararVoz() { VOZ_ID++; try { AUD.pause(); speechSynthesis.cancel(); } catch (e) {} document.body.classList.remove('lumi-habla'); }
function hablar(t, tono) {
  if (!t) return;
  pararVoz();
  if (!(S.d && S.d.vozNatural) || !API || API === 'PENDIENTE') { hablarDispositivo(t); return; }
  const id = VOZ_ID;
  document.body.classList.add('lumi-habla');
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'voz', user: S.user, pin: S.pin, p: { texto: t, tono: tono || '', voz: S.vozPrueba || '' } }) })
    .then((r) => r.json())
    .then((r) => {
      if (id !== VOZ_ID) return;
      if (!r || !r.audio) { document.body.classList.remove('lumi-habla'); hablarDispositivo(t); return; }
      AUD.src = 'data:audio/mp3;base64,' + r.audio;
      AUD.play().catch(() => { document.body.classList.remove('lumi-habla'); hablarDispositivo(t); });
    })
    .catch(() => { if (id === VOZ_ID) { document.body.classList.remove('lumi-habla'); hablarDispositivo(t); } });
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
  if (u.rol === 'nina') { S.user = id; S.pin = ''; guardarSesion(); refrescar(); return; }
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
function render() { if (!S.d) return; if (S.d.modo === 'ava') renderAva(); else if (S.d.modo === 'apoyo') renderApoyo(); else renderAdulto(); }

/* ================= ADULTOS ================= */
const TABS = [['hoy', 'Hoy', 'M4 12l5 5L20 6'], ['cal', 'Calendario', 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4'], ['cartas', 'Cartas', 'M4 6h11v14H4zM9 3h11v14'], ['ava', 'Ava', 'M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z'], ['dinero', 'Dinero', 'M3 7h18v12H3zM3 11h18M16 15h2'], ['nos', 'Nosotros', 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z']];
function renderAdulto() {
  const d = S.d, yo = d.yo, ot = d.otro;
  let h = `<div class="adulto" style="--c:${esc(yo.color)};--cd:${oscuro(yo.color)}">`;
  h += `<header class="top"><div><div class="sub">${esc(d.diaTxt)}</div><div class="hola">Hola, ${esc(yo.nombre)}</div></div><div class="top-der">${(() => { const n = (d.avisos || []).filter((a) => !a.leido).length; return `<button class="campana" onclick="verAvisos()" aria-label="Avisos">🔔${n ? `<span class="punto">${n}</span>` : ''}</button>`; })()}<button class="avbtn" onclick="perfil()" aria-label="Mi perfil">${avatar(yo, 50)}</button></div></header>${d.prueba ? '<div class="aviso azul prueba-b"><b>🧪 Modo prueba</b>Podéis mandaros cartas los dos el mismo día y no se bloquea nada. Cuando queráis empezar de verdad: tu foto › Empezar de verdad.</div>' : ''}`;
  h += `<div class="saldos"><div class="saldo" style="background:${claro(yo.color)}"><b style="color:${oscuro(yo.color)}">TÚ</b><span style="color:${oscuro(yo.color)}">${yo.saldo} <small>monedas</small></span></div>`;
  h += `<div class="saldo" style="background:${claro(ot.color)}"><b style="color:${oscuro(ot.color)}">${esc(String(ot.nombre).toUpperCase())}</b><span style="color:${oscuro(ot.color)}">${ot.saldo} <small>monedas</small></span></div></div>`;
  if (!({ hoy: 1, cal: 1, cartas: 1, ava: 1, dinero: 1, nos: 1 })[S.tab]) S.tab = 'hoy';
  h += '<main>' + ({ hoy: tabHoy, cal: tabCal, cartas: tabCartas, ava: tabAva, dinero: tabDinero, nos: tabNosotros })[S.tab]() + '</main>';
  if (S.tab === 'hoy') h += '<button class="fab" onclick="nuevoMenu()" aria-label="Añadir">+</button>';
  h += '<nav class="abajo"><div>';
  TABS.forEach((t) => {
    let n = 0;
    if (t[0] === 'hoy') n = (d.porValidar || []).length;
    if (t[0] === 'ava') n = d.avaHoy.filter((x) => x.estado === 'esperando').length;
    if (t[0] === 'cartas') n = d.cartasRecibidas.length;
    if (t[0] === 'nos') n = sinLeerPareja();
    h += `<button class="${S.tab === t[0] ? 'on' : ''}" data-t="${t[0]}" onclick="irTab(this.dataset.t)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${t[2]}"/></svg>${t[1]}${n ? `<span class="punto">${n}</span>` : ''}</button>`;
  });
  $('app').innerHTML = h + '</div></nav></div>';
  if (S.tab === 'cal' && !S.cal) cargarCal();
  setTimeout(avisarTarde, 1500);
  if ((d.novedades || []).length && !S.novVistas && !$('modal').classList.contains('show')) { S.novVistas = true; setTimeout(verNovedades, 400); }
}
function irTab(t) { S.tab = t; if (t === 'cal') S.cal = null; render(); window.scrollTo(0, 0); if (t === 'nos') { marcarLeidoPareja(); const z = $('pareja-msgs'); if (z) z.scrollTop = z.scrollHeight; } }

/* ----- HOY ----- */
const ordenHora = (a, b) => { const x = aMin(a.hora), y = aMin(b.hora); return (x < 0 ? 9999 : x) - (y < 0 ? 9999 : y); };
function horaAhoraMin() { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
function filaMia(t, marcaAhora) {
  const hecho = ['hecha', 'rescatada', 'cuidadora', 'otro'].includes(t.estado), espera = t.estado === 'validar';
  const otroN = S.d.otro.nombre;
  let extra = { relevo: 'pediste relevo', cuidadora: 'otra persona', nohecha: 'no hecha: ' + (t.valida || ''), rescatada: 'te rescató ' + nombreDe(t.hechoPor) }[t.estado] || (t.hechoPor === 'juntos' ? 'juntos' : '');
  if (espera) extra = t.hechoPor === S.d.yo.id ? `falta que ${otroN} la valide` : `${otroN} dice que ${t.valida === 'juntos' ? 'la habéis hecho juntos' : t.valida.indexOf('rescate') === 0 ? 'te la ha rescatado' : 'la ha hecho'}`;
  const sem = semaforo(t);
  let h = `<div class="tarea${hecho ? ' ok' : ''}${espera ? ' espera' : ''}${marcaAhora ? ' ahora' : ''}${sem ? ' t-' + sem : ''}">`;
  const puede = (['pendiente', 'hecha'].includes(t.estado) && t.hechoPor !== 'juntos') || (espera && t.hechoPor === S.d.yo.id);
  h += `<button class="check" ${puede ? '' : 'disabled '}data-id="${t.id}" onclick="marcar(this.dataset.id)" aria-label="Marcar hecha">${hecho ? '✓' : espera ? '⏳' : ''}</button>`;
  h += `<div class="tinfo"><div class="tnom">${esc(t.nombre)}${marcaAhora ? '<span class="etq ahora">AHORA</span>' : ''}${t.auto ? '<span class="etq gris">te tocó</span>' : ''}</div><div class="thora">${esc(t.hora || 'Durante el día')}${extra ? ' · ' + esc(extra) : ''}${sem === 'tarde' ? ' · <b>⚠ debería estar hecha</b>' : sem === 'cerca' ? ' · <b>se acerca la hora</b>' : ''}</div></div>`;
  h += `<span class="coin">+${t.monedas}</span>`;
  if (t.estado === 'pendiente') h += `<button class="mas" data-id="${t.id}" onclick="opciones(this.dataset.id)" aria-label="Más opciones">⋯</button>`;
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
  else if (t.estado === 'pendiente' && t.rescatable) accion = `<button class="mini oro" data-id="${t.id}" onclick="rescate(this.dataset.id)">Rescatar +${t.monedas * 2}</button>`;
  else if (t.estado === 'pendiente') info += ' · aún a tiempo';
  else if (t.estado === 'validar' && t.hechoPor !== d.yo.id) info += ' · por validar (arriba)';
  else if (t.estado === 'validar') info += ' · esperando que lo valide';
  else if (t.estado === 'hecha') info += t.hechoPor === 'juntos' ? ' · juntos' : ' · hecha';
  else if (t.estado === 'rescatada') info += ' · la rescató ' + nombreDe(t.hechoPor);
  else if (t.estado === 'cuidadora') info += ' · la cuidadora';
  const ok = ['hecha', 'rescatada', 'cuidadora'].includes(t.estado);
  return `<div class="tarea${ok ? ' ok' : ''}" style="--c:${esc(d.otro.color)}"><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">${esc(info)}</div></div>${accion || `<span class="coin">${t.monedas}</span>`}</div>`;
}
function textoValida(t) {
  const v = t.valida || 'hecha', q = nombreDe(t.hechoPor);
  if (v === 'juntos') return `${q} dice que la habéis hecho juntos`;
  if (v === 'relevo') return `${q} dice que ha hecho tu relevo`;
  if (v.indexOf('rescate') === 0) return `${q} dice que te la ha rescatado (x${v.split(':')[1] || 2})`;
  return `${q} dice que la ha hecho`;
}
function botonesValidar(t) { return `<button class="mini verde" data-id="${t.id}" onclick="validarT(this.dataset.id,true)">✓ Sí</button><button class="mini gris" data-id="${t.id}" onclick="validarT(this.dataset.id,false)">✗ No</button>`; }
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
  const d = S.d; let h = '';
  if (d.yo.pinDefecto) h += `<div class="aviso oro"><b>Cambia tu PIN</b>Aún tienes el PIN de prueba. Toca tu foto, arriba, para cambiarlo.</div>`;
  if (d.bloqueos.length) h += `<div class="aviso rojo"><b>Canjes bloqueados para toda la familia</b>Hay tareas pasadas de plazo: ${esc(d.bloqueos.join(', '))}. Ponedlas al día para volver a jugar cartas y canjear.</div>`;
  d.cartasRecibidas.forEach((c) => { h += `<button class="aviso-carta" data-id="${c.id}" onclick="abrirCarta(this.dataset.id)">${sticker({ id: 'estrella' }, 44)}<span>¡Te ha llegado una carta de ${esc(nombreDe(c.de))}!<br><small style="font-weight:500">Toca para rascar</small></span></button>`; });

  if (d.horarioFalta) h += `<div class="aviso oro"><b>🗓️ Pon tu horario de la semana que viene</b>Te faltan ${d.horarioFalta} ${d.horarioFalta === 1 ? 'día' : 'días'}. Así la app reparte bien las tareas.<button class="mini verde" style="margin-top:8px" onclick="S.tab='cal';S.calVista='horario';render()">Ponerlo ahora</button></div>`;
  (d.proximosCumples || []).forEach((p) => { h += `<div class="aviso oro"><b>🎂 ${p.faltan === 0 ? '¡Hoy es el cumple de ' + esc(p.nombre) + '!' : 'Cumple de ' + esc(p.nombre) + ' en ' + p.faltan + (p.faltan === 1 ? ' día' : ' días')}</b>${p.faltan === 0 ? 'No os olvidéis de felicitarle.' : '¿Regalo o plan pensado?'}</div>`; });
  if (d.planRopa && d.planRopa.hechas < d.planRopa.total && d.planRopa.total) { const pr = d.planRopa; h += `<div class="aviso azul plan-r"><b>🧺 Objetivo: ropa al día · ${pr.hechas}/${pr.total} pasos</b><span class="pbar"><i style="width:${Math.round(pr.hechas / pr.total * 100)}%"></i></span>5 lavadoras extra, una al día (lavadora → secadora → doblar y colocar). Cuando esté al día, la rutina queda en 4 lavadoras por semana.</div>`; }
  const pv = d.porValidar || [];
  if (pv.length) {
    const noche = new Date().getHours() >= 21;
    h += `<div class="validar-box${noche ? ' noche' : ''}"><div class="vb-top"><b>✅ Por validar · ${pv.length}</b><button class="mini verde" onclick="validarTodo()">Validar todo</button></div><p class="nota">${noche ? 'Antes de dormir: comprueba lo que ha hecho ' + esc(d.otro.nombre) + '. Son 2 minutos.' : esc(d.otro.nombre) + ' ha marcado estas tareas. Sus monedas suman cuando las valides.'} Lo que no valides hoy se dará por bueno.</p>${pv.map(filaValidar).join('')}</div>`;
  }
  h += '<div class="cols"><div class="col">';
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
    d.eventosHoy.forEach((e) => { h += `<div class="chip" style="border-left-color:${colorEv(e)}"><b>${esc(e.inicio ? e.inicio + (e.fin ? '–' + e.fin : '') : 'Todo el día')} · ${esc(quienTxt(e.quien))}</b>${esc(e.titulo)}</div>`; });
    h += '</div>';
  }
  const mias = d.hoy.filter((t) => t.quien === d.yo.id).sort(ordenHora);
  const ahoraM = horaAhoraMin();
  const sig = mias.find((t) => t.estado === 'pendiente' && (aMin(t.hora) < 0 || aMin(t.hora) >= ahoraM - 30));
  h += `<div class="sec-t">Tus tareas de hoy <span>${mias.filter((t) => t.estado !== 'pendiente').length}/${mias.length}</span></div>`;
  h += mias.length ? mias.map((t) => filaMia(t, sig && t.id === sig.id && aMin(t.hora) >= 0)).join('') : '<div class="vacio">Hoy no tienes nada asignado.</div>';
  h += '</div><div class="col">';
  const jt = d.hoy.concat(d.atrasadas).filter((t) => t.quien === 'juntos' && t.estado === 'pendiente');
  if (jt.length) h += '<div class="sec-t">Para hacer juntos</div>' + jt.map((t) => `<div class="tarea"><span style="font-size:24px">👫</span><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">Cuando estéis los dos libres · +${t.monedas} cada uno</div></div><button class="mini verde" data-id="${t.id}" onclick="act('juntos',{id:this.dataset.id},'¡Hecha juntos! Falta que ${esc(d.otro.nombre)} lo valide',()=>{sonido('ok');confeti(25)})">Hecha</button></div>`).join('');
  if (d.atrasadas.filter((t) => t.quien !== 'juntos').length) { h += '<div class="sec-t">Atrasadas</div>' + d.atrasadas.filter((t) => t.quien !== 'juntos').map(filaAtrasada).join(''); }
  const suyas = d.hoy.filter((t) => t.quien === d.otro.id).sort(ordenHora);
  h += `<div class="sec-t">Tareas de ${esc(d.otro.nombre)} <span>${suyas.filter((t) => t.estado !== 'pendiente').length}/${suyas.length}</span></div>`;
  h += suyas.length ? suyas.map(filaSuya).join('') : `<div class="vacio">${esc(d.otro.nombre)} no tiene tareas hoy.</div>`;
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
  if (t.quien === d.yo.id && t.estado === 'pendiente') h += `<button class="btn sec" data-id="${id}" onclick="cerrarModal();act('relevo',{id:this.dataset.id},'Relevo pedido. Le llega un aviso.')">Pedir relevo a ${esc(d.otro.nombre)} (pagas ${t.monedas})</button>`;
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
  h += `<button class="btn asis-btn" onclick="abrirAsistente()">🎤 Dímelo hablando: horario, citas o planes</button>`;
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
      h += `<button class="${fD(x).getMonth() !== mesAct ? 'fuera' : ''} ${x === d.fecha ? 'hoy' : ''}" onclick="calDia('${x}')">${fD(x).getDate()}<span class="pts">${evs.slice(0, 6).map((e) => `<i style="background:${colorEv(e)}"></i>`).join('')}</span>${evs.slice(0, 3).map((e) => `<span class="mt" style="border-left-color:${colorEv(e)}">${esc(e.inicio ? e.inicio + ' ' : '')}${esc(e.titulo)}</span>`).join('')}</button>`;
    }
    h += '</div><p class="nota" style="margin-top:8px"><span style="color:' + d.yo.color + '">●</span> Trabajo ' + esc(d.yo.nombre) + ' · <span style="color:' + d.otro.color + '">●</span> Trabajo ' + esc(d.otro.nombre) + ' · ' + TIPOS_EV.slice(1).map((t) => `<span style="color:${t[2]}">●</span> ${t[1]}`).join(' · ') + '</p>';
    return h;
  }
  const dias = []; for (let x = a; x <= b; x = masDias(x, 1)) dias.push(x);
  if (S.calVista === 'semana') h += '<div class="semgrid">';
  dias.forEach((x) => {
    const evs = evDia(x), ts = taDia(x), hs = c.horario.filter((y) => y.fecha === x);
    h += `<div class="semdia ${x === d.fecha ? 'hoy' : ''}"><h4><span>${esc(S.calVista === 'dia' ? 'Agenda' : diaCorto(x))}</span>${S.calVista === 'semana' ? `<button class="mini gris" onclick="calDia('${x}')">Ver día</button>` : ''}</h4>`;
    if (hs.length) h += '<div class="horas-d">' + hs.map((y) => `<span class="etq gris">${esc(quienTxt(y.quien))}: ${y.estado === 'libra' ? 'libra' : y.estado === 'trabaja' ? 'trabaja ' + esc(y.horas || '') + (y.lugar === 'casa' ? ' 🏠' : '') : ''}${y.ocio ? ' · ocio ' + esc(y.ocio) : ''}</span>`).join('') + '</div>';
    if (!evs.length) h += '<div class="nota">Nada en el calendario.</div>';
    evs.forEach((e) => {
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
  const d = S.d, esEnrique = d.yo.id === 'enrique';
  let h = `<p class="nota">Marca tus días y horas; así la app reparte las tareas a quien está en casa. Si trabajas <b>en casa</b>, te puede tocar algo corto (poner o tender una lavadora, recoger ropa…). El <b>ocio</b> (pádel, médico…) también cuenta como ocupado.${esEnrique ? ' Tu trabajo de Efecto Mariposa ya se coge solo de su calendario: aquí solo hace falta si quieres añadir o corregir algo.' : ' El domingo por la tarde la app te recuerda poner la semana siguiente.'}</p>`;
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
function panelEstrellasAdulto(x) {
  const hist = (x.historialAva || []).slice(0, 6);
  let h = `<div class="sec-t">⭐ Dar o quitar estrellas</div><div class="panel-j"><p class="nota" style="margin:0 0 8px">Escribe el motivo: Ava lo verá con dibujos y Lumi se lo explicará.</p>`;
  h += `<div class="segm" id="est-n">${[[-2, '−2'], [-1, '−1'], [1, '+1'], [2, '+2'], [3, '+3']].map((v) => `<button data-v="${v[0]}" class="${v[0] === 1 ? 'on' : ''}" onclick="segm(this)">${v[1]}</button>`).join('')}</div>`;
  h += `<input class="campo" id="est-m" placeholder="Motivo: se ha portado genial todo el día…" maxlength="160">`;
  h += `<div class="chips">${['se ha portado genial todo el día', 'ha ayudado sin que se lo pidamos', 'ha recogido sola', 'no ha hecho caso', 'ha contestado mal', 'no ha querido hacer los deberes'].map((m) => `<button class="chip" onclick="$('est-m').value=this.textContent">${m}</button>`).join('')}</div>`;
  h += `<button class="btn" onclick="darEstrellas()">Enviar a Ava</button>`;
  if (hist.length) h += '<div class="hist-a">' + hist.map((m) => `<div><b class="${m.n >= 0 ? 'mas' : 'menos'}">${m.n >= 0 ? '+' + m.n : m.n}</b> ${esc(m.motivo)} <small>${esc(String(m.ts).slice(5, 16))}</small></div>`).join('') + '</div>';
  return h + '</div>';
}
function darEstrellas() {
  const n = Number((document.querySelector('#est-n .on') || {}).dataset?.v || 1), m = $('est-m').value.trim();
  if (!m) { toast('Escribe el motivo'); return; }
  act('estrellaAva', { n, motivo: m }, n > 0 ? `+${n} ⭐ para Ava` : `${n} ⭐ a Ava`);
}
/* ----- persona de apoyo: notas y dudas ----- */
function panelApoyoAdulto(x) {
  if (!x.apoyo || !x.apoyo.activo) return '';
  const ch = (x.apoyoChat || []).slice(-8);
  return `<div class="sec-t">📝 Con ${esc(x.apoyo.nombre)}</div><div class="panel-j"><div class="chat-ap">${ch.map((m) => `<div class="ap-m ${m.de === 'apoyo' ? 'suyo' : 'nuestro'}"><b>${esc(m.nombre)}</b> ${esc(m.texto)}<small>${esc(String(m.ts).slice(5, 16))}</small></div>`).join('') || '<p class="nota">Todavía no hay notas.</p>'}</div><div class="fila2"><input class="campo" id="ap-t" placeholder="Contestar a ${esc(x.apoyo.nombre)}…"><button class="btn" onclick="act('apoyoEscribe',{texto:$('ap-t').value},'Enviado')">Enviar</button></div></div>`;
}

/* ----- control de los juegos de Ava desde el móvil ----- */
function panelJuegosAdulto(j) {
  if (!j) return '';
  const q = j.quedanSeg, est = j.cerrados ? '⛔ Cerrados' : q > 0 ? `▶️ Jugando: quedan ${Math.ceil(q / 60)} min` : `Hoy ha usado ${j.veces} de ${j.max} ratos`;
  let h = `<div class="sec-t">🎮 Juegos de Ava</div><div class="panel-j"><p class="nota" style="margin:0 0 8px"><b>${est}</b> · ${j.precio ? j.precio + ' ⭐' : 'gratis'} por ${j.minutos} min, ${j.max} ratos al día${j.sinDeberes ? ' · hoy abiertos sin deberes' : ''}</p>`;
  h += `<div class="fila-b"><button class="mini verde" onclick="ajJ({regalo:10},'¡10 minutos de regalo!')">🎁 +10 min</button><button class="mini verde" onclick="ajJ({regalo:20},'¡20 minutos de regalo!')">🎁 +20 min</button>${q > 0 ? `<button class="mini gris" onclick="ajJ({parar:true},'Juegos parados')">⏹ Parar ahora</button>` : ''}<button class="mini gris" onclick="ajJ({reiniciar:true},'Ratos de hoy a cero')">↺ Reiniciar ratos de hoy</button></div>`;
  h += `<div class="fila-b"><button class="mini ${j.sinDeberes ? '' : 'gris'}" onclick="ajJ({sinDeberes:${!j.sinDeberes}},'${j.sinDeberes ? 'Vuelven a pedir deberes' : 'Abiertos hoy sin deberes'}')">${j.sinDeberes ? '📚 Volver a pedir deberes' : '🔓 Abrir hoy sin deberes'}</button><button class="mini ${j.cerrados ? 'verde' : 'gris'}" onclick="ajJ({cerrar:${!j.cerrados}},'${j.cerrados ? 'Juegos abiertos' : 'Juegos cerrados'}')">${j.cerrados ? '✅ Abrir juegos' : '⛔ Cerrar juegos'}</button></div>`;
  h += `<details class="aj-j"><summary>Cambiar precio y tiempo</summary><div class="fila3"><label>Estrellas<input class="campo" id="jj-p" type="number" min="0" value="${j.precio}"></label><label>Minutos<input class="campo" id="jj-m" type="number" min="1" value="${j.minutos}"></label><label>Ratos al día<input class="campo" id="jj-x" type="number" min="0" value="${j.max}"></label></div><button class="btn sec" onclick="ajJ({precio:$('jj-p').value,minutos:$('jj-m').value,max:$('jj-x').value},'Guardado')">Guardar</button></details></div>`;
  return h;
}
function probarVoz(v) { S.vozPrueba = v; const ant = S.d.vozNatural; S.d.vozNatural = true; hablar('¡Hola, Ava! Soy Lumi. ¡Qué bien lo has hecho hoy! ¿Jugamos?', 'alegre'); S.d.vozNatural = ant; setTimeout(() => { S.vozPrueba = ''; }, 500); }
function ajJ(p, msg) { act('juegosAjuste', p, msg); }

/* ----- pantalla de la persona de apoyo ----- */
function renderApoyo() {
  const d = S.d, CA = (e) => (CARAS.find((c) => c[0] === e) || [])[2] || '—';
  let h = `<div class="wrap"><header><div><div class="fecha">${esc(d.fechaTxt)}</div><h1>Hola, ${esc(d.yo.nombre)}</h1></div><button class="pbtn" onclick="salir()">Salir</button></header>`;
  h += `<p class="nota">Ava tiene <b>${d.ava.saldo} ⭐</b> · Al levantarse ${CA(d.ava.animoManana)} · Por la tarde ${CA(d.ava.animoTarde)}</p>`;
  h += '<div class="sec-t">Misiones de Ava hoy</div>';
  h += d.avaHoy.map((t) => `<div class="tarea${t.estado === 'aprobada' ? ' ok' : ''}"><span style="font-size:28px">${t.estado === 'aprobada' ? '✅' : emojiTarea(t.nombre)}</span><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">${t.estado === 'esperando' ? 'Ava dice que la ha hecho' : t.estado === 'aprobada' ? 'Aprobada' : 'Pendiente'}</div></div>${t.estado === 'esperando' ? `<button class="mini verde" onclick="act('aprobarAva',{id:'${t.id}',ok:true},'¡Aprobada! +1 ⭐')">Aprobar</button><button class="mini gris" onclick="act('aprobarAva',{id:'${t.id}',ok:false},'Vuelve a pendiente')">No</button>` : ''}</div>`).join('') || '<div class="vacio">Hoy no hay misiones.</div>';
  h += '<div class="sec-t">Notas y dudas para papá y mamá</div><div class="panel-j"><div class="chat-ap">' + (d.chat || []).slice(-12).map((m) => `<div class="ap-m ${m.de === d.yo.id ? 'suyo' : 'nuestro'}"><b>${esc(m.nombre)}</b> ${esc(m.texto)}<small>${esc(String(m.ts).slice(5, 16))}</small></div>`).join('') + `</div><textarea class="campo" id="ap-t" rows="3" placeholder="Ha comido bien, se ha dormido a las…, tengo una duda…"></textarea><button class="btn" onclick="act('apoyoEscribe',{texto:$('ap-t').value},'Nota enviada a papá y mamá')">Enviar nota</button></div></div>`;
  $('app').innerHTML = h;
}

/* ----- avisos (campanita) y novedades ----- */
function verAvisos() {
  const av = S.d.avisos || [];
  let h = '<h3>Avisos</h3>';
  h += av.length ? '<div class="avisos-l">' + av.map((a) => `<div class="av-item${a.leido ? '' : ' nuevo'}"><b>${esc(a.asunto)}</b><small>${esc(a.ts)}</small><p>${esc(a.texto).replace(/\n/g, '<br>')}</p></div>`).join('') + '</div>' : '<div class="vacio">No tienes avisos.</div>';
  h += `<p class="nota">Por correo te llega ${S.d.modoAvisos === 'todo' ? '<b>todo</b>' : 'solo <b>lo urgente</b> (alertas de Lumi y mensajes de Ava)'}. Lo cambias en tu perfil.</p><button class="btn" onclick="cerrarModal();render()">Cerrar</button>`;
  modal(h);
  if (av.some((a) => !a.leido)) call('avisosLeidos', {}, (r) => { S.d = r; }, true);
}
function verNovedades() {
  const nv = S.d.novedades || []; if (!nv.length) return;
  let h = `<div style="display:flex;flex-direction:column;align-items:center">${lumiImg(100, 'celebra')}<h3>¡La app se ha actualizado!</h3></div>`;
  h += nv.map((v) => `<div class="nov"><b>Versión ${esc(v.version)}</b><ul>${v.cosas.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`).join('');
  h += '<button class="btn" onclick="cerrarModal();call(\'novedadesVistas\',{},(r)=>{S.d=r;render();},true)">¡Entendido!</button>';
  modal(h);
}

/* ----- CARTAS ----- */
function tabCartas() {
  const d = S.d;
  let h = `<p class="nota">Tienes <b>${d.yo.saldo} monedas</b> y en la caja hay <b>${euros(d.caja)}</b>. La primera carta del día gana: quien la recibe no puede contraatacar hasta mañana, y no se puede rechazar.</p>`;
  if (d.cajaMia) h += `<div class="aviso oro"><b>💶 Dinero del juego de este mes</b>Mete 100 € en el sobre del juego y pulsa el botón; así cuenta en la caja.<button class="mini verde" style="margin-top:8px" onclick="act('cajaPuesta',{},'¡Apuntado en la caja!',()=>clink())">Ya lo he metido</button></div>`;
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
  return `<div class="carta${c.euros ? ' dinero' : ''}">${sticker(c, 84)}<b>${esc(c.nombre)}</b><span class="nota">${esc(c.descripcion)}</span><span class="precio">${c.coste} monedas</span><button class="mini" ${puede ? '' : 'disabled '}data-id="${c.id}" onclick="mandarCarta(this.dataset.id)">Mandar a ${esc(d.otro.nombre)}</button><button class="mini gris" data-id="${c.id}" onclick="verCartaPrevia(this.dataset.id)">👁 Ver cómo le llega</button></div>`;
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
  let h = '<div class="cols"><div class="col">';
  const ah = x.ahora, activa = ah && ah.haceSeg < 90 && ah.pantalla !== 'Tablet en reposo';
  h += `<div class="ahora-card ${activa ? 'on' : ''}"><span class="pulso"></span><div><b>${activa ? 'Ahora mismo: ' + esc(ah.pantalla) : 'Ava no está usando la tablet'}</b><small>${activa ? esc(ah.detalle || '') : (ah ? 'Última vez a las ' + esc(ah.hora) + (ah.pantalla ? ' · ' + esc(ah.pantalla) : '') : 'Todavía sin datos')}</small></div></div>`;
  h += `<p class="nota">${esc(d.ava.nombre)} tiene <b>${d.ava.saldo} estrellas</b>.${(() => { const c = (e) => e ? ((CARAS.find((x) => x[0] === e) || [])[2] || '') + ' ' + e : 'sin decir'; return ` Al levantarse: <b>${c(d.ava.animoManana)}</b> · Por la tarde: <b>${c(d.ava.animoTarde)}</b>.${d.ava.primeraHora ? ` Encendió la tablet a las <b>${esc(d.ava.primeraHora)}</b>.` : ''}${d.ava.sinCole ? ' Hoy no tiene cole.' : ''}`; })()} Fichas hoy: <b>${x.fichasHoy || 0}</b> (cada ficha le da 1 estrella, hasta 3 al día).</p>`;
  const esp = d.avaHoy.filter((t) => t.estado === 'esperando');
  h += '<div class="sec-t">Por revisar</div>';
  h += esp.length ? esp.map((t) => `<div class="tarea"><div class="tinfo"><div class="tnom">${esc(t.nombre)}</div><div class="thora">Dice que ya está hecha</div></div><button class="mini verde" data-id="${t.id}" onclick="act('aprobarAva',{id:this.dataset.id,ok:true},'Estrella para Ava',()=>sonido('coin'))">Aprobar</button><button class="mini gris" data-id="${t.id}" onclick="act('aprobarAva',{id:this.dataset.id,ok:false},'Vuelve a pendiente')">No</button></div>`).join('') : '<div class="vacio">Nada por revisar ahora.</div>';

  h += panelEstrellasAdulto(x);
  h += panelJuegosAdulto(x.juegos);
  h += panelApoyoAdulto(x);
  h += `<div class="sec-t">Mensajes</div><button class="btn" onclick="formMensajeAva()">💌 Mensaje para Ava (Lumi se lo dice)</button>`;
  const msgs = (x.mensajes || []).slice(0, 8);
  if (msgs.length) h += '<ul class="lista">' + msgs.map((m) => `<li><span><b>${m.de === 'ava' ? 'Ava → ' + esc(quienTxt(m.para)) : esc(quienTxt(m.de)) + ' → Ava'}</b><br>${esc(m.texto)}<br><small class="nota">${esc(m.ts)}${m.para === 'ava' ? (m.leido ? ' · leído' : ' · para el ' + esc(m.fecha)) : ''}</small></span>${m.de === 'ava' ? '<button class="mini gris" onclick="formMensajeAva(true)">Contestar</button>' : ''}</li>`).join('') + '</ul>';

  h += '<div class="sec-t">Su día</div><ul class="lista">';
  d.avaHoy.forEach((t) => { h += `<li><span>${esc(t.nombre)}</span><span>${({ pendiente: 'sin hacer', esperando: 'por revisar', aprobada: '★ hecha', caducada: 'no hecha' })[t.estado] || t.estado}</span></li>`; });
  h += '</ul>';

  const gustos = (x.memoria || []).filter((m) => /^(Deseo|Le gusta|No le gusta):/i.test(m.texto));
  const otras = (x.memoria || []).filter((m) => !/^(Deseo|Le gusta|No le gusta):/i.test(m.texto));
  h += '<div class="sec-t">Para conocerla mejor</div>';
  if (x.informe) h += `<div class="informe"><b>La semana de Ava · ${esc(x.informe.fecha)}</b><div>${esc(x.informe.texto).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</div></div>`;
  else h += '<div class="vacio">Cada domingo por la tarde Lumi os prepara un resumen de su semana: qué le ilusiona, cómo se ha sentido, qué le cuesta e ideas para vosotros.</div>';
  if (gustos.length) h += '<ul class="lista">' + gustos.slice(-12).reverse().map((m) => `<li><span>${esc(m.texto)}</span></li>`).join('') + '</ul>';
  h += '</div><div class="col">';
  h += fichasAdultos(x);
  if (d.dibujos.length) {
    h += `<div class="sec-t">Sus dibujos${x.carpetaDibujos ? ` <a class="mini gris" target="_blank" rel="noopener" href="https://drive.google.com/drive/folders/${esc(x.carpetaDibujos)}">Ver todos</a>` : ''}</div><div class="dibujos">`;
    h += d.dibujos.map((y, i) => `<button class="dibujo-btn" onclick="verDibujo(${i})"><img src="${esc(y.url)}" alt="Dibujo de Ava del ${esc(y.fecha)}" loading="lazy"><small>${esc(fechaCorta(y.fecha))}</small></button>`).join('') + '</div>';
  }

  h += '<div class="sec-t">Cumpleaños y fechas <button class="mini gris" onclick="formCumple()">+ Añadir</button></div>';
  h += (x.cumples || []).length ? '<ul class="lista">' + x.cumples.map((c) => `<li><span>${esc(c.nombre)}${c.relacion ? ' · ' + esc(c.relacion) : ''}<br><small class="nota">${esc(fechaCumple(c.fecha))}</small></span><button class="mas" data-id="${c.id}" onclick="formCumple(this.dataset.id)" aria-label="Editar">⋯</button></li>`).join('') + '</ul>' : '<div class="vacio">Añade el cumple de Ava, el vuestro, los abuelos… Lumi le dirá cuánto falta y le recordará felicitar.</div>';

  h += '<div class="sec-t">Su tienda</div>';
  d.tienda.forEach((p) => {
    const ok = !d.bloqueos.length && d.ava.saldo >= p.estrellas && (!p.euros || d.caja >= p.euros);
    const ped = (d.ava.pedidos || {})[p.id];
    h += `<div class="tarea${ped ? ' espera' : ''}"><div class="tinfo"><div class="tnom">${emojiPremio(p)} ${esc(p.nombre)}${ped ? '<span class="etq oro">¡Ava lo ha pedido!</span>' : ''}</div><div class="thora">${p.estrellas} estrellas${p.euros ? ' · ' + euros(p.euros) + ' de la caja' : ''}</div></div><button class="mini" ${ok ? '' : 'disabled '}data-id="${p.id}" onclick="canjear(this.dataset.id)">Canjear</button></div>`;
  });

  h += `<div class="sec-t">Tu teléfono para Ava</div><p class="nota">Ava verá un botón de WhatsApp para llamarte o escribirte.</p><div class="fila2"><input class="campo" id="mi-tel" type="tel" inputmode="tel" placeholder="Ej. 600123456" value="${esc(x.miTelefono || '')}"><button class="btn" style="margin-top:8px" onclick="act('telefono',{telefono:$('mi-tel').value},'Teléfono guardado')">Guardar</button></div>`;

  h += `<div class="sec-t">Lumi</div>`;
  h += x.lumiActiva ? '<div class="aviso azul"><b>Lumi está despierta</b>Ava ya puede hablar con ella. Aquí abajo podéis leer lo que hablan.</div>' : '<div class="aviso oro"><b>Lumi todavía no puede chatear</b>Pega aquí la clave de IA para despertarla. Mientras tanto, Lumi saluda y anima con frases propias.</div>';
  if (x.lumiActiva && x.lumiUso) { const u = x.lumiUso; h += `<p class="nota">🦋 <b>Conectada a Claude</b>${u.modelo ? ' (' + esc(u.modelo) + ')' : ''}. ${u.anterior ? 'Hoy todavía no ha hablado; última respuesta el ' + esc(fechaCorta(u.fecha)) + '.' : `Hoy: <b>${u.n}</b> respuestas · última a las ${esc(u.hora || '')} · ${(u.entrada || 0) + (u.salida || 0)} tokens.`} La consola de Claude tarda un rato en mostrar el consumo.</p>`; }
  if (x.lumiActiva && x.lumiError && x.lumiError.msg) h += `<div class="aviso rojo"><b>Lumi no ha podido contestar (${esc(String(x.lumiError.ts || '').slice(5, 16).replace('T', ' '))})</b>${esc(x.lumiError.msg)}</div>`;
  if (x.lumiActiva) h += `<button class="btn sec" onclick="probarLumi()">🦋 Probar Lumi ahora</button>`;
  h += `<div class="fila2"><input class="campo" id="clave-ia" type="password" placeholder="${x.lumiActiva ? 'Clave guardada (escribe para cambiarla)' : 'Clave sk-ant-…'}"><button class="btn" style="margin-top:8px" onclick="guardaClave()">Guardar clave</button></div>`;
  h += `<p class="nota" style="margin-top:12px"><b>Voz natural de Lumi</b> ${x.vozNatural ? '· activada ✓' : '· ahora usa la voz del dispositivo'}</p><div class="fila2"><input class="campo" id="clave-voz" type="password" placeholder="${x.vozNatural ? 'Clave de voz guardada' : 'Clave de Google AIza…'}"><button class="btn" style="margin-top:8px" onclick="act('claveVoz',{clave:$('clave-voz').value},'Voz natural activada')">Guardar voz</button></div><button class="btn sec" onclick="S.d.vozNatural=${x.vozNatural ? 'true' : 'false'};hablar('¡Hola, Ava! Soy Lumi. ¿Qué te apetece hacer hoy?')">🔊 Probar la voz de Lumi</button>`;
  if (x.vozNatural && x.voces) h += `<details class="aj-j"><summary>Elegir otra voz para Lumi (ahora: ${esc(x.vozActual)})</summary><p class="nota">Escúchalas con ▶ y elige la que más os guste.</p><div class="voces">${x.voces.map((v) => `<div class="voz${v === x.vozActual ? ' on' : ''}"><span>${esc(v)}</span><button class="mini gris" onclick="probarVoz('${v}')">▶</button><button class="mini ${v === x.vozActual ? '' : 'gris'}" onclick="act('vozElegir',{voz:'${v}'},'Voz de Lumi cambiada')">${v === x.vozActual ? '✓' : 'Elegir'}</button></div>`).join('')}</div></details>`;
  const ha = x.horasAva || {};
  h += `<details class="aj-j"><summary>Horario de Ava (Lumi se lo recuerda)</summary><div class="fila3 cuatro"><label>Ducha<input class="campo" id="ha-d" type="time" value="${esc(ha.ducha || '20:00')}"></label><label>Cena<input class="campo" id="ha-c" type="time" value="${esc(ha.cena || '20:30')}"></label><label>A dormir<input class="campo" id="ha-s" type="time" value="${esc(ha.dormir || '21:30')}"></label><label>Todo cerrado<input class="campo" id="ha-l" type="time" value="${esc(ha.limite || '22:00')}"></label></div><button class="btn sec" onclick="act('horasAva',{ducha:$('ha-d').value,cena:$('ha-c').value,dormir:$('ha-s').value,limite:$('ha-l').value},'Horario guardado')">Guardar horario</button></details>`;
  if (otras.length) h += '<p class="nota" style="margin-top:12px"><b>Lo que Lumi recuerda de Ava:</b></p><ul class="lista">' + otras.map((m) => `<li><span>${esc(m.texto)}</span><button class="mini gris" data-id="${m.id}" onclick="act('borrarMemoria',{id:this.dataset.id},'Olvidado')">Borrar</button></li>`).join('') + '</ul>';
  if ((x.chat || []).length) h += `<details class="det"><summary>Ver conversaciones (solo si hace falta)</summary><p class="nota">Es el espacio de Ava: lo importante os llega por correo y en el resumen del domingo.</p><div class="chat-adulto">${x.chat.slice(-20).map((c) => `<div class="burbuja ${c.quien === 'ava' ? 'nina' : 'lumi'}"><small>${esc(c.ts.slice(5))}</small> ${esc(c.texto)}</div>`).join('')}</div></details>`;
  return h + '</div></div>';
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
  return `<button class="btn sec" onclick="S.mas='caja';render()">Caja del juego · ${euros(d.caja)}</button>
  <button class="btn sec" onclick="S.mas='notas';render()">Notas${d.notas.length ? ' (' + d.notas.length + ')' : ''}</button>
  <button class="btn sec" onclick="perfil()">Mi perfil: foto, color y PIN</button>
  <button class="btn sec" onclick="S.mas='reglas';render()">Cómo se juega</button>
  <button class="btn sec" onclick="salir()">Cambiar de usuario</button>
  <p class="nota" style="text-align:center;margin-top:20px">Familia Mariposa · versión ${esc(d.version || '')}</p>`;
}
/* ================= DINERO (estilo más serio) ================= */
const COL_P = { enrique: '#8E2A4B', maria: '#3E9A5A', comun: '#3F5BD9' };
function nomP(id) { return id === 'comun' ? 'Común' : (S.d.yo.id === id ? 'Tú' : nombreDe(id)); }
function mesMas(m, n) { const [y, mm] = m.split('-').map(Number), d = new Date(y, mm - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function eur0(n) { return (Math.round(n || 0)).toLocaleString('es-ES') + ' €'; }
function tabDinero() {
  const d = S.d, x = d.dinero; S.din = S.din || 'resumen';
  let h = `<div class="din"><div class="segm din-tabs">${[['resumen', 'Resumen'], ['movs', 'Movimientos'], ['ahorro', 'Ahorro'], ['caja', 'Caja del juego']].map((t) => `<button class="${S.din === t[0] ? 'on' : ''}" onclick="S.din='${t[0]}';render()">${t[1]}</button>`).join('')}</div>`;
  if (!x) return h + '<div class="vacio" style="margin-top:12px">Actualiza el servidor para usar las cuentas.</div></div>';
  if (S.din === 'caja') return h + tabCaja() + '</div>';
  const esAct = x.mes === x.mesActual;
  h += `<div class="din-top"><div class="din-mes"><button class="din-fl" onclick="act('dinMes',{mes:'${mesMas(x.mes, -1)}'})" aria-label="Mes anterior">‹</button><b>${esc(nombreMes(x.mes))}</b><button class="din-fl" ${esAct ? 'disabled' : ''} onclick="act('dinMes',{mes:'${mesMas(x.mes, 1) === x.mesActual ? '' : mesMas(x.mes, 1)}'})" aria-label="Mes siguiente">›</button></div>
  <div class="din-acc"><button class="dbtn" onclick="formCuenta('gasto')">+ Gasto</button><button class="dbtn" onclick="formCuenta('ingreso')">+ Ingreso</button><button class="dbtn" onclick="formCuenta('aporte')">+ Al bote</button><button class="dbtn prim" onclick="subirExtracto()">📷 Leer captura del banco</button><button class="dbtn" onclick="abrirAsistente()">🎤 Dictar</button></div></div>`;
  if (S.din === 'movs') return h + dinMovs(x) + '</div>';
  if (S.din === 'ahorro') return h + dinAhorro(x) + '</div>';
  return h + dinResumen(x) + '</div>';
}
function dinResumen(x) {
  const d = S.d;
  let h = '';
  if (!x.revisadaSemana) h += `<div class="din-alert"><div><b>Revisión semanal pendiente</b><span>${x.diasSinGastos !== null && x.diasSinGastos >= 7 ? `Hace ${x.diasSinGastos} días que no apuntas gastos. ` : ''}Comprueba que tienes todo apuntado. Si lo llevas al día todo el mes: +${x.bono} monedas.</span></div><div class="din-alert-b"><button class="dbtn prim" onclick="act('revision',{respuesta:'al dia'},'Semana revisada')">Está todo</button><button class="dbtn" onclick="subirExtracto()">Leer captura</button></div></div>`;
  const ing = x.personas.reduce((a, p) => a + p.ingresos, 0), gp = x.personas.reduce((a, p) => a + p.personal, 0), gc = x.bote.gastado, ah = x.personas.reduce((a, p) => a + p.ahorrado, 0), gas = gp + gc;
  const hist = x.historico || [], prev = hist.slice(0, -1).filter((m) => m.gastos > 0), media = prev.length ? prev.slice(-3).reduce((a, m) => a + m.gastos, 0) / Math.min(3, prev.length) : 0;
  h += `<div class="kpis"><div class="kpi"><small>Ingresos</small><b>${euros(ing)}</b></div><div class="kpi"><small>Gastos</small><b>${euros(gas)}</b>${media ? `<em class="${gas > media ? 'mal' : 'bien'}">${gas > media ? '▲' : '▼'} media 3 meses ${eur0(media)}</em>` : ''}</div><div class="kpi"><small>Ahorrado</small><b>${euros(ah)}</b></div><div class="kpi"><small>Balance</small><b class="${ing - gas - ah < 0 ? 'neg' : 'pos'}">${euros(ing - gas - ah)}</b></div></div>`;
  // reparto del gasto
  const partes = [['comun', gc]].concat(x.personas.map((p) => [p.id, p.personal])).filter((p) => p[1] > 0);
  h += `<div class="din-card"><div class="din-h">¿Quién gasta qué?</div>`;
  if (gas > 0) {
    h += `<div class="stack">${partes.map((p) => `<i style="width:${p[1] / gas * 100}%;background:${COL_P[p[0]] || '#888'}" title="${esc(nomP(p[0]))}"></i>`).join('')}</div><div class="leyenda">${partes.map((p) => `<span><i style="background:${COL_P[p[0]] || '#888'}"></i>${esc(nomP(p[0]))} <b>${euros(p[1])}</b> · ${Math.round(p[1] / gas * 100)}%</span>`).join('')}</div>`;
  } else h += '<p class="nota">Todavía no hay gastos este mes.</p>';
  h += `<div class="din-sub">Bote común: puesto <b>${euros(x.bote.aportado)}</b> · gastado <b>${euros(x.bote.gastado)}</b> · queda <b class="${x.bote.queda < 0 ? 'neg' : 'pos'}">${euros(x.bote.queda)}</b></div></div>`;
  // por persona
  h += '<div class="din-grid">';
  x.personas.forEach((p) => {
    h += `<div class="din-card per" style="--c:${COL_P[p.id] || '#555'}"><div class="din-h">${esc(p.id === d.yo.id ? 'Tú' : p.nombre)}</div><div class="per-f"><span>Ingresos</span><b>${euros(p.ingresos)}</b></div><div class="per-f"><span>Al bote común</span><b>${euros(p.aportado)}</b></div><div class="per-f"><span>Gastos comunes pagados</span><b>${euros(p.comunPagado)}</b></div><div class="per-f"><span>Gastos personales</span><b>${euros(p.personal)}</b></div><div class="per-f"><span>Ahorro</span><b>${euros(p.ahorrado)}</b></div><div class="per-f tot"><span>Le queda</span><b class="${p.disponible < 0 ? 'neg' : 'pos'}">${euros(p.disponible)}</b></div></div>`;
  });
  h += '</div>';
  // categorías
  const pc = x.porCategoria || [], maxC = Math.max(1, ...pc.map((c) => c.total));
  h += `<div class="din-card"><div class="din-h">¿En qué se va el dinero?</div>`;
  h += pc.length ? pc.map((c) => { const pres = (x.presupuestos || []).find((p) => p.categoria === c.categoria) || {}; return `<button class="catb" data-c="${esc(c.categoria)}" data-m="${pres.mensual || ''}" onclick="formPresupuesto(this.dataset.c,this.dataset.m)"><span class="catb-n">${esc(c.categoria)}</span><span class="catb-bar"><span class="stack fino" style="width:${c.total / maxC * 100}%">${Object.keys(c.partes).map((k) => `<i style="width:${c.partes[k] / c.total * 100}%;background:${COL_P[k] || '#888'}"></i>`).join('')}</span></span><span class="catb-v">${euros(c.total)}${pres.mensual ? `<small class="${c.total > pres.mensual ? 'neg' : ''}"> / ${eur0(pres.mensual)}</small>` : ''}</span></button>`; }).join('') : '<p class="nota">Sin gastos todavía.</p>';
  h += '<p class="nota" style="margin:8px 0 0">Toca una categoría para ponerle un presupuesto al mes.</p></div>';
  // histórico
  const maxH = Math.max(1, ...hist.map((m) => Math.max(m.ingresos, m.gastos)));
  h += `<div class="din-card"><div class="din-h">Últimos 6 meses</div><div class="hist">${hist.map((m) => `<div class="hist-c"><div class="hist-b"><i class="ing" style="height:${m.ingresos / maxH * 100}%" title="Ingresos ${euros(m.ingresos)}"></i><i class="gas" style="height:${m.gastos / maxH * 100}%" title="Gastos ${euros(m.gastos)}"></i></div><small>${MESES[+m.mes.slice(5) - 1].slice(0, 3)}</small></div>`).join('')}</div><div class="leyenda"><span><i style="background:#2F7A3E"></i>Ingresos</span><span><i style="background:#C0563A"></i>Gastos</span></div></div>`;
  return h;
}
function dinMovs(x) {
  S.dinF = S.dinF || 'todos';
  const f = S.dinF, lista = x.movimientos.filter((m) => f === 'todos' || (f === 'comun' ? m.comun : f === 'ingresos' ? m.tipo === 'ingreso' : m.quien === f && !m.comun));
  let h = `<div class="chips">${[['todos', 'Todos'], ['comun', 'Común'], [S.d.yo.id, 'Míos'], [S.d.otro.id, S.d.otro.nombre], ['ingresos', 'Ingresos']].map((c) => `<button class="chip${f === c[0] ? ' on' : ''}" onclick="S.dinF='${c[0]}';render()">${esc(c[1])}</button>`).join('')}</div>`;
  const tg = lista.filter((m) => m.tipo === 'gasto').reduce((a, m) => a + m.importe, 0), ti = lista.filter((m) => m.tipo === 'ingreso').reduce((a, m) => a + m.importe, 0);
  h += `<div class="din-sub" style="margin:6px 0 10px">${lista.length} movimientos · gastos <b>${euros(tg)}</b> · ingresos <b>${euros(ti)}</b></div><div class="din-card movs">`;
  let dia = '';
  lista.forEach((m) => {
    if (m.fecha !== dia) { dia = m.fecha; h += `<div class="mov-dia">${esc(fechaLarga(m.fecha))}</div>`; }
    const k = m.comun ? 'comun' : m.quien, neg = m.tipo === 'gasto' || m.tipo === 'aporte' || m.tipo === 'ahorro';
    h += `<div class="mov"><span class="mov-dot" style="background:${COL_P[k] || '#888'}"></span><span class="mov-t"><b>${esc(m.concepto || m.categoria || TIPO_CUENTA[m.tipo])}</b><small>${esc(nomP(m.quien))} · ${esc(TIPO_CUENTA[m.tipo])}${m.tipo === 'gasto' ? ' · ' + (m.comun ? 'común' : 'personal') + ' · ' + esc(m.categoria) : ''}</small></span><b class="mov-i ${m.tipo === 'ingreso' ? 'pos' : ''}">${neg ? '−' : '+'}${euros(m.importe)}</b><button class="mas" data-id="${m.id}" onclick="menuCuenta(this.dataset.id)" aria-label="Editar o borrar">⋯</button></div>`;
  });
  if (!lista.length) h += '<p class="nota" style="padding:10px">No hay movimientos con este filtro.</p>';
  return h + '</div>';
}
function fechaLarga(f) { const dt = new Date(f + 'T12:00:00'); return ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][dt.getDay()] + ' ' + dt.getDate() + ' de ' + MESES[dt.getMonth()].toLowerCase(); }
function dinAhorro(x) {
  let h = `<div class="din-h" style="margin:4px 0 8px;display:flex;justify-content:space-between;align-items:center">Objetivos de ahorro <button class="dbtn" onclick="formObjetivo()">+ Objetivo</button></div><p class="nota">El ahorro es aparte de la caja del juego: es para vuestros planes (vacaciones, imprevistos…). Sin cuota obligatoria: cada uno mete lo que puede.</p>`;
  x.objetivos.forEach((o) => {
    const pct = o.meta ? Math.min(100, Math.round(o.llevado / o.meta * 100)) : 0;
    h += `<div class="din-card"><div class="din-h" style="display:flex;justify-content:space-between">${esc(o.nombre)}<button class="mas" data-id="${o.id}" onclick="formObjetivo(this.dataset.id)" aria-label="Editar">⋯</button></div><div class="obj-n"><b>${euros(o.llevado)}</b><span>de ${euros(o.meta)} · ${pct}%</span></div><div class="stack"><i style="width:${pct}%;background:#3F5BD9"></i></div><div class="nota" style="margin-top:6px">${o.fecha ? 'Para el ' + esc(fechaCumple(o.fecha)) : ''}${o.alMes ? ' · a este ritmo, unos ' + euros(o.alMes) + ' al mes' : ''}${o.nota ? ' · ' + esc(o.nota) : ''}</div><button class="dbtn prim" style="margin-top:8px" data-id="${o.id}" onclick="formCuenta('ahorro',this.dataset.id)">+ Meter en el sobre</button></div>`;
  });
  if (!x.objetivos.length) h += '<div class="vacio">Crea un objetivo, por ejemplo las vacaciones de agosto.</div>';
  return h;
}
/* ----- leer capturas del banco ----- */
function subirExtracto() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true;
  i.onchange = () => { const fs = [...i.files].slice(0, 6); if (fs.length) leerCapturas(fs); };
  i.click();
}
function comprimir(file) {
  return new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const max = 1600, k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.85)); }; im.onerror = ko; im.src = r.result; };
    r.onerror = ko; r.readAsDataURL(file);
  });
}
async function leerCapturas(files) {
  modal(`<div style="text-align:center">${lumiImg(90, 'piensa')}<h3>Leyendo ${files.length === 1 ? 'la captura' : files.length + ' capturas'}…</h3><p class="nota">Claude está sacando los movimientos. Tarda unos segundos por imagen.</p></div>`);
  let todos = [];
  for (const f of files) {
    try {
      const img = await comprimir(f);
      const r = await new Promise((ok) => call('leerExtracto', { imagen: img }, ok, true));
      if (r && r.lectura) todos = todos.concat(r.lectura);
      else if (r && r.error) toast(r.error);
    } catch (e) { toast('No he podido abrir una de las imágenes'); }
  }
  S.extracto = todos.map((m, i) => Object.assign({ i, descartar: m.repetido }, m));
  revisarExtracto();
}
function revisarExtracto() {
  const L = S.extracto || [], cats = S.d.dinero.categorias;
  if (!L.length) { modal('<h3>No he encontrado movimientos</h3><p class="nota">Prueba con una captura más nítida donde se vean fecha, concepto e importe.</p><button class="btn" onclick="cerrarModal()">Cerrar</button>'); return; }
  const dudas = L.filter((m) => m.duda && !m.descartar && !m.empresa).length;
  let h = `<h3>Revisa antes de guardar</h3><p class="nota">${L.length} movimientos leídos${dudas ? ` · <b>${dudas} con dudas</b> (en naranja)` : ''}. Los repetidos y los de empresa no se guardan.</p><div class="ext">`;
  L.forEach((m) => {
    h += `<div class="ext-f${m.descartar ? ' off' : ''}${m.empresa ? ' emp' : ''}${m.duda && !m.descartar ? ' duda' : ''}">
      <label class="ext-ok"><input type="checkbox" ${m.descartar ? '' : 'checked'} onchange="S.extracto[${m.i}].descartar=!this.checked;revisarExtracto()"></label>
      <div class="ext-c"><div class="ext-l1"><b>${esc(m.concepto)}</b><b class="${m.tipo === 'ingreso' ? 'pos' : ''}">${m.tipo === 'ingreso' ? '+' : '−'}${euros(m.importe)}</b></div>
      <div class="ext-l2"><small>${esc(m.fecha)}</small>
      <select onchange="S.extracto[${m.i}].tipo=this.value"><option value="gasto" ${m.tipo === 'gasto' ? 'selected' : ''}>Gasto</option><option value="ingreso" ${m.tipo === 'ingreso' ? 'selected' : ''}>Ingreso</option></select>
      ${m.tipo === 'gasto' ? `<select onchange="S.extracto[${m.i}].categoria=this.value">${cats.map((c) => `<option ${c === m.categoria ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select><select onchange="S.extracto[${m.i}].comun=this.value==='si'"><option value="si" ${m.comun ? 'selected' : ''}>Común</option><option value="no" ${m.comun ? '' : 'selected'}>Personal</option></select>` : ''}
      <label class="ext-emp"><input type="checkbox" ${m.empresa ? 'checked' : ''} onchange="S.extracto[${m.i}].empresa=this.checked;revisarExtracto()"> Empresa</label></div>
      ${m.repetido ? '<small class="ext-d">Parece que ya estaba apuntado</small>' : ''}${m.duda && !m.descartar ? `<small class="ext-d">❓ ${esc(m.duda)}</small>` : ''}</div></div>`;
  });
  const n = L.filter((m) => !m.descartar && !m.empresa).length;
  h += `</div><button class="btn" onclick="guardarExtracto()">Guardar ${n} movimientos</button><button class="btn sec" onclick="S.extracto=null;cerrarModal()">Cancelar</button>`;
  modal(h);
}
function guardarExtracto() {
  const lista = (S.extracto || []).filter((m) => !m.descartar && !m.empresa);
  cerrarModal(); S.extracto = null;
  call('guardarCuentas', { lista }, (r) => { S.d = r; S.din = 'movs'; render(); toast(`Guardados ${r.importados || lista.length} movimientos`); sonido('coin'); });
}

const TIPO_CUENTA = { gasto: 'Gasto', ingreso: 'Ingreso', aporte: 'Al bote común', ahorro: 'Ahorro' };
function nombreMes(m) { const [y, mm] = m.split('-'); return MESES[+mm - 1] + ' ' + y; }
function formCuenta(tipo, objetivo) {
  const x = S.d.dinero, t = { gasto: 'Nuevo gasto', ingreso: 'Nuevo ingreso', aporte: 'Dinero al bote común', ahorro: 'Meter en el sobre de ahorro' }[tipo];
  modal(`<h3>${t}</h3><label class="lab">Importe (€)</label><input class="campo" id="cu-i" type="number" inputmode="decimal" step="0.01" placeholder="0,00">
  <label class="lab">${tipo === 'ingreso' ? 'De dónde (nómina, paro, Efecto Mariposa…)' : 'Concepto'}</label><input class="campo" id="cu-c" placeholder="${tipo === 'gasto' ? 'Ej. Compra en el súper' : ''}">
  ${tipo === 'gasto' ? `<label class="lab">¿Es común o solo tuyo?</label><div class="segm" id="cu-com"><button data-v="si" class="on" onclick="segm(this)">Común (casa, Ava…)</button><button data-v="no" onclick="segm(this)">Personal</button></div>
  <label class="lab">Categoría</label><select class="campo" id="cu-cat">${x.categorias.map((c) => `<option>${esc(c)}</option>`).join('')}</select>` : ''}
  ${tipo === 'ahorro' ? `<label class="lab">Objetivo</label><select class="campo" id="cu-o">${x.objetivos.map((o) => `<option value="${o.id}" ${o.id === objetivo ? 'selected' : ''}>${esc(o.nombre)}</option>`).join('')}</select>` : ''}
  <label class="lab">Día</label><input class="campo" id="cu-f" type="date" value="${S.d.fecha}">
  <button class="btn" onclick="guardaCuenta('${tipo}')">Guardar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function guardaCuenta(tipo) {
  const i = parseFloat(String($('cu-i').value).replace(',', '.')); if (!i) { toast('Pon el importe'); return; }
  const p = { tipo, importe: i, concepto: $('cu-c').value, fecha: $('cu-f').value };
  if (tipo === 'gasto') { p.comun = valSegm('cu-com') === 'si'; p.categoria = $('cu-cat').value; }
  if (tipo === 'ahorro') p.objetivo = $('cu-o').value;
  cerrarModal(); act('cuenta', p, 'Apuntado', () => sonido('coin'));
}
function menuCuenta(id) {
  const m = S.d.dinero.movimientos.find((x) => x.id === id); if (!m) return;
  modal(`<h3>${esc(m.concepto || TIPO_CUENTA[m.tipo])}</h3><p class="nota">${esc(m.fecha)} · ${euros(m.importe)}</p><button class="btn" onclick="editaCuenta('${id}')">✏️ Editar</button><button class="btn sec" onclick="cerrarModal();borraCuenta('${id}')">🗑 Borrar</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
}
function editaCuenta(id) {
  const m = S.d.dinero.movimientos.find((x) => x.id === id), cats = S.d.dinero.categorias; if (!m) return;
  modal(`<h3>Editar movimiento</h3><label class="lab">Tipo</label><select class="campo" id="ec-t">${Object.keys(TIPO_CUENTA).map((k) => `<option value="${k}" ${k === m.tipo ? 'selected' : ''}>${TIPO_CUENTA[k]}</option>`).join('')}</select>
  <label class="lab">Importe (€)</label><input class="campo" id="ec-i" type="number" step="0.01" inputmode="decimal" value="${m.importe}">
  <label class="lab">Concepto</label><input class="campo" id="ec-c" value="${esc(m.concepto || '')}">
  <label class="lab">Categoría</label><select class="campo" id="ec-cat">${cats.map((c) => `<option ${c === m.categoria ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
  <label class="lab">¿Común o personal?</label><div class="segm" id="ec-com"><button data-v="si" class="${m.comun ? 'on' : ''}" onclick="segm(this)">Común</button><button data-v="no" class="${m.comun ? '' : 'on'}" onclick="segm(this)">Personal</button></div>
  <label class="lab">Día</label><input class="campo" id="ec-f" type="date" value="${esc(m.fecha)}">
  <button class="btn" onclick="cerrarModal();act('editarCuenta',{id:'${id}',tipo:$('ec-t').value,importe:$('ec-i').value,concepto:$('ec-c').value,categoria:$('ec-cat').value,comun:valSegm('ec-com')==='si',fecha:$('ec-f').value},'Movimiento actualizado')">Guardar cambios</button><button class="btn sec" onclick="cerrarModal()">Cancelar</button>`);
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
  (d.pareja || []).forEach((m) => { const mio = m.de === d.yo.id; h += `<div class="pm ${mio ? 'mio' : ''}" style="${mio ? 'background:' + claro(d.yo.color) : ''}"><b>${esc(mio ? 'Tú' : quienTxt(m.de))}</b> ${esc(m.texto)}<small>${esc(m.ts.slice(5))}</small></div>`; });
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
  modal(`<h3>🎤 Dímelo hablando</h3><p class="nota">Ej.: «Esta semana libro el martes y el jueves; el resto, de 9:30 a 13:30 y de 17:30 a 21:30», «Apunta médico de Ava el lunes a las 10» o «Me he gastado 45 € en el súper, para casa».</p><div class="asis-msgs" id="asis-msgs"></div><div class="chat-input"><input id="as-t" class="campo" placeholder="Escribe o pulsa el micro…" onkeydown="if(event.key==='Enter')enviaAsis()"><button class="mini gris" onclick="dictar('as-t',()=>enviaAsis())" aria-label="Hablar">🎤</button><button class="mini" onclick="enviaAsis()">Enviar</button></div><button class="btn sec" onclick="cerrarModal();S.cal=null;render()">Cerrar</button>`);
  pintaAsis();
}
function pintaAsis() { const z = $('asis-msgs'); if (!z) return; z.innerHTML = S.asis.slice(-8).map((m) => `<div class="pm ${m.q === 'yo' ? 'mio' : ''}">${esc(m.t)}${m.h && m.h.length ? `<small>✓ ${esc(m.h.join(' · '))}</small>` : ''}</div>`).join('') || '<div class="nota">Pulsa 🎤 y habla.</div>'; z.scrollTop = z.scrollHeight; }
function enviaAsis() {
  const i = $('as-t'); const t = i.value.trim(); if (!t) return;
  i.value = ''; const hist = S.asis.slice(-8); S.asis.push({ q: 'yo', t }); S.asis.push({ q: 'as', t: 'Pensando…' }); pintaAsis();
  call('asistente', { texto: t, historial: hist }, (r) => {
    S.asis.pop(); const a = r.asistente || {}; S.asis.push({ q: 'as', t: a.respuesta || 'Hecho.', h: a.hecho || [] }); pintaAsis();
    delete r.asistente; S.d = r; S.cal = null; if (S.tab === 'dinero' || S.tab === 'nos') render();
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
  h += `<button class="btn sec" onclick="modal(tabReglas()+'<button class=&quot;btn&quot; onclick=&quot;cerrarModal()&quot;>Cerrar</button>')">Cómo se juega</button>`;
  h += `<div class="sec-t">Mis avisos</div><p class="nota">Todo llega a la campanita 🔔. Por correo, elige qué quieres recibir y pon tu correo propio si no queréis compartir uno.</p><input class="campo" id="mi-email" type="email" placeholder="tu@correo.com" value="${esc(S.d.miEmail || '')}"><div class="segm" id="mi-modo">${[['urgente', 'Por correo solo lo urgente'], ['todo', 'Todo por correo']].map((x) => `<button data-v="${x[0]}" class="${(S.d.modoAvisos || 'urgente') === x[0] ? 'on' : ''}" onclick="segm(this)">${x[1]}</button>`).join('')}</div><button class="btn sec" onclick="guardarAvisos()">Guardar avisos</button>`;
  const ap = (S.d.avaExtra || {}).apoyo || {};
  h += `<div class="sec-t">Persona de apoyo</div><p class="nota">Para la cuidadora, los abuelos…: entra con su PIN, aprueba las misiones de Ava y os deja notas o dudas que os llegan a la campanita.</p><input class="campo" id="ap-n" placeholder="Nombre (Abuela, Cuidadora…)" value="${esc(ap.nombre || '')}"><input class="campo" id="ap-p" inputmode="numeric" maxlength="6" placeholder="${ap.nombre ? 'PIN (déjalo vacío para no cambiarlo)' : 'PIN de 4 números'}"><div class="segm" id="ap-a">${[['si', 'Activada'], ['no', 'Desactivada']].map((v) => `<button data-v="${v[0]}" class="${(ap.activo ? 'si' : 'no') === v[0] ? 'on' : ''}" onclick="segm(this)">${v[1]}</button>`).join('')}</div><button class="btn sec" onclick="act('apoyoGuardar',{nombre:$('ap-n').value,pin:$('ap-p').value,activo:(document.querySelector('#ap-a .on')||{}).dataset?.v==='si'},'Persona de apoyo guardada')">Guardar persona de apoyo</button>`;
  h += `<div class="sec-t">Pruebas y empezar de verdad</div><button class="btn sec" onclick="cerrarModal();preguntar('¿Monedas de prueba?','Se dan 100 monedas a cada uno y 20 estrellas a Ava para probar cartas, rasca y gana, canjes y juegos. Cuando empecéis de verdad, se borran.','Dar monedas de prueba',()=>act('prueba',{},'¡+100 monedas para probar!',()=>{sonido('premio');confeti()}))">🧪 Dar 100 monedas de prueba a cada uno</button><button class="btn sec" onclick="formReiniciar()">🚀 Empezar de verdad (poner todo a cero)</button>`;
  h += '<button class="btn sec" onclick="salir()">Cambiar de usuario</button><button class="btn sec" onclick="cerrarModal()">Cerrar</button>';
  h += `<p class="nota" style="text-align:center;margin-top:10px">Familia Mariposa · versión ${esc(S.d.version || '')}</p>`;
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
function lumiDice(t, sinVoz) {
  S.lumiTexto = t;
  const b = $('lumi-bocadillo'); if (b) { b.textContent = t; b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); }
  if (!sinVoz) hablar(t);
}
function saludoLumi(d) {
  const hr = new Date().getHours();
  const hola = hr < 13 ? '¡Buenos días, Ava!' : (hr < 20 ? '¡Hola, Ava!' : '¡Buenas noches, Ava!');
  if (esNoche()) return 'Ava, ya es hora de dormir. Mañana jugamos mucho. ¡Buenas noches! 🌙';
  const hoyP = (d.proximos || []).filter((p) => p.faltan === 0);
  if (hoyP.length) { const p = hoyP[0]; return p.tipo === 'cumple' ? (p.esAva ? '¡FELIZ CUMPLEAÑOS, AVA! ¡Hoy es tu día!' : `${hola} ¡Hoy es el cumple de ${p.nombre}! No te olvides de felicitarle.`) : `${hola} ¡Hoy es ${p.nombre}!`; }
  const pend = d.tareas.filter((t) => t.estado === 'pendiente');
  const premio = (d.tienda || []).filter((p) => p.estrellas > d.yo.saldo).sort((a, b) => a.estrellas - b.estrellas)[0];
  const cerca = (d.proximos || []).find((p) => p.faltan > 0 && p.faltan <= 30 && (p.esAva || /reyes/i.test(p.nombre)));
  if (!d.tareas.length) return `${hola} Hoy no hay misiones. ¿Hacemos una ficha o dibujamos?`;
  if (!pend.length) {
    if (premio && premio.estrellas - d.yo.saldo <= 3) return `${hola} ¡Misiones terminadas! Solo te faltan ${premio.estrellas - d.yo.saldo} estrellas para ${minus(premio.nombre)}. ¿Hacemos una ficha?`;
    if (cerca) return `${hola} ¡Todo hecho! Quedan ${cerca.faltan} días para ${cerca.esAva ? 'tu cumple' : cerca.nombre}. ¿Me cuentas qué te gustaría pedir?`;
    return `${hola} ¡Has hecho todas tus misiones! ¿Jugamos a las letras?`;
  }
  const pq = preguntaAnimo(d);
  if (pq) return `${hola} ${pq} Toca una carita.`;
  const toca = siguienteMision(d);
  const hs = d.horas || {}, ahoraM = new Date().getHours() * 60 + new Date().getMinutes(), aM = (x) => { const m = /^(\d{1,2}):(\d{2})$/.exec(x || ''); return m ? +m[1] * 60 + +m[2] : 9999; };
  if (ahoraM >= aM(hs.dormir) - 15) return `Ava, ya casi es hora de dormir. ${toca ? '¿Terminamos ' + minus(toca.nombre) + '?' : '¡A la cama, campeona!'}`;
  if (toca && /duch|pijam/i.test(toca.nombre) && ahoraM >= aM(hs.ducha)) return `${hola} Es la hora de la ducha. ¡Al agua, patito! 🛁`;
  if (toca && /cen/i.test(toca.nombre) && ahoraM >= aM(hs.cena)) return `${hola} ¡A cenar! Que la barriga dice ñam ñam.`;
  if (toca && /deber/i.test(toca.nombre)) return `${hola} Primero los deberes y luego a jugar. ¿Empezamos?`;
  if (toca) return `${hola} Te ${pend.length === 1 ? 'queda 1 misión' : 'quedan ' + pend.length + ' misiones'}. Ahora toca ${minus(toca.nombre)}.`;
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
function siNoche() { if (!esNoche()) return false; sonido('burbuja'); lumiDice(al(['Ava, ya es muy tarde. Ahora no hay juegos, fichas ni pizarra. ¡A dormir y mañana más! 🌙', 'Shhh… es hora de dormir, Ava. Hasta yo tengo sueño. ¡Buenas noches!'])); return true; }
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
  h += `<div class="botones3 b4"><button class="botonazo" style="background:#7C5CFF" onclick="abrirFichas()"><span class="bemo">📝</span>Fichas</button><button class="botonazo${cerrado ? ' cerrado' : ''}" style="background:#E85D9A" onclick="${cerrado ? "primeroDeberes('pizarra')" : 'abrirPizarra()'}"><span class="bemo">${cerrado ? '🔒' : '🎨'}</span>Pizarra</button><button class="botonazo" style="background:#2EA3A3" onclick="abrirLumi()"><span class="bemo">💬</span>Lumi</button><button class="botonazo${cerrado ? ' cerrado' : ''}" style="background:#FF8A3D" onclick="${cerrado ? "primeroDeberes('juegos')" : 'abrirJuegos()'}"><span class="bemo">${cerrado ? '🔒' : '🎮'}</span>Juegos</button></div>`;
  h += '<div class="panel"><h3>Papá y mamá</h3><div class="contactos">';
  (d.contactos || []).forEach((c) => {
    const tel = String(c.telefono || '').replace(/[^0-9]/g, ''), num = tel.length === 9 ? '34' + tel : tel;
    h += `<div class="contacto">${avatar(c, 56)}<b>${c.id === 'enrique' ? 'Papá' : (c.id === 'maria' ? 'Mamá' : esc(c.nombre))}</b><div class="cbots">${num ? `<a class="cbot wa" href="https://wa.me/${num}" target="_blank" rel="noopener" aria-label="WhatsApp">📞</a>` : ''}<button class="cbot" data-id="${c.id}" onclick="escribirA(this.dataset.id)" aria-label="Escribir">✉️</button></div></div>`;
  });
  h += '</div></div></div><div class="alado">';
  if (d.mensajes && d.mensajes.length) h += '<div class="panel" style="background:#FFF0F6"><h3>💌 Mensaje de ' + esc(d.mensajes[0].de === 'enrique' ? 'papá' : 'mamá') + '</h3><p style="margin:0;font-size:18px">' + esc(d.mensajes[0].texto) + '</p><button class="pbtn" style="margin-top:8px" data-id="' + d.mensajes[0].id + '" onclick="leerMensaje(this.dataset.id)">🔊 Escuchar otra vez</button></div>';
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
  h += '</div></div></div><button class="salir" onclick="salir()">Cambiar de usuario</button></div>';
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
  const deb = S.d.tareas.find((t) => /deberes/i.test(t.nombre));
  const f = deb && deb.estado === 'esperando' ? `¡Ya casi, Ava! Papá o mamá tienen que mirar tus deberes. Cuando los aprueben, se abre ${que === 'juegos' ? 'los juegos' : 'la pizarra'}.` : `Primero los deberes, Ava. Cuando los termines y papá o mamá los revisen, ¡${que === 'juegos' ? 'a jugar' : 'a pintar'}!`;
  lumiDice(f);
}
function tocaPremio(id) {
  const d = S.d, p = d.tienda.find((x) => x.id === id); if (!p) return;
  const falta = p.estrellas - d.yo.saldo;
  if ((d.pedidos || {})[id]) { lumiDice(`Ya se lo he dicho a papá y a mamá. ¡Pronto tendrás ${minus(p.nombre)}!`); return; }
  if (falta > 0) { sonido('burbuja'); lumiDice(`Para ${minus(p.nombre)} te faltan ${falta} ${falta === 1 ? 'estrella' : 'estrellas'}. ¡Con unas misiones lo consigues!`); return; }
  modal(`<div style="text-align:center"><div style="font-size:90px">${emojiPremio(p)}</div><h3>${esc(p.nombre)}</h3><p class="nota">Cuesta ${p.estrellas} ⭐. Se lo pedimos a papá y mamá.</p></div><button class="btn" data-id="${id}" onclick="cerrarModal();pedirPremio(this.dataset.id)">¡Lo quiero! 💌</button><button class="btn sec" onclick="cerrarModal()">Ahora no</button>`);
  hablar(`¿Quieres ${minus(p.nombre)}? Se lo pido a papá y a mamá${/dibujos|peli|tele|parque|cine/i.test(p.nombre) ? ', y ellos te dicen cuándo hay un ratito' : ''}.`);
}
function pedirPremio(id) { call('pedirPremio', { id }, (r) => { S.d = r; sonido('premio'); confeti(40); lumiDice('¡Pedido! Papá y mamá ya lo saben.'); render(); }); }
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
      if (d.mensajes && d.mensajes.length) t += ` ¡Y tienes un mensaje de ${d.mensajes[0].de === 'enrique' ? 'papá' : 'mamá'}! Dice: ${d.mensajes[0].texto}`;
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
function dictar(campo, alTerminar) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('Esta tablet no deja usar el micrófono aquí'); return; }
  const r = new SR(); r.lang = 'es-ES'; r.interimResults = false; r.maxAlternatives = 1;
  sonido('pop'); const btn = document.querySelector('.mic'); if (btn) btn.classList.add('escuchando');
  r.onresult = (e) => { const t = e.results[0][0].transcript; const el = $(campo); if (el) el.value = (el.value ? el.value + ' ' : '') + t; if (alTerminar) alTerminar(t); };
  r.onend = () => { const b = document.querySelector('.mic'); if (b) b.classList.remove('escuchando'); };
  r.onerror = () => toast('No te he oído bien, prueba otra vez');
  pararVoz();
  r.start();
}

/* ---------- chat con Lumi ---------- */
function ponPose(p) { document.querySelectorAll('.chat-lumi .lumi-img').forEach((i) => { i.src = 'img/lumi-' + p + '.webp'; }); }
function abrirLumi() {
  if (siNoche()) return;
  sonido('burbuja');
  /* Cada vez que entra, conversación nueva */
  S.lumiSesion = Date.now().toString(36); S.chat = [];
  const div = document.createElement('div'); div.className = 'pizarra lumichat';
  div.innerHTML = `<div class="barra-p"><b style="font-size:22px;flex:1">Hablar con Lumi</b><button class="pbtn" onclick="toggleTeclado()" aria-label="Teclado">⌨️</button><button class="pbtn" onclick="cerrarLumi()">Salir</button></div>
  <div class="chat-zona"><div class="chat-lumi">${lumiImg(170, esNoche() ? 'noche' : 'hola')}</div><div class="chat-der"><div id="chat-palabra"></div><div id="chat-msgs" class="chat-msgs"></div></div></div>
  <div class="chat-voz"><button class="mic grande" onclick="hablarConLumi()" aria-label="Pulsa y habla con Lumi">🎤</button><span id="mic-txt">Pulsa y habla</span></div>
  <div class="chat-input" id="chat-teclado" style="display:none"><input id="chat-t" class="campo" placeholder="Escribe aquí…" onkeydown="if(event.key==='Enter')enviarLumi()"><button class="pbtn verde" onclick="enviarLumi()">Enviar</button></div>`;
  document.body.appendChild(div);
  avaAhora('Hablando con Lumi', '');
  pintarChat();
  if (!S.chat.length) { const t = S.d.lumiActiva ? '¡Hola, Ava! Soy Lumi. Pulsa el botón rosa y cuéntame lo que quieras.' : '¡Hola, Ava! Soy Lumi. Todavía estoy aprendiendo a hablar, pero pronto podremos charlar.'; S.chat.push({ q: 'lumi', t }); pintarChat(); hablar(t); }
}
function tarjeta(i, si) {
  const m = S.chat[+i]; if (!m || m.r) return;
  m.r = si ? 'si' : 'no'; pintarChat(); sonido(si ? 'coin' : 'burbuja');
  hablar(si ? '¡Apuntado, Ava! Me encanta saber lo que te gusta.' : 'Vale, Ava. ¡Ya sé que eso no te gusta!');
  call('gusto', { texto: m.emoji + ' ' + m.t, si }, (r) => { delete r.lumi; S.d = r; }, true);
}
function toggleTeclado() { const t = $('chat-teclado'); t.style.display = t.style.display === 'none' ? 'flex' : 'none'; }
function hablarConLumi() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toggleTeclado(); toast('Esta tablet no deja usar el micrófono aquí'); return; }
  pararVoz();
  const r = new SR(); r.lang = 'es-ES'; r.interimResults = false;
  const btn = document.querySelector('.mic.grande'); btn.classList.add('escuchando'); $('mic-txt').textContent = 'Te escucho…'; sonido('pop');
  r.onresult = (e) => { const t = e.results[0][0].transcript; $('chat-t').value = t; enviarLumi(); };
  r.onerror = () => { $('mic-txt').textContent = 'No te he oído, prueba otra vez'; };
  r.onend = () => { btn.classList.remove('escuchando'); if ($('mic-txt').textContent === 'Te escucho…') $('mic-txt').textContent = 'Pulsa y habla'; };
  r.start();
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
function enviarLumi() {
  const i = $('chat-t'); const t = i.value.trim(); if (!t) return;
  i.value = ''; S.chat.push({ q: 'nina', t }); S.chat.push({ q: 'lumi pensando', t: 'Lumi está pensando…' }); pintarChat();
  $('mic-txt').textContent = 'Lumi está pensando…';
  ponPose('piensa');
  call('lumi', { texto: t, sesion: S.lumiSesion }, (r) => {
    ponPose('hola');
    S.chat = S.chat.filter((m) => m.q !== 'lumi pensando');
    const lm = r.lumi || {}, resp = lm.respuesta || '¿Me lo repites, Ava?';
    S.chat.push({ q: 'lumi', t: resp }); pintarChat(); hablar(resp);
    if (lm.palabra) mostrarPalabra(lm.palabra);
    if (lm.mostrar) { S.chat.push({ q: 'tarjeta', emoji: lm.mostrar.emoji, t: lm.mostrar.texto }); pintarChat(); }
    $('mic-txt').textContent = 'Pulsa y habla';
    delete r.lumi; S.d = r;
  }, true);
}
function cerrarLumi() { pararVoz(); const p = document.querySelector('.lumichat'); if (p) p.remove(); render(); }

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
    return `<div class="fa-card"><div class="fa-top"><b>${esc(f[2])}</b><span class="fa-nivel"><button class="mini gris" ${nv <= 1 ? 'disabled ' : ''}onclick="act('nivelFicha',{tipo:'${t}',nivel:${nv - 1}},'Nivel cambiado')">−</button> Nivel ${nv}/${mx} <button class="mini gris" ${nv >= mx ? 'disabled ' : ''}onclick="act('nivelFicha',{tipo:'${t}',nivel:${nv + 1}},'Nivel cambiado')">+</button></span></div>${r ? `<small class="nota">${r.veces} ${r.veces === 1 ? 'vez' : 'veces'} en 2 semanas · <b>${r.pct}%</b> a la primera</small>${r.fallos.length ? `<small class="fa-cuesta">Le cuesta: ${r.fallos.map((c) => esc(pregTexto(t, c))).join(' · ')}</small>` : ''}` : '<small class="nota">Todavía sin hacer</small>'}</div>`;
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
  ['mates', 'contar', 'Contar', '¿Cuántos hay?'], ['mates', 'sumar', 'Sumas y restas', 'Calcula y toca el número'], ['mates', 'mayor', 'Mayor y menor', '¿Cuál es más grande?'], ['mates', 'siguiente', 'Qué número va', 'Antes, después y series']
];
const mezcla = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function opcionesNum(ok, min, max, n) { n = n || 3; const s = new Set([ok]); let t = 0; while (s.size < n && t++ < 60) s.add(Math.max(min, Math.min(max, ok + rnd(-3, 3)))); return mezcla([...s]); }
function nOps(nv) { return nv >= 3 ? 4 : 3; }
function nombreLetra(l) { return LETRAS[l] || l; }
/* Cada pregunta tiene una "clave": sirve para no repetir, para repasar lo que falló y para que papá y mamá vean qué le cuesta */
function genPregunta(tipo, nv, clave) {
  nv = nv || 1;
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
  let h = `<div class="barra-p"><b style="font-size:24px;flex:1">Mis fichas</b><button class="pbtn" onclick="cerrarFichas()">Salir</button></div><div class="fichas-menu">`;
  [['lengua', 'Lengua', '#E85D9A'], ['mates', 'Mates', '#4D8DF7']].forEach(([k, n, col]) => {
    h += `<h3 style="color:${col}">${n}</h3><div class="fgrid">` + FICHAS.filter((f) => f[0] === k).map((f) => `<button class="ficha-btn" style="background:${col}" data-t="${f[1]}" onclick="empezarFicha(this.dataset.t)">${f[2]}<small>${f[3]}</small><small class="nivel-f">${'★'.repeat((S.d.fichasNivel || {})[f[1]] || 1)}</small></button>`).join('') + '</div>';
  });
  h += `<p class="nota" style="text-align:center">Cada ficha terminada te da 1 estrella (hasta 3 al día). Hoy llevas ${S.d.fichasHoy || 0}.</p></div>`;
  div.innerHTML = h; document.body.appendChild(div);
  avaAhora('Fichas', 'eligiendo ficha');
  hablar('¿Qué ficha te apetece hoy, Ava?');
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
  ${q.esp === 'ordenar' ? `<div class="ord-huecos">${q.sil.map((x, i) => `<span class="hueco" id="hu${i}"></span>`).join('')}</div><div class="opciones">${q.ops.map((o) => `<button class="opcion larga" data-v="${esc(o)}" onclick="responderSil(this)">${esc(o)}</button>`).join('')}</div>` : `<div class="opciones">${q.ops.map((o) => `<button class="opcion${String(o).length > 3 ? ' larga' : ''}" data-v="${esc(o)}" onclick="responder(this)">${esc(o)}</button>`).join('')}</div>`}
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


/* ---------- juegos de Ava (cuestan estrellas, duran un rato y tienen un máximo al día) ---------- */
const JUEGOS = [['parejas', 'Parejas', '🃏', '#7C5CFF'], ['globos', 'Globos', '🎈', '#E85D9A'], ['simon', 'Lumi canta', '🎵', '#2EA3A3'], ['topos', 'Topitos', '🐹', '#3FA556'], ['estrellas', 'Atrapa estrellas', '🌟', '#4D8DF7'], ['sombras', 'Sombras', '👤', '#8E2A4B']];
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
function cerrarJuegos() { clearInterval(S.jTimer); clearInterval(S.jLoop); S.juego = null; pararVoz(); const p = document.querySelector('.juegos'); if (p) p.remove(); render(); }
function cabeceraJuego(nombre, extra) { return `<div class="barra-p"><b style="font-size:22px;flex:1">${nombre}${extra ? ' · ' + extra : ''}</b><span class="j-tiempo" id="j-tiempo"></span><button class="pbtn" onclick="pintarJuegos()">Otros juegos</button></div>`; }
function empezarJuego(id) {
  clearInterval(S.jLoop);
  const g = JUEGOS.find((x) => x[0] === id); avaAhora('Juegos', 'jugando a ' + g[1]);
  ({ parejas: jParejas, globos: jGlobos, simon: jSimon, topos: jTopos, estrellas: jEstrellas, sombras: jSombras })[id]();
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
function avaAhora(pantalla, detalle) { if (!S.d || S.d.modo !== 'ava') return; AH = { p: pantalla, d: detalle || '' }; enviarAhora(); }
function enviarAhora() {
  if (!API || API === 'PENDIENTE' || !S.user) return;
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'ahora', user: S.user, pin: '', p: { pantalla: AH.p, detalle: AH.d } }) }).catch(() => {});
}
setInterval(() => { if (S.d && S.d.modo === 'ava' && !document.hidden && AH.p) enviarAhora(); }, 30000);
document.addEventListener('visibilitychange', () => { if (S.d && S.d.modo === 'ava') { if (document.hidden) { AH = { p: 'Tablet en reposo', d: '' }; enviarAhora(); } else render(); } });
setInterval(() => { if (S.d && S.d.modo === 'adulto' && S.tab === 'ava' && !document.hidden && !$('modal').classList.contains('show')) refrescar(true); }, 20000);

/* ---------- arranque ---------- */
setInterval(() => { if (S.user && S.d && !document.hidden && !$('modal').classList.contains('show') && !document.querySelector('.pizarra')) refrescar(true); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.user && S.d) refrescar(true); });
inicio();
