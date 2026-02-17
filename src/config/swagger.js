const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Fintech Payment API Simulator',
            version: '1.0.0',
            description: 'A production-ready Fintech Payment API Simulator mocking a real payment gateway.',
        },
        servers: [
            {
                url: 'http://localhost:3000/api/v1',
                description: 'Local server',
            },
        ],
        components: {
            securitySchemes: {
                ApiKeyAuth: {
                    type: 'apiKey',
                    in: 'header',
                    name: 'x-api-key',
                },
            },
            schemas: {
                Payment: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        amount: { type: 'number', format: 'float' },
                        currency: { type: 'string' },
                        status: { type: 'string', enum: ['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'] },
                        transaction_reference: { type: 'string' },
                        created_at: { type: 'string', format: 'date-time' },
                    },
                },
                Refund: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        amount: { type: 'number', format: 'float' },
                        status: { type: 'string', enum: ['SUCCESS', 'FAILED'] },
                        created_at: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
        security: [
            {
                ApiKeyAuth: [],
            },
        ],
    },
    apis: ['./src/routes/*.js'], // Files containing annotations
};

// Start simple, user asked for "Swagger UI with OpenAPI 3.0 spec".
// Since we used express-generated routes, we might not have JSDoc annotations.
// We should either add annotations to routes OR provide a static swagger.yaml.
// Given the prompt "Document all endpoints", writing a YAML/JSON is often cleaner than cluttering code with JSDoc if we haven't done it yet.
// However, the user also mentioned "Interactive API testing enabled". 
// I'll create a manual JSON/YAML object in a separate file `swagger.yaml` for completeness (or just inline it here).
// Let's use `swagger.json` approach for simplicity as user asked for "Swagger UI".

// To make it easier, I will write the basic spec here.
const swaggerValidSpec = {
    openapi: '3.0.0',
    info: {
        title: 'Fintech Payment API Simulator',
        version: '1.0.0',
        description: 'Simulated Payment Gateway API',
    },
    servers: [
        { url: 'http://localhost:3000/api/v1' }
    ],
    components: {
        securitySchemes: {
            ApiKeyAuth: {
                type: 'apiKey',
                in: 'header',
                name: 'x-api-key'
            }
        }
    },
    security: [{ ApiKeyAuth: [] }],
    paths: {
        '/payments': {
            post: {
                summary: 'Create a payment',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    amount: { type: 'number', example: 100.50 },
                                    currency: { type: 'string', example: 'USD' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: { description: 'Payment created' }
                }
            }
        },
        '/payments/{id}': {
            get: {
                summary: 'Get payment details',
                parameters: [
                    { in: 'path', name: 'id', required: true, schema: { type: 'string' } }
                ],
                responses: {
                    200: { description: 'Payment details' },
                    404: { description: 'Not found' }
                }
            }
        },
        '/payments/{id}/refund': {
            post: {
                summary: 'Refund a payment',
                parameters: [
                    { in: 'path', name: 'id', required: true, schema: { type: 'string' } }
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    amount: { type: 'number', example: 50.00 }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Refund processed' }
                }
            }
        },
        '/webhooks/register': {
            post: {
                summary: 'Register a webhook',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    url: { type: 'string', example: 'https://example.com/webhook' },
                                    secret: { type: 'string', example: 'shared-secret' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    201: { description: 'Webhook registered' }
                }
            }
        }
    }
};

module.exports = swaggerValidSpec;
