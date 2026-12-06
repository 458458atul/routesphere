import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'RouteSphere API',
      version: '1.0.0',
      description: 'Fleet, Shipment, Dispatch & Real-Time Delivery Tracking Platform API',
    },
    servers: [
      {
        url: 'http://localhost:4100',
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
  },
  apis: ['./src/modules/**/*.routes.ts'], 
};

export const swaggerSpec = swaggerJsdoc(options);