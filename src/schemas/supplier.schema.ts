import { z } from 'zod';

export const createSupplierSchema = z.object({
  name: z.string().min(1, 'Supplier name is required'),
  contactName: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Email must be a valid email address').optional().or(z.literal('')),
});

export const updateSupplierSchema = z.object({
  name: z.string().min(1, 'Supplier name is required').optional(),
  contactName: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Email must be a valid email address').optional().or(z.literal('')),
});

export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
