// cart.js - Handles cart UI and connects to cartService
import { CartService } from './cartService.js';

const PLACEHOLDER_IMAGE = '../assets/images/logo.png';

document.addEventListener('DOMContentLoaded', async () => {
    const userId = localStorage.getItem('booklifyUserId');
    const cartTableBody = document.querySelector('table tbody');

    if (!userId) {
        cartTableBody.innerHTML = '<tr><td colspan="5" class="text-center">You must be logged in to view your cart.</td></tr>';
        return;
    }

    // Broken/missing cover images fall back to the logo (error events don't bubble, so capture)
    cartTableBody.addEventListener('error', (e) => {
        if (e.target.tagName === 'IMG' && !e.target.dataset.fallback) {
            e.target.dataset.fallback = 'true';
            e.target.src = PLACEHOLDER_IMAGE;
        }
    }, true);

    await refreshCart(userId);

    // Quantity change handler
    cartTableBody.addEventListener('change', async (e) => {
        if (e.target.classList.contains('cart-qty-input')) {
            const bookId = e.target.getAttribute('data-book-id');
            const cartId = e.target.getAttribute('data-cart-id');
            const available = parseInt(e.target.getAttribute('data-available') || '1', 10);
            const newQty = parseQuantity(e.target.value);
            if (newQty === null) {
                if (window.showToast) window.showToast('Quantity must be a whole number of at least 1. Use Remove to delete an item.', 'warning', 4000);
                e.target.value = e.target.defaultValue;
                return;
            }
            if (newQty > available) {
                if (window.showToast) window.showToast('Cannot set quantity greater than available stock.', 'warning', 4000);
                e.target.value = available;
                // attempt to update to available to keep server in sync
                try { await CartService.updateCartItemsQuantity(cartId, bookId, available); } catch(e){ console.warn(e); }
                // Refresh current cart UI by re-rendering in-place
                setTimeout(() => refreshCart(userId), 300);
                return;
            }
            try {
                await CartService.updateCartItemsQuantity(cartId, bookId, newQty);
                // Re-render cart in-place
                await refreshCart(userId);
            } catch (err) {
                if (window.showToast) window.showToast('Failed to update quantity.', 'danger', 4000);
            }
        }
    });

    // Remove item and retry handlers
    cartTableBody.addEventListener('click', async (e) => {
        if (e.target.classList.contains('retry-cart-btn')) {
            await refreshCart(userId);
            return;
        }
        if (e.target.classList.contains('remove-cart-item-btn')) {
            const bookId = e.target.getAttribute('data-book-id');
            const cartId = e.target.getAttribute('data-cart-id');
            try {
                await CartService.updateCartItemsQuantity(cartId, bookId, 0);
                await refreshCart(userId);
            } catch (err) {
                if (window.showToast) window.showToast('Failed to remove item.', 'danger', 4000);
            }
        }
    });
});

// Fetch the latest cart and render it in-place (loading, error with retry, empty, or rows)
export async function refreshCart(userId) {
    const cartTableBody = document.querySelector('table tbody');
    const subtotalElem = document.getElementById('cartSubtotal');
    let cart;
    try {
        cart = await CartService.getCartByUserId(userId);
    } catch (err) {
        console.error('Failed to load cart:', err);
        cartTableBody.innerHTML = `<tr><td colspan="5" class="text-center text-danger" role="alert">
            We couldn't load your cart. Please check your connection and try again.
            <button type="button" class="btn btn-sm btn-outline-purple ms-2 retry-cart-btn">Retry</button>
        </td></tr>`;
        subtotalElem.textContent = formatPrice(0);
        return;
    }

    if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
        cartTableBody.innerHTML = '<tr><td colspan="5" class="text-center">Your cart is empty.</td></tr>';
        subtotalElem.textContent = formatPrice(0);
        return;
    }

    let subtotal = 0;
    cartTableBody.innerHTML = '';
    cart.cartItems.forEach(item => {
        const row = document.createElement('tr');
        // Determine availability for display and validation
        const available = (typeof item.book.available === 'number') ? item.book.available : 1;
        const isOutOfStock = available <= 0;
        row.innerHTML = `
            <td><img src="${API_BASE}/api/book/image/${encodeURIComponent(item.book.bookID)}" alt="" width="60" height="80" loading="lazy" class="img-thumbnail cart-thumb"></td>
            <td>${escapeHtml(item.book.title)}${isOutOfStock ? '<br><small class="text-danger">Out of stock</small>' : ''}</td>
            <td>${formatPrice(item.book.price)}</td>
            <td><input type="number" value="${item.quantity}" min="1" step="1" inputmode="numeric" aria-label="Quantity for ${escapeHtml(item.book.title)}" class="form-control form-control-sm cart-qty-input" data-book-id="${item.book.bookID}" data-cart-id="${cart.cartId}" data-available="${available}"></td>
            <td><button type="button" class="btn btn-sm btn-danger remove-cart-item-btn" data-book-id="${item.book.bookID}" data-cart-id="${cart.cartId}">Remove</button></td>
        `;
        cartTableBody.appendChild(row);
        subtotal += item.book.price * item.quantity;
    });
    subtotalElem.textContent = formatPrice(subtotal);
}
