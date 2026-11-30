// addressService.js
// Handles API calls for address endpoints (apiFetch from api.js adds the auth token and throws on errors)

export async function createAddress(address) {
    return apiFetch('/api/addresses', { method: 'POST', body: JSON.stringify(address) });
}

export async function getAddressByPostalCode(postalCode) {
    return apiFetch(`/api/addresses/${postalCode}`);
}

export async function updateAddress(address) {
    return apiFetch('/api/addresses', { method: 'PUT', body: JSON.stringify(address) });
}

export async function deleteAddress(postalCode) {
    await apiFetch(`/api/addresses/${postalCode}`, { method: 'DELETE' });
}

// Fetch address by user ID
export async function getAddressByUserId(userId) {
    return apiFetch(`/api/addresses/user/${userId}`);
}

export async function getAllAddresses() {
    return apiFetch('/api/addresses');
}

export async function deleteAllAddresses() {
    await apiFetch('/api/addresses', { method: 'DELETE' });
}
