import { z } from 'zod';

export const createProductSchema = z.object({
  sku: z.string().min(1, 'SKU is required'),
  name: z.string().min(1, 'Product name is required'),
  description: z.string().optional(),
  price: z.number().positive('Price must be a positive number'),
  categoryId: z.number().int().positive('Category ID must be a positive integer'),
  supplierId: z.number().int().positive('Supplier ID must be a positive integer').optional(),
});

export const updateProductSchema = z.object({
  sku: z.string().min(1, 'SKU is required').optional(),
  name: z.string().min(1, 'Product name is required').optional(),
  description: z.string().optional(),
  price: z.number().positive('Price must be a positive number').optional(),
  categoryId: z.number().int().positive('Category ID must be a positive integer').optional(),
  supplierId: z.number().int().positive('Supplier ID must be a positive integer').optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
