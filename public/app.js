'use strict';

/* Nexus Demo Shop — storefront + controlled-incident panel (vanilla JS, no build step). */

const RELAY_URL_KEY = 'nexus.relayUrl';
const RELAY_TOKEN_KEY = 'nexus.relayToken';

const SCENARIOS = {
  b1: {
    label: 'B1 · Cupón inexistente',
    body: { items: [{ sku: 'CAM-001', quantity: 1 }], couponCode: 'NOEXISTE', currency: 'COP' },
  },
  b2: {
    label: 'B2 · Cantidad decimal',
    body: { items: [{ sku: 'TAZ-002', quantity: '2,5' }], currency: 'COP' },
  },
  b3: {
    label: 'B3 · Moneda no soportada',
    body: { items: [{ sku: 'CAM-001', quantity: 1 }], currency: 'EUR' },
  },
};

const state = {
  products: [],
  cart: new Map(), // sku -> quantity (as typed)
};

const $ = (selector) => document.querySelector(selector);
const copFormatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

/** Tiny DOM helper: el('div', { class: 'x' }, child, 'text'). Text is always inserted as text (no HTML). */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child === undefined || child === null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

/* ------------------------------------------------------------------ relay settings */

function safeStorage(action, key, value) {
  try {
    if (action === 'get') return localStorage.getItem(key);
    if (action === 'set') localStorage.setItem(key, value);
    if (action === 'remove') localStorage.removeItem(key);
  } catch {
    /* storage unavailable (private mode) */
  }
  return null;
}

function initRelaySettings() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('nexus')) safeStorage('set', RELAY_URL_KEY, params.get('nexus').replace(/\/+$/, ''));
  if (params.get('nexusToken')) safeStorage('set', RELAY_TOKEN_KEY, params.get('nexusToken'));
  if (params.has('nexus') || params.has('nexusToken')) {
    params.delete('nexusToken');
    const query = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
  }

  $('#relay-url').value = safeStorage('get', RELAY_URL_KEY) || '';
  $('#relay-token').value = safeStorage('get', RELAY_TOKEN_KEY) || '';
  renderRelayStatus();

  $('#relay-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const url = $('#relay-url').value.trim().replace(/\/+$/, '');
    const token = $('#relay-token').value.trim();
    if (url) safeStorage('set', RELAY_URL_KEY, url);
    else safeStorage('remove', RELAY_URL_KEY);
    if (token) safeStorage('set', RELAY_TOKEN_KEY, token);
    else safeStorage('remove', RELAY_TOKEN_KEY);
    renderRelayStatus();
  });

  $('#relay-clear').addEventListener('click', () => {
    safeStorage('remove', RELAY_URL_KEY);
    safeStorage('remove', RELAY_TOKEN_KEY);
    $('#relay-url').value = '';
    $('#relay-token').value = '';
    renderRelayStatus();
  });
}

function relayConfig() {
  return { url: safeStorage('get', RELAY_URL_KEY), token: safeStorage('get', RELAY_TOKEN_KEY) };
}

function renderRelayStatus() {
  const { url } = relayConfig();
  $('#relay-status').textContent = url
    ? `Relay activo hacia ${url}`
    : 'Relay desactivado: la API reporta directamente a NEXUS.';
}

