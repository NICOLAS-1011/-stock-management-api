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
    error: 'Not Found',
    message: `Route ${_req.method} ${_req.path} not found`,
  });
});

// Global error handler (must be last middleware)
app.use(
  (
    err: Error | AppError,
    _req: Request,
    res: Response,
    _next: NextFunction
  ) => {
    const statusCode =
      err instanceof AppError ? err.statusCode : 500;
    const message = err.message || 'Internal Server Error';

    console.error(`[Error] ${statusCode}: ${message}`);

    res.status(statusCode).json({
      error: statusCode === 500 ? 'Internal Server Error' : message,
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  }
);

export default app;
