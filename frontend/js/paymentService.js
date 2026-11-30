// paymentService.js
// Handles API calls for payment endpoints (apiFetch from api.js adds the auth token and throws on errors)

export async function createPayment({ userId, orderId, paymentMethod }) {
    const result = await apiFetch('/api/payments/create', {
        method: 'POST',
        body: JSON.stringify({ userId, orderId, paymentMethod })
    });
    if (!result || typeof result !== 'object') {
        const error = new Error('The payment could not be confirmed. Please check My Orders before trying again.');
        error.body = result;
        throw error;
    }
    return result;
}

export async function updatePayment(paymentId, payment) {
    return apiFetch(`/api/payments/update/${paymentId}`, { method: 'PUT', body: JSON.stringify(payment) });
}

export async function deletePayment(paymentId) {
    await apiFetch(`/api/payments/delete/${paymentId}`, { method: 'DELETE' });
}

export async function getPaymentById(paymentId) {
    return apiFetch(`/api/payments/getById/${paymentId}`);
}

export async function getAllPayments() {
    return apiFetch('/api/payments/getAll');
}

export async function getPaymentsByUser(userId) {
    return apiFetch(`/api/payments/getByUser/${userId}`);
}

export async function getPaymentsByStatus(status) {
    return apiFetch(`/api/payments/getByStatus/${status}`);
}

export async function refundPayment(paymentId, amount) {
    await apiFetch(`/api/payments/${paymentId}/refund?amount=${encodeURIComponent(amount)}`, { method: 'POST' });
}