/** Browser fallback: forwards the incident report to NEXUS when the API could not deliver it. */
async function relayReport(report) {
  const { url, token } = relayConfig();
  if (!url || !report) return { attempted: false };
  try {
    const headers = { 'content-type': 'application/json', 'ngrok-skip-browser-warning': '1' };
    if (token) headers['x-nexus-ingest-token'] = token;
    const response = await fetch(`${url}/api/incidents`, {
      method: 'POST',
      headers,
      body: JSON.stringify(report),
      signal: AbortSignal.timeout(5000),
    });
    const body = await response.json().catch(() => null);
    return { attempted: true, ok: response.ok, status: response.status, body };
  } catch (error) {
    return { attempted: true, ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

/* ------------------------------------------------------------------ API */

async function postCheckout(body) {
  const started = performance.now();
  let response;
  try {
    response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (error) {
    return { status: 0, data: { error: `Sin conexión con la API: ${error.message}` }, ms: 0 };
  }
  const data = await response.json().catch(() => ({ error: `Respuesta no JSON (${response.status})` }));
  const result = { status: response.status, data, ms: Math.round(performance.now() - started) };
  if (response.status >= 500 && data && data.reported === false && data.report) {
    result.relay = await relayReport(data.report);
  }
  return result;
}

/* ------------------------------------------------------------------ catalog & cart */

async function loadProducts() {
  const container = $('#products');
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    state.products = data.products;
  } catch (error) {
    container.replaceChildren(el('p', { class: 'error-text' }, `No se pudo cargar el catálogo (${error.message}).`));
    return;
  }

  container.replaceChildren(
    ...state.products.map((product) =>
      el(
        'article',
        { class: 'product card' },
        el('div', { class: `product__thumb thumb--${product.category.toLowerCase()}` }, product.sku.slice(0, 3)),
        el(
          'div',
          { class: 'product__body' },
          el('span', { class: 'product__category' }, product.category),
          el('h3', {}, product.name),
          el('p', { class: 'muted' }, product.description),
        ),
        el(
          'div',
          { class: 'product__foot' },
          el(
            'div',
            {},
            el('strong', { class: 'product__price' }, copFormatter.format(product.price)),
            el('span', { class: 'product__stock' }, `${product.stock} disponibles`),
          ),
          el('button', { class: 'btn btn--primary btn--sm', type: 'button', onclick: () => addToCart(product.sku) }, 'Agregar'),
        ),
      ),
    ),
  );

  $('#custom-sku').replaceChildren(
    ...state.products.map((product) => el('option', { value: product.sku }, `${product.sku} — ${product.name}`)),
  );
}

function addToCart(sku) {
  const current = Number(state.cart.get(sku)) || 0;
  state.cart.set(sku, String(current + 1));
  renderCart();
}

function renderCart() {
  const list = $('#cart-lines');
  const lines = [...state.cart.entries()];
  $('#cart-empty').hidden = lines.length > 0;
  $('#cart-count').textContent = String(lines.length);

  list.replaceChildren(
    ...lines.map(([sku, quantity]) => {
      const product = state.products.find((p) => p.sku === sku);
      const input = el('input', {
        class: 'qty',
        type: 'text',
        inputmode: 'decimal',
        value: quantity,
        'aria-label': `Cantidad de ${product ? product.name : sku}`,
      });
      input.addEventListener('input', () => state.cart.set(sku, input.value));
      return el(
        'li',
        { class: 'cart__line' },
        el(
          'div',
          { class: 'cart__info' },
          el('strong', {}, product ? product.name : sku),
          el('span', { class: 'muted' }, product ? copFormatter.format(product.price) : ''),
        ),
        input,
        el(
          'button',
          {
            class: 'icon-btn',
            type: 'button',
            'aria-label': 'Quitar',
            onclick: () => {
              state.cart.delete(sku);
              renderCart();
            },
          },
          '×',
        ),
      );
    }),
  );
}

function cartItems() {
  return [...state.cart.entries()].map(([sku, quantity]) => {
    const trimmed = String(quantity).trim();
    // Send numbers as numbers; anything else exactly as the customer typed it.
    return { sku, quantity: /^-?\d+$/.test(trimmed) ? Number(trimmed) : trimmed };
  });
}

/* ------------------------------------------------------------------ rendering results */

function statusPill(status) {
  const kind = status >= 500 || status === 0 ? 'error' : status >= 400 ? 'warn' : 'ok';
  return el('span', { class: `status status--${kind}` }, status === 0 ? 'sin red' : `HTTP ${status}`);
}

function nexusReception(result) {
  const data = result.data || {};
  if (result.status < 500 || data.reported === undefined) return null;
  if (data.reported) {
    const nexusId = data.nexus && data.nexus.incidentId;
    return el(
      'div',
      { class: 'reception reception--ok' },
      el('strong', {}, 'NEXUS recibió el incidente'),
      nexusId ? el('span', {}, ` · ${nexusId}`) : null,
      data.nexus && data.nexus.deduplicated ? el('span', {}, ' · duplicado (ya en proceso)') : null,
    );
  }
  if (result.relay && result.relay.attempted) {
    return result.relay.ok
      ? el(
          'div',
          { class: 'reception reception--ok' },
          el('strong', {}, 'Reenviado a NEXUS desde el navegador'),
          result.relay.body && result.relay.body.incidentId ? el('span', {}, ` · ${result.relay.body.incidentId}`) : null,
        )
      : el(
          'div',
          { class: 'reception reception--error' },
          el('strong', {}, 'NEXUS no recibió el incidente'),
          el('span', {}, ` · relay falló: ${result.relay.error || `HTTP ${result.relay.status}`}`),
        );
  }
  return el(
    'div',
    { class: 'reception reception--warn' },
    el('strong', {}, 'NEXUS no recibió el incidente'),
    el('span', {}, data.reportError ? ` · ${data.reportError}` : ''),
  );
}

function renderIncidentResult(target, title, result) {
  const data = result.data || {};
  const header = el(
    'div',
    { class: 'output__head' },
    el('strong', {}, title),
    statusPill(result.status),
    result.ms ? el('span', { class: 'muted' }, `${result.ms} ms`) : null,
  );
  const facts = el('dl', { class: 'facts' });
  if (data.error) facts.append(el('dt', {}, 'Error'), el('dd', {}, data.error));
  if (data.incidentId) facts.append(el('dt', {}, 'Incidente'), el('dd', { class: 'mono' }, data.incidentId));
  if (data.formatted) facts.append(el('dt', {}, 'Total'), el('dd', {}, data.formatted));

  target.replaceChildren(
    header,
    nexusReception(result) || el('span'),
    facts,
    el(
      'details',
      { class: 'raw', open: result.status >= 500 ? true : undefined },
      el('summary', {}, 'Respuesta completa'),
      el('pre', {}, JSON.stringify(data, null, 2)),
    ),
  );
}

function renderCheckoutResult(result) {
  const box = $('#checkout-result');
  box.hidden = false;
  const data = result.data || {};

  if (result.status === 200) {
    const rows = [
      ['Subtotal', `${data.subtotal} ${data.currency}`],
      ['Descuento', `${data.discount} ${data.currency}`],
    ];
    box.className = 'result result--ok';
    box.replaceChildren(
      el('div', { class: 'result__title' }, statusPill(200), el('strong', {}, 'Pedido calculado')),
      el('dl', { class: 'facts' }, ...rows.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)])),
      el('div', { class: 'result__total' }, el('span', {}, 'Total'), el('strong', {}, data.formatted)),
      ...(data.warnings || []).map((w) => el('p', { class: 'warning' }, w)),
    );
    return;
  }

  box.className = result.status >= 500 ? 'result result--error' : 'result result--warn';
  box.replaceChildren(
    el('div', { class: 'result__title' }, statusPill(result.status), el('strong', {}, result.status >= 500 ? 'Error del servidor' : 'No se pudo procesar')),
    el('p', {}, data.error || 'Error desconocido'),
    data.incidentId ? el('p', { class: 'mono small' }, `Incidente ${data.incidentId}`) : null,
    nexusReception(result) || el('span'),
  );
}

