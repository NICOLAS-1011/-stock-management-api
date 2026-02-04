import { z } from 'zod';

export const createProductLocationSchema = z.object({
  productId: z.number().int().positive('Product ID must be a positive integer'),
  locationId: z.number().int().positive('Location ID must be a positive integer'),
  minimumStock: z.number().int().nonnegative('Minimum stock must be non-negative').optional(),
});

export const updateProductLocationSchema = z.object({
  minimumStock: z.number().int().nonnegative('Minimum stock must be non-negative'),
});

export type CreateProductLocationInput = z.infer<typeof createProductLocationSchema>;
export type UpdateProductLocationInput = z.infer<typeof updateProductLocationSchema>;
