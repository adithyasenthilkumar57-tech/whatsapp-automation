const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Nexeon WhatsApp CRM API',
      version: '1.0.0',
      description: 'Production-ready CRM and WhatsApp messaging platform API',
      contact: {
        name: 'Nexeon CRM Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Dashboard', description: 'Analytics and dashboard' },
      { name: 'Contacts', description: 'Contact management' },
      { name: 'Templates', description: 'Message templates' },
      { name: 'Campaigns', description: 'Campaign management' },
      { name: 'Settings', description: 'Application settings' },
      { name: 'Admin', description: 'Admin panel' },
    ],
    paths: {
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: 'Health check',
          security: [],
          responses: { 200: { description: 'API is running' } },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password', 'firstName', 'lastName'],
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string', minLength: 8 },
                    firstName: { type: 'string' },
                    lastName: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: 'User registered successfully' },
            409: { description: 'Email already exists' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login with credentials',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Login successful' },
            401: { description: 'Invalid credentials' },
          },
        },
      },
      '/api/contacts': {
        get: {
          tags: ['Contacts'],
          summary: 'List contacts with pagination and filtering',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'INVALID'] } },
          ],
          responses: { 200: { description: 'Paginated contact list' } },
        },
        post: {
          tags: ['Contacts'],
          summary: 'Create a new contact',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['phone'],
                  properties: {
                    phone: { type: 'string' },
                    name: { type: 'string' },
                    email: { type: 'string' },
                    business: { type: 'string' },
                    city: { type: 'string' },
                    notes: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: { 201: { description: 'Contact created' } },
        },
      },
      '/api/templates': {
        get: {
          tags: ['Templates'],
          summary: 'List all templates',
          responses: { 200: { description: 'Template list' } },
        },
        post: {
          tags: ['Templates'],
          summary: 'Create a new template',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'body'],
                  properties: {
                    name: { type: 'string' },
                    body: { type: 'string' },
                    category: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: { 201: { description: 'Template created' } },
        },
      },
      '/api/campaigns': {
        get: {
          tags: ['Campaigns'],
          summary: 'List campaigns',
          responses: { 200: { description: 'Campaign list' } },
        },
        post: {
          tags: ['Campaigns'],
          summary: 'Create a new campaign',
          responses: { 201: { description: 'Campaign created' } },
        },
      },
      '/api/campaigns/{id}/start': {
        post: {
          tags: ['Campaigns'],
          summary: 'Start a campaign',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Campaign started' } },
        },
      },
      '/api/dashboard/stats': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get dashboard analytics',
          responses: { 200: { description: 'Dashboard statistics' } },
        },
      },
      '/api/settings': {
        get: {
          tags: ['Settings'],
          summary: 'Get user settings',
          responses: { 200: { description: 'Settings retrieved' } },
        },
        put: {
          tags: ['Settings'],
          summary: 'Update settings',
          responses: { 200: { description: 'Settings updated' } },
        },
      },
      '/api/admin/users': {
        get: {
          tags: ['Admin'],
          summary: 'List all users (admin only)',
          responses: { 200: { description: 'User list' } },
        },
      },
    },
  },
  apis: [],
};

module.exports = swaggerJsdoc(options);
