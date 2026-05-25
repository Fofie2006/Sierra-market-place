const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Sierra Leone Marketplace API',
            version: '1.0.0',
            description: 'Complete REST API for Sierra Leone Marketplace Platform with Products, Services, and Chat features',
            contact: {
                name: 'API Support',
                email: 'support@sierraleonemarketplace.com'
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT'
            }
        },
        servers: [
            {
                url: 'http://localhost:5000',
                description: 'Development server'
            },
            {
                url: 'https://api.sierraleonemarketplace.com',
                description: 'Production server'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Enter your JWT token in the format: Bearer &lt;token&gt;'
                }
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        name: { type: 'string', example: 'John Doe' },
                        email: { type: 'string', example: 'john@example.com' },
                        created_at: { type: 'string', format: 'date-time' }
                    }
                },
                Product: {
                    type: 'object',
                    required: ['title', 'price'],
                    properties: {
                        id: { type: 'integer', example: 1 },
                        title: { type: 'string', example: 'Fresh Cassava' },
                        description: { type: 'string', example: 'Freshly harvested cassava from local farm' },
                        price: { type: 'number', example: 25.99 },
                        image_url: { type: 'string', example: 'https://example.com/cassava.jpg' },
                        seller_id: { type: 'integer', example: 1 },
                        seller_name: { type: 'string', example: 'John Doe' },
                        created_at: { type: 'string', format: 'date-time' }
                    }
                },
                Service: {
                    type: 'object',
                    required: ['title', 'price'],
                    properties: {
                        id: { type: 'integer', example: 1 },
                        title: { type: 'string', example: 'Plumbing Services' },
                        description: { type: 'string', example: 'Professional plumbing repair and installation' },
                        price: { type: 'number', example: 50.00 },
                        provider_id: { type: 'integer', example: 1 },
                        provider_name: { type: 'string', example: 'John Doe' },
                        created_at: { type: 'string', format: 'date-time' }
                    }
                },
                Message: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        sender_id: { type: 'integer', example: 1 },
                        receiver_id: { type: 'integer', example: 2 },
                        sender_name: { type: 'string', example: 'John Doe' },
                        receiver_name: { type: 'string', example: 'Jane Smith' },
                        message: { type: 'string', example: 'Hello, is this product still available?' },
                        created_at: { type: 'string', format: 'date-time' }
                    }
                },
                Error: {
                    type: 'object',
                    properties: {
                        message: { type: 'string', example: 'Error message' },
                        errors: { 
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    msg: { type: 'string' },
                                    param: { type: 'string' },
                                    location: { type: 'string' }
                                }
                            }
                        }
                    }
                },
                LoginRequest: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', example: 'john@example.com' },
                        password: { type: 'string', example: 'password123' }
                    }
                },
                RegisterRequest: {
                    type: 'object',
                    required: ['name', 'email', 'password'],
                    properties: {
                        name: { type: 'string', example: 'John Doe' },
                        email: { type: 'string', example: 'john@example.com' },
                        password: { type: 'string', example: 'password123' }
                    }
                },
                ProductRequest: {
                    type: 'object',
                    required: ['title', 'price'],
                    properties: {
                        title: { type: 'string', example: 'Fresh Cassava' },
                        description: { type: 'string', example: 'Freshly harvested cassava from local farm' },
                        price: { type: 'number', example: 25.99 },
                        image_url: { type: 'string', example: 'https://example.com/cassava.jpg' }
                    }
                },
                ServiceRequest: {
                    type: 'object',
                    required: ['title', 'price'],
                    properties: {
                        title: { type: 'string', example: 'Plumbing Services' },
                        description: { type: 'string', example: 'Professional plumbing repair and installation' },
                        price: { type: 'number', example: 50.00 }
                    }
                },
                MessageRequest: {
                    type: 'object',
                    required: ['receiver_id', 'message'],
                    properties: {
                        receiver_id: { type: 'integer', example: 2 },
                        message: { type: 'string', example: 'Hello, is this product still available?' }
                    }
                }
            },
            responses: {
                UnauthorizedError: {
                    description: 'Access token is missing or invalid',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    message: { type: 'string', example: 'Not authorized' }
                                }
                            }
                        }
                    }
                },
                NotFoundError: {
                    description: 'Resource not found',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    message: { type: 'string', example: 'Resource not found' }
                                }
                            }
                        }
                    }
                },
                ValidationError: {
                    description: 'Validation error',
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/Error'
                            }
                        }
                    }
                }
            }
        },
        tags: [
            {
                name: 'Authentication',
                description: 'User authentication endpoints'
            },
            {
                name: 'Products',
                description: 'Product marketplace management'
            },
            {
                name: 'Services',
                description: 'Services marketplace management'
            },
            {
                name: 'Chat',
                description: 'Messaging system between users'
            }
        ]
    },
    apis: ['./routes/*.js', './controllers/*.js'], // Path to the API docs
};

const specs = swaggerJsdoc(options);

module.exports = specs;