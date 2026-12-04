#!/usr/bin/env node
'use strict';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3458;
const DEFAULT_ROOM = sanitizeRoom(process.argv[2] || process.env.SALA || 'CLASE8');
const NTFY_PREFIX = 'https://ntfy.sh/mdma022_ucsc_2026_c8_';
const DATA_FILE = path.join(__dirname, 'datos_clase8.json');
const CSV_FILE = path.join(__dirname, 'respuestas_clase8.csv');
const INDEX_FILE = path.join(__dirname, 'index.html');

const ACTS = {
  act1: '1 · Modelo normal',
  act2: '2 · Promedio muestral',
  act3: '3 · Intervalos de confianza',
  act4: '4 · Pruebas y errores',
  act5: '5 · Condiciones',
  ticket: 'Ticket de salida'
};

const QUESTIONS = [
  { k: 'act1.ancho', act: 'act1', label: 'Efecto del ancho de intervalo (densidad vs. frecuencia)' },
  { k: 'act1.ajuste', act: 'act1', label: 'Evaluación del modelo normal en puntajes SIMCE vs. días de inasistencia' },
  { k: 'act1.area', act: 'act1', label: 'Altura de la curva, valor exacto e intervalo' },
  { k: 'act1.mediacion', act: 'act1', label: 'Mediación docente para Actividad 1' },

  { k: 'act2.prediccion', act: 'act2', label: 'Predicción previa (n=4 vs. n=16)' },
  { k: 'act2._datos', act: 'act2', label: 'Promedios extraídos por el grupo' },
  { k: 'act2.nubes', act: 'act2', label: 'Comparación de nubes (n=4 vs. n=16)' },
  { k: 'act2.tcl', act: 'act2', label: 'Nube de promedios de días de inasistencia (TCL)' },
  { k: 'act2.discusion', act: 'act2', label: 'Estimación vs. 260 pts y mediación docente' },

  { k: 'act3._diag', act: 'act3', label: 'Diagnóstico V/F (Inicio vs. Final)' },
  { k: 'act3._ic', act: 'act3', label: 'Intervalos construidos por el grupo' },
  { k: 'act3.anchura', act: 'act3', label: 'Tensión entre confianza, n y anchura' },
  { k: 'act3.falla', act: 'act3', label: 'Incertidumbre antes de revelar μ e intervalos que fallan' },
  { k: 'act3.condiciones', act: 'act3', label: 'Cobertura y simetría al variar población (normal vs. asimétrica) y n' },
  { k: 'act3.significado', act: 'act3', label: 'Significado del 95 % y cambio en el diagnóstico' },

  { k: 'act4.hipotesis', act: 'act4', label: 'Hipótesis nula (H₀) y alternativa (H₁)' },
  { k: 'act4._prueba', act: 'act4', label: 'Resultados y decisiones (Ronda 1 y Ronda 2)' },
  { k: 'act4.conclusion', act: 'act4', label: 'Conclusión en contexto y efecto de n=9' },
  { k: 'act4.errores', act: 'act4', label: 'Errores tipo I y tipo II en contexto' },
  { k: 'act4.condiciones', act: 'act4', label: 'α real vs. α declarado (normal vs. asimétrica y efecto de n)' },
  { k: 'act4.valorp', act: 'act4', label: 'Interpretación del valor p y condicional invertida' },

  { k: 'act5._casos', act: 'act5', label: 'Diagnóstico de los 6 casos de condiciones' },
  { k: 'act5.condiciones', act: 'act5', label: 'Reflexión sobre las condiciones de la inferencia en el aula' }
];

function sanitizeRoom(r) {
  const clean = String(r || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16);
  return clean || 'CLASE8';
}

let db = { rooms: {} };
try {
  if (fs.existsSync(DATA_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (parsed && typeof parsed.rooms === 'object') db = parsed;
  }
} catch (e) {
  console.error('No se pudo leer datos_clase8.json, iniciando vacío:', e.message);
}

function getRoom(room) {
  const code = sanitizeRoom(room);
  if (!db.rooms[code]) db.rooms[code] = { groups: {}, comments: {}, tickets: {}, posts: [] };
  if (!db.rooms[code].comments) db.rooms[code].comments = {};
  return db.rooms[code];
}

let saveTimer = null;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushDisk, 600);
}

