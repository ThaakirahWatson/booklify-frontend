// Booklify Main JavaScript
// This file contains site-wide JS for Booklify

document.addEventListener('DOMContentLoaded', function () {
    // Navbar active link highlighting
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    const currentPath = window.location.pathname.split('/').pop();
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });

    // Show/hide Profile link based on login status
    const isLoggedIn = localStorage.getItem('booklifyLoggedIn') === 'true';
    document.querySelectorAll('.nav-profile-link').forEach(function(link) {
        link.style.display = isLoggedIn ? '' : 'none';
    });

    // Login/Register toggle (login.html)
    const loginWrapper = document.getElementById('loginRegisterWrapper');
    const showRegisterBtn = document.getElementById('showRegisterBtn');
    const showLoginBtn = document.getElementById('showLoginBtn');
    if (loginWrapper && showRegisterBtn && showLoginBtn) {
        showRegisterBtn.addEventListener('click', function(e) {
            e.preventDefault();
            loginWrapper.classList.remove('center-login');
            loginWrapper.classList.add('show-register');
        });
        showLoginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            loginWrapper.classList.remove('show-register');
            loginWrapper.classList.add('center-login');
        });
    }

    // Profile page: logout and login check
    if (window.location.pathname.includes('profile.html')) {
        // Redirect to login if not logged in
        if (localStorage.getItem('booklifyLoggedIn') !== 'true') {
            window.location.href = 'login.html';
        }
        // Logout button
        document.addEventListener('DOMContentLoaded', function() {
            const logoutBtn = document.querySelector('.btn-logout');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', function() {
                    localStorage.removeItem('booklifyLoggedIn');
                    window.location.href = 'login.html';
                });
            }
        });
    }

    // Product page: search/filter functionality
    if (window.location.pathname.includes('products.html')) {
        document.addEventListener('DOMContentLoaded', function() {
            const searchInput = document.getElementById('book-search-input');
            if (searchInput) {
                searchInput.addEventListener('input', function() {
                    const query = searchInput.value.toLowerCase();
                    document.querySelectorAll('.book-card').forEach(function(card) {
                        const title = card.querySelector('.card-title').textContent.toLowerCase();
                        const author = card.querySelector('.card-text').textContent.toLowerCase();
                        if (title.includes(query) || author.includes(query)) {
                            card.parentElement.style.display = '';
                        } else {
                            card.parentElement.style.display = 'none';
                        }
                    });
                });
            }
        });
    }
}); 