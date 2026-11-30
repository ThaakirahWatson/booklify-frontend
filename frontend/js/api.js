// api.js - shared API config and helpers. Classic script: load it before any other app script.
// Exposes API_BASE, getAuthHeaders, apiFetch, escapeHtml, formatPrice, parseQuantity on window.
(function () {
    // Override per deployment by setting window.BOOKLIFY_API_BASE before this script (use https in production).
    const API_BASE = window.BOOKLIFY_API_BASE || 'http://localhost:8081';

    function getAuthHeaders(contentType = true) {
        const token = localStorage.getItem('booklifyToken');
        const headers = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (contentType) headers['Content-Type'] = 'application/json';
        return headers;
    }

    // fetch(API_BASE + path) with auth/JSON headers; returns parsed JSON, text, or null for an empty body.
    // On !ok throws an Error with a short user-facing message, plus .status and the raw .body for diagnostics.
    async function apiFetch(path, options = {}) {
        const hasJsonBody = options.body !== undefined && !(options.body instanceof FormData);
        const response = await fetch(API_BASE + path, {
            ...options,
            headers: { ...getAuthHeaders(hasJsonBody), ...(options.headers || {}) }
        });
        const text = await response.text();
        if (!response.ok) {
            let message = '';
            try { message = JSON.parse(text).message || ''; } catch (e) { /* body is not JSON */ }
            const error = new Error(typeof message === 'string' && message ? message : `Request failed (status ${response.status})`);
            error.status = response.status;
            error.body = text;
            throw error;
        }
        if (!text) return null;
        const contentType = response.headers.get('content-type') || '';
        return contentType.includes('application/json') ? JSON.parse(text) : text;
    }

    // Escape a value for use in HTML text or a quoted attribute.
    function escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    // Rand amount with two decimals, e.g. 450.5 -> "R450.50"; non-numbers -> "R0.00".
    function formatPrice(amount) {
        const n = Number(amount);
        return 'R' + (Number.isFinite(n) ? n : 0).toFixed(2);
    }

    // Whole number between 1 and max (if given) from an input value, or null if invalid.
    function parseQuantity(value, max) {
        const s = String(value).trim();
        if (!/^\d+$/.test(s)) return null;
        const n = Number(s);
        if (n < 1) return null;
        if (max !== undefined && max !== null && n > max) return null;
        return n;
    }

    Object.assign(window, { API_BASE, getAuthHeaders, apiFetch, escapeHtml, formatPrice, parseQuantity });
})();
