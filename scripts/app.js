/* =========================================================
   Vittoria Beauty · Sistema de gestión (ERP)
   Datos guardados en localStorage del navegador.
   Respaldo/restauración en JSON desde "Ajustes y respaldo".
   ========================================================= */
(() => {
  'use strict';

  /* ---------------- CONFIGURACIÓN ---------------- */
  const STORAGE_KEY = 'vittoria_erp_v1';

  const ESTADOS = {
    pendiente:  { label: 'Pendiente',  cls: 'st-pendiente',  aviso: null },
    reservado:  { label: 'Reservado',  cls: 'st-reservado',  aviso: 'Le avisé que su pedido quedó reservado' },
    confirmado: { label: 'Confirmado', cls: 'st-confirmado', aviso: 'Le avisé la confirmación y le envié el comprobante' },
    enviado:    { label: 'Enviado',    cls: 'st-enviado',    aviso: 'Le avisé su número de seguimiento' },
    entregado:  { label: 'Entregado',  cls: 'st-entregado',  aviso: 'Confirmé con ella que le llegó' },
    cancelado:  { label: 'Cancelado',  cls: 'st-cancelado',  aviso: 'Le avisé la cancelación' },
    devuelto:   { label: 'Devuelto',   cls: 'st-devuelto',   aviso: null }
  };
  const FLUJO = ['pendiente', 'reservado', 'confirmado', 'enviado', 'entregado'];
  const EN_CURSO = ['pendiente', 'reservado', 'confirmado', 'enviado'];
  const VENDIDOS = ['confirmado', 'enviado', 'entregado'];
  const TRANSICIONES = {
    pendiente:  ['reservado', 'confirmado', 'cancelado'],
    reservado:  ['confirmado', 'cancelado'],
    confirmado: ['enviado', 'reservado', 'cancelado'],
    enviado:    ['entregado', 'devuelto', 'cancelado'],
    entregado:  ['devuelto'],
    cancelado:  ['pendiente'],
    devuelto:   ['pendiente']
  };
  const ACCION_LABEL = {
    pendiente: 'Reabrir como pendiente', reservado: 'Reservar con fecha', confirmado: 'Confirmar pedido',
    enviado: 'Marcar como enviado', entregado: 'Marcar como entregado', cancelado: 'Cancelar', devuelto: 'Marcar devolución'
  };

  const REGIONES = ['Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso', 'Metropolitana',
    "O'Higgins", 'Maule', 'Ñuble', 'Biobío', 'La Araucanía', 'Los Ríos', 'Los Lagos', 'Aysén', 'Magallanes'];
  const METODOS_PAGO = ['Pago contra entrega', 'Transferencia', 'Efectivo', 'Débito / Crédito', 'Mercado Pago', 'Otro'];
  const TRANSPORTADORAS = ['Starken', 'Chilexpress', 'Blue Express', 'Correos de Chile', '99 Minutos', 'Shippify', 'Otra'];
  const CATEGORIAS_GASTO = ['Plan del número / teléfono', 'Shopify / página web', 'Publicidad (Ads)', 'Dropi', 'Packaging y regalos', 'Apps y software', 'Envíos', 'Comisiones bancarias', 'Otros'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  const ICON = {
    eye: '<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    pdf: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    left: '<svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>',
    right: '<svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>',
    card: '<svg viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/><line x1="5" y1="15" x2="9" y2="15"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    users: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>',
    tag: '<svg viewBox="0 0 24 24"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
    check: '<svg viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>'
  };

  /* ---------------- UTILIDADES ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
  const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
  const clp = n => {
    n = Math.round(num(n));
    const s = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '-' : '') + '$' + s;
  };
  const clpCorto = n => {
    const a = Math.abs(n);
    if (a >= 1e6) return '$' + (n / 1e6).toFixed(1).replace('.', ',') + 'M';
    if (a >= 1e3) return '$' + Math.round(n / 1e3) + 'k';
    return '$' + Math.round(n);
  };
  const pad = n => String(n).padStart(2, '0');
  const isoDe = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hoy = () => isoDe(new Date());
  const ahoraISO = () => new Date().toISOString();
  const fechaDe = iso => {
    if (!iso) return null;
    const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  };
  const fmtFecha = iso => {
    const d = fechaDe(iso);
    if (!d) return '—';
    return `${d.getDate()} ${MESES_C[d.getMonth()]} ${d.getFullYear()}`;
  };
  const fmtFechaLarga = iso => {
    const d = fechaDe(iso);
    if (!d) return '—';
    return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
  };
  const fmtFechaHora = iso => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d)) return fmtFecha(iso);
    return `${d.getDate()} ${MESES_C[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const diasHasta = iso => {
    const d = fechaDe(iso);
    if (!d) return null;
    return Math.round((d - fechaDe(hoy())) / 86400000);
  };
  const textoDias = n => {
    if (n === null) return '';
    if (n === 0) return 'Hoy';
    if (n === 1) return 'Mañana';
    if (n === -1) return 'Ayer';
    if (n < 0) return `Hace ${-n} días`;
    return `En ${n} días`;
  };
  const tagDias = n => {
    if (n === null) return '';
    const cls = n < 0 ? 'rojo' : n <= 2 ? 'rosa' : n <= 7 ? 'ambar' : '';
    return `<span class="tag ${cls}">${textoDias(n)}</span>`;
  };
  const slug = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
  const normaliza = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const badge = estado => `<span class="badge ${ESTADOS[estado]?.cls || ''}">${ESTADOS[estado]?.label || esc(estado)}</span>`;

  /* ---------------- BASE DE DATOS ---------------- */
  function nuevaDB() {
    return {
      version: 1,
      clientes: [], productos: [], pedidos: [], tareas: [], gastos: [],
      seq: { pedido: 0 },
      config: {
        tienda: 'Vittoria Beauty',
        whatsapp: '+56 9 3928 8940', instagram: '@vittoriabeautycl', web: 'vittoriabeuty.cl', email: '', textoPago: '',
        piePdf: '¡Gracias por confiar en Vittoria Beauty! Ante cualquier duda, escríbenos por WhatsApp.',
        ultimoRespaldo: null
      }
    };
  }
  function normalizar(d) {
    const base = nuevaDB();
    const out = Object.assign({}, base, d || {});
    out.config = Object.assign({}, base.config, (d && d.config) || {});
    out.seq = Object.assign({}, base.seq, (d && d.seq) || {});
    ['whatsapp', 'instagram', 'web'].forEach(k => { if (!out.config[k]) out.config[k] = base.config[k]; });
    ['clientes', 'productos', 'pedidos', 'tareas', 'gastos'].forEach(k => { if (!Array.isArray(out[k])) out[k] = []; });
    out.pedidos.forEach(p => {
      p.items = Array.isArray(p.items) ? p.items : [];
      p.avisos = p.avisos || {};
      p.avisosFecha = p.avisosFecha || {};
      p.historial = Array.isArray(p.historial) ? p.historial : [];
    });
    return out;
  }
  function cargar() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? normalizar(JSON.parse(raw)) : nuevaDB();
    } catch (e) {
      console.error(e);
      return nuevaDB();
    }
  }
  let DB = cargar();

  function guardar() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
    } catch (e) {
      toast('No se pudo guardar: el almacenamiento del navegador está lleno.', 'error');
    }
    actualizarChrome();
  }

  const cliente = id => DB.clientes.find(c => c.id === id);
  const producto = id => DB.productos.find(p => p.id === id);
  const pedido = id => DB.pedidos.find(p => p.id === id);
  const tarea = id => DB.tareas.find(t => t.id === id);
  const gasto = id => DB.gastos.find(g => g.id === id);
  const nombreCliente = p => cliente(p.clienteId)?.nombre || p.clienteNombre || '(clienta eliminada)';

  function calc(p) {
    const subtotal = sum(p.items, i => num(i.precio) * num(i.cantidad));
    const costoProd = sum(p.items, i => num(i.costo) * num(i.cantidad));
    const total = subtotal - num(p.descuento) + num(p.envioCobrado);
    const costos = costoProd + num(p.costoEnvio) + num(p.otrosCostos);
    return { subtotal, costoProd, total, costos, gananciaEst: total - costos };
  }
  const tieneGananciaReal = p => p.gananciaReal !== null && p.gananciaReal !== undefined && p.gananciaReal !== '';
  const gananciaDe = p => (p.estado === 'entregado' && tieneGananciaReal(p)) ? num(p.gananciaReal) : calc(p).gananciaEst;
  const avisoPendiente = p => !!ESTADOS[p.estado]?.aviso && !p.avisos[p.estado];

  function siguienteNumero() {
    DB.seq.pedido = (DB.seq.pedido || 0) + 1;
    return 'VB-' + String(DB.seq.pedido).padStart(4, '0');
  }

  function aplicarEstado(p, nuevo, fecha) {
    if (p.estado === nuevo) return;
    const f = fecha || hoy();
    p.estado = nuevo;
    if (nuevo === 'confirmado' && !p.fechaConfirmado) p.fechaConfirmado = f;
    if (nuevo === 'enviado') p.fechaEnviado = f;
    if (nuevo === 'entregado') p.fechaEntregado = f;
    if (nuevo === 'cancelado') p.fechaCancelado = f;
    if (nuevo === 'devuelto') p.fechaDevuelto = f;
    p.historial.push({ estado: nuevo, fecha: ahoraISO() });
  }

  /* ---------------- WHATSAPP ---------------- */
  function telWA(t) {
    let d = String(t || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.length === 9 && d[0] === '9') d = '56' + d;
    else if (d.length === 8) d = '569' + d;
    return d;
  }
  function mensajeWA(p, estado = p.estado) {
    const c = cliente(p.clienteId) || {};
    const nombre = (c.nombre || '').split(' ')[0] || '';
    const tienda = DB.config.tienda || 'Vittoria Beauty';
    const k = calc(p);
    const productos = p.items.map(i => `• ${i.cantidad} x ${i.nombre}`).join('\n');
    switch (estado) {
      case 'reservado':
        return `Hola ${nombre} 💕 Tu pedido ${p.numero} quedó reservado para que te llegue el ${fmtFechaLarga(p.fechaEntregaDeseada)}.\n\n${productos}\n\nTe avisaremos apenas vaya en camino. ¡Gracias por elegir ${tienda}! ✨`;
      case 'confirmado':
        return `Hola ${nombre} ✨ ¡Tu pedido ${p.numero} está confirmado!\n\n${productos}\n\nTotal: ${clp(k.total)}${p.metodoPago ? ` (${p.metodoPago})` : ''}\n\nTe adjunto tu comprobante de confirmación. Te avisaremos cuando sea despachado 💖\n— ${tienda}`;
      case 'enviado':
        return `Hola ${nombre} 🚚 ¡Tu pedido ${p.numero} ya va en camino!\n\n${p.transportadora ? `Transportadora: ${p.transportadora}\n` : ''}Número de seguimiento: ${p.tracking || '(pendiente)'}\n\nCualquier duda, aquí estamos 💕\n— ${tienda}`;
      case 'entregado':
        return `Hola ${nombre} 💖 Vimos que tu pedido ${p.numero} fue entregado. ¡Esperamos que lo disfrutes muchísimo! Si te gustó, nos encantaría que nos compartieras una foto o tu opinión ✨\n— ${tienda}`;
      case 'cancelado':
        return `Hola ${nombre}, te escribimos para contarte que tu pedido ${p.numero} fue cancelado. Si tienes cualquier duda, conversemos 💕\n— ${tienda}`;
      default:
        return `Hola ${nombre} 💕 Te escribimos de ${tienda} por tu pedido ${p.numero}.`;
    }
  }
  function abrirWA(tel, texto) {
    const t = telWA(tel);
    if (!t) { toast('Esta clienta no tiene teléfono registrado.', 'error'); return; }
    window.open(`https://wa.me/${t}${texto ? '?text=' + encodeURIComponent(texto) : ''}`, '_blank', 'noopener');
  }

  /* ---------------- UI: TOAST / MODAL / CONFIRMAR ---------------- */
  function toast(msg, tipo = 'ok') {
    const el = document.createElement('div');
    el.className = 'toast toast-' + tipo;
    el.textContent = msg;
    $('#toasts').appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, 3400);
  }

  function abrirModal({ titulo, cuerpo, pie = '', ancho = 'md', alMontar }) {
    const m = $('#modal');
    m.querySelector('.modal').className = 'modal modal-' + ancho;
    $('#modalTitle').textContent = titulo;
    $('#modalBody').innerHTML = cuerpo;
    $('#modalFoot').innerHTML = pie;
    $('#modalFoot').hidden = !pie;
    m.hidden = false;
    m.scrollTop = 0;
    document.body.classList.add('no-scroll');
    if (alMontar) alMontar($('#modalBody'));
  }
  function cerrarModal() {
    $('#modal').hidden = true;
    document.body.classList.remove('no-scroll');
  }

  function confirmar(msg, { ok = 'Confirmar', peligro = false } = {}) {
    return new Promise(res => {
      const box = $('#confirmBox');
      $('#confirmMsg').textContent = msg;
      const b = $('#confirmOk');
      b.textContent = ok;
      b.className = 'btn ' + (peligro ? 'btn-danger' : 'btn-primary');
      box.hidden = false;
      const fin = v => { box.hidden = true; b.onclick = null; $('#confirmCancel').onclick = null; res(v); };
      b.onclick = () => fin(true);
      $('#confirmCancel').onclick = () => fin(false);
    });
  }

  const opciones = (lista, sel, vacio) =>
    (vacio !== undefined ? `<option value="">${esc(vacio)}</option>` : '') +
    lista.map(o => {
      const [v, t] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(v)}" ${String(v) === String(sel ?? '') ? 'selected' : ''}>${esc(t)}</option>`;
    }).join('');

  const vacioHTML = (icono, texto, boton = '') =>
    `<div class="empty"><div class="em-icon">${ICON[icono] || ''}</div><p>${texto}</p>${boton}</div>`;

  /* ---------------- ESTADO DE LA INTERFAZ ---------------- */
  const UI = {
    dash: { periodo: 'mes' },
    pedidos: { q: '', estado: 'todos' },
    clientes: { q: '' },
    productos: { q: '', cat: 'todas' },
    tareas: { filtro: 'pendientes' },
    gastos: { periodo: 'mes', cat: 'todas' },
    cal: { y: new Date().getFullYear(), m: new Date().getMonth() }
  };

  /* =========================================================
     DASHBOARD
     ========================================================= */
  function rangoPeriodo(per) {
    const h = new Date();
    let ini, fin;
    switch (per) {
      case 'mes': ini = new Date(h.getFullYear(), h.getMonth(), 1); fin = new Date(h.getFullYear(), h.getMonth() + 1, 0); break;
      case 'mesAnt': ini = new Date(h.getFullYear(), h.getMonth() - 1, 1); fin = new Date(h.getFullYear(), h.getMonth(), 0); break;
      case '30': ini = new Date(h); ini.setDate(ini.getDate() - 29); fin = h; break;
      case 'anio': ini = new Date(h.getFullYear(), 0, 1); fin = new Date(h.getFullYear(), 11, 31); break;
      default: return { ini: '0000-01-01', fin: '9999-12-31' };
    }
    return { ini: isoDe(ini), fin: isoDe(fin) };
  }
  const enRango = (iso, r) => !!iso && String(iso).slice(0, 10) >= r.ini && String(iso).slice(0, 10) <= r.fin;

  /* Gastos: los mensuales se cobran todos los meses desde su primera fecha
     hasta su fecha de término (si tiene), sin pasar del mes actual. */
  function ocurrenciasGastos(r) {
    const out = [];
    const h = new Date();
    const limiteMes = isoDe(new Date(h.getFullYear(), h.getMonth() + 1, 0));
    DB.gastos.forEach(g => {
      if (g.tipo === 'mensual') {
        const ini = fechaDe(g.fecha);
        if (!ini) return;
        const finG = g.fechaFin || '9999-12-31';
        let y = ini.getFullYear(), m = ini.getMonth();
        for (let i = 0; i < 600; i++) {
          const ultimo = new Date(y, m + 1, 0).getDate();
          const f = isoDe(new Date(y, m, Math.min(ini.getDate(), ultimo)));
          if (f > limiteMes || f > finG || f > r.fin) break;
          if (f >= r.ini) out.push({ g, fecha: f, monto: num(g.monto) });
          m++; if (m > 11) { m = 0; y++; }
        }
      } else if (enRango(g.fecha, r)) out.push({ g, fecha: g.fecha, monto: num(g.monto) });
    });
    return out.sort((a, b) => b.fecha.localeCompare(a.fecha));
  }
  const gastosEnRango = r => sum(ocurrenciasGastos(r), o => o.monto);
  const gananciaRealEnRango = r => sum(DB.pedidos.filter(p => p.estado === 'entregado' && enRango(p.fechaEntregado || p.fechaPedido, r)), gananciaDe);
  const gastoActivo = g => g.tipo === 'mensual' && (!g.fechaFin || g.fechaFin >= hoy());
  const fijosMensuales = () => sum(DB.gastos.filter(gastoActivo), g => num(g.monto));

  function renderDashboard(el) {
    const vacio = !DB.pedidos.length && !DB.productos.length && !DB.clientes.length;
    if (vacio) {
      el.innerHTML = `
        <div class="card welcome">
          <span class="brand-mark">V</span>
          <h2>Bienvenida a ${esc(DB.config.tienda)}</h2>
          <p>Este es tu sistema para manejar clientas, productos, pedidos, tareas y calendario.
          Empieza agregando tus productos (para que se carguen solos en los pedidos) o carga datos de ejemplo para recorrer el sistema.</p>
          <div class="acciones">
            <button class="btn btn-primary" data-action="nuevo-producto">${ICON.plus} Agregar mi primer producto</button>
            <button class="btn btn-rosa" data-action="nuevo-cliente">${ICON.plus} Agregar clienta</button>
            <button class="btn btn-ghost" data-action="cargar-ejemplo">Cargar datos de ejemplo</button>
          </div>
        </div>`;
      return;
    }

    const r = rangoPeriodo(UI.dash.periodo);
    const peds = DB.pedidos;
    const ventas = peds.filter(p => VENDIDOS.includes(p.estado) && enRango(p.fechaPedido, r));
    const totVentas = sum(ventas, p => calc(p).total);
    const entregados = peds.filter(p => p.estado === 'entregado' && enRango(p.fechaEntregado || p.fechaPedido, r));
    const ganReal = sum(entregados, gananciaDe);
    const ventasEnt = sum(entregados, p => calc(p).total);
    const margen = ventasEnt ? (ganReal / ventasEnt) * 100 : 0;
    const enCurso = peds.filter(p => EN_CURSO.includes(p.estado));
    const ganPend = sum(enCurso, p => calc(p).gananciaEst);
    const montoCurso = sum(enCurso, p => calc(p).total);
    const reservados = peds.filter(p => p.estado === 'reservado');
    const ticket = ventas.length ? totVentas / ventas.length : 0;
    const nuevas = DB.clientes.filter(c => enRango(c.creado, r)).length;
    const pedsPeriodo = peds.filter(p => enRango(p.fechaPedido, r));
    const gastosPer = gastosEnRango(r);
    const neta = ganReal - gastosPer;

    // Recordatorio de respaldo
    const ult = DB.config.ultimoRespaldo;
    const diasResp = ult ? Math.floor((Date.now() - new Date(ult)) / 86400000) : null;
    const banner = (DB.pedidos.length && (diasResp === null || diasResp >= 7))
      ? `<div class="banner"><p>${diasResp === null ? 'Aún no has descargado un <b>respaldo</b> de tus datos.' : `Tu último <b>respaldo</b> fue hace ${diasResp} días.`} Tus datos viven en este navegador: descarga un respaldo seguido para no perder nada.</p>
         <button class="btn btn-rosa btn-sm" data-action="exportar">${ICON.download} Descargar respaldo</button></div>` : '';

    // Próximas entregas (reservas y pedidos con fecha deseada)
    const proximas = peds
      .filter(p => EN_CURSO.includes(p.estado) && p.fechaEntregaDeseada)
      .sort((a, b) => a.fechaEntregaDeseada.localeCompare(b.fechaEntregaDeseada))
      .slice(0, 7);

    const avisos = peds.filter(avisoPendiente)
      .sort((a, b) => (b.historial.at(-1)?.fecha || '').localeCompare(a.historial.at(-1)?.fecha || ''))
      .slice(0, 7);

    const tareasPend = DB.tareas.filter(t => !t.hecha)
      .sort((a, b) => (a.fecha || '9999').localeCompare(b.fecha || '9999'))
      .slice(0, 6);

    // Top productos del período
    const top = {};
    ventas.forEach(p => p.items.forEach(i => {
      const k = i.productoId || i.nombre;
      top[k] = top[k] || { nombre: i.nombre, cant: 0, monto: 0 };
      top[k].cant += num(i.cantidad);
      top[k].monto += num(i.cantidad) * num(i.precio);
    }));
    const topList = Object.values(top).sort((a, b) => b.cant - a.cant).slice(0, 5);

    // Distribución por estado (período)
    const porEstado = Object.keys(ESTADOS).map(k => [k, pedsPeriodo.filter(p => p.estado === k).length]);
    const maxEstado = Math.max(1, ...porEstado.map(x => x[1]));

    el.innerHTML = `
      ${banner}
      <div class="toolbar">
        <div class="chips" style="margin:0">
          ${[['mes', 'Este mes'], ['mesAnt', 'Mes anterior'], ['30', 'Últimos 30 días'], ['anio', 'Este año'], ['todo', 'Todo']]
            .map(([k, t]) => `<button class="chip ${UI.dash.periodo === k ? 'active' : ''}" data-action="periodo" data-p="${k}">${t}</button>`).join('')}
        </div>
      </div>

      <div class="kpis kpis-6">
        <div class="kpi dark">
          <div class="kpi-label">Ventas confirmadas</div>
          <div class="kpi-value">${clp(totVentas)}</div>
          <div class="kpi-foot"><b>${ventas.length}</b> pedidos · ticket promedio ${clp(ticket)}</div>
        </div>
        <div class="kpi rosa">
          <div class="kpi-label">Ganancia real</div>
          <div class="kpi-value ${ganReal < 0 ? 'neg' : ''}">${clp(ganReal)}</div>
          <div class="kpi-foot"><b>${entregados.length}</b> entregados · margen ${margen.toFixed(1).replace('.', ',')}%</div>
        </div>
        <div class="kpi dark">
          <div class="kpi-label">Ganancia neta</div>
          <div class="kpi-value" style="color:${neta < 0 ? '#ff8a95' : 'var(--rosa)'}">${clp(neta)}</div>
          <div class="kpi-foot">Ganancia real menos gastos del período</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Gastos</div>
          <div class="kpi-value">${clp(gastosPer)}</div>
          <div class="kpi-foot">Fijos mensuales <b>${clp(fijosMensuales())}</b> · <a href="#gastos">ver gastos</a></div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Pedidos en curso</div>
          <div class="kpi-value">${enCurso.length}</div>
          <div class="kpi-foot">${clp(montoCurso)} · ganancia est. <b>${clp(ganPend)}</b></div>
        </div>
        <div class="kpi rosa">
          <div class="kpi-label">Reservados</div>
          <div class="kpi-value">${reservados.length}</div>
          <div class="kpi-foot"><b>${peds.filter(avisoPendiente).length}</b> avisos pendientes · <b>${nuevas}</b> clientas nuevas</div>
        </div>
      </div>

      <div class="grid grid-3">
        <div class="card span-2">
          <div class="card-head">
            <h3>Ventas, ganancia y gastos · últimos 6 meses</h3>
            <div class="legend"><span><i style="background:var(--negro)"></i>Ventas</span><span><i style="background:var(--rosa)"></i>Ganancia real</span><span><i style="background:#c4c4cc"></i>Gastos</span></div>
          </div>
          ${graficoMeses()}
        </div>
        <div class="card">
          <div class="card-head"><h3>Pedidos por estado</h3><span class="muted small">período</span></div>
          <div class="bars">
            ${porEstado.map(([k, n]) => `
              <div class="bar-row">
                <span>${ESTADOS[k].label}</span>
                <div class="bar-track"><div class="bar-fill ${ESTADOS[k].cls}" style="width:${(n / maxEstado) * 100}%;background:currentColor"></div></div>
                <b style="text-align:right">${n}</b>
              </div>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h3>Próximas entregas</h3><a class="link" href="#calendario">Ver calendario</a></div>
          ${proximas.length ? `<div class="list">${proximas.map(p => {
            const d = fechaDe(p.fechaEntregaDeseada);
            return `<div class="list-item clickable" data-action="ver-pedido" data-id="${p.id}">
              <div class="date-pill"><b>${d.getDate()}</b><span>${MESES_C[d.getMonth()]}</span></div>
              <div class="grow"><div class="t">${esc(nombreCliente(p))}</div><div class="s">${p.numero} · ${clp(calc(p).total)}</div></div>
              <div style="text-align:right">${badge(p.estado)}<div style="margin-top:4px">${tagDias(diasHasta(p.fechaEntregaDeseada))}</div></div>
            </div>`;
          }).join('')}</div>` : `<p class="muted">No hay entregas con fecha agendada.</p>`}
        </div>

        <div class="card">
          <div class="card-head"><h3>Avisos pendientes</h3><span class="tag rosa">${peds.filter(avisoPendiente).length}</span></div>
          ${avisos.length ? `<div class="list">${avisos.map(p => `
            <div class="list-item">
              <div class="grow clickable" data-action="ver-pedido" data-id="${p.id}" style="cursor:pointer">
                <div class="t">${esc(nombreCliente(p))}</div>
                <div class="s">${p.numero} · avisar: ${ESTADOS[p.estado].label.toLowerCase()}</div>
              </div>
              <button class="icon-btn wa" title="Enviar WhatsApp" data-action="wa-pedido" data-id="${p.id}">${ICON.wa}</button>
              <label class="aviso-chk" title="Marcar como avisada"><input type="checkbox" data-aviso="${p.estado}" data-id="${p.id}"> Avisé</label>
            </div>`).join('')}</div>` : `<p class="muted">¡Todo al día! Todas tus clientas están avisadas 💕</p>`}
        </div>

        <div class="card">
          <div class="card-head"><h3>Tareas pendientes</h3><a class="link" href="#tareas">Ver todas</a></div>
          ${tareasPend.length ? `<div class="list">${tareasPend.map(t => `
            <div class="list-item">
              <input type="checkbox" data-tarea-hecha="${t.id}">
              <div class="grow clickable" data-action="editar-tarea" data-id="${t.id}" style="cursor:pointer">
                <div class="t">${esc(t.titulo)}</div>
                <div class="s">${t.fecha ? fmtFecha(t.fecha) + (t.hora ? ' · ' + esc(t.hora) : '') : 'Sin fecha'}</div>
              </div>
              ${t.fecha ? tagDias(diasHasta(t.fecha)) : ''}
            </div>`).join('')}</div>` : `<p class="muted">No tienes tareas pendientes.</p>`}
          <button class="btn btn-ghost btn-sm" style="margin-top:12px" data-action="nueva-tarea">${ICON.plus} Nueva tarea</button>
        </div>

        <div class="card span-2">
          <div class="card-head"><h3>Productos más vendidos</h3><span class="muted small">período</span></div>
          ${topList.length ? `<div class="table-wrap" style="box-shadow:none"><table>
            <thead><tr><th>Producto</th><th class="num">Unidades</th><th class="num">Ventas</th></tr></thead>
            <tbody>${topList.map(t => `<tr><td class="cell-main">${esc(t.nombre)}</td><td class="num">${t.cant}</td><td class="num">${clp(t.monto)}</td></tr>`).join('')}</tbody>
          </table></div>` : `<p class="muted">Aún no hay ventas confirmadas en este período.</p>`}
        </div>

        <div class="card">
          <div class="card-head"><h3>Resumen rápido</h3></div>
          <dl class="info-list">
            <dt>Clientas</dt><dd>${DB.clientes.length}</dd>
            <dt>Productos activos</dt><dd>${DB.productos.filter(p => p.activo !== false).length}</dd>
            <dt>Pedidos totales</dt><dd>${peds.length}</dd>
            <dt>Ventas entregadas</dt><dd>${clp(ventasEnt)}</dd>
            <dt>Gastos del período</dt><dd>${clp(gastosPer)}</dd>
            <dt>Cancelados</dt><dd>${pedsPeriodo.filter(p => p.estado === 'cancelado').length} en el período</dd>
          </dl>
        </div>
      </div>`;
  }

  function graficoMeses() {
    const h = new Date();
    const meses = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(h.getFullYear(), h.getMonth() - i, 1);
      const r = { ini: isoDe(d), fin: isoDe(new Date(d.getFullYear(), d.getMonth() + 1, 0)) };
      const v = sum(DB.pedidos.filter(p => VENDIDOS.includes(p.estado) && enRango(p.fechaPedido, r)), p => calc(p).total);
      const g = sum(DB.pedidos.filter(p => p.estado === 'entregado' && enRango(p.fechaEntregado || p.fechaPedido, r)), gananciaDe);
      meses.push({ label: MESES_C[d.getMonth()], v, g, x: gastosEnRango(r) });
    }
    const W = 640, H = 250, top = 24, bottom = 34, left = 10;
    const max = Math.max(1, ...meses.map(m => Math.max(m.v, m.g, m.x)));
    const ch = H - top - bottom;
    const gw = (W - left * 2) / meses.length;
    const bw = Math.min(24, gw / 4.4);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ventas y ganancia por mes">`;
    for (let i = 0; i <= 4; i++) {
      const y = top + (ch / 4) * i;
      s += `<line x1="${left}" x2="${W - left}" y1="${y}" y2="${y}" stroke="#ececf0" stroke-width="1"/>`;
    }
    meses.forEach((m, i) => {
      const cx = left + gw * i + gw / 2;
      const hv = (Math.max(0, m.v) / max) * ch;
      const hg = (Math.max(0, m.g) / max) * ch;
      const hx = (Math.max(0, m.x) / max) * ch;
      const yv = top + ch - hv, yg = top + ch - hg, yx = top + ch - hx;
      const x1 = cx - bw * 1.5 - 4, x2 = cx - bw / 2, x3 = cx + bw / 2 + 4;
      s += `<rect x="${x1}" y="${yv}" width="${bw}" height="${hv}" rx="4" fill="#111"><title>Ventas ${m.label}: ${clp(m.v)}</title></rect>`;
      s += `<rect x="${x2}" y="${yg}" width="${bw}" height="${hg}" rx="4" fill="#e05a97"><title>Ganancia real ${m.label}: ${clp(m.g)}</title></rect>`;
      s += `<rect x="${x3}" y="${yx}" width="${bw}" height="${hx}" rx="4" fill="#c4c4cc"><title>Gastos ${m.label}: ${clp(m.x)}</title></rect>`;
      if (m.v) s += `<text x="${x1 + bw / 2}" y="${yv - 6}" text-anchor="middle" font-size="9.5" fill="#555">${clpCorto(m.v)}</text>`;
      if (m.g) s += `<text x="${x2 + bw / 2}" y="${yg - 6}" text-anchor="middle" font-size="9.5" fill="#c63f7d">${clpCorto(m.g)}</text>`;
      if (m.x) s += `<text x="${x3 + bw / 2}" y="${yx - 6}" text-anchor="middle" font-size="9.5" fill="#8a8a8f">${clpCorto(m.x)}</text>`;
      s += `<text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="12" fill="#8a8a8f" style="text-transform:capitalize">${m.label}</text>`;
    });
    return s + '</svg>';
  }

  /* =========================================================
     PEDIDOS
     ========================================================= */
  function renderPedidos(el) {
    const cuenta = k => DB.pedidos.filter(p => p.estado === k).length;
    el.innerHTML = `
      <div class="toolbar">
        <div class="search">${ICON.search}<input type="search" id="qPedidos" placeholder="Buscar por N°, clienta, producto, Dropi o seguimiento…" value="${esc(UI.pedidos.q)}"></div>
        <label class="check-row small"><input type="checkbox" id="soloAvisos" ${UI.pedidos.soloAvisos ? 'checked' : ''}> Solo con aviso pendiente</label>
        <span class="spacer"></span>
        <button class="btn btn-primary" data-action="nuevo-pedido">${ICON.plus} Nuevo pedido</button>
      </div>
      <div class="chips">
        <button class="chip ${UI.pedidos.estado === 'todos' ? 'active' : ''}" data-action="filtro-pedidos" data-e="todos">Todos<span class="n">${DB.pedidos.length}</span></button>
        <button class="chip ${UI.pedidos.estado === 'encurso' ? 'active' : ''}" data-action="filtro-pedidos" data-e="encurso">En curso<span class="n">${DB.pedidos.filter(p => EN_CURSO.includes(p.estado)).length}</span></button>
        ${Object.keys(ESTADOS).map(k => `<button class="chip ${UI.pedidos.estado === k ? 'active' : ''}" data-action="filtro-pedidos" data-e="${k}">${ESTADOS[k].label}<span class="n">${cuenta(k)}</span></button>`).join('')}
      </div>
      <div id="pedidosLista"></div>`;
    $('#qPedidos').addEventListener('input', e => { UI.pedidos.q = e.target.value; pintarPedidos(); });
    $('#soloAvisos').addEventListener('change', e => { UI.pedidos.soloAvisos = e.target.checked; pintarPedidos(); });
    pintarPedidos();
  }

  function pintarPedidos() {
    const cont = $('#pedidosLista');
    if (!cont) return;
    const q = normaliza(UI.pedidos.q);
    let lista = DB.pedidos.filter(p => {
      if (UI.pedidos.estado === 'encurso' && !EN_CURSO.includes(p.estado)) return false;
      if (!['todos', 'encurso'].includes(UI.pedidos.estado) && p.estado !== UI.pedidos.estado) return false;
      if (UI.pedidos.soloAvisos && !avisoPendiente(p)) return false;
      if (!q) return true;
      const c = cliente(p.clienteId) || {};
      return normaliza([p.numero, nombreCliente(p), c.telefono, c.comuna, p.dropiRef, p.tracking, p.items.map(i => i.nombre).join(' ')].join(' ')).includes(q);
    });
    lista.sort((a, b) => (b.fechaPedido || '').localeCompare(a.fechaPedido || '') || (b.numero || '').localeCompare(a.numero || ''));

    if (!DB.pedidos.length) {
      cont.innerHTML = vacioHTML('bag', 'Aún no tienes pedidos registrados.', `<button class="btn btn-primary" data-action="nuevo-pedido">${ICON.plus} Crear primer pedido</button>`);
      return;
    }
    if (!lista.length) { cont.innerHTML = vacioHTML('search', 'No hay pedidos que coincidan con el filtro.'); return; }

    cont.innerHTML = `<div class="table-wrap"><table class="tbl-pedidos">
      <thead><tr>
        <th>Pedido</th><th>Clienta</th><th>Productos</th><th class="num">Total</th><th>Estado</th>
        <th>Entrega deseada</th><th>Dropi / Seguimiento</th><th>Aviso</th><th class="num">Ganancia</th><th></th>
      </tr></thead>
      <tbody>${lista.map(filaPedido).join('')}</tbody>
    </table></div>
    <p class="muted small" style="margin-top:10px">${lista.length} pedido(s) · Total ${clp(sum(lista, p => calc(p).total))}</p>`;
  }

  function filaPedido(p) {
    const k = calc(p);
    const c = cliente(p.clienteId) || {};
    const ganancia = gananciaDe(p);
    const real = p.estado === 'entregado' && tieneGananciaReal(p);
    const est = ESTADOS[p.estado];
    const prods = p.items.map(i => `${i.cantidad}× ${esc(i.nombre)}`).join(', ');
    const dias = p.fechaEntregaDeseada && EN_CURSO.includes(p.estado) ? diasHasta(p.fechaEntregaDeseada) : null;
    return `<tr class="clickable" data-action="ver-pedido" data-id="${p.id}">
      <td><div class="cell-main mono">${esc(p.numero)}</div><div class="cell-sub">${fmtFecha(p.fechaPedido)}</div></td>
      <td><div class="cell-main">${esc(nombreCliente(p))}</div><div class="cell-sub">${esc(c.comuna || c.telefono || '')}</div></td>
      <td style="max-width:220px"><div class="small" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${prods || '—'}</div></td>
      <td class="num cell-main">${clp(k.total)}</td>
      <td>${badge(p.estado)}</td>
      <td>${p.fechaEntregaDeseada ? `${fmtFecha(p.fechaEntregaDeseada)}${dias !== null ? `<div style="margin-top:3px">${tagDias(dias)}</div>` : ''}` : '<span class="muted">—</span>'}</td>
      <td><div class="small mono">${esc(p.dropiRef || '—')}</div>${p.tracking ? `<div class="cell-sub mono">${esc(p.tracking)}</div>` : ''}</td>
      <td onclick="event.stopPropagation()">${est.aviso
        ? `<label class="aviso-chk ${p.avisos[p.estado] ? 'on' : ''}" title="${esc(est.aviso)}"><input type="checkbox" data-aviso="${p.estado}" data-id="${p.id}" ${p.avisos[p.estado] ? 'checked' : ''}> ${p.avisos[p.estado] ? 'Avisada' : 'Avisar'}</label>`
        : '<span class="muted small">—</span>'}</td>
      <td class="num"><span class="${ganancia < 0 ? 'neg' : ''}">${clp(ganancia)}</span><div class="cell-sub">${real ? 'real' : 'estimada'}</div></td>
      <td><div class="acciones">
        <button class="icon-btn wa" title="WhatsApp" data-action="wa-pedido" data-id="${p.id}">${ICON.wa}</button>
        ${VENDIDOS.includes(p.estado) ? `<button class="icon-btn" title="Comprobante PDF" data-action="pdf-pedido" data-id="${p.id}">${ICON.pdf}</button>` : ''}
        <button class="icon-btn" title="Editar" data-action="editar-pedido" data-id="${p.id}">${ICON.edit}</button>
      </div></td>
    </tr>`;
  }

  /* ----- Detalle de pedido ----- */
  function verPedido(id) {
    const p = pedido(id);
    if (!p) return;
    const c = cliente(p.clienteId) || {};
    const k = calc(p);
    const idx = FLUJO.indexOf(p.estado);
    const fueReservado = p.historial.some(h => h.estado === 'reservado') || p.estado === 'reservado';
    const pasos = FLUJO.filter(s => s !== 'reservado' || fueReservado || p.fechaEntregaDeseada);

    const stepper = idx >= 0
      ? `<div class="stepper">${pasos.map((s, i) => {
          const pi = FLUJO.indexOf(s);
          const cls = pi < idx ? 'done' : pi === idx ? 'current' : '';
          return `<div class="step ${cls}"><div class="dot">${pi < idx ? '✓' : i + 1}</div><span>${ESTADOS[s].label}</span></div>`;
        }).join('')}</div>`
      : `<div class="transiciones" style="background:var(--gris-100)">Este pedido está ${badge(p.estado)}</div>`;

    const trans = (TRANSICIONES[p.estado] || []).map(e => {
      const cls = e === 'cancelado' || e === 'devuelto' ? 'btn-ghost' : (e === FLUJO[idx + 1] || (p.estado === 'pendiente' && e === 'confirmado')) ? 'btn-primary' : 'btn-ghost';
      return `<button class="btn btn-sm ${cls}" data-action="estado" data-id="${p.id}" data-e="${e}">${ACCION_LABEL[e]}</button>`;
    }).join('');

    const avisoEstados = ['reservado', 'confirmado', 'enviado', 'entregado'].concat(p.estado === 'cancelado' ? ['cancelado'] : []);
    const alcanzado = e => p.estado === e || p.historial.some(h => h.estado === e) || (FLUJO.indexOf(e) >= 0 && FLUJO.indexOf(e) <= idx && e !== 'reservado');

    const cuerpo = `
      <div class="detalle-top">
        <div>
          <div class="cliente-nombre">${esc(nombreCliente(p))}</div>
          <div class="muted small">${esc(c.telefono || 'Sin teléfono')} ${c.comuna ? '· ' + esc(c.comuna) : ''} ${c.region ? '· ' + esc(c.region) : ''}</div>
        </div>
        <div style="text-align:right">${badge(p.estado)}<div class="muted small" style="margin-top:4px">Pedido del ${fmtFecha(p.fechaPedido)}</div></div>
      </div>
      ${stepper}
      ${trans ? `<div class="transiciones"><span class="label small">Siguiente paso:</span>${trans}</div>` : ''}

      <div class="grid grid-2">
        <div>
          <div class="section-title">Productos</div>
          <div class="table-wrap" style="box-shadow:none"><table>
            <thead><tr><th>Producto</th><th class="num">Cant.</th><th class="num">Precio</th><th class="num">Subtotal</th></tr></thead>
            <tbody>${p.items.map(i => `<tr><td>${esc(i.nombre)}</td><td class="num">${i.cantidad}</td><td class="num">${clp(i.precio)}</td><td class="num">${clp(num(i.precio) * num(i.cantidad))}</td></tr>`).join('')}</tbody>
          </table></div>
          <div class="section-title">Números</div>
          <dl class="info-list">
            <dt>Subtotal</dt><dd>${clp(k.subtotal)}</dd>
            ${num(p.descuento) ? `<dt>Descuento</dt><dd>-${clp(p.descuento)}</dd>` : ''}
            ${num(p.envioCobrado) ? `<dt>Envío cobrado</dt><dd>${clp(p.envioCobrado)}</dd>` : ''}
            <dt>Total clienta</dt><dd><b>${clp(k.total)}</b></dd>
            <dt>Costo productos</dt><dd>${clp(k.costoProd)}</dd>
            ${num(p.costoEnvio) ? `<dt>Costo envío</dt><dd>${clp(p.costoEnvio)}</dd>` : ''}
            ${num(p.otrosCostos) ? `<dt>Otros costos</dt><dd>${clp(p.otrosCostos)}</dd>` : ''}
            <dt>Ganancia estimada</dt><dd class="${k.gananciaEst < 0 ? 'neg' : ''}">${clp(k.gananciaEst)}</dd>
            ${p.estado === 'entregado' ? `<dt>Ganancia real</dt><dd>${tieneGananciaReal(p) ? `<b class="${num(p.gananciaReal) < 0 ? 'neg' : 'pos'}">${clp(p.gananciaReal)}</b>` : '<span class="tag ambar">Sin registrar</span>'}</dd>` : ''}
          </dl>
        </div>
        <div>
          <div class="section-title">Entrega y Dropi</div>
          <dl class="info-list">
            <dt>Entrega deseada</dt><dd>${p.fechaEntregaDeseada ? fmtFechaLarga(p.fechaEntregaDeseada) + ' ' + (EN_CURSO.includes(p.estado) ? tagDias(diasHasta(p.fechaEntregaDeseada)) : '') : '—'}</dd>
            <dt>Dirección</dt><dd>${esc([c.direccion, c.comuna, c.region].filter(Boolean).join(', ') || '—')}</dd>
            <dt>Método de pago</dt><dd>${esc(p.metodoPago || '—')}</dd>
            <dt>Ref. Dropi</dt><dd class="mono">${esc(p.dropiRef || '—')}</dd>
            <dt>Transportadora</dt><dd>${esc(p.transportadora || '—')}</dd>
            <dt>N° seguimiento</dt><dd class="mono">${p.tracking ? `${esc(p.tracking)} <button class="icon-btn" style="width:26px;height:26px;vertical-align:middle" title="Copiar" data-action="copiar" data-texto="${esc(p.tracking)}">${ICON.copy}</button>` : '—'}</dd>
            ${p.fechaConfirmado ? `<dt>Confirmado</dt><dd>${fmtFecha(p.fechaConfirmado)}</dd>` : ''}
            ${p.fechaEnviado ? `<dt>Enviado</dt><dd>${fmtFecha(p.fechaEnviado)}</dd>` : ''}
            ${p.fechaEntregado ? `<dt>Entregado</dt><dd>${fmtFecha(p.fechaEntregado)}</dd>` : ''}
          </dl>
          <div class="section-title">Avisos a la clienta</div>
          <div class="avisos-list">
            ${avisoEstados.map(e => {
              const on = !!p.avisos[e];
              const llega = alcanzado(e);
              return `<div class="aviso-row ${on ? 'on' : ''} ${llega ? '' : 'off-stage'}">
                <label><input type="checkbox" data-aviso="${e}" data-id="${p.id}" ${on ? 'checked' : ''} ${llega ? '' : 'disabled'}>
                  <span><b>${ESTADOS[e].label}:</b> ${ESTADOS[e].aviso}${on && p.avisosFecha[e] ? `<br><span class="muted small">${fmtFechaHora(p.avisosFecha[e])}</span>` : ''}</span></label>
                ${llega ? `<button class="icon-btn wa" title="Abrir WhatsApp con mensaje listo" data-action="wa-pedido" data-id="${p.id}" data-e="${e}">${ICON.wa}</button>` : ''}
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>
      ${p.notas ? `<div class="section-title">Notas</div><p style="white-space:pre-line">${esc(p.notas)}</p>` : ''}
      <div class="section-title">Historial</div>
      <ul class="historial">${p.historial.slice().reverse().map(h => `<li><b>${ESTADOS[h.estado]?.label || esc(h.estado)}</b> · ${fmtFechaHora(h.fecha)}</li>`).join('') || '<li>Sin movimientos</li>'}</ul>`;

    const pie = `
      <button class="btn btn-ghost btn-sm left" data-action="eliminar-pedido" data-id="${p.id}">${ICON.trash} Eliminar</button>
      <button class="btn btn-wa btn-sm" data-action="wa-pedido" data-id="${p.id}">${ICON.wa} WhatsApp</button>
      ${VENDIDOS.includes(p.estado) ? `<button class="btn btn-rosa btn-sm" data-action="pdf-pedido" data-id="${p.id}">${ICON.pdf} Comprobante PDF</button>` : ''}
      <button class="btn btn-primary btn-sm" data-action="editar-pedido" data-id="${p.id}">${ICON.edit} Editar</button>`;

    abrirModal({ titulo: `Pedido ${p.numero}`, cuerpo, pie, ancho: 'lg' });
  }

  /* ----- Cambios de estado ----- */
  async function cambiarEstado(id, nuevo) {
    const p = pedido(id);
    if (!p) return;
    if (nuevo === 'reservado') return modalReserva(p);
    if (nuevo === 'enviado') return modalEnvio(p);
    if (nuevo === 'entregado') return modalEntrega(p);
    if (nuevo === 'cancelado' || nuevo === 'devuelto') {
      const ok = await confirmar(`¿Marcar el pedido ${p.numero} como ${ESTADOS[nuevo].label.toLowerCase()}?`, { ok: 'Sí, marcar', peligro: true });
      if (!ok) return;
    }
    aplicarEstado(p, nuevo);
    guardar();
    if (nuevo === 'confirmado') {
      generarPDF(p);
      toast(`Pedido ${p.numero} confirmado. Se descargó el comprobante PDF ✨`);
    } else {
      toast(`Pedido ${p.numero}: ${ESTADOS[nuevo].label}`);
    }
    render();
    verPedido(id);
  }

  function modalReserva(p) {
    abrirModal({
      titulo: `Reservar ${p.numero}`,
      cuerpo: `<form id="fReserva" class="form-grid">
        <div class="field full"><label>¿Para qué fecha quiere recibirlo? <span class="req">*</span></label>
          <input type="date" name="fecha" required value="${esc(p.fechaEntregaDeseada || '')}" min="${hoy()}">
          <span class="hint">Aparecerá en el calendario y en "Próximas entregas" del dashboard.</span></div>
        <div class="field full"><label class="check-row"><input type="checkbox" name="avisado" ${p.avisos.reservado ? 'checked' : ''}> ${ESTADOS.reservado.aviso}</label></div>
      </form>`,
      pie: `<button class="btn btn-ghost" data-action="ver-pedido" data-id="${p.id}">Volver</button><button class="btn btn-primary" type="submit" form="fReserva">Guardar reserva</button>`,
      ancho: 'sm',
      alMontar: b => $('#fReserva', b).addEventListener('submit', e => {
        e.preventDefault();
        const f = new FormData(e.target);
        p.fechaEntregaDeseada = f.get('fecha');
        marcarAviso(p, 'reservado', !!f.get('avisado'));
        aplicarEstado(p, 'reservado');
        guardar(); render(); verPedido(p.id);
        toast(`Pedido reservado para el ${fmtFecha(p.fechaEntregaDeseada)}`);
      })
    });
  }

  function modalEnvio(p) {
    abrirModal({
      titulo: `Enviar ${p.numero}`,
      cuerpo: `<form id="fEnvio" class="form-grid">
        <div class="field"><label>Transportadora</label>
          <select name="transportadora">${opciones(TRANSPORTADORAS, p.transportadora, 'Selecciona…')}</select></div>
        <div class="field"><label>Fecha de envío</label><input type="date" name="fecha" value="${hoy()}"></div>
        <div class="field full"><label>Número de seguimiento <span class="req">*</span></label>
          <input type="text" name="tracking" required value="${esc(p.tracking || '')}" placeholder="Ej: 123456789"></div>
        <div class="field full"><label>Ref. Dropi</label><input type="text" name="dropiRef" value="${esc(p.dropiRef || '')}"></div>
        <div class="field full"><label class="check-row"><input type="checkbox" name="avisado" ${p.avisos.enviado ? 'checked' : ''}> ${ESTADOS.enviado.aviso}</label></div>
      </form>`,
      pie: `<button class="btn btn-ghost" data-action="ver-pedido" data-id="${p.id}">Volver</button><button class="btn btn-primary" type="submit" form="fEnvio">${ICON.truck} Marcar enviado</button>`,
      ancho: 'sm',
      alMontar: b => $('#fEnvio', b).addEventListener('submit', e => {
        e.preventDefault();
        const f = new FormData(e.target);
        p.transportadora = f.get('transportadora');
        p.tracking = String(f.get('tracking')).trim();
        p.dropiRef = String(f.get('dropiRef')).trim();
        aplicarEstado(p, 'enviado', f.get('fecha') || hoy());
        marcarAviso(p, 'enviado', !!f.get('avisado'));
        guardar(); render(); verPedido(p.id);
        toast(`Pedido ${p.numero} enviado 🚚`);
      })
    });
  }

  function modalEntrega(p) {
    const k = calc(p);
    abrirModal({
      titulo: `Entregar ${p.numero}`,
      cuerpo: `<form id="fEntrega" class="form-grid">
        <div class="field"><label>Fecha de entrega</label><input type="date" name="fecha" value="${hoy()}"></div>
        <div class="field"><label>Ganancia real (CLP) <span class="req">*</span></label>
          <input type="number" name="ganancia" step="1" required value="${tieneGananciaReal(p) ? num(p.gananciaReal) : Math.round(k.gananciaEst)}">
          <span class="hint">Estimada: ${clp(k.gananciaEst)}. Ajústala con lo que realmente te pagó Dropi.</span></div>
        <div class="field full"><label class="check-row"><input type="checkbox" name="avisado" ${p.avisos.entregado ? 'checked' : ''}> ${ESTADOS.entregado.aviso}</label></div>
      </form>`,
      pie: `<button class="btn btn-ghost" data-action="ver-pedido" data-id="${p.id}">Volver</button><button class="btn btn-primary" type="submit" form="fEntrega">Marcar entregado</button>`,
      ancho: 'sm',
      alMontar: b => $('#fEntrega', b).addEventListener('submit', e => {
        e.preventDefault();
        const f = new FormData(e.target);
        p.gananciaReal = Math.round(num(f.get('ganancia')));
        aplicarEstado(p, 'entregado', f.get('fecha') || hoy());
        marcarAviso(p, 'entregado', !!f.get('avisado'));
        guardar(); render(); verPedido(p.id);
        toast(`¡Pedido ${p.numero} entregado! Ganancia: ${clp(p.gananciaReal)} 💖`);
      })
    });
  }

  function marcarAviso(p, estado, valor) {
    p.avisos[estado] = valor;
    if (valor) p.avisosFecha[estado] = p.avisosFecha[estado] || ahoraISO();
    else delete p.avisosFecha[estado];
  }

  /* ----- Formulario de pedido ----- */
  function formPedido(id, preset = {}) {
    const ed = id ? pedido(id) : null;
    const p = ed ? JSON.parse(JSON.stringify(ed)) : {
      clienteId: preset.clienteId || '', fechaPedido: hoy(), estado: 'pendiente', items: [],
      envioCobrado: 0, descuento: 0, costoEnvio: 0, otrosCostos: 0, metodoPago: 'Pago contra entrega',
      fechaEntregaDeseada: preset.fecha || '', dropiRef: '', tracking: '', transportadora: '', notas: '', gananciaReal: ''
    };
    if (!p.items.length) p.items.push({ productoId: '', nombre: '', cantidad: 1, precio: 0, costo: 0 });

    const clientesOrd = DB.clientes.slice().sort((a, b) => a.nombre.localeCompare(b.nombre));
    const prodsActivos = DB.productos.filter(x => x.activo !== false || p.items.some(i => i.productoId === x.id))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));

    const cuerpo = `<form id="fPedido">
      <div class="section-title">Clienta</div>
      <div class="form-grid">
        <div class="field full">
          <label>Clienta <span class="req">*</span></label>
          <div style="display:flex;gap:8px">
            <select name="clienteId" id="selCliente" style="flex:1">${opciones(clientesOrd.map(c => [c.id, c.nombre + (c.telefono ? ' · ' + c.telefono : '')]), p.clienteId, 'Selecciona una clienta…')}</select>
            <button type="button" class="btn btn-ghost btn-sm" id="btnNuevaCli">${ICON.plus} Nueva</button>
          </div>
          <div class="inline-box" id="boxNuevaCli" hidden>
            <div class="form-grid">
              <div class="field"><label>Nombre <span class="req">*</span></label><input type="text" name="nc_nombre"></div>
              <div class="field"><label>WhatsApp</label><input type="tel" name="nc_telefono" placeholder="9 1234 5678"></div>
              <div class="field"><label>Región</label><select name="nc_region">${opciones(REGIONES, 'Metropolitana', 'Selecciona…')}</select></div>
              <div class="field"><label>Comuna</label><input type="text" name="nc_comuna"></div>
              <div class="field full"><label>Dirección</label><input type="text" name="nc_direccion" placeholder="Calle, número, depto"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="section-title">Productos</div>
      ${!DB.productos.length ? `<p class="muted small" style="margin-bottom:8px">Aún no tienes productos en el catálogo. Puedes escribir el producto a mano o <a href="#productos" data-close>crear tus productos</a> para que se carguen con precio y costo.</p>` : ''}
      <div class="table-wrap" style="box-shadow:none">
        <table class="items-table">
          <thead><tr><th>Producto</th><th class="col-cant">Cant.</th><th class="col-money">Precio venta</th><th class="col-money">Costo Dropi</th><th class="col-sub">Subtotal</th><th class="col-del"></th></tr></thead>
          <tbody id="itemsBody"></tbody>
        </table>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" id="btnAddItem" style="margin-top:10px">${ICON.plus} Agregar producto</button>

      <div class="section-title">Estado y entrega</div>
      <div class="form-grid g3">
        <div class="field"><label>Fecha del pedido</label><input type="date" name="fechaPedido" value="${esc(p.fechaPedido)}"></div>
        <div class="field"><label>Estado</label><select name="estado" id="selEstado">${opciones(Object.keys(ESTADOS).map(k => [k, ESTADOS[k].label]), p.estado)}</select></div>
        <div class="field"><label>Fecha de entrega deseada <span class="req" id="reqFecha" ${p.estado === 'reservado' ? '' : 'hidden'}>*</span></label>
          <input type="date" name="fechaEntregaDeseada" value="${esc(p.fechaEntregaDeseada || '')}"></div>
        <div class="field"><label>Método de pago</label><select name="metodoPago">${opciones(METODOS_PAGO, p.metodoPago)}</select></div>
        <div class="field"><label>Ref. / ID pedido Dropi</label><input type="text" name="dropiRef" value="${esc(p.dropiRef || '')}"></div>
        <div class="field"><label>Transportadora</label><select name="transportadora">${opciones(TRANSPORTADORAS, p.transportadora, '—')}</select></div>
        <div class="field"><label>N° de seguimiento</label><input type="text" name="tracking" value="${esc(p.tracking || '')}"></div>
        <div class="field" id="fieldGanancia" ${p.estado === 'entregado' ? '' : 'hidden'}><label>Ganancia real (CLP)</label><input type="number" step="1" name="gananciaReal" value="${tieneGananciaReal(p) ? num(p.gananciaReal) : ''}" placeholder="Lo que ganaste de verdad"></div>
      </div>

      <div class="section-title">Cobros y costos</div>
      <div class="form-grid g4">
        <div class="field"><label>Envío cobrado a la clienta</label><input type="number" min="0" step="1" name="envioCobrado" value="${num(p.envioCobrado)}"></div>
        <div class="field"><label>Descuento</label><input type="number" min="0" step="1" name="descuento" value="${num(p.descuento)}"></div>
        <div class="field"><label>Costo de envío (Dropi)</label><input type="number" min="0" step="1" name="costoEnvio" value="${num(p.costoEnvio)}"></div>
        <div class="field"><label>Otros costos</label><input type="number" min="0" step="1" name="otrosCostos" value="${num(p.otrosCostos)}"><span class="hint">Comisiones, publicidad, etc.</span></div>
        <div class="field full"><label>Notas</label><textarea name="notas" placeholder="Detalles de la conversación, colores, horarios…">${esc(p.notas || '')}</textarea></div>
      </div>

      <div class="resumen" id="resumenPedido"></div>
    </form>`;

    const pie = `<button class="btn btn-ghost" data-close>Cancelar</button>
      <button class="btn btn-primary" type="submit" form="fPedido">${ed ? 'Guardar cambios' : 'Crear pedido'}</button>`;

    abrirModal({
      titulo: ed ? `Editar pedido ${ed.numero}` : 'Nuevo pedido', cuerpo, pie, ancho: 'xl',
      alMontar: b => {
        const form = $('#fPedido', b);
        const tbody = $('#itemsBody', b);

        const filaItem = it => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>
              ${DB.productos.length ? `<select class="i-prod">${opciones(prodsActivos.map(x => [x.id, x.nombre]), it.productoId, '— Escribir a mano —')}</select>` : ''}
              <input type="text" class="i-nombre" placeholder="Nombre del producto" value="${esc(it.nombre)}" style="margin-top:${DB.productos.length ? '6px' : '0'}" ${it.productoId ? 'hidden' : ''}>
            </td>
            <td class="col-cant"><input type="number" class="i-cant" min="1" step="1" value="${num(it.cantidad) || 1}"></td>
            <td class="col-money"><input type="number" class="i-precio" min="0" step="1" value="${num(it.precio)}"></td>
            <td class="col-money"><input type="number" class="i-costo" min="0" step="1" value="${num(it.costo)}"></td>
            <td class="col-sub i-sub"></td>
            <td class="col-del"><button type="button" class="icon-btn danger i-del" title="Quitar">${ICON.trash}</button></td>`;
          const sel = $('.i-prod', tr);
          if (sel) sel.addEventListener('change', () => {
            const pr = producto(sel.value);
            $('.i-nombre', tr).hidden = !!pr;
            if (pr) {
              $('.i-nombre', tr).value = pr.nombre;
              $('.i-precio', tr).value = num(pr.precio);
              $('.i-costo', tr).value = num(pr.costo);
              const ce = form.elements.costoEnvio;
              if (!num(ce.value) && num(pr.costoEnvio)) ce.value = num(pr.costoEnvio);
            } else {
              $('.i-nombre', tr).value = '';
              $('.i-nombre', tr).focus();
            }
            recalcular();
          });
          $('.i-del', tr).addEventListener('click', () => {
            if (tbody.children.length > 1) tr.remove();
            else { if (sel) sel.value = ''; $$('input', tr).forEach(i => { i.value = i.classList.contains('i-cant') ? 1 : i.classList.contains('i-nombre') ? '' : 0; }); $('.i-nombre', tr).hidden = false; }
            recalcular();
          });
          tbody.appendChild(tr);
        };

        const leerItems = () => $$('tr', tbody).map(tr => {
          const sel = $('.i-prod', tr);
          const pid = sel ? sel.value : '';
          return {
            productoId: pid,
            sku: pid ? (producto(pid)?.sku || '') : '',
            nombre: (pid ? producto(pid)?.nombre : '') || $('.i-nombre', tr).value.trim(),
            cantidad: Math.max(1, Math.round(num($('.i-cant', tr).value))),
            precio: Math.round(num($('.i-precio', tr).value)),
            costo: Math.round(num($('.i-costo', tr).value))
          };
        });

        const recalcular = () => {
          $$('tr', tbody).forEach(tr => {
            $('.i-sub', tr).textContent = clp(num($('.i-cant', tr).value) * num($('.i-precio', tr).value));
          });
          const tmp = {
            items: leerItems(),
            envioCobrado: form.elements.envioCobrado.value, descuento: form.elements.descuento.value,
            costoEnvio: form.elements.costoEnvio.value, otrosCostos: form.elements.otrosCostos.value
          };
          const k = calc(tmp);
          $('#resumenPedido', b).innerHTML = `
            <div><span>Total clienta</span><b>${clp(k.total)}</b></div>
            <div><span>Costo productos</span><b>${clp(k.costoProd)}</b></div>
            <div><span>Costos totales</span><b>${clp(k.costos)}</b></div>
            <div class="rosa"><span>Ganancia estimada</span><b>${clp(k.gananciaEst)}</b></div>`;
        };

        p.items.forEach(filaItem);
        $('#btnAddItem', b).addEventListener('click', () => { filaItem({ productoId: '', nombre: '', cantidad: 1, precio: 0, costo: 0 }); recalcular(); });
        form.addEventListener('input', recalcular);
        $('#btnNuevaCli', b).addEventListener('click', () => {
          const box = $('#boxNuevaCli', b);
          box.hidden = !box.hidden;
          if (!box.hidden) { $('#selCliente', b).value = ''; form.elements.nc_nombre.focus(); }
        });
        $('#selCliente', b).addEventListener('change', e => { if (e.target.value) $('#boxNuevaCli', b).hidden = true; });
        $('#selEstado', b).addEventListener('change', e => {
          $('#reqFecha', b).hidden = e.target.value !== 'reservado';
          $('#fieldGanancia', b).hidden = e.target.value !== 'entregado';
        });
        recalcular();

        form.addEventListener('submit', e => {
          e.preventDefault();
          const f = form.elements;
          let clienteId = f.clienteId.value;
          const nuevaVisible = !$('#boxNuevaCli', b).hidden;
          if (!clienteId && nuevaVisible) {
            const nombre = f.nc_nombre.value.trim();
            if (!nombre) { toast('Escribe el nombre de la nueva clienta.', 'error'); f.nc_nombre.focus(); return; }
            const nc = { id: uid(), nombre, telefono: f.nc_telefono.value.trim(), email: '', rut: '', region: f.nc_region.value, comuna: f.nc_comuna.value.trim(), direccion: f.nc_direccion.value.trim(), notas: '', creado: ahoraISO() };
            DB.clientes.push(nc);
            clienteId = nc.id;
          }
          if (!clienteId) { toast('Selecciona o crea una clienta.', 'error'); return; }
          const items = leerItems().filter(i => i.nombre);
          if (!items.length) { toast('Agrega al menos un producto al pedido.', 'error'); return; }
          const estado = f.estado.value;
          if (estado === 'reservado' && !f.fechaEntregaDeseada.value) { toast('Un pedido reservado necesita su fecha de entrega deseada.', 'error'); f.fechaEntregaDeseada.focus(); return; }

          const obj = ed || { id: uid(), numero: siguienteNumero(), estado: null, avisos: {}, avisosFecha: {}, historial: [], creado: ahoraISO() };
          const estadoPrevio = obj.estado;
          Object.assign(obj, {
            clienteId, clienteNombre: cliente(clienteId)?.nombre || '',
            items,
            fechaPedido: f.fechaPedido.value || hoy(),
            fechaEntregaDeseada: f.fechaEntregaDeseada.value,
            metodoPago: f.metodoPago.value,
            dropiRef: f.dropiRef.value.trim(),
            transportadora: f.transportadora.value,
            tracking: f.tracking.value.trim(),
            envioCobrado: Math.round(num(f.envioCobrado.value)),
            descuento: Math.round(num(f.descuento.value)),
            costoEnvio: Math.round(num(f.costoEnvio.value)),
            otrosCostos: Math.round(num(f.otrosCostos.value)),
            notas: f.notas.value.trim(),
            actualizado: ahoraISO()
          });
          if (estado === 'entregado') {
            const gr = f.gananciaReal.value;
            obj.gananciaReal = gr === '' ? Math.round(calc(obj).gananciaEst) : Math.round(num(gr));
          }
          aplicarEstado(obj, estado, estado === 'confirmado' || estadoPrevio === null ? obj.fechaPedido : undefined);
          if (!ed) DB.pedidos.push(obj);
          guardar();
          cerrarModal();
          render();
          if (estado === 'confirmado' && estadoPrevio !== 'confirmado') {
            generarPDF(obj);
            toast(`Pedido ${obj.numero} confirmado. Se descargó el comprobante PDF ✨`);
          } else {
            toast(ed ? 'Pedido actualizado' : `Pedido ${obj.numero} creado`);
          }
          if (estado === 'enviado' && !obj.tracking) toast('Recuerda agregar el número de seguimiento.', 'error');
          verPedido(obj.id);
        });
      }
    });
  }

  async function eliminarPedido(id) {
    const p = pedido(id);
    if (!p) return;
    if (!await confirmar(`¿Eliminar el pedido ${p.numero} de ${nombreCliente(p)}? Esta acción no se puede deshacer.`, { ok: 'Eliminar', peligro: true })) return;
    DB.pedidos = DB.pedidos.filter(x => x.id !== id);
    DB.tareas.forEach(t => { if (t.pedidoId === id) t.pedidoId = ''; });
    guardar(); cerrarModal(); render();
    toast('Pedido eliminado');
  }

  /* ----- PDF comprobante de confirmación (diseño Vittoria) ----- */
  const COMPROBANTE_CSS = `
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: "Poppins", sans-serif; color: #65564F; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .page { width: 210mm; height: 297mm; background: #F8F5F0; padding: 8mm 15mm 3mm; }

  .brand { text-align: center; padding-bottom: 4mm; border-bottom: 1.5px solid #E9DED2; }
  .brand h1 { font-size: 27pt; font-weight: 600; letter-spacing: 7px; line-height: 1.05; }
  .brand .sub { font-size: 10pt; letter-spacing: 5px; color: #B9A79C; margin-top: 2.5mm; font-weight: 300; text-transform: uppercase; }

  .title-block { text-align: center; margin: 4mm 0 3.5mm; }
  .title-block h2 { font-size: 17.5pt; font-weight: 600; letter-spacing: 0.5px; }
  .badge { display: inline-block; margin-top: 3mm; padding: 2.2mm 8mm; background: #D8BFC0; color: #FFF;
           border-radius: 40px; font-size: 12pt; font-weight: 600; letter-spacing: 2.5px; }

  .meta { display: flex; gap: 4mm; margin-bottom: 3.5mm; }
  .meta .box { flex: 1; background: #FFF; border: 1px solid #E9DED2; border-radius: 3mm; padding: 3.5mm; text-align: center; }
  .meta .label { font-size: 9.5pt; letter-spacing: 1.5px; color: #B9A79C; text-transform: uppercase; font-weight: 500; }
  .meta .value { font-size: 14pt; font-weight: 600; margin-top: 1.5mm; }

  h3.section { font-size: 11.5pt; font-weight: 600; letter-spacing: 3px; text-transform: uppercase; color: #B9A79C;
               margin-bottom: 2.5mm; padding-bottom: 1.8mm; border-bottom: 1px solid #E9DED2; }
  .card { background: #FFF; border: 1px solid #E9DED2; border-radius: 3mm; padding: 4.5mm 6mm; margin-bottom: 3.5mm; }

  .row { display: flex; margin-bottom: 2mm; font-size: 13pt; line-height: 1.45; }
  .row:last-child { margin-bottom: 0; }
  .row .k { width: 40mm; color: #B9A79C; font-weight: 500; flex-shrink: 0; }
  .row .v { font-weight: 500; }

  table { width: 100%; border-collapse: collapse; }
  thead th { font-size: 10pt; letter-spacing: 1.5px; text-transform: uppercase; color: #B9A79C; font-weight: 600;
             padding-bottom: 2.5mm; border-bottom: 1px solid #E9DED2; text-align: left; }
  thead th.c { text-align: center; } thead th.r { text-align: right; }
  tbody td { padding: 3mm 0; font-size: 13.5pt; vertical-align: top; }
  tbody td.c { text-align: center; } tbody td.r { text-align: right; font-weight: 600; }
  .pname { font-weight: 600; font-size: 14pt; }
  .psku { font-size: 10.5pt; color: #B9A79C; margin-top: 1mm; letter-spacing: 1px; }

  .totals { border-top: 1px solid #E9DED2; padding-top: 3.5mm; }
  .trow { display: flex; justify-content: space-between; font-size: 13pt; margin-bottom: 2.4mm; }
  .trow .lab { color: #B9A79C; font-weight: 500; }
  .free { color: #A98F82; font-weight: 600; }
  .grand { display: flex; justify-content: space-between; align-items: center; background: #E9DED2;
           border-radius: 2.5mm; padding: 3.5mm 6mm; margin-top: 2.5mm; }
  .grand .lab { font-size: 13.5pt; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; }
  .grand .amt { font-size: 20pt; font-weight: 600; }

  .pay { margin-top: 3.5mm; border-top: 1px dashed #E9DED2; padding-top: 3.5mm; text-align: center; }
  .pay .t { font-size: 13pt; font-weight: 600; }
  .pay .d { font-size: 11.5pt; color: #A98F82; margin-top: 1.5mm; line-height: 1.45; }

  footer { border-top: 1.5px solid #E9DED2; padding-top: 3.5mm; text-align: center; }
  footer .thanks { font-size: 13pt; font-weight: 600; margin-bottom: 1.5mm; }
  footer .c { font-size: 11pt; color: #A98F82; line-height: 1.7; }
  footer .w { font-size: 9pt; color: #C4B5AB; margin-top: 2mm; letter-spacing: 0.5px; }`;

  const nombreRegion = r => {
    if (!r) return '';
    if (r === 'Metropolitana') return 'Región Metropolitana';
    if (['Biobío', 'Maule'].includes(r)) return 'Región del ' + r;
    return 'Región de ' + r;
  };
  const telBonito = t => {
    const d = telWA(t);
    if (d.length === 11 && d.startsWith('569')) return `+56 9 ${d.slice(3, 7)} ${d.slice(7)}`;
    return t || '';
  };
  const numeroComprobante = p => '#' + String(p.numero || '').replace(/^VB-0*/, '');

  function htmlComprobante(p) {
    const cfg = DB.config;
    const c = cliente(p.clienteId) || {};
    const k = calc(p);
    const hConf = p.historial.filter(h => h.estado === 'confirmado').at(-1);
    const fConf = fechaDe(p.fechaConfirmado) || new Date();
    const hora = hConf ? new Date(hConf.fecha) : new Date();
    const unidades = sum(p.items, i => num(i.cantidad));
    const tienda = (cfg.tienda || 'Vittoria Beauty').trim().split(/\s+/);
    const contraEntrega = /contra\s*entrega/i.test(p.metodoPago || '');
    const formaPago = contraEntrega ? 'contra entrega' : (p.metodoPago || 'a convenir').toLowerCase();
    const descPago = contraEntrega
      ? 'El pago se realiza al momento de recibir el producto. No se requiere ningún pago por adelantado.'
      : (cfg.textoPago || '');
    const direccion = [c.direccion, c.comuna ? 'Comuna de ' + c.comuna : ''].filter(Boolean).join(', ');
    const ciudad = [c.comuna, nombreRegion(c.region), 'Chile'].filter(Boolean).join(', ');
    const contacto1 = [cfg.web, cfg.whatsapp ? 'WhatsApp ' + cfg.whatsapp : ''].filter(Boolean).map(esc).join('&nbsp;&nbsp;|&nbsp;&nbsp;');
    const contacto2 = cfg.instagram ? 'Instagram ' + esc(cfg.instagram) : '';

    return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Comprobante de pedido ${esc(numeroComprobante(p))} - ${esc(cfg.tienda || 'Vittoria Beauty')}</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;500;600&display=swap" rel="stylesheet">
<style>${COMPROBANTE_CSS}</style>
</head>
<body>
<div class="page">

  <div class="brand">
    <h1>${esc(tienda[0].toUpperCase())}</h1>
    <div class="sub">${esc(tienda.slice(1).join(' '))}</div>
  </div>

  <div class="title-block">
    <h2>Comprobante de confirmación de pedido</h2>
    <div class="badge">PEDIDO CONFIRMADO</div>
  </div>

  <div class="meta">
    <div class="box"><div class="label">N° de pedido</div><div class="value">${esc(numeroComprobante(p))}</div></div>
    <div class="box"><div class="label">Fecha</div><div class="value">${pad(fConf.getDate())} / ${pad(fConf.getMonth() + 1)} / ${fConf.getFullYear()}</div></div>
    <div class="box"><div class="label">Hora</div><div class="value">${pad(hora.getHours())}:${pad(hora.getMinutes())} hrs</div></div>
  </div>

  <h3 class="section">Datos de envío</h3>
  <div class="card">
    <div class="row"><div class="k">Destinataria</div><div class="v">${esc(c.nombre || nombreCliente(p))}</div></div>
    <div class="row"><div class="k">Dirección</div><div class="v">${esc(direccion || '—')}</div></div>
    <div class="row"><div class="k">Ciudad / Región</div><div class="v">${esc(ciudad)}</div></div>
    <div class="row"><div class="k">Teléfono</div><div class="v">${esc(telBonito(c.telefono) || '—')}</div></div>
  </div>

  <h3 class="section">Detalle del pedido</h3>
  <div class="card">
    <table>
      <thead>
        <tr><th>Producto</th><th class="c">Cantidad</th><th class="r">Precio</th></tr>
      </thead>
      <tbody>
        ${p.items.map(i => {
          const sku = i.sku || producto(i.productoId)?.sku || '';
          return `<tr>
          <td><div class="pname">${esc(i.nombre)}</div>${sku ? `<div class="psku">SKU: ${esc(sku)}</div>` : ''}</td>
          <td class="c">${num(i.cantidad)}</td>
          <td class="r">${clp(num(i.precio) * num(i.cantidad))}</td>
        </tr>`;
        }).join('')}
      </tbody>
    </table>

    <div class="totals">
      <div class="trow"><span class="lab">Subtotal (${unidades} ${unidades === 1 ? 'artículo' : 'artículos'})</span><span>${clp(k.subtotal)}</span></div>
      ${num(p.descuento) ? `<div class="trow"><span class="lab">Descuento</span><span>-${clp(p.descuento)}</span></div>` : ''}
      <div class="trow"><span class="lab">Envío a domicilio</span>${num(p.envioCobrado) ? `<span>${clp(p.envioCobrado)}</span>` : '<span class="free">GRATIS</span>'}</div>
      <div class="grand"><span class="lab">Total a pagar</span><span class="amt">${clp(k.total)}</span></div>
    </div>

    <div class="pay">
      <div class="t">Forma de pago: ${esc(formaPago)}</div>
      ${descPago ? `<div class="d">${esc(descPago)}</div>` : ''}
    </div>
  </div>

  <footer>
    <div class="thanks">Gracias por su compra</div>
    <div class="c">
      ${contacto1}${contacto1 && contacto2 ? '<br>' : ''}
      ${contacto2}
    </div>
    <div class="w">Comprobante informativo &middot; No constituye boleta ni factura</div>
  </footer>

</div>
</body>
</html>`;
  }

  let generandoPDF = false;
  async function generarPDF(p) {
    if (!window.jspdf || !window.jspdf.jsPDF || !window.html2canvas) {
      toast('No se pudo cargar el generador de PDF. Revisa tu conexión a internet.', 'error');
      return;
    }
    if (generandoPDF) return;
    generandoPDF = true;
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0;visibility:hidden;';
    document.body.appendChild(frame);
    try {
      const fdoc = frame.contentDocument;
      fdoc.open(); fdoc.write(htmlComprobante(p)); fdoc.close();
      await new Promise(r => { if (fdoc.readyState === 'complete') r(); else frame.onload = r; setTimeout(r, 2500); });
      try { await Promise.race([fdoc.fonts.ready, new Promise(r => setTimeout(r, 2500))]); } catch (e) { /* sin fuentes */ }
      const page = fdoc.querySelector('.page');
      // Si hay muchos productos y no cabe en una hoja, se deja crecer y se corta en varias páginas
      const desborda = page.scrollHeight > page.clientHeight + 2;
      if (desborda) page.style.height = 'auto';
      const canvas = await window.html2canvas(page, { scale: 2, backgroundColor: '#F8F5F0', useCORS: true, logging: false, windowWidth: 794 });
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
      const W = 210, H = 297;
      const altoTotal = canvas.height * W / canvas.width;
      if (altoTotal <= H + 0.5) {
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, W, altoTotal);
      } else {
        const pxPorPagina = Math.floor(canvas.width * H / W);
        for (let y = 0, n = 0; y < canvas.height; y += pxPorPagina, n++) {
          const trozo = document.createElement('canvas');
          trozo.width = canvas.width;
          trozo.height = Math.min(pxPorPagina, canvas.height - y);
          const ctx = trozo.getContext('2d');
          ctx.fillStyle = '#F8F5F0'; ctx.fillRect(0, 0, trozo.width, trozo.height);
          ctx.drawImage(canvas, 0, -y);
          if (n) pdf.addPage();
          pdf.setFillColor(248, 245, 240); pdf.rect(0, 0, W, H, 'F');
          pdf.addImage(trozo.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, W, trozo.height * W / trozo.width);
        }
      }
      const c = cliente(p.clienteId) || {};
      pdf.save(`Comprobante-${numeroComprobante(p).replace('#', '')}-${slug(c.nombre || nombreCliente(p))}.pdf`);
    } catch (e) {
      console.error(e);
      toast('No se pudo generar el comprobante PDF.', 'error');
    } finally {
      frame.remove();
      generandoPDF = false;
    }
  }

  /* =========================================================
     CLIENTAS
     ========================================================= */
  function statsCliente(id) {
    const ps = DB.pedidos.filter(p => p.clienteId === id);
    const validos = ps.filter(p => VENDIDOS.includes(p.estado));
    return {
      pedidos: ps,
      n: ps.length,
      total: sum(validos, p => calc(p).total),
      ganancia: sum(validos, gananciaDe),
      ultima: ps.map(p => p.fechaPedido).sort().at(-1)
    };
  }

  function renderClientes(el) {
    el.innerHTML = `
      <div class="toolbar">
        <div class="search">${ICON.search}<input type="search" id="qClientes" placeholder="Buscar por nombre, teléfono o comuna…" value="${esc(UI.clientes.q)}"></div>
        <span class="spacer"></span>
        <button class="btn btn-primary" data-action="nuevo-cliente">${ICON.plus} Nueva clienta</button>
      </div>
      <div id="clientesLista"></div>`;
    $('#qClientes').addEventListener('input', e => { UI.clientes.q = e.target.value; pintarClientes(); });
    pintarClientes();
  }

  function pintarClientes() {
    const cont = $('#clientesLista');
    if (!cont) return;
    if (!DB.clientes.length) {
      cont.innerHTML = vacioHTML('users', 'Aún no tienes clientas registradas.', `<button class="btn btn-primary" data-action="nuevo-cliente">${ICON.plus} Agregar clienta</button>`);
      return;
    }
    const q = normaliza(UI.clientes.q);
    const lista = DB.clientes
      .filter(c => !q || normaliza([c.nombre, c.telefono, c.comuna, c.region, c.email, c.rut].join(' ')).includes(q))
      .map(c => ({ c, s: statsCliente(c.id) }))
      .sort((a, b) => (b.s.ultima || '').localeCompare(a.s.ultima || '') || a.c.nombre.localeCompare(b.c.nombre));
    if (!lista.length) { cont.innerHTML = vacioHTML('search', 'No hay clientas que coincidan con la búsqueda.'); return; }
    cont.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Clienta</th><th>WhatsApp</th><th>Ubicación</th><th class="num">Pedidos</th><th class="num">Total comprado</th><th class="num">Ganancia</th><th>Última compra</th><th></th></tr></thead>
      <tbody>${lista.map(({ c, s }) => `
        <tr class="clickable" data-action="ver-cliente" data-id="${c.id}">
          <td><div class="cell-main">${esc(c.nombre)}</div>${c.notas ? `<div class="cell-sub">${esc(c.notas.slice(0, 50))}</div>` : ''}</td>
          <td class="mono">${esc(c.telefono || '—')}</td>
          <td>${esc([c.comuna, c.region].filter(Boolean).join(', ') || '—')}</td>
          <td class="num">${s.n}</td>
          <td class="num cell-main">${clp(s.total)}</td>
          <td class="num">${clp(s.ganancia)}</td>
          <td>${s.ultima ? fmtFecha(s.ultima) : '<span class="muted">—</span>'}</td>
          <td><div class="acciones">
            <button class="icon-btn wa" title="WhatsApp" data-action="wa-cliente" data-id="${c.id}">${ICON.wa}</button>
            <button class="icon-btn" title="Nuevo pedido" data-action="nuevo-pedido" data-cliente="${c.id}">${ICON.bag}</button>
            <button class="icon-btn" title="Editar" data-action="editar-cliente" data-id="${c.id}">${ICON.edit}</button>
          </div></td>
        </tr>`).join('')}</tbody>
    </table></div>
    <p class="muted small" style="margin-top:10px">${lista.length} clienta(s)</p>`;
  }

  function verCliente(id) {
    const c = cliente(id);
    if (!c) return;
    const s = statsCliente(id);
    const peds = s.pedidos.slice().sort((a, b) => (b.fechaPedido || '').localeCompare(a.fechaPedido || ''));
    abrirModal({
      titulo: c.nombre,
      ancho: 'lg',
      cuerpo: `
        <div class="kpis" style="grid-template-columns:repeat(3,1fr)">
          <div class="kpi dark"><div class="kpi-label">Total comprado</div><div class="kpi-value">${clp(s.total)}</div></div>
          <div class="kpi rosa"><div class="kpi-label">Ganancia</div><div class="kpi-value">${clp(s.ganancia)}</div></div>
          <div class="kpi"><div class="kpi-label">Pedidos</div><div class="kpi-value">${s.n}</div></div>
        </div>
        <dl class="info-list">
          <dt>WhatsApp</dt><dd>${esc(c.telefono || '—')}</dd>
          <dt>Email</dt><dd>${esc(c.email || '—')}</dd>
          <dt>RUT</dt><dd>${esc(c.rut || '—')}</dd>
          <dt>Dirección</dt><dd>${esc([c.direccion, c.comuna, c.region].filter(Boolean).join(', ') || '—')}</dd>
          ${c.notas ? `<dt>Notas</dt><dd style="white-space:pre-line">${esc(c.notas)}</dd>` : ''}
          <dt>Clienta desde</dt><dd>${fmtFecha(c.creado)}</dd>
        </dl>
        <div class="section-title">Pedidos</div>
        ${peds.length ? `<div class="list">${peds.map(p => `
          <div class="list-item clickable" data-action="ver-pedido" data-id="${p.id}">
            <div class="grow"><div class="t mono">${p.numero}</div><div class="s">${fmtFecha(p.fechaPedido)} · ${p.items.map(i => esc(i.nombre)).join(', ')}</div></div>
            <b>${clp(calc(p).total)}</b> ${badge(p.estado)}
          </div>`).join('')}</div>` : '<p class="muted">Aún no tiene pedidos.</p>'}`,
      pie: `<button class="btn btn-ghost btn-sm left" data-action="eliminar-cliente" data-id="${c.id}">${ICON.trash} Eliminar</button>
        <button class="btn btn-wa btn-sm" data-action="wa-cliente" data-id="${c.id}">${ICON.wa} WhatsApp</button>
        <button class="btn btn-ghost btn-sm" data-action="editar-cliente" data-id="${c.id}">${ICON.edit} Editar</button>
        <button class="btn btn-primary btn-sm" data-action="nuevo-pedido" data-cliente="${c.id}">${ICON.plus} Nuevo pedido</button>`
    });
  }

  function formCliente(id) {
    const ed = id ? cliente(id) : null;
    const c = ed || { nombre: '', telefono: '', email: '', rut: '', region: 'Metropolitana', comuna: '', direccion: '', notas: '' };
    abrirModal({
      titulo: ed ? 'Editar clienta' : 'Nueva clienta',
      cuerpo: `<form id="fCliente" class="form-grid">
        <div class="field full"><label>Nombre completo <span class="req">*</span></label><input type="text" name="nombre" required value="${esc(c.nombre)}"></div>
        <div class="field"><label>WhatsApp</label><input type="tel" name="telefono" value="${esc(c.telefono)}" placeholder="9 1234 5678"></div>
        <div class="field"><label>Email</label><input type="email" name="email" value="${esc(c.email)}"></div>
        <div class="field"><label>RUT</label><input type="text" name="rut" value="${esc(c.rut)}" placeholder="12.345.678-9"></div>
        <div class="field"><label>Región</label><select name="region">${opciones(REGIONES, c.region, 'Selecciona…')}</select></div>
        <div class="field"><label>Comuna</label><input type="text" name="comuna" value="${esc(c.comuna)}"></div>
        <div class="field"><label>Dirección</label><input type="text" name="direccion" value="${esc(c.direccion)}" placeholder="Calle, número, depto"></div>
        <div class="field full"><label>Notas</label><textarea name="notas" placeholder="Preferencias, tono de piel, cómo llegó a la tienda…">${esc(c.notas)}</textarea></div>
      </form>`,
      pie: `<button class="btn btn-ghost" data-close>Cancelar</button><button class="btn btn-primary" type="submit" form="fCliente">${ed ? 'Guardar cambios' : 'Crear clienta'}</button>`,
      alMontar: b => $('#fCliente', b).addEventListener('submit', e => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.target));
        Object.keys(f).forEach(k => f[k] = String(f[k]).trim());
        if (!f.nombre) { toast('El nombre es obligatorio.', 'error'); return; }
        if (ed) {
          Object.assign(ed, f);
          DB.pedidos.forEach(p => { if (p.clienteId === ed.id) p.clienteNombre = ed.nombre; });
        } else DB.clientes.push({ id: uid(), ...f, creado: ahoraISO() });
        guardar(); cerrarModal(); render();
        toast(ed ? 'Clienta actualizada' : 'Clienta creada 💕');
      })
    });
  }

  async function eliminarCliente(id) {
    const c = cliente(id);
    if (!c) return;
    const n = DB.pedidos.filter(p => p.clienteId === id).length;
    if (n) { toast(`No se puede eliminar: ${c.nombre} tiene ${n} pedido(s). Elimina o reasigna sus pedidos primero.`, 'error'); return; }
    if (!await confirmar(`¿Eliminar a ${c.nombre}?`, { ok: 'Eliminar', peligro: true })) return;
    DB.clientes = DB.clientes.filter(x => x.id !== id);
    guardar(); cerrarModal(); render();
    toast('Clienta eliminada');
  }

  /* =========================================================
     PRODUCTOS
     ========================================================= */
  function renderProductos(el) {
    const cats = [...new Set(DB.productos.map(p => p.categoria).filter(Boolean))].sort();
    el.innerHTML = `
      <div class="toolbar">
        <div class="search">${ICON.search}<input type="search" id="qProductos" placeholder="Buscar producto, SKU o ID Dropi…" value="${esc(UI.productos.q)}"></div>
        <select id="catProductos" style="width:auto">${opciones([['todas', 'Todas las categorías'], ...cats.map(c => [c, c])], UI.productos.cat)}</select>
        <span class="spacer"></span>
        <button class="btn btn-primary" data-action="nuevo-producto">${ICON.plus} Nuevo producto</button>
      </div>
      <div id="productosLista"></div>`;
    $('#qProductos').addEventListener('input', e => { UI.productos.q = e.target.value; pintarProductos(); });
    $('#catProductos').addEventListener('change', e => { UI.productos.cat = e.target.value; pintarProductos(); });
    pintarProductos();
  }

  function vendidosProducto(id) {
    let u = 0;
    DB.pedidos.filter(p => VENDIDOS.includes(p.estado)).forEach(p => p.items.forEach(i => { if (i.productoId === id) u += num(i.cantidad); }));
    return u;
  }

  function pintarProductos() {
    const cont = $('#productosLista');
    if (!cont) return;
    if (!DB.productos.length) {
      cont.innerHTML = vacioHTML('tag', 'Agrega tus productos con su precio de venta y costo Dropi. Se cargarán solos al crear pedidos.', `<button class="btn btn-primary" data-action="nuevo-producto">${ICON.plus} Agregar producto</button>`);
      return;
    }
    const q = normaliza(UI.productos.q);
    const lista = DB.productos.filter(p =>
      (UI.productos.cat === 'todas' || p.categoria === UI.productos.cat) &&
      (!q || normaliza([p.nombre, p.sku, p.idDropi, p.categoria].join(' ')).includes(q))
    ).sort((a, b) => (b.activo !== false) - (a.activo !== false) || a.nombre.localeCompare(b.nombre));
    if (!lista.length) { cont.innerHTML = vacioHTML('search', 'No hay productos que coincidan.'); return; }
    cont.innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th></th><th>Producto</th><th>Categoría</th><th>SKU / ID Dropi</th><th class="num">Precio venta</th><th class="num">Costo</th><th class="num">Ganancia unit.</th><th class="num">Margen</th><th class="num">Vendidos</th><th></th></tr></thead>
      <tbody>${lista.map(p => {
        const g = num(p.precio) - num(p.costo) - num(p.costoEnvio);
        const m = num(p.precio) ? (g / num(p.precio)) * 100 : 0;
        return `<tr class="clickable" data-action="editar-producto" data-id="${p.id}" style="${p.activo === false ? 'opacity:.5' : ''}">
          <td style="width:58px">${p.imagen ? `<img class="thumb" src="${esc(p.imagen)}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'thumb',textContent:'${esc(p.nombre[0] || 'V')}'}))">` : `<div class="thumb">${esc((p.nombre[0] || 'V').toUpperCase())}</div>`}</td>
          <td><div class="cell-main">${esc(p.nombre)}</div>${p.activo === false ? '<span class="tag">Inactivo</span>' : ''}</td>
          <td>${p.categoria ? `<span class="tag rosa">${esc(p.categoria)}</span>` : '<span class="muted">—</span>'}</td>
          <td><div class="mono small">${esc(p.sku || '—')}</div>${p.idDropi ? `<div class="cell-sub mono">Dropi: ${esc(p.idDropi)}</div>` : ''}</td>
          <td class="num cell-main">${clp(p.precio)}</td>
          <td class="num">${clp(p.costo)}${num(p.costoEnvio) ? `<div class="cell-sub">+ envío ${clp(p.costoEnvio)}</div>` : ''}</td>
          <td class="num ${g < 0 ? 'neg' : 'pos'}">${clp(g)}</td>
          <td class="num">${m.toFixed(0)}%</td>
          <td class="num">${vendidosProducto(p.id)}</td>
          <td><div class="acciones">
            ${p.link ? `<a class="icon-btn" title="Ver en proveedor" href="${esc(p.link)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${ICON.eye}</a>` : ''}
            <button class="icon-btn" title="Editar" data-action="editar-producto" data-id="${p.id}">${ICON.edit}</button>
            <button class="icon-btn danger" title="Eliminar" data-action="eliminar-producto" data-id="${p.id}">${ICON.trash}</button>
          </div></td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>
    <p class="muted small" style="margin-top:10px">${lista.length} producto(s) · La ganancia unitaria descuenta el costo y el envío de referencia.</p>`;
  }

  function formProducto(id) {
    const ed = id ? producto(id) : null;
    const p = ed || { nombre: '', categoria: '', sku: '', idDropi: '', precio: '', costo: '', costoEnvio: '', imagen: '', link: '', activo: true, notas: '' };
    const cats = [...new Set(DB.productos.map(x => x.categoria).filter(Boolean))];
    abrirModal({
      titulo: ed ? 'Editar producto' : 'Nuevo producto',
      cuerpo: `<form id="fProducto" class="form-grid">
        <div class="field full"><label>Nombre del producto <span class="req">*</span></label><input type="text" name="nombre" required value="${esc(p.nombre)}"></div>
        <div class="field"><label>Categoría</label><input type="text" name="categoria" list="dlCats" value="${esc(p.categoria)}" placeholder="Skincare, Maquillaje…"><datalist id="dlCats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
        <div class="field"><label>SKU interno</label><input type="text" name="sku" value="${esc(p.sku)}"></div>
        <div class="field"><label>Precio de venta (CLP) <span class="req">*</span></label><input type="number" min="0" step="1" name="precio" required value="${esc(p.precio)}"></div>
        <div class="field"><label>Costo Dropi (CLP) <span class="req">*</span></label><input type="number" min="0" step="1" name="costo" required value="${esc(p.costo)}"></div>
        <div class="field"><label>Costo de envío de referencia</label><input type="number" min="0" step="1" name="costoEnvio" value="${esc(p.costoEnvio)}"><span class="hint">Se sugiere al crear un pedido.</span></div>
        <div class="field"><label>ID producto en Dropi</label><input type="text" name="idDropi" value="${esc(p.idDropi)}"></div>
        <div class="field"><label>URL de imagen</label><input type="url" name="imagen" value="${esc(p.imagen)}" placeholder="https://…"></div>
        <div class="field"><label>Link del proveedor</label><input type="url" name="link" value="${esc(p.link)}" placeholder="https://…"></div>
        <div class="field full"><label>Notas</label><textarea name="notas">${esc(p.notas)}</textarea></div>
        <div class="field full"><label class="check-row"><input type="checkbox" name="activo" ${p.activo !== false ? 'checked' : ''}> Producto activo (aparece al crear pedidos)</label></div>
        <div class="field full"><div class="resumen" id="resumenProd" style="margin-top:0;grid-template-columns:repeat(3,1fr)"></div></div>
      </form>`,
      pie: `${ed ? `<button class="btn btn-ghost btn-sm left" data-action="eliminar-producto" data-id="${ed.id}">${ICON.trash} Eliminar</button>` : ''}
        <button class="btn btn-ghost" data-close>Cancelar</button><button class="btn btn-primary" type="submit" form="fProducto">${ed ? 'Guardar cambios' : 'Crear producto'}</button>`,
      alMontar: b => {
        const form = $('#fProducto', b);
        const upd = () => {
          const pr = num(form.elements.precio.value), co = num(form.elements.costo.value), en = num(form.elements.costoEnvio.value);
          const g = pr - co - en;
          $('#resumenProd', b).innerHTML = `<div><span>Precio</span><b>${clp(pr)}</b></div><div><span>Costos</span><b>${clp(co + en)}</b></div>
            <div class="rosa"><span>Ganancia · margen</span><b>${clp(g)} · ${pr ? Math.round(g / pr * 100) : 0}%</b></div>`;
        };
        form.addEventListener('input', upd); upd();
        form.addEventListener('submit', e => {
          e.preventDefault();
          const f = form.elements;
          const data = {
            nombre: f.nombre.value.trim(), categoria: f.categoria.value.trim(), sku: f.sku.value.trim(),
            precio: Math.round(num(f.precio.value)), costo: Math.round(num(f.costo.value)), costoEnvio: Math.round(num(f.costoEnvio.value)),
            idDropi: f.idDropi.value.trim(), imagen: f.imagen.value.trim(), link: f.link.value.trim(),
            notas: f.notas.value.trim(), activo: f.activo.checked
          };
          if (!data.nombre) { toast('El nombre es obligatorio.', 'error'); return; }
          if (ed) Object.assign(ed, data);
          else DB.productos.push({ id: uid(), ...data, creado: ahoraISO() });
          guardar(); cerrarModal(); render();
          toast(ed ? 'Producto actualizado' : 'Producto creado ✨');
        });
      }
    });
  }

  async function eliminarProducto(id) {
    const p = producto(id);
    if (!p) return;
    if (!await confirmar(`¿Eliminar "${p.nombre}"? Los pedidos anteriores conservarán el nombre y precio. Si solo quieres ocultarlo, desactívalo.`, { ok: 'Eliminar', peligro: true })) return;
    DB.productos = DB.productos.filter(x => x.id !== id);
    guardar(); cerrarModal(); render();
    toast('Producto eliminado');
  }

  /* =========================================================
     TAREAS
     ========================================================= */
  function renderTareas(el) {
    const h = hoy();
    const filtros = {
      pendientes: t => !t.hecha,
      hoy: t => !t.hecha && t.fecha === h,
      vencidas: t => !t.hecha && t.fecha && t.fecha < h,
      proximas: t => !t.hecha && t.fecha && t.fecha > h,
      hechas: t => t.hecha,
      todas: () => true
    };
    const nombres = { pendientes: 'Pendientes', hoy: 'Hoy', vencidas: 'Vencidas', proximas: 'Próximas', hechas: 'Completadas', todas: 'Todas' };
    const prio = { alta: 0, media: 1, baja: 2 };
    const lista = DB.tareas.filter(filtros[UI.tareas.filtro]).sort((a, b) =>
      (a.hecha - b.hecha) || (a.fecha || '9999').localeCompare(b.fecha || '9999') || (prio[a.prioridad] ?? 1) - (prio[b.prioridad] ?? 1));

    el.innerHTML = `
      <div class="toolbar">
        <div class="chips" style="margin:0">${Object.keys(filtros).map(k => `<button class="chip ${UI.tareas.filtro === k ? 'active' : ''}" data-action="filtro-tareas" data-f="${k}">${nombres[k]}<span class="n">${DB.tareas.filter(filtros[k]).length}</span></button>`).join('')}</div>
        <span class="spacer"></span>
        <button class="btn btn-primary" data-action="nueva-tarea">${ICON.plus} Nueva tarea</button>
      </div>
      ${lista.length ? `<div class="tasks">${lista.map(t => {
        const ped = t.pedidoId ? pedido(t.pedidoId) : null;
        const d = t.fecha && !t.hecha ? diasHasta(t.fecha) : null;
        return `<div class="task p-${t.prioridad || 'media'} ${t.hecha ? 'hecha' : ''}">
          <input type="checkbox" data-tarea-hecha="${t.id}" ${t.hecha ? 'checked' : ''}>
          <div class="task-body">
            <div class="task-title">${esc(t.titulo)}</div>
            ${t.descripcion ? `<div class="task-desc">${esc(t.descripcion)}</div>` : ''}
            <div class="task-meta">
              ${t.fecha ? `<span class="tag">${fmtFecha(t.fecha)}${t.hora ? ' · ' + esc(t.hora) : ''}</span>` : '<span class="tag">Sin fecha</span>'}
              ${d !== null ? tagDias(d) : ''}
              <span class="tag ${t.prioridad === 'alta' ? 'rosa' : t.prioridad === 'media' ? 'negro' : ''}">Prioridad ${esc(t.prioridad || 'media')}</span>
              ${ped ? `<a href="#" data-action="ver-pedido" data-id="${ped.id}" class="small">${ICON.bag.replace('<svg', '<svg style="width:13px;height:13px;vertical-align:-2px"')} ${ped.numero} · ${esc(nombreCliente(ped))}</a>` : ''}
            </div>
          </div>
          <div class="acciones">
            <button class="icon-btn" title="Editar" data-action="editar-tarea" data-id="${t.id}">${ICON.edit}</button>
            <button class="icon-btn danger" title="Eliminar" data-action="eliminar-tarea" data-id="${t.id}">${ICON.trash}</button>
          </div>
        </div>`;
      }).join('')}</div>` : vacioHTML('check', UI.tareas.filtro === 'pendientes' ? '¡No tienes tareas pendientes! 💕' : 'No hay tareas en esta vista.', `<button class="btn btn-primary" data-action="nueva-tarea">${ICON.plus} Nueva tarea</button>`)}`;
  }

  function formTarea(id, preset = {}) {
    const ed = id ? tarea(id) : null;
    const t = ed || { titulo: '', descripcion: '', fecha: preset.fecha || hoy(), hora: '', prioridad: 'media', pedidoId: preset.pedidoId || '' };
    const peds = DB.pedidos.filter(p => EN_CURSO.includes(p.estado) || p.id === t.pedidoId)
      .sort((a, b) => (b.numero || '').localeCompare(a.numero || ''));
    abrirModal({
      titulo: ed ? 'Editar tarea' : 'Nueva tarea',
      cuerpo: `<form id="fTarea" class="form-grid">
        <div class="field full"><label>Tarea <span class="req">*</span></label><input type="text" name="titulo" required value="${esc(t.titulo)}" placeholder="Ej: Hacer pedido en Dropi de Camila"></div>
        <div class="field full"><label>Descripción</label><textarea name="descripcion">${esc(t.descripcion)}</textarea></div>
        <div class="field"><label>Fecha</label><input type="date" name="fecha" value="${esc(t.fecha || '')}"></div>
        <div class="field"><label>Hora</label><input type="time" name="hora" value="${esc(t.hora || '')}"></div>
        <div class="field"><label>Prioridad</label><select name="prioridad">${opciones([['alta', 'Alta'], ['media', 'Media'], ['baja', 'Baja']], t.prioridad)}</select></div>
        <div class="field"><label>Pedido relacionado</label><select name="pedidoId">${opciones(peds.map(p => [p.id, `${p.numero} · ${nombreCliente(p)}`]), t.pedidoId, 'Ninguno')}</select></div>
      </form>`,
      pie: `${ed ? `<button class="btn btn-ghost btn-sm left" data-action="eliminar-tarea" data-id="${ed.id}">${ICON.trash} Eliminar</button>` : ''}
        <button class="btn btn-ghost" data-close>Cancelar</button><button class="btn btn-primary" type="submit" form="fTarea">${ed ? 'Guardar' : 'Crear tarea'}</button>`,
      alMontar: b => $('#fTarea', b).addEventListener('submit', e => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.target));
        Object.keys(f).forEach(k => f[k] = String(f[k]).trim());
        if (!f.titulo) { toast('Escribe la tarea.', 'error'); return; }
        if (ed) Object.assign(ed, f);
        else DB.tareas.push({ id: uid(), ...f, hecha: false, creado: ahoraISO() });
        guardar(); cerrarModal(); render();
        toast(ed ? 'Tarea actualizada' : 'Tarea creada');
      })
    });
  }

  async function eliminarTarea(id) {
    const t = tarea(id);
    if (!t) return;
    if (!await confirmar(`¿Eliminar la tarea "${t.titulo}"?`, { ok: 'Eliminar', peligro: true })) return;
    DB.tareas = DB.tareas.filter(x => x.id !== id);
    guardar(); cerrarModal(); render();
    toast('Tarea eliminada');
  }

  /* =========================================================
     CALENDARIO
     ========================================================= */
  function eventosDelDia(iso) {
    const peds = DB.pedidos.filter(p => p.fechaEntregaDeseada === iso && !['cancelado', 'devuelto'].includes(p.estado));
    const ts = DB.tareas.filter(t => t.fecha === iso);
    return { peds, ts };
  }

  function renderCalendario(el) {
    const { y, m } = UI.cal;
    const primero = new Date(y, m, 1);
    const offset = (primero.getDay() + 6) % 7; // semana parte en lunes
    const inicio = new Date(y, m, 1 - offset);
    const h = hoy();
    let celdas = '';
    for (let i = 0; i < 42; i++) {
      const d = new Date(inicio); d.setDate(inicio.getDate() + i);
      if (i >= 35 && d.getMonth() !== m) break;
      const iso = isoDe(d);
      const { peds, ts } = eventosDelDia(iso);
      const evs = [
        ...peds.map(p => `<div class="ev ${ESTADOS[p.estado].cls}" data-action="ver-pedido" data-id="${p.id}" title="${esc(p.numero + ' · ' + nombreCliente(p) + ' · ' + ESTADOS[p.estado].label)}">🎁 ${esc(nombreCliente(p).split(' ')[0])} · ${p.numero}</div>`),
        ...ts.map(t => `<div class="ev tarea ${t.hecha ? 'hecha' : ''}" data-action="editar-tarea" data-id="${t.id}" title="${esc(t.titulo)}">${t.hora ? esc(t.hora) + ' ' : '✓ '}${esc(t.titulo)}</div>`)
      ];
      celdas += `<div class="cal-day ${d.getMonth() !== m ? 'otro' : ''} ${iso === h ? 'hoy' : ''}" data-action="cal-dia" data-d="${iso}">
        <span class="cal-num">${d.getDate()}</span>
        ${evs.slice(0, 3).join('')}
        ${evs.length > 3 ? `<span class="ev-more">+${evs.length - 3} más</span>` : ''}
      </div>`;
    }
    const r = { ini: isoDe(new Date(y, m, 1)), fin: isoDe(new Date(y, m + 1, 0)) };
    const delMes = DB.pedidos.filter(p => enRango(p.fechaEntregaDeseada, r) && !['cancelado', 'devuelto'].includes(p.estado))
      .sort((a, b) => a.fechaEntregaDeseada.localeCompare(b.fechaEntregaDeseada));

    el.innerHTML = `
      <div class="cal-head">
        <button class="icon-btn" data-action="cal-prev" title="Mes anterior">${ICON.left}</button>
        <h2>${MESES[m]} ${y}</h2>
        <button class="icon-btn" data-action="cal-next" title="Mes siguiente">${ICON.right}</button>
        <button class="btn btn-ghost btn-sm" data-action="cal-hoy">Hoy</button>
        <span style="flex:1"></span>
        <button class="btn btn-ghost btn-sm" data-action="nueva-tarea">${ICON.plus} Tarea</button>
        <button class="btn btn-primary btn-sm" data-action="nuevo-pedido">${ICON.plus} Pedido</button>
      </div>
      <div class="cal-grid">
        ${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => `<div class="cal-dow">${d}</div>`).join('')}
        ${celdas}
      </div>
      <div class="cal-legend">
        ${['reservado', 'confirmado', 'enviado', 'entregado'].map(k => `<span><i class="${ESTADOS[k].cls}" style="background:currentColor"></i>${ESTADOS[k].label}</span>`).join('')}
        <span><i style="background:var(--negro)"></i>Tarea</span>
        <span class="muted">· 🎁 = fecha de entrega deseada por la clienta</span>
      </div>
      <div class="card" style="margin-top:22px">
        <div class="card-head"><h3>Entregas agendadas en ${MESES[m]}</h3><span class="tag rosa">${delMes.length}</span></div>
        ${delMes.length ? `<div class="list">${delMes.map(p => {
          const d = fechaDe(p.fechaEntregaDeseada);
          return `<div class="list-item clickable" data-action="ver-pedido" data-id="${p.id}">
            <div class="date-pill"><b>${d.getDate()}</b><span>${MESES_C[d.getMonth()]}</span></div>
            <div class="grow"><div class="t">${esc(nombreCliente(p))}</div><div class="s">${p.numero} · ${p.items.map(i => esc(i.nombre)).join(', ')}</div></div>
            ${badge(p.estado)} ${EN_CURSO.includes(p.estado) ? tagDias(diasHasta(p.fechaEntregaDeseada)) : ''}
          </div>`;
        }).join('')}</div>` : '<p class="muted">No hay entregas agendadas este mes.</p>'}
      </div>`;
  }

  function verDia(iso) {
    const { peds, ts } = eventosDelDia(iso);
    const d = fechaDe(iso);
    abrirModal({
      titulo: `${DIAS[d.getDay()][0].toUpperCase() + DIAS[d.getDay()].slice(1)} ${fmtFechaLarga(iso)}`,
      cuerpo: `
        <div class="section-title">Entregas deseadas</div>
        ${peds.length ? `<div class="list">${peds.map(p => `<div class="list-item clickable" data-action="ver-pedido" data-id="${p.id}">
          <div class="grow"><div class="t">${esc(nombreCliente(p))}</div><div class="s">${p.numero} · ${clp(calc(p).total)}</div></div>${badge(p.estado)}</div>`).join('')}</div>`
          : '<p class="muted">Ninguna entrega para este día.</p>'}
        <div class="section-title">Tareas</div>
        ${ts.length ? `<div class="list">${ts.map(t => `<div class="list-item">
          <input type="checkbox" data-tarea-hecha="${t.id}" ${t.hecha ? 'checked' : ''}>
          <div class="grow clickable" data-action="editar-tarea" data-id="${t.id}" style="cursor:pointer"><div class="t" style="${t.hecha ? 'text-decoration:line-through' : ''}">${esc(t.titulo)}</div><div class="s">${esc(t.hora || 'Sin hora')} · prioridad ${esc(t.prioridad || 'media')}</div></div></div>`).join('')}</div>`
          : '<p class="muted">Sin tareas para este día.</p>'}`,
      pie: `<button class="btn btn-ghost btn-sm" data-close>Cerrar</button>
        <button class="btn btn-ghost btn-sm" data-action="nueva-tarea" data-fecha="${iso}">${ICON.plus} Tarea este día</button>
        <button class="btn btn-primary btn-sm" data-action="nuevo-pedido" data-fecha="${iso}">${ICON.plus} Pedido para este día</button>`
    });
  }

  /* =========================================================
     GASTOS
     ========================================================= */
  function renderGastos(el) {
    const r = rangoPeriodo(UI.gastos.periodo);
    const cats = [...new Set([...CATEGORIAS_GASTO, ...DB.gastos.map(g => g.categoria).filter(Boolean)])];
    const todas = ocurrenciasGastos(r);
    const lista = todas.filter(o => UI.gastos.cat === 'todas' || o.g.categoria === UI.gastos.cat);
    const total = sum(todas, o => o.monto);
    const ganReal = gananciaRealEnRango(r);
    const neta = ganReal - total;
    const porCat = {};
    todas.forEach(o => { const c = o.g.categoria || 'Otros'; porCat[c] = (porCat[c] || 0) + o.monto; });
    const catList = Object.entries(porCat).sort((a, b) => b[1] - a[1]);
    const maxCat = Math.max(1, ...catList.map(c => c[1]));
    const recurrentes = DB.gastos.filter(g => g.tipo === 'mensual')
      .sort((a, b) => gastoActivo(b) - gastoActivo(a) || num(b.monto) - num(a.monto));

    el.innerHTML = `
      <div class="toolbar">
        <div class="chips" style="margin:0">
          ${[['mes', 'Este mes'], ['mesAnt', 'Mes anterior'], ['30', 'Últimos 30 días'], ['anio', 'Este año'], ['todo', 'Todo']]
            .map(([k, t]) => `<button class="chip ${UI.gastos.periodo === k ? 'active' : ''}" data-action="periodo-gastos" data-p="${k}">${t}</button>`).join('')}
        </div>
        <span class="spacer"></span>
        <button class="btn btn-primary" data-action="nuevo-gasto">${ICON.plus} Nuevo gasto</button>
      </div>

      <div class="kpis">
        <div class="kpi dark"><div class="kpi-label">Gastos del período</div><div class="kpi-value">${clp(total)}</div><div class="kpi-foot"><b>${todas.length}</b> movimientos</div></div>
        <div class="kpi rosa"><div class="kpi-label">Fijos mensuales</div><div class="kpi-value">${clp(fijosMensuales())}</div><div class="kpi-foot"><b>${DB.gastos.filter(gastoActivo).length}</b> suscripciones activas</div></div>
        <div class="kpi"><div class="kpi-label">Ganancia real</div><div class="kpi-value">${clp(ganReal)}</div><div class="kpi-foot">de pedidos entregados en el período</div></div>
        <div class="kpi ${neta < 0 ? '' : 'rosa'}"><div class="kpi-label">Ganancia neta</div><div class="kpi-value ${neta < 0 ? 'neg' : ''}">${clp(neta)}</div><div class="kpi-foot">ganancia real − gastos</div></div>
      </div>

      <div class="grid grid-3">
        <div class="span-2">
          <div class="toolbar" style="margin-bottom:12px">
            <select id="catGastos" style="width:auto">${opciones([['todas', 'Todas las categorías'], ...cats.map(c => [c, c])], UI.gastos.cat)}</select>
            <span class="muted small">${lista.length} gasto(s) · ${clp(sum(lista, o => o.monto))}</span>
          </div>
          ${lista.length ? `<div class="table-wrap"><table>
            <thead><tr><th>Fecha</th><th>Concepto</th><th>Categoría</th><th>Tipo</th><th class="num">Monto</th><th></th></tr></thead>
            <tbody>${lista.map(o => `
              <tr class="clickable" data-action="editar-gasto" data-id="${o.g.id}">
                <td style="white-space:nowrap">${fmtFecha(o.fecha)}</td>
                <td><div class="cell-main">${esc(o.g.concepto)}</div>${o.g.notas ? `<div class="cell-sub">${esc(o.g.notas.slice(0, 60))}</div>` : ''}</td>
                <td><span class="tag rosa">${esc(o.g.categoria || 'Otros')}</span></td>
                <td>${o.g.tipo === 'mensual' ? '<span class="tag negro">Mensual</span>' : '<span class="tag">Puntual</span>'}</td>
                <td class="num cell-main">${clp(o.monto)}</td>
                <td><div class="acciones">
                  <button class="icon-btn" title="Editar" data-action="editar-gasto" data-id="${o.g.id}">${ICON.edit}</button>
                  <button class="icon-btn danger" title="Eliminar" data-action="eliminar-gasto" data-id="${o.g.id}">${ICON.trash}</button>
                </div></td>
              </tr>`).join('')}</tbody>
          </table></div>` : vacioHTML('card', 'No hay gastos registrados en este período.', `<button class="btn btn-primary" data-action="nuevo-gasto">${ICON.plus} Registrar gasto</button>`)}
        </div>

        <div>
          <div class="card">
            <div class="card-head"><h3>Por categoría</h3><span class="muted small">período</span></div>
            ${catList.length ? `<div class="bars">${catList.map(([c, v]) => `
              <div class="bar-row" style="grid-template-columns:1fr 80px">
                <div><div class="small" style="margin-bottom:5px">${esc(c)}</div><div class="bar-track"><div class="bar-fill" style="width:${(v / maxCat) * 100}%;background:var(--rosa)"></div></div></div>
                <b style="text-align:right">${clp(v)}</b>
              </div>`).join('')}</div>` : '<p class="muted">Sin gastos en el período.</p>'}
          </div>

          <div class="card" style="margin-top:20px">
            <div class="card-head"><h3>Gastos fijos mensuales</h3><span class="tag rosa">${clp(fijosMensuales())}/mes</span></div>
            ${recurrentes.length ? `<div class="list">${recurrentes.map(g => `
              <div class="list-item clickable" data-action="editar-gasto" data-id="${g.id}" style="${gastoActivo(g) ? '' : 'opacity:.5'}">
                <div class="grow"><div class="t">${esc(g.concepto)}</div>
                  <div class="s">${gastoActivo(g) ? `Se cobra el día ${fechaDe(g.fecha)?.getDate() || '—'} de cada mes` : `Terminado el ${fmtFecha(g.fechaFin)}`}</div></div>
                <b>${clp(g.monto)}</b>
              </div>`).join('')}</div>` : '<p class="muted small">Agrega aquí el plan del número, Shopify y otras suscripciones. Se suman solos cada mes.</p>'}
          </div>
        </div>
      </div>`;
    $('#catGastos')?.addEventListener('change', e => { UI.gastos.cat = e.target.value; render(); });
  }

  function formGasto(id) {
    const ed = id ? gasto(id) : null;
    const g = ed || { concepto: '', monto: '', categoria: '', tipo: 'puntual', fecha: hoy(), fechaFin: '', metodoPago: '', notas: '' };
    const cats = [...new Set([...CATEGORIAS_GASTO, ...DB.gastos.map(x => x.categoria).filter(Boolean)])];
    abrirModal({
      titulo: ed ? 'Editar gasto' : 'Nuevo gasto',
      cuerpo: `<form id="fGasto" class="form-grid">
        <div class="field full"><label>Concepto <span class="req">*</span></label><input type="text" name="concepto" required value="${esc(g.concepto)}" placeholder="Ej: Plan del número, Shopify Basic, Campaña Meta Ads…"></div>
        <div class="field"><label>Monto (CLP) <span class="req">*</span></label><input type="number" min="0" step="1" name="monto" required value="${esc(g.monto)}"></div>
        <div class="field"><label>Categoría</label><input type="text" name="categoria" list="dlCatGastos" value="${esc(g.categoria)}" placeholder="Elige o escribe una"><datalist id="dlCatGastos">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
        <div class="field"><label>Tipo</label><select name="tipo" id="selTipoGasto">${opciones([['puntual', 'Puntual (una sola vez)'], ['mensual', 'Mensual (se repite cada mes)']], g.tipo)}</select></div>
        <div class="field"><label id="lblFechaGasto">${g.tipo === 'mensual' ? 'Primer cobro' : 'Fecha'}</label><input type="date" name="fecha" required value="${esc(g.fecha)}"></div>
        <div class="field" id="fieldFin" ${g.tipo === 'mensual' ? '' : 'hidden'}><label>Fecha de término (opcional)</label><input type="date" name="fechaFin" value="${esc(g.fechaFin || '')}"><span class="hint">Déjala vacía mientras sigas pagándolo.</span></div>
        <div class="field"><label>Medio de pago</label><input type="text" name="metodoPago" value="${esc(g.metodoPago || '')}" placeholder="Tarjeta, transferencia…"></div>
        <div class="field full"><label>Notas</label><textarea name="notas">${esc(g.notas || '')}</textarea></div>
      </form>`,
      pie: `${ed ? `<button class="btn btn-ghost btn-sm left" data-action="eliminar-gasto" data-id="${ed.id}">${ICON.trash} Eliminar</button>` : ''}
        ${ed && gastoActivo(ed) ? `<button class="btn btn-ghost btn-sm" data-action="terminar-gasto" data-id="${ed.id}">Terminar suscripción hoy</button>` : ''}
        <button class="btn btn-ghost" data-close>Cancelar</button><button class="btn btn-primary" type="submit" form="fGasto">${ed ? 'Guardar' : 'Registrar gasto'}</button>`,
      alMontar: b => {
        const form = $('#fGasto', b);
        $('#selTipoGasto', b).addEventListener('change', e => {
          const m = e.target.value === 'mensual';
          $('#fieldFin', b).hidden = !m;
          $('#lblFechaGasto', b).textContent = m ? 'Primer cobro' : 'Fecha';
        });
        form.addEventListener('submit', e => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(form));
          Object.keys(f).forEach(k => f[k] = String(f[k] ?? '').trim());
          if (!f.concepto) { toast('Escribe el concepto del gasto.', 'error'); return; }
          f.monto = Math.round(num(f.monto));
          if (!f.categoria) f.categoria = 'Otros';
          if (f.tipo !== 'mensual') f.fechaFin = '';
          if (f.fechaFin && f.fechaFin < f.fecha) { toast('La fecha de término no puede ser antes del primer cobro.', 'error'); return; }
          if (ed) Object.assign(ed, f);
          else DB.gastos.push({ id: uid(), ...f, creado: ahoraISO() });
          guardar(); cerrarModal(); render();
          toast(ed ? 'Gasto actualizado' : 'Gasto registrado');
        });
      }
    });
  }

  async function eliminarGasto(id) {
    const g = gasto(id);
    if (!g) return;
    const extra = g.tipo === 'mensual' ? ' Se borrarán todos sus cobros mensuales. Si ya no lo pagas, mejor usa "Terminar suscripción" para conservar el historial.' : '';
    if (!await confirmar(`¿Eliminar el gasto "${g.concepto}"?${extra}`, { ok: 'Eliminar', peligro: true })) return;
    DB.gastos = DB.gastos.filter(x => x.id !== id);
    guardar(); cerrarModal(); render();
    toast('Gasto eliminado');
  }

  function terminarGasto(id) {
    const g = gasto(id);
    if (!g) return;
    g.fechaFin = hoy();
    guardar(); cerrarModal(); render();
    toast(`"${g.concepto}" terminado. Ya no se sumará en los próximos meses.`);
  }

  /* =========================================================
     AJUSTES Y RESPALDO
     ========================================================= */
  function renderAjustes(el) {
    const cfg = DB.config;
    const tam = new Blob([localStorage.getItem(STORAGE_KEY) || '']).size;
    el.innerHTML = `
      <div class="grid grid-2">
        <div class="card">
          <div class="card-head"><h3>Datos de la tienda</h3></div>
          <p class="muted small" style="margin-bottom:14px">Aparecen en el comprobante PDF y en los mensajes de WhatsApp.</p>
          <form id="fConfig" class="form-grid">
            <div class="field full"><label>Nombre de la tienda</label><input type="text" name="tienda" value="${esc(cfg.tienda)}"></div>
            <div class="field"><label>WhatsApp de la tienda</label><input type="tel" name="whatsapp" value="${esc(cfg.whatsapp)}" placeholder="+56 9 1234 5678"></div>
            <div class="field"><label>Instagram</label><input type="text" name="instagram" value="${esc(cfg.instagram)}" placeholder="@vittoriabeauty"></div>
            <div class="field full"><label>Email</label><input type="email" name="email" value="${esc(cfg.email)}"></div>
            <div class="field full"><label>Página web (pie del comprobante)</label><input type="text" name="web" value="${esc(cfg.web || '')}" placeholder="vittoriabeuty.cl"></div>
            <div class="field full"><label>Texto de pago para transferencias u otros medios</label><textarea name="textoPago" placeholder="Ej: Pago recibido por transferencia.">${esc(cfg.textoPago || '')}</textarea><span class="hint">En pagos contra entrega el comprobante usa siempre el texto estándar.</span></div>
            <div class="field full"><button class="btn btn-primary" type="submit">Guardar datos</button></div>
          </form>
        </div>
        <div>
          <div class="card">
            <div class="card-head"><h3>Respaldo de datos</h3></div>
            <p class="muted small" style="margin-bottom:16px;line-height:1.6">Tus datos se guardan en <b>este navegador</b>. Si borras el historial o cambias de computador, se pierden.
              Descarga un respaldo seguido y, para usar el sistema en otro equipo, impórtalo allá.</p>
            <dl class="info-list" style="margin-bottom:18px">
              <dt>Último respaldo</dt><dd>${cfg.ultimoRespaldo ? fmtFechaHora(cfg.ultimoRespaldo) : 'Nunca'}</dd>
              <dt>Registros</dt><dd>${DB.clientes.length} clientas · ${DB.productos.length} productos · ${DB.pedidos.length} pedidos · ${DB.tareas.length} tareas · ${DB.gastos.length} gastos</dd>
              <dt>Tamaño</dt><dd>${(tam / 1024).toFixed(1).replace('.', ',')} KB</dd>
            </dl>
            <div class="acciones" style="justify-content:flex-start;flex-wrap:wrap;gap:10px">
              <button class="btn btn-rosa" data-action="exportar">${ICON.download} Descargar respaldo (JSON)</button>
              <button class="btn btn-ghost" data-action="importar">${ICON.upload} Restaurar respaldo</button>
            </div>
          </div>
          <div class="card" style="margin-top:20px">
            <div class="card-head"><h3>Herramientas</h3></div>
            <div class="acciones" style="justify-content:flex-start;flex-wrap:wrap;gap:10px">
              <button class="btn btn-ghost" data-action="cargar-ejemplo">Cargar datos de ejemplo</button>
              <button class="btn btn-danger" data-action="borrar-todo">${ICON.trash} Borrar todos los datos</button>
            </div>
            <p class="muted small" style="margin-top:12px">Los datos de ejemplo reemplazan lo que tengas. Descarga un respaldo antes.</p>
          </div>
        </div>
      </div>`;
    $('#fConfig').addEventListener('submit', e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      Object.keys(f).forEach(k => DB.config[k] = String(f[k]).trim());
      if (!DB.config.tienda) DB.config.tienda = 'Vittoria Beauty';
      guardar();
      toast('Datos de la tienda guardados');
    });
  }

  function exportar() {
    DB.config.ultimoRespaldo = ahoraISO();
    guardar();
    const blob = new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `respaldo-vittoria-${hoy()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Respaldo descargado 💾');
    if (vistaActual === 'ajustes' || vistaActual === 'dashboard') render();
  }

  function importar(file) {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || typeof data !== 'object' || !['clientes', 'productos', 'pedidos'].some(k => Array.isArray(data[k]))) throw new Error('formato');
        const ok = await confirmar(`Este respaldo tiene ${data.clientes?.length || 0} clientas, ${data.productos?.length || 0} productos y ${data.pedidos?.length || 0} pedidos. Reemplazará todos los datos actuales. ¿Continuar?`, { ok: 'Restaurar', peligro: true });
        if (!ok) return;
        DB = normalizar(data);
        guardar(); render();
        toast('Respaldo restaurado correctamente ✨');
      } catch (e) {
        toast('El archivo no es un respaldo válido de Vittoria Beauty.', 'error');
      }
    };
    reader.readAsText(file);
  }

  async function borrarTodo() {
    if (!await confirmar('¿Borrar TODOS los datos (clientas, productos, pedidos y tareas)? Descarga un respaldo antes. Esta acción no se puede deshacer.', { ok: 'Sí, borrar todo', peligro: true })) return;
    const cfg = { ...DB.config };
    DB = nuevaDB();
    DB.config = { ...DB.config, ...cfg, ultimoRespaldo: null };
    guardar(); location.hash = '#dashboard'; render();
    toast('Datos borrados');
  }

  async function cargarEjemplo() {
    if ((DB.pedidos.length || DB.clientes.length || DB.productos.length) &&
      !await confirmar('Esto reemplazará tus datos actuales por datos de ejemplo. ¿Continuar?', { ok: 'Cargar ejemplo', peligro: true })) return;
    const d = nuevaDB();
    d.config = { ...d.config, ...DB.config };
    const off = n => { const x = new Date(); x.setDate(x.getDate() + n); return isoDe(x); };
    const P = (nombre, categoria, precio, costo, sku) => ({ id: uid(), nombre, categoria, precio, costo, costoEnvio: 3990, sku, idDropi: '', imagen: '', link: '', activo: true, notas: '', creado: ahoraISO() });
    d.productos = [
      P('Sérum Vitamina C 30ml', 'Skincare', 14990, 5200, 'VB-SER-01'),
      P('Rizador de pestañas térmico', 'Herramientas', 12990, 4300, 'VB-RIZ-02'),
      P('Set 12 brochas rose gold', 'Maquillaje', 19990, 7800, 'VB-BRO-03'),
      P('Rodillo facial de cuarzo rosa', 'Skincare', 11990, 3500, 'VB-ROD-04'),
      P('Crema hidratante ácido hialurónico', 'Skincare', 16990, 6100, 'VB-CRE-05'),
      P('Kit uñas press-on', 'Uñas', 9990, 2900, 'VB-UNA-06')
    ];
    const C = (nombre, telefono, comuna, region, direccion, dias) => ({ id: uid(), nombre, telefono, email: '', rut: '', comuna, region, direccion, notas: '', creado: off(-dias) + 'T12:00:00.000Z' });
    d.clientes = [
      C('Camila Rojas', '9 8765 4321', 'Providencia', 'Metropolitana', 'Av. Providencia 1234, depto 501', 150),
      C('Fernanda Muñoz', '9 5555 1234', 'Viña del Mar', 'Valparaíso', '1 Norte 456', 120),
      C('Valentina Soto', '9 4444 7788', 'Concepción', 'Biobío', "O'Higgins 789", 90),
      C('Javiera Pérez', '9 3333 2211', 'Maipú', 'Metropolitana', 'Pajaritos 2020', 60),
      C('Constanza Díaz', '9 2222 9988', 'Temuco', 'La Araucanía', 'Av. Alemania 300', 30),
      C('Antonia Fuentes', '9 7777 6655', 'La Serena', 'Coquimbo', 'Av. del Mar 1500', 10)
    ];
    const pr = d.productos, cl = d.clientes;
    const mk = (ci, items, estado, diasPedido, extra = {}) => {
      d.seq.pedido++;
      const p = {
        id: uid(), numero: 'VB-' + String(d.seq.pedido).padStart(4, '0'), clienteId: cl[ci].id, clienteNombre: cl[ci].nombre,
        items: items.map(([pi, cant]) => ({ productoId: pr[pi].id, nombre: pr[pi].nombre, cantidad: cant, precio: pr[pi].precio, costo: pr[pi].costo })),
        fechaPedido: off(-diasPedido), estado: null, envioCobrado: 0, descuento: 0, costoEnvio: 3990, otrosCostos: 0,
        metodoPago: 'Pago contra entrega', dropiRef: estado !== 'pendiente' ? 'DR-' + (48000 + d.seq.pedido * 37) : '',
        transportadora: '', tracking: '', notas: '', avisos: {}, avisosFecha: {}, historial: [], creado: ahoraISO(), ...extra
      };
      const camino = estado === 'cancelado' ? ['pendiente', 'cancelado']
        : FLUJO.slice(0, FLUJO.indexOf(estado) + 1).filter(s => s !== 'reservado' || extra.fechaEntregaDeseada);
      camino.forEach((s, i) => {
        const f = off(-diasPedido + i * 2 > 0 ? 0 : -diasPedido + i * 2);
        aplicarEstado(p, s, f);
        if (ESTADOS[s].aviso && (s !== estado || extra.avisado)) { p.avisos[s] = true; p.avisosFecha[s] = ahoraISO(); }
      });
      if (FLUJO.indexOf(estado) >= 3) { p.transportadora = 'Starken'; p.tracking = String(700000000 + d.seq.pedido * 1234); }
      if (estado === 'entregado') p.gananciaReal = Math.round(calc(p).gananciaEst - (d.seq.pedido % 3) * 500);
      d.pedidos.push(p);
    };
    mk(0, [[0, 1], [3, 1]], 'entregado', 140, { avisado: true });
    mk(1, [[2, 1]], 'entregado', 118, { avisado: true });
    mk(2, [[4, 2]], 'entregado', 95, { avisado: true });
    mk(0, [[1, 1]], 'entregado', 80, { avisado: true });
    mk(3, [[5, 2], [0, 1]], 'entregado', 62, { avisado: true });
    mk(1, [[0, 1]], 'cancelado', 50);
    mk(4, [[2, 1], [3, 1]], 'entregado', 35, { avisado: true });
    mk(2, [[1, 2]], 'entregado', 20);
    mk(5, [[4, 1]], 'entregado', 9, { avisado: true });
    mk(3, [[0, 2]], 'enviado', 4, { avisado: true });
    mk(0, [[2, 1]], 'enviado', 3);
    mk(4, [[3, 1], [5, 1]], 'confirmado', 2, { fechaEntregaDeseada: off(5) });
    mk(5, [[0, 1], [4, 1]], 'reservado', 1, { fechaEntregaDeseada: off(9), avisado: true, notas: 'Lo quiere para el cumpleaños de su mamá.' });
    mk(1, [[2, 1]], 'reservado', 0, { fechaEntregaDeseada: off(16) });
    mk(2, [[5, 3]], 'pendiente', 0, { notas: 'Esperando que confirme el color.' });

    d.tareas = [
      { id: uid(), titulo: 'Subir pedido de Antonia a Dropi', descripcion: 'Revisar stock antes de confirmar.', fecha: off(0), hora: '11:00', prioridad: 'alta', pedidoId: d.pedidos[12].id, hecha: false, creado: ahoraISO() },
      { id: uid(), titulo: 'Publicar historia de nuevos productos', descripcion: '', fecha: off(1), hora: '19:00', prioridad: 'media', pedidoId: '', hecha: false, creado: ahoraISO() },
      { id: uid(), titulo: 'Responder mensajes de WhatsApp pendientes', descripcion: '', fecha: off(-1), hora: '', prioridad: 'alta', pedidoId: '', hecha: false, creado: ahoraISO() },
      { id: uid(), titulo: 'Revisar pagos de Dropi de la semana', descripcion: 'Comparar con ganancias registradas.', fecha: off(4), hora: '', prioridad: 'baja', pedidoId: '', hecha: false, creado: ahoraISO() },
      { id: uid(), titulo: 'Pedir fotos de producto al proveedor', descripcion: '', fecha: off(-3), hora: '', prioridad: 'media', pedidoId: '', hecha: true, creado: ahoraISO() }
    ];
    const G = (concepto, categoria, monto, tipo, fecha, notas = '') => ({ id: uid(), concepto, categoria, monto, tipo, fecha, fechaFin: '', metodoPago: 'Tarjeta', notas, creado: ahoraISO() });
    d.gastos = [
      G('Plan del número WhatsApp Business', 'Plan del número / teléfono', 12990, 'mensual', off(-150)),
      G('Shopify Basic', 'Shopify / página web', 27500, 'mensual', off(-140)),
      G('Campaña Meta Ads · lanzamiento', 'Publicidad (Ads)', 45000, 'puntual', off(-120)),
      G('Campaña Meta Ads · Black Friday', 'Publicidad (Ads)', 60000, 'puntual', off(-20)),
      G('Campaña Meta Ads · Navidad', 'Publicidad (Ads)', 35000, 'puntual', off(-3)),
      G('Bolsas y tarjetas de agradecimiento', 'Packaging y regalos', 18900, 'puntual', off(-45)),
      G('Canva Pro', 'Apps y software', 5990, 'mensual', off(-100))
    ];
    DB = d;
    guardar(); location.hash = '#dashboard'; render();
    toast('Datos de ejemplo cargados ✨');
  }

  /* =========================================================
     NAVEGACIÓN Y EVENTOS
     ========================================================= */
  const VISTAS = {
    dashboard:  { titulo: 'Dashboard',  sub: 'Resumen de ventas, ganancias y pendientes', render: renderDashboard },
    pedidos:    { titulo: 'Pedidos',    sub: 'Registra y sigue cada pedido de WhatsApp',   render: renderPedidos },
    clientes:   { titulo: 'Clientas',   sub: 'Tu cartera de clientas',                     render: renderClientes },
    productos:  { titulo: 'Productos',  sub: 'Catálogo con precios y costos Dropi',        render: renderProductos },
    tareas:     { titulo: 'Tareas',     sub: 'Lo que tienes que hacer',                    render: renderTareas },
    calendario: { titulo: 'Calendario', sub: 'Entregas reservadas y tareas',               render: renderCalendario },
    gastos:     { titulo: 'Gastos',     sub: 'Plan del número, Shopify, Ads y todo lo que pagas', render: renderGastos },
    ajustes:    { titulo: 'Ajustes y respaldo', sub: 'Datos de la tienda y copias de seguridad', render: renderAjustes }
  };
  let vistaActual = 'dashboard';

  function navegar() {
    const v = location.hash.slice(1).split('?')[0];
    vistaActual = VISTAS[v] ? v : 'dashboard';
    $$('.nav a').forEach(a => a.classList.toggle('active', a.dataset.view === vistaActual));
    $('#viewTitle').textContent = VISTAS[vistaActual].titulo;
    $('#viewSubtitle').textContent = VISTAS[vistaActual].sub;
    document.body.classList.remove('nav-open');
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    const el = $('#view');
    VISTAS[vistaActual].render(el);
  }

  function actualizarChrome() {
    const enCurso = DB.pedidos.filter(p => EN_CURSO.includes(p.estado)).length;
    const h = hoy();
    const tareasUrg = DB.tareas.filter(t => !t.hecha && t.fecha && t.fecha <= h).length;
    $('#badgePedidos').textContent = enCurso || '';
    $('#badgeTareas').textContent = tareasUrg || '';
    const [n1, ...resto] = (DB.config.tienda || 'Vittoria Beauty').split(' ');
    $('#brandName').textContent = n1;
    $('.brand-sub').textContent = (resto.join(' ') || '').toUpperCase();
    $('#lastBackup').textContent = DB.config.ultimoRespaldo
      ? 'Último respaldo: ' + fmtFechaHora(DB.config.ultimoRespaldo)
      : 'Tus datos se guardan en este navegador. ¡Respalda seguido!';
    document.title = `${DB.config.tienda || 'Vittoria Beauty'} · Sistema de gestión`;
  }

  const ACCIONES = {
    'periodo': d => { UI.dash.periodo = d.p; render(); },
    'filtro-pedidos': d => { UI.pedidos.estado = d.e; render(); },
    'filtro-tareas': d => { UI.tareas.filtro = d.f; render(); },
    'nuevo-pedido': d => formPedido(null, { clienteId: d.cliente, fecha: d.fecha }),
    'ver-pedido': d => verPedido(d.id),
    'editar-pedido': d => formPedido(d.id),
    'eliminar-pedido': d => eliminarPedido(d.id),
    'estado': d => cambiarEstado(d.id, d.e),
    'pdf-pedido': d => { const p = pedido(d.id); if (p) { generarPDF(p); toast('Generando comprobante…'); } },
    'wa-pedido': d => { const p = pedido(d.id); if (p) abrirWA(cliente(p.clienteId)?.telefono, mensajeWA(p, d.e || p.estado)); },
    'copiar': d => { navigator.clipboard?.writeText(d.texto).then(() => toast('Copiado al portapapeles')); },
    'nuevo-cliente': () => formCliente(),
    'ver-cliente': d => verCliente(d.id),
    'editar-cliente': d => formCliente(d.id),
    'eliminar-cliente': d => eliminarCliente(d.id),
    'wa-cliente': d => abrirWA(cliente(d.id)?.telefono, `Hola ${(cliente(d.id)?.nombre || '').split(' ')[0]} 💕 `),
    'nuevo-producto': () => formProducto(),
    'editar-producto': d => formProducto(d.id),
    'eliminar-producto': d => eliminarProducto(d.id),
    'nueva-tarea': d => formTarea(null, { fecha: d.fecha }),
    'editar-tarea': d => formTarea(d.id),
    'eliminar-tarea': d => eliminarTarea(d.id),
    'cal-prev': () => { UI.cal.m--; if (UI.cal.m < 0) { UI.cal.m = 11; UI.cal.y--; } render(); },
    'cal-next': () => { UI.cal.m++; if (UI.cal.m > 11) { UI.cal.m = 0; UI.cal.y++; } render(); },
    'cal-hoy': () => { const n = new Date(); UI.cal = { y: n.getFullYear(), m: n.getMonth() }; render(); },
    'cal-dia': d => verDia(d.d),
    'periodo-gastos': d => { UI.gastos.periodo = d.p; render(); },
    'nuevo-gasto': () => formGasto(),
    'editar-gasto': d => formGasto(d.id),
    'eliminar-gasto': d => eliminarGasto(d.id),
    'terminar-gasto': d => terminarGasto(d.id),
    'exportar': () => exportar(),
    'importar': () => $('#importFile').click(),
    'cargar-ejemplo': () => cargarEjemplo(),
    'borrar-todo': () => borrarTodo()
  };

  document.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) { cerrarModal(); return; }
    const el = e.target.closest('[data-action]');
    if (!el) return;
    if (el.tagName === 'INPUT' || el.closest('label')) return;
    const fn = ACCIONES[el.dataset.action];
    if (fn) { e.preventDefault(); fn({ ...el.dataset }, el); }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-aviso]')) {
      const p = pedido(t.dataset.id);
      if (!p) return;
      marcarAviso(p, t.dataset.aviso, t.checked);
      guardar();
      toast(t.checked ? `Marcado: avisaste a ${nombreCliente(p).split(' ')[0]} ✓` : 'Aviso desmarcado');
      render();
      if (!$('#modal').hidden && $('#modalTitle').textContent === `Pedido ${p.numero}`) verPedido(p.id);
    } else if (t.matches('[data-tarea-hecha]')) {
      const tk = tarea(t.dataset.tareaHecha);
      if (!tk) return;
      tk.hecha = t.checked;
      tk.completada = t.checked ? ahoraISO() : null;
      guardar();
      toast(t.checked ? 'Tarea completada ✓' : 'Tarea reabierta');
      setTimeout(render, 150);
    }
  });

  $('#modal').addEventListener('mousedown', e => { if (e.target.id === 'modal') cerrarModal(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('#confirmBox').hidden) $('#confirmCancel').click();
    else if (!$('#modal').hidden) cerrarModal();
  });
  $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  $('#navOverlay').addEventListener('click', () => document.body.classList.remove('nav-open'));
  $('#importFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) importar(f); e.target.value = ''; });
  window.addEventListener('hashchange', navegar);

  // Si otra pestaña cambia los datos, se recargan aquí
  window.addEventListener('storage', e => { if (e.key === STORAGE_KEY) { DB = cargar(); actualizarChrome(); render(); } });

  // Inicio
  const ahora = new Date();
  $('#todayLabel').textContent = `${DIAS[ahora.getDay()]}, ${ahora.getDate()} de ${MESES[ahora.getMonth()]}`;
  actualizarChrome();
  navegar();
})();
