// Tests for the pure helpers in frontend/js/api.js (a classic browser script, loaded here in a vm sandbox).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'frontend', 'js', 'api.js'), 'utf8');

// Stand-in FormData shared with the sandbox, so instanceof checks in api.js see the same class
class FakeFormData {}

function loadApi({ token = null, fetch } = {}) {
    const window = {};
    const store = token ? { booklifyToken: token } : {};
    const context = {
        window,
        localStorage: { getItem: key => (key in store ? store[key] : null) },
        fetch,
        FormData: FakeFormData
    };
    vm.runInNewContext(source, context);
    return window;
}

test('escapeHtml escapes markup and quotes', () => {
    const { escapeHtml } = loadApi();
    assert.equal(escapeHtml(`<img src=x onerror="alert('x')">&`),
        '&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;');
});

test('escapeHtml handles null, undefined and numbers', () => {
    const { escapeHtml } = loadApi();
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
    assert.equal(escapeHtml(42), '42');
});

test('formatPrice always shows rands with two decimals', () => {
    const { formatPrice } = loadApi();
    assert.equal(formatPrice(450.5), 'R450.50');
    assert.equal(formatPrice('1210'), 'R1210.00');
    assert.equal(formatPrice(0.1 + 0.2), 'R0.30');
    assert.equal(formatPrice(undefined), 'R0.00');
    assert.equal(formatPrice('abc'), 'R0.00');
});

test('parseQuantity accepts whole numbers from 1 up to max', () => {
    const { parseQuantity } = loadApi();
    assert.equal(parseQuantity('3'), 3);
    assert.equal(parseQuantity(' 2 '), 2);
    assert.equal(parseQuantity('5', 5), 5);
});

test('parseQuantity rejects empty, zero, negative, fractional and over-max values', () => {
    const { parseQuantity } = loadApi();
    for (const bad of ['', '   ', '0', '-3', '1.5', '1e2', 'abc', 'NaN']) {
        assert.equal(parseQuantity(bad), null, `expected ${JSON.stringify(bad)} to be rejected`);
    }
    assert.equal(parseQuantity('6', 5), null);
});

test('apiFetch sends the Bearer token and JSON headers, and parses JSON', async () => {
    let seen;
    const fetch = async (url, options) => {
        seen = { url, options };
        return { ok: true, status: 200, statusText: 'OK', headers: { get: () => 'application/json' }, text: async () => '{"id":7}' };
    };
    const api = loadApi({ token: 'abc', fetch });
    const result = await api.apiFetch('/api/orders/create', { method: 'POST', body: '{}' });
    assert.equal(result.id, 7);
    assert.equal(seen.url, 'http://localhost:8081/api/orders/create');
    assert.equal(seen.options.headers.Authorization, 'Bearer abc');
    assert.equal(seen.options.headers['Content-Type'], 'application/json');
});

// Minimal Response stand-in for the fake fetch
function response({ ok = true, status = 200, contentType = '', body = '' } = {}) {
    return { ok, status, statusText: '', headers: { get: () => contentType }, text: async () => body };
}

test('apiFetch failure keeps the raw body off the message but on the error', async () => {
    const api = loadApi({ fetch: async () => response({ ok: false, status: 500, body: '<html>stack trace</html>' }) });
    await assert.rejects(api.apiFetch('/api/x'), err =>
        err.status === 500 && err.message === 'Request failed (status 500)' && err.body === '<html>stack trace</html>');
});

test('apiFetch failure uses the backend JSON message when present', async () => {
    const api = loadApi({ fetch: async () => response({ ok: false, status: 409, contentType: 'application/json', body: '{"message":"Order already paid"}' }) });
    await assert.rejects(api.apiFetch('/api/x'), err => err.status === 409 && err.message === 'Order already paid');
});

test('apiFetch does not set Content-Type for a FormData body', async () => {
    let seen;
    const api = loadApi({ token: 'abc', fetch: async (url, options) => { seen = options; return response({ body: '' }); } });
    await api.apiFetch('/api/book/create', { method: 'POST', body: new FakeFormData() });
    assert.equal(seen.headers['Content-Type'], undefined);
    assert.equal(seen.headers.Authorization, 'Bearer abc');
});

test('apiFetch returns null for 204 / empty body', async () => {
    const api = loadApi({ fetch: async () => response({ status: 204, body: '' }) });
    assert.equal(await api.apiFetch('/api/x'), null);
});

test('apiFetch returns text for a non-JSON body', async () => {
    const api = loadApi({ fetch: async () => response({ contentType: 'text/plain', body: 'Cart cleared' }) });
    assert.equal(await api.apiFetch('/api/x'), 'Cart cleared');
});
