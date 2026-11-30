// cartService.js - Handles cart API calls to backend

const CART_API_BASE = `${API_BASE}/api/cart`;

// getAuthHeaders() comes from api.js

export const CartService = {

    async createCart(userId) {
        // Use CartCreateDto: { regularUserId }
        const cartCreateDto = {
            regularUserId: userId
        };
        const res = await fetch(`${CART_API_BASE}/create`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(cartCreateDto)
        });
        if (!res.ok) {
            const errorText = await res.text();
            console.error('Create cart error:', errorText);
            throw new Error('Failed to create cart: ' + errorText);
        }
        const result = await res.json();
        // Update localStorage cart
        this.updateLocalStorageCart(result);
        return result;
    },


    async getCartById(id) {
        const res = await fetch(`${CART_API_BASE}/getById/${id}`, {
            headers: getAuthHeaders(false)
        });
        if (!res.ok) return null;
        return await res.json();
    },


    async getCartByUserId(userId) {
        const res = await fetch(`${CART_API_BASE}/getByUserId/${userId}`, {
            headers: getAuthHeaders(false)
        });
        if (!res.ok) {
            if (res.status === 404) {
                return null;
            }
            const errorText = await res.text();
            console.error('Get cart by user ID error:', errorText);
            throw new Error('Failed to get cart: ' + errorText);
        }
        const result = await res.json();
        // Update localStorage cart
        this.updateLocalStorageCart(result);
        return result;
    },


    async updateCart(cart) {
        const res = await fetch(`${CART_API_BASE}/update`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(cart)
        });
        if (!res.ok) {
            const errorText = await res.text();
            console.error('Update cart error:', errorText);
            throw new Error('Failed to update cart: ' + errorText);
        }
        const result = await res.text();
        // Update localStorage cart
        this.updateLocalStorageCart(cart);
        return result;
    },


    async updateCartItemsQuantity(cartId, bookId, quantity) {
        const res = await fetch(`${CART_API_BASE}/updateCartItemsQuantity/${cartId}/${bookId}/${quantity}`, {
            method: 'PUT',
            headers: getAuthHeaders(false)
        });
        if (!res.ok) {
            const errorText = await res.text();
            console.error('Update cart item quantity error:', errorText);
            throw new Error('Failed to update cart item quantity: ' + errorText);
        }
        const result = await res.text();
        // Refresh cart from server to update localStorage
        const userId = localStorage.getItem('booklifyUserId');
        if (userId) {
            await this.getCartByUserId(userId);
        }
        return result;
    },

    async clearCart(cartId) {
        const res = await fetch(`${CART_API_BASE}/clear/${cartId}`, {
            method: 'DELETE',
            headers: getAuthHeaders(false)
        });
        if (!res.ok) throw new Error('Failed to clear cart');
        // Clear localStorage cart
        localStorage.removeItem('booklifyCart');
        return await res.text();
    },

    // Helper method to update localStorage cart
    updateLocalStorageCart(cart) {
        if (cart && cart.cartItems) {
            const cartItems = cart.cartItems.map(item => ({
                bookId: item.book.bookID,
                title: item.book.title,
                price: item.book.price,
                quantity: item.quantity
            }));
            localStorage.setItem('booklifyCart', JSON.stringify(cartItems));
        }
    }
};