function flushDisk() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf8');
    writeCsv();
  } catch (e) {
    console.error('Error guardando respaldo en disco:', e.message);
  }
}

function escCsv(v) {
  return '"' + String(v ?? '').replace(/"/g, '""') + '"';
}

function writeCsv() {
  const header = ['Sala', 'Grupo', 'Integrantes', 'Última actualización', ...QUESTIONS.map(q => `[${ACTS[q.act]}] ${q.label}`)];
  const lines = [header.map(escCsv).join(';')];
  const allComments = [];
  const allTickets = [];

  for (const [roomCode, state] of Object.entries(db.rooms)) {
    const groups = Object.values(state.groups || {}).sort((a, b) => String(a.grupo || '').localeCompare(String(b.grupo || ''), 'es'));
    for (const g of groups) {
      const row = [
        roomCode,
        g.grupo || '',
        g.integrantes || '',
        g.updatedAt ? new Date(g.updatedAt).toISOString() : '',
        ...QUESTIONS.map(q => (g.fields && g.fields[q.k]) || '')
      ];
      lines.push(row.map(escCsv).join(';'));
    }
    for (const c of Object.values(state.comments || {})) {
      allComments.push({ roomCode, ...c });
    }
    for (const tk of Object.values(state.tickets || {})) {
      allTickets.push({ roomCode, ...tk });
    }
  }

  if (allComments.length) {
    lines.push('');
    lines.push(['COMENTARIOS DE DISCUSIÓN', 'Sala', 'Objetivo', 'Autor', 'Fecha', 'Comentario'].map(escCsv).join(';'));
    allComments.sort((a, b) => (a.t || 0) - (b.t || 0));
    for (const c of allComments) {
      lines.push(['Comentario', c.roomCode, c.target || '', c.author || '', c.t ? new Date(c.t).toISOString() : '', c.text || ''].map(escCsv).join(';'));
    }
  }

  if (allTickets.length) {
    lines.push('');
    lines.push(['TICKETS INDIVIDUALES', 'Sala', 'Nombre', 'Grupo', 'Fecha', 'Concepción crítica', 'Intervención docente'].map(escCsv).join(';'));
    allTickets.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    for (const t of allTickets) {
      lines.push(['Ticket', t.roomCode, t.nombre || '', t.grupo || '', t.updatedAt ? new Date(t.updatedAt).toISOString() : '', t.concepcion || '', t.mediacion || ''].map(escCsv).join(';'));
    }
  }

  fs.writeFileSync(CSV_FILE, '\ufeff' + lines.join('\r\n'), 'utf8');
}

const sseClients = new Map();
function broadcast(roomCode, pkt) {
  const set = sseClients.get(roomCode);
  if (!set || !set.size) return;
  const payload = `data: ${JSON.stringify(pkt)}\n\n`;
  for (const res of set) {
    try { res.write(payload); } catch (e) { set.delete(res); }
  }
}

function mergePacket(pkt) {
  if (!pkt || typeof pkt !== 'object') return false;
  const roomCode = sanitizeRoom(pkt.r || DEFAULT_ROOM);
  const state = getRoom(roomCode);
  const ts = Number(pkt.t) || Date.now();
  let changed = false;

  if (pkt.k === 'comment') {
    const cid = String(pkt.cid || ('c_' + ts));
    if (!state.comments[cid] && pkt.target && pkt.text) {
      state.comments[cid] = {
        cid,
        target: String(pkt.target).slice(0, 140),
        author: String(pkt.author || 'Participante').slice(0, 90),
        text: String(pkt.text).slice(0, 1200),
        t: ts
      };
      changed = true;
    }
  } else if (pkt.k === 'ticket') {
    const tid = String(pkt.tid || pkt.u || ('t_' + ts));
    const prev = state.tickets[tid] || { id: tid, nombre: '', grupo: '', concepcion: '', mediacion: '', updatedAt: 0 };
    if (ts >= (prev.updatedAt || 0)) {
      state.tickets[tid] = {
        id: tid,
        nombre: String(pkt.n || prev.nombre || 'Sin nombre').slice(0, 120),
        grupo: String(pkt.g || prev.grupo || '').slice(0, 80),
        concepcion: pkt.c !== undefined ? String(pkt.c) : prev.concepcion,
        mediacion: pkt.m !== undefined ? String(pkt.m) : prev.mediacion,
        updatedAt: ts
      };
      changed = true;
    }
    if (pkt.pub && (pkt.c || pkt.m)) {
      const pid = `pub_ticket_${tid}_${ts}`;
      if (!state.posts.some(p => p.id === pid)) {
        const texto = (pkt.c ? 'Concepción crítica:\n' + pkt.c : '') + (pkt.c && pkt.m ? '\n\n' : '') + (pkt.m ? 'Intervención docente:\n' + pkt.m : '');
        state.posts.unshift({ id: pid, grupo: String(pkt.n || pkt.g || 'Docente'), integrantes: pkt.g || '', actividad: 'ticket', texto, ts });
        state.posts.sort((a, b) => (b.ts || 0) - (a.ts || 0));
        if (state.posts.length > 300) state.posts.length = 300;
        changed = true;
      }
    }
  } else if (pkt.k === 'live' || pkt.k === 'pub') {
    const gid = String(pkt.id || (pkt.g ? pkt.g.toLowerCase().replace(/[^a-z0-9]+/g, '_') : '') || pkt.u || '');
    if (!gid) return false;
    const prev = state.groups[gid] || { id: gid, grupo: String(pkt.g || gid), integrantes: '', fields: {}, fieldTs: {}, board: {}, published: {}, updatedAt: 0 };
    if (!prev.board) prev.board = {};
    if (pkt.g) prev.grupo = String(pkt.g).slice(0, 100);
    if (pkt.w && ts >= (prev.updatedAt || 0) - 60000) prev.integrantes = String(pkt.w).slice(0, 200);
    if (pkt.f && typeof pkt.f === 'object') {
      for (const [fk, fv] of Object.entries(pkt.f)) {
        const val = String(fv ?? '');
        const prevTs = prev.fieldTs[fk] || 0;
        if (ts >= prevTs && val.trim() !== '') {
          prev.fields[fk] = val;
          prev.fieldTs[fk] = ts;
          changed = true;
        }
      }
    }
    if (pkt.b && typeof pkt.b === 'object') {
      if (pkt.b.act2) { prev.board.act2 = Object.assign({}, prev.board.act2 || {}, pkt.b.act2); changed = true; }
      if (pkt.b.act3) { prev.board.act3 = Object.assign({}, prev.board.act3 || {}, pkt.b.act3); changed = true; }
      if (pkt.b.act4Run) {
        if (!Array.isArray(prev.board.act4Runs)) prev.board.act4Runs = [];
        const run = pkt.b.act4Run;
        const idx = prev.board.act4Runs.findIndex(r => r.round === run.round);
        if (idx >= 0) prev.board.act4Runs[idx] = run;
        else prev.board.act4Runs.push(run);
        changed = true;
      }
    }
    if (pkt.pub && pkt.a) {
      prev.published[pkt.a] = Math.max(prev.published[pkt.a] || 0, ts);
      const pid = `pub_${gid}_${pkt.a}_${ts}`;
      const bodyParts = [];
      QUESTIONS.filter(q => q.act === pkt.a).forEach(q => {
        if (prev.fields[q.k]) bodyParts.push(`${q.label}:\n${prev.fields[q.k]}`);
      });
      const texto = pkt.txt ? String(pkt.txt) : bodyParts.join('\n\n');
      if (texto && !state.posts.some(p => p.id === pid)) {
        state.posts.unshift({ id: pid, grupo: prev.grupo, integrantes: prev.integrantes, actividad: pkt.a, texto, ts });
        state.posts.sort((a, b) => (b.ts || 0) - (a.ts || 0));
        if (state.posts.length > 300) state.posts.length = 300;
        changed = true;
      }
    }
    if (ts > (prev.updatedAt || 0)) prev.updatedAt = ts;
    state.groups[gid] = prev;
  }

  if (changed) {
    scheduleSave();
    broadcast(roomCode, pkt);
  }
  return changed;
}

const activeNtfyRooms = new Set();
function subscribeNtfy(roomCode) {
  const code = sanitizeRoom(roomCode);
  if (activeNtfyRooms.has(code)) return;
  activeNtfyRooms.add(code);

  const url = `${NTFY_PREFIX}${code.toLowerCase()}/sse?since=12h`;
  const connect = () => {
    const req = https.get(url, res => {
      if (res.statusCode !== 200) {
        res.resume();
        setTimeout(connect, 5000);
        return;
      }
      console.log(`✓ Escuchando sala ${code} en la nube (${NTFY_PREFIX}${code.toLowerCase()})`);
      let buf = '';
      res.setEncoding('utf8');
      res.on('data', chunk => {
        buf += chunk;
        let idx;
        while ((idx = buf.indexOf('\n')) !== -1) {
          const line = buf.slice(0, idx).trim();
          buf = buf.slice(idx + 1);
          if (!line.startsWith('data:')) continue;
          try {
            const outer = JSON.parse(line.slice(5).trim());
            if (outer && outer.event === 'message' && outer.message) {
              const pkt = JSON.parse(outer.message);
              const changed = mergePacket(pkt);
              if (changed) {
                const who = pkt.k === 'ticket' ? `Ticket (${pkt.n || 'Docente'})` :
                  (pkt.k === 'comment' ? `Comentario (${pkt.author || 'Participante'})` : `${pkt.g || 'Grupo'} [${pkt.a || 'en vivo'}]`);
                console.log(`  [${new Date().toLocaleTimeString('es-CL')}] Guardado: ${who}`);
              }
            }
          } catch (e) {}
        }
      });
      res.on('end', () => setTimeout(connect, 3000));
      res.on('error', () => setTimeout(connect, 5000));
    });
    req.on('error', () => setTimeout(connect, 5000));
  };
  connect();
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', c => {
      body += c;
      if (body.length > 512 * 1024) { req.destroy(); reject(new Error('Body too large')); }
    });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (u.pathname === '/api/state' && req.method === 'GET') {
    const code = sanitizeRoom(u.searchParams.get('room') || DEFAULT_ROOM);
    subscribeNtfy(code);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(getRoom(code)));
    return;
  }

  if (u.pathname === '/api/sync' && req.method === 'POST') {
    try {
      const pkt = await readBody(req);
      const code = sanitizeRoom(pkt.r || DEFAULT_ROOM);
      subscribeNtfy(code);
      mergePacket(pkt);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true }));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  if (u.pathname === '/api/stream' && req.method === 'GET') {
    const code = sanitizeRoom(u.searchParams.get('room') || DEFAULT_ROOM);
    subscribeNtfy(code);
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive'
    });
    res.write(':\n\n');
    if (!sseClients.has(code)) sseClients.set(code, new Set());
    sseClients.get(code).add(res);
    req.on('close', () => sseClients.get(code)?.delete(res));
    return;
  }

  if (u.pathname === '/' || u.pathname === '/index.html') {
    try {
      const html = fs.readFileSync(INDEX_FILE, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (e) {
      res.writeHead(404); res.end('index.html no encontrado');
    }
    return;
  }

  res.writeHead(404);
  res.end('No encontrado');
});

server.listen(PORT, () => {
  console.log('\n===============================================================');
  console.log(' MDMA 022 · Clase 8 · Servidor y grabador de respuestas en vivo');
  console.log('===============================================================');
  console.log(` • Vista local docente : http://localhost:${PORT}/#muro`);
  console.log(` • Sala monitoreada    : ${DEFAULT_ROOM}`);
  console.log(` • Respaldo JSON       : ${DATA_FILE}`);
  console.log(` • Respaldo CSV Excel  : ${CSV_FILE}`);
  console.log('---------------------------------------------------------------');
  console.log(' Puedes dejar esta ventana abierta durante la clase: todo lo que');
  console.log(' escriban y comenten los grupos se guardará aquí al instante.');
  console.log('===============================================================\n');
  subscribeNtfy(DEFAULT_ROOM);
});
