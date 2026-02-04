import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { AppError } from './utils/AppError';

const app: Express = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Placeholder route mounts (to be implemented in future tasks)
// app.use('/api/auth', authRoutes);
// app.use('/api/users', userRoutes);
// app.use('/api/categories', categoryRoutes);
// app.use('/api/locations', locationRoutes);
// app.use('/api/suppliers', supplierRoutes);
// app.use('/api/products', productRoutes);
// app.use('/api/product-locations', productLocationRoutes);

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
