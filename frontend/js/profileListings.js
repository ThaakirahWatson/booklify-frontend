// profileListings.js - Show user's uploaded books under My Listings

// 404/204 mean "no listings"; any other failure throws so we can show an error instead of a false empty state
async function getUserListings(userId) {
    try {
        return (await apiFetch(`/api/book/user/${userId}`)) || [];
    } catch (err) {
        if (err.status === 404) return [];
        throw err;
    }
}

function renderListings(listings) {
    const listingsList = document.getElementById('listingsList');
    if (!listingsList) return;
    listingsList.innerHTML = '';
    if (!listings || listings.length === 0) {
        listingsList.innerHTML = '<div class="list-group-item text-center">No books uploaded yet.</div>';
        return;
    }
    
    // Sort listings by date descending (newest first) and show only the 2 most recent
    const sortedListings = listings.sort((a, b) => {
        const dateA = new Date(a.datePosted || a.createdAt || 0);
        const dateB = new Date(b.datePosted || b.createdAt || 0);
        return dateB - dateA; // Descending order (newest first)
    });
    const recentListings = sortedListings.slice(0, 2);
    recentListings.forEach(book => {
        const item = document.createElement('a');
        item.className = 'list-group-item list-group-item-action flex-column align-items-start';
        item.href = `product-detail.html?id=${book.bookID}`;
        item.innerHTML = `
            <div class="d-flex w-100 justify-content-between" style="font-size: 0.95rem;">
                <span class="fw-semibold" style="font-size: 1rem;">${escapeHtml(book.title)}</span>
                <span style="font-size: 0.9rem;">R${book.price}</span>
            </div>
            <div class="mb-1 text-muted" style="font-size: 0.9rem;">${escapeHtml(book.author)}</div>
            <div style="font-size: 0.85rem;">${escapeHtml(book.condition || '')}</div>
        `;
        listingsList.appendChild(item);
    });
    
    // Add "View More" link if there are more than 2 listings
    if (listings.length > 2) {
        const moreDiv = document.createElement('div');
        moreDiv.className = 'list-group-item text-center';
        moreDiv.innerHTML = `
            <button class="btn btn-purple" onclick="showAllListings()">
                View All ${listings.length} Listings
            </button>
        `;
        listingsList.appendChild(moreDiv);
    }
}

// Global variable to store all listings
let allUserListings = [];

// Function to show all listings
window.showAllListings = function() {
    renderAllListings(allUserListings);
};

function renderAllListings(listings) {
    const listingsList = document.getElementById('listingsList');
    if (!listingsList) return;
    listingsList.innerHTML = '';
    if (!listings || listings.length === 0) {
        listingsList.innerHTML = '<div class="list-group-item text-center">No books uploaded yet.</div>';
        return;
    }
    
    // Sort all listings by date descending (newest first) and show all
    const sortedListings = listings.sort((a, b) => {
        const dateA = new Date(a.datePosted || a.createdAt || 0);
        const dateB = new Date(b.datePosted || b.createdAt || 0);
        return dateB - dateA; // Descending order (newest first)
    });
    sortedListings.forEach(book => {
        const item = document.createElement('a');
        item.className = 'list-group-item list-group-item-action flex-column align-items-start';
        item.href = `product-detail.html?id=${book.bookID}`;
        item.innerHTML = `
            <div class="d-flex w-100 justify-content-between" style="font-size: 0.95rem;">
                <span class="fw-semibold" style="font-size: 1rem;">${escapeHtml(book.title)}</span>
                <span style="font-size: 0.9rem;">R${book.price}</span>
            </div>
            <div class="mb-1 text-muted" style="font-size: 0.9rem;">${escapeHtml(book.author)}</div>
            <div style="font-size: 0.85rem;">${escapeHtml(book.condition || '')}</div>
        `;
        listingsList.appendChild(item);
    });
    
    // Add "Show Less" link
    const lessDiv = document.createElement('div');
    lessDiv.className = 'list-group-item text-center';
    lessDiv.innerHTML = `
        <button class="btn btn-outline-purple" onclick="showLessListings()">
            Show Less
        </button>
    `;
    listingsList.appendChild(lessDiv);
}

// Function to show less listings (back to 2)
window.showLessListings = function() {
    renderListings(allUserListings);
};

// Get userId from localStorage (set on login)
const userId = localStorage.getItem('booklifyUserId');
function loadListings() {
    getUserListings(userId).then(listings => {
        allUserListings = listings; // Store all listings globally
        renderListings(listings);
    }).catch(err => {
        console.error('Failed to load listings:', err);
        const listingsList = document.getElementById('listingsList');
        if (!listingsList) return;
        listingsList.innerHTML = `<div class="list-group-item text-danger" role="alert">
            We couldn't load your listings.
            <button type="button" class="btn btn-sm btn-outline-danger ms-2" id="retryListingsBtn">Retry</button>
        </div>`;
        document.getElementById('retryListingsBtn').addEventListener('click', loadListings);
    });
}
if (userId) loadListings();
