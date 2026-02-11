import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Scalable REST API',
      version: '1.0.0',
      description: 'JWT auth + RBAC + tasks CRUD'
    },
    servers: [{ url: 'http://localhost:5002' }],
    tags: [
      { name: 'Health', description: 'Service health endpoints' },
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Users', description: 'User management endpoints' },
      { name: 'Tasks', description: 'Task management endpoints' }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        RegisterInput: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 50, example: 'John Doe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', minLength: 8, example: 'StrongPass123' },
            role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
            adminSecret: { type: 'string', example: 'optional-admin-secret' }
          }
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            password: { type: 'string', example: 'StrongPass123' }
          }
        },
        TaskInput: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', minLength: 1, maxLength: 120, example: 'Write API docs' },
            description: {
              type: 'string',
              maxLength: 500,
              example: 'Document all task endpoints in Swagger'
            },
            status: { type: 'string', enum: ['pending', 'in_progress', 'done'], example: 'pending' }
          }
        },
        TaskUpdateInput: {
          type: 'object',
          properties: {
            title: { type: 'string', minLength: 1, maxLength: 120, example: 'Update API docs' },
            description: {
              type: 'string',
              maxLength: 500,
              example: 'Add missing response schemas'
            },
            status: { type: 'string', enum: ['pending', 'in_progress', 'done'], example: 'in_progress' }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '67a7fc6f0f44c161f8af6b18' },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Task: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '67a8fd8dbf50c8d76fd9e560' },
            title: { type: 'string', example: 'Write API docs' },
            description: {
              type: 'string',
              example: 'Document all task endpoints in Swagger'
            },
            status: { type: 'string', enum: ['pending', 'in_progress', 'done'], example: 'pending' },
            owner: { type: 'string', example: '67a7fc6f0f44c161f8af6b18' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        AuthData: {
          type: 'object',
          properties: {
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
            user: { $ref: '#/components/schemas/User' }
          }
        },
        HealthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'API v1 is healthy' }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Login successful' },
            data: { $ref: '#/components/schemas/AuthData' }
          }
        },
        MeResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { $ref: '#/components/schemas/User' }
          }
        },
        UsersListResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/User' }
            }
          }
        },
        TaskResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Task created' },
            data: { $ref: '#/components/schemas/Task' }
          }
        },
        TaskListData: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: { $ref: '#/components/schemas/Task' }
            },
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 10 },
            total: { type: 'integer', example: 2 },
            pages: { type: 'integer', example: 1 }
          }
        },
        TaskListResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: { $ref: '#/components/schemas/TaskListData' }
          }
        },
        MessageResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Task deleted' }
          }
        },
        ValidationErrorDetail: {
          type: 'object',
          properties: {
            type: { type: 'string', example: 'field' },
            value: { type: 'string', example: 'not-an-email' },
            msg: { type: 'string', example: 'Email must be valid' },
            path: { type: 'string', example: 'email' },
            location: { type: 'string', example: 'body' }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Unauthorized' }
          }
        },
        ValidationErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validation failed' },
            details: {
              type: 'array',
              items: { $ref: '#/components/schemas/ValidationErrorDetail' }
            }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        },
        ForbiddenError: {
          description: 'Forbidden',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        },
        NotFoundError: {
          description: 'Not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        },
        ConflictError: {
          description: 'Conflict',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        },
        ValidationError: {
          description: 'Validation failed',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ValidationErrorResponse' }
            }
          }
        }
      }
    }
  },
  apis: ['./src/modules/**/*.routes.js', './src/routes/**/*.js']
});
