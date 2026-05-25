const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const { connectDB } = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ============================================
// MONIME PAYMENT INTEGRATION (Orange Money)
// ============================================
const axios = require('axios');

// Create a checkout session (Orange Money only)
app.post('/api/create-checkout', async (req, res) => {
  const { amount, currency, orderId, items, customerEmail } = req.body;
  const baseUrl = process.env.BASE_URL || 'http://192.168.0.79:5000';

  const payload = {
    name: `Marketplace Order #${orderId}`,
    reference: orderId,
    successUrl: `${baseUrl}/payment-status.html?status=success&orderId=${orderId}&amount=${amount}`,
    cancelUrl: `${baseUrl}/payment-status.html?status=cancel&orderId=${orderId}&amount=${amount}`,
    lineItems: items,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    customer: { email: customerEmail },
    authorizedProviders: ["m17"]   // "m17" = Orange Money (Sierra Leone)
  };

  try {
    const response = await axios.post(
      `${process.env.MONIME_API_BASE}/v1/checkout-sessions`,
      payload,
      {
        headers: {
          'Authorization': `Bearer ${process.env.MONIME_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    res.json({ success: true, checkoutUrl: response.data.url });
  } catch (error) {
    console.error('Monime error:', error.response?.data || error.message);
    res.status(500).json({ success: false, error: 'Payment initiation failed' });
  }
});

// Webhook to confirm payment (needs to be publicly accessible)
app.post('/api/monime-webhook', express.json(), async (req, res) => {
  const event = req.body;
  if (event.type === 'checkout_session.completed') {
    const orderReference = event.data.object.reference;
    // TODO: Update your database – mark order as paid
    console.log(`Order ${orderReference} paid successfully`);
  }
  res.sendStatus(200);
});

// Serve static HTML files from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/chat', chatRoutes);

// ============================================
// HTML PAGE ROUTES
// ============================================

// Home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Marketplace page
app.get('/marketplace', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'marketplace.html'));
});

// Services page
app.get('/services', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'services.html'));
});

// Vendors page
app.get('/vendors', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'vendors.html'));
});

// Contact page
app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'contact.html'));
});

// Login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Register page
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Profile page
app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'profile.html'));
});

// Seller Dashboard
app.get('/seller-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'seller-dashboard.html'));
});

// Post Product page
app.get('/post-product', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'post-product.html'));
});

// Chat page
app.get('/chat', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'chat.html'));
});

// Product page (single product)
app.get('/product', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'product.html'));
});

// Service page (single service)
app.get('/service', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'service.html'));
});

// Dynamic product page with ID (includes "Buy Now" button)
app.get('/product/:id', async (req, res) => {
    try {
        const axios = require('axios');
        const API_BASE_URL = process.env.API_URL || 'http://localhost:5000/api';
        const response = await axios.get(`${API_BASE_URL}/products/${req.params.id}`);
        const product = response.data;
        
        // Read the HTML file
        const fs = require('fs');
        let html = fs.readFileSync(path.join(__dirname, 'public', 'product.html'), 'utf8');
        
        // Replace placeholders with actual data
        html = html.replace(/Le 8,500/g, `Le ${product.price?.toLocaleString() || '8,500'}`);
        html = html.replace(/iPhone 13 Pro Max/g, product.title || 'Product');
        html = html.replace(/The iPhone 13 Pro Max features.*?\./g, product.description || 'No description available.');
        html = html.replace(/Freetown/g, product.location || 'Sierra Leone');
        html = html.replace(/4.8/g, product.rating || '4.8');
        html = html.replace(/124 reviews/g, `${product.review_count || 124} reviews`);
        
        // ----- Add "Buy Now" button -----
        const priceInCents = product.price * 100;
        const productId = product.id;
        const productTitle = product.title.replace(/"/g, '\\"'); // escape double quotes
        
        const buyNowButton = `
            <div style="margin-top: 20px;">
                <button id="buyNowBtn" style="background: #1CA77A; color: white; border: none; padding: 12px 24px; border-radius: 40px; font-weight: bold; cursor: pointer;">Buy Now</button>
            </div>
            <script>
                document.getElementById('buyNowBtn').addEventListener('click', function() {
                    const amount = ${priceInCents};
                    const productId = ${productId};
                    const productName = encodeURIComponent("${productTitle}");
                    const params = new URLSearchParams({
                        productId: productId,
                        productName: productName,
                        amount: amount,
                        quantity: 1
                    });
                    window.location.href = '/checkout.html?' + params.toString();
                });
            <\/script>
        `;
        
        // Insert the button just before the closing </body> tag
        html = html.replace('</body>', buyNowButton + '</body>');
        
        res.send(html);
    } catch (error) {
        console.error('Error loading product:', error);
        res.redirect('/404');
    }
});

// Dynamic service page with ID
app.get('/service/:id', async (req, res) => {
    try {
        const axios = require('axios');
        const API_BASE_URL = process.env.API_URL || 'http://localhost:5000/api';
        const response = await axios.get(`${API_BASE_URL}/services/${req.params.id}`);
        const service = response.data;
        
        // Read the HTML file
        const fs = require('fs');
        let html = fs.readFileSync(path.join(__dirname, 'public', 'service.html'), 'utf8');
        
        // Replace placeholders with actual data
        html = html.replace(/Professional Electrical Services/g, service.title || 'Service');
        html = html.replace(/Licensed and experienced electricians.*?\./g, service.description || 'No description available.');
        html = html.replace(/Le 50/g, `Le ${service.price || '50'}`);
        html = html.replace(/4.8/g, service.rating || '4.8');
        html = html.replace(/124 reviews/g, `${service.review_count || 124} reviews`);
        
        res.send(html);
    } catch (error) {
        console.error('Error loading service:', error);
        res.redirect('/404');
    }
});

// ============================================
// API INFORMATION
// ============================================

// Root route - API info
app.get('/api', (req, res) => {
    res.json({
        message: 'Welcome to Sierra Leone Marketplace API',
        version: '1.0.0',
        documentation: '/api-docs',
        website: '/',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login'
            },
            products: {
                getAll: 'GET /api/products',
                create: 'POST /api/products',
                getOne: 'GET /api/products/:id',
                update: 'PUT /api/products/:id',
                delete: 'DELETE /api/products/:id'
            },
            services: {
                getAll: 'GET /api/services',
                create: 'POST /api/services',
                getOne: 'GET /api/services/:id',
                update: 'PUT /api/services/:id',
                delete: 'DELETE /api/services/:id'
            },
            chat: {
                send: 'POST /api/chat/send',
                conversations: 'GET /api/chat/conversations',
                conversation: 'GET /api/chat/:userId'
            },
            search: 'GET /api/search?q=query&category=category'
        }
    });
});

// ============================================
// ERROR HANDLING
// ============================================

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
    res.status(404).json({ message: 'API route not found' });
});

// 404 handler for HTML pages - redirect to 404 page
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
    try {
        await connectDB();
        
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`✅ Server running on port ${PORT}`);
            console.log(`📚 Swagger documentation: http://localhost:${PORT}/api-docs`);
            console.log(`🌐 Website: http://localhost:${PORT}`);
            console.log(`📂 Serving HTML files from: ${path.join(__dirname, 'public')}`);
            console.log(`\n🚀 Start your business today!`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.log('UNHANDLED REJECTION! 💥 Shutting down...');
    console.log(err.name, err.message);
    process.exit(1);
});