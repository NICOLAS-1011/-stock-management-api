import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { AppError } from './utils/AppError';
import authRoutes from './routes/auth.routes';
import categoryRoutes from './routes/category.routes';
import locationRoutes from './routes/location.routes';
import supplierRoutes from './routes/supplier.routes';
import userRoutes from './routes/user.routes';
import productRoutes from './routes/product.routes';
import productLocationRoutes from './routes/productLocation.routes';
import movementRoutes from './routes/movement.routes';
import reportRoutes from './routes/report.routes';
import { authenticate } from './middleware/auth.middleware';
import { swaggerSpec, swaggerUi } from './swagger';

const app: Express = express();

// Middleware
app.use(cors());
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.get('/api/test-protected', authenticate, (req: Request, res: Response) => {
  res.json({ message: 'Protected route works', user: req.user });
});

// Swagger documentation - JSON spec endpoint
app.get('/swagger.json', (_req: Request, res: Response) => {
  res.json(swaggerSpec);
});
// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/product-locations', productLocationRoutes);
app.use('/api/movements', movementRoutes);
app.use('/api/reports', reportRoutes);

// 404 handler for undefined routes
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${_req.method} ${_req.path} not found`,
      code: 'NOT_FOUND',
    },
  });
});

// Global error handler (must be last middleware)
app.use(
  (
    err: any,
    _req: Request,
    res: Response,
    _next: NextFunction
  ) => {
    console.error('[Error]', err);

    // AppError (custom errors)
    if (err instanceof AppError || err.statusCode) {
      return res.status(err.statusCode || 500).json({
        success: false,
        error: {
          message: err.message,
          code: err.code,
        },
      });
    }

    // Prisma errors
    if (err.code?.startsWith('P')) {
      if (err.code === 'P2002') {
        return res.status(409).json({
          success: false,
          error: {
            message: 'Duplicate entry',
            code: 'DUPLICATE_ENTRY',
            details: {
              field: err.meta?.target?.[0],
            },
          },
        });
      }
      if (err.code === 'P2025') {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Record not found',
            code: 'NOT_FOUND',
          },
        });
      }
      // Generic Prisma error
      return res.status(400).json({
        success: false,
        error: {
          message: 'Database error',
          code: err.code,
        },
      });
    }

    // Zod validation errors
    if (err.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation error',
          code: 'VALIDATION_ERROR',
          details: err.errors.map((e: any) => ({
            path: e.path.join('.'),
            message: e.message,
          })),
        },
      });
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Invalid token',
          code: 'INVALID_TOKEN',
        },
      });
    }

    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Token expired',
          code: 'TOKEN_EXPIRED',
        },
      });
    }

    // Generic 500 error
    return res.status(500).json({
      success: false,
      error: {
        message: 'Internal server error',
        code: 'INTERNAL_SERVER_ERROR',
      },
    });
  }
);

export default app;
