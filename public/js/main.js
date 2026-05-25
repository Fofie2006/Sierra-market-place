// Main JavaScript file for SaloneMarket

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Update navigation based on login status
    updateNavigation();
    
    // Load featured products on homepage
    if (document.getElementById('featuredProducts')) {
        loadFeaturedProducts();
    }
    
    // Mobile menu toggle
    initMobileMenu();
});

// Update navigation based on login status
function updateNavigation() {
    const token = localStorage.getItem('token');
    const navButtons = document.querySelector('.nav-buttons');
    
    if (!navButtons) return;
    
    if (token) {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        navButtons.innerHTML = `
            <a href="/post" class="btn-outline"><i class="fas fa-plus-circle"></i> Sell</a>
            <a href="/chat" class="btn-outline"><i class="fas fa-comment"></i> Chat</a>
            <button class="btn-primary" id="logoutBtn">Logout</button>
        `;
        
        document.getElementById('logoutBtn')?.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            showNotification('Logged out successfully', 'success');
            setTimeout(() => {
                window.location.href = '/';
            }, 1500);
        });
    }
}

// Load featured products on homepage
async function loadFeaturedProducts() {
    const container = document.getElementById('featuredProducts');
    
    try {
        const response = await fetch('/api/products');
        const products = await response.json();
        
        // Get first 4 products
        const featured = products.slice(0, 4);
        
        if (featured.length === 0) {
            container.innerHTML = '<div class="loading">No products found</div>';
            return;
        }
        
        container.innerHTML = featured.map(product => `
            <a href="/product?id=${product.id}" class="product-card">
                <div class="product-image">
                    <img src="${product.image_url || 'https://via.placeholder.com/300x200'}" alt="${product.title}">
                </div>
                <div class="product-info">
                    <h3 class="product-title">${product.title}</h3>
                    <div class="product-price">Le ${product.price?.toLocaleString()}</div>
                    <div class="product-meta">
                        <span><i class="fas fa-map-marker-alt"></i> ${product.location || 'Sierra Leone'}</span>
                        <span><i class="fas fa-star"></i> 4.8</span>
                    </div>
                </div>
            </a>
        `).join('');
        
    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = '<div class="loading">Error loading products</div>';
    }
}

// Show notification
function showNotification(message, type = 'success') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
        <span class="close-btn" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </span>
    `;

    // Style notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 5px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        font-size: 14px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// Initialize mobile menu
function initMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuBtn && navMenu) {
        menuBtn.addEventListener('click', function() {
            navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
            navMenu.style.flexDirection = 'column';
            navMenu.style.position = 'absolute';
            navMenu.style.top = '70px';
            navMenu.style.left = '0';
            navMenu.style.right = '0';
            navMenu.style.background = 'white';
            navMenu.style.padding = '20px';
            navMenu.style.boxShadow = '0 5px 15px rgba(0,0,0,0.1)';
        });
    }
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .notification {
        animation: slideIn 0.3s ease;
    }
    
    .close-btn {
        margin-left: auto;
        cursor: pointer;
        opacity: 0.7;
        transition: opacity 0.3s;
    }
    
    .close-btn:hover {
        opacity: 1;
    }
`;
document.head.appendChild(style);