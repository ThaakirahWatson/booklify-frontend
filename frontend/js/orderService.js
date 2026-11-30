// orderService.js
// Handles API calls for order endpoints

// apiFetch (api.js) adds the auth token; on failure the error has a short message, .status and the raw .body
export async function createOrder(order) {
    const result = await apiFetch('/api/orders/create', { method: 'POST', body: JSON.stringify(order) });
    if (!result || typeof result !== 'object') {
        const error = new Error('The order could not be confirmed. Please check My Orders before trying again.');
        error.body = result;
        throw error;
    }
    return result;
}

// Add more order-related functions as needed

// Store last known order statuses for comparison
let lastKnownStatuses = new Map();

// Function to fetch order items for a specific order
async function fetchOrderItemsByOrder(orderId) {
    try {
        const response = await fetch(`${API_BASE}/api/orderItems/getByOrderId/${orderId}`, { headers: getAuthHeaders(false) });
        if (!response.ok) return [];
        return await response.json();
    } catch (error) {
        console.error('Error fetching order items:', error);
        return [];
    }
}

// Function to check if order statuses have changed (now gets status from order items)
export async function checkForStatusUpdates(currentOrders) {
    const updatedOrders = [];
    
    for (const order of currentOrders || []) {
        const orderId = order.orderId;
        
        // Get current status from order items
        const orderItems = await fetchOrderItemsByOrder(orderId);
        const currentStatus = orderItems.length > 0 ? orderItems[0].orderStatus : 'Pending';
        
        const lastStatus = lastKnownStatuses.get(orderId);
        
        if (lastStatus && lastStatus !== currentStatus) {
            updatedOrders.push({
                orderId,
                oldStatus: lastStatus,
                newStatus: currentStatus,
                order
            });
        }
        
        // Update the stored status
        lastKnownStatuses.set(orderId, currentStatus);
    }
    
    return updatedOrders;
}

// Function to initialize known statuses (call once on page load)
export async function initializeKnownStatuses(orders) {
    for (const order of orders || []) {
        const orderItems = await fetchOrderItemsByOrder(order.orderId);
        const status = orderItems.length > 0 ? orderItems[0].orderStatus : 'Pending';
        lastKnownStatuses.set(order.orderId, status);
    }
}

// 404/204 mean "no orders" (as before); other failures throw so callers can show an error
export async function getOrdersByUserId(userId) {
    try {
        return (await apiFetch(`/api/orders/getByUserId/${userId}`)) || [];
    } catch (err) {
        if (err.status === 404) return [];
        throw err;
    }
}
