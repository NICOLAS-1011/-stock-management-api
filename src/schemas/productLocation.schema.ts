import { z } from 'zod';

export const createProductLocationSchema = z.object({
  productId: z.number().int().positive('Product ID must be a positive integer'),
  locationId: z.number().int().positive('Location ID must be a positive integer'),
  currentStock: z.number().int().nonnegative('Current stock must be a non-negative integer'),
  minimumStock: z.number().int().nonnegative('Minimum stock must be a non-negative integer'),
});

export const updateProductLocationSchema = z.object({
  productId: z.number().int().positive('Product ID must be a positive integer').optional(),
  locationId: z.number().int().positive('Location ID must be a positive integer').optional(),
  currentStock: z.number().int().nonnegative('Current stock must be a non-negative integer').optional(),
  minimumStock: z.number().int().nonnegative('Minimum stock must be a non-negative integer').optional(),
});

export type CreateProductLocationInput = z.infer<typeof createProductLocationSchema>;
export type UpdateProductLocationInput = z.infer<typeof updateProductLocationSchema>;