/* ------------------------------------------------------------------ version */

async function loadVersion() {
  try {
    const response = await fetch('/api/version', { cache: 'no-store' });
    const data = await response.json();
    const short = data.sha ? data.sha.slice(0, 7) : 'local';
    $('#header-version').textContent = `versión ${short}`;
    const deployed = data.deployedAt ? new Date(data.deployedAt).toLocaleString('es-CO') : '';
    $('#footer-version').textContent = `versión ${short} · ${data.ref || 'sin rama'} · ${data.env}${deployed ? ` · activo desde ${deployed}` : ''}`;
    $('#footer-version').title = data.sha || '';
  } catch {
    $('#footer-version').textContent = 'versión no disponible';
  }
}

/* ------------------------------------------------------------------ wiring */

function setBusy(button, busy) {
  button.disabled = busy;
  button.classList.toggle('is-busy', busy);
}

function init() {
  initRelaySettings();
  renderCart();
  loadProducts();
  loadVersion();

  $('#checkout-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('#checkout-button');
    const body = { items: cartItems(), currency: $('#currency').value };
    const coupon = $('#coupon').value.trim();
    if (coupon) body.couponCode = coupon;
    setBusy(button, true);
    const result = await postCheckout(body);
    setBusy(button, false);
    renderCheckoutResult(result);
  });

  for (const button of document.querySelectorAll('[data-scenario]')) {
    button.addEventListener('click', async () => {
      const scenario = SCENARIOS[button.dataset.scenario];
      const output = $('#incident-output');
      setBusy(button, true);
      output.replaceChildren(el('p', { class: 'muted' }, `Enviando ${scenario.label}…`));
      const result = await postCheckout(scenario.body);
      setBusy(button, false);
      renderIncidentResult(output, scenario.label, result);
    });
  }

  $('#custom-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const quantity = $('#custom-quantity').value.trim();
    const body = {
      items: [{ sku: $('#custom-sku').value, quantity: /^-?\d+$/.test(quantity) ? Number(quantity) : quantity }],
      currency: $('#custom-currency').value.trim() || 'COP',
    };
    const coupon = $('#custom-coupon').value.trim();
    if (coupon) body.couponCode = coupon;
    const output = $('#incident-output');
    output.replaceChildren(el('p', { class: 'muted' }, 'Enviando petición personalizada…'));
    const result = await postCheckout(body);
    renderIncidentResult(output, 'Petición personalizada', result);
  });
}

document.addEventListener('DOMContentLoaded', init);
