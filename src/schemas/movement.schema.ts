import { z } from 'zod';

export const createEntryMovementSchema = z.object({
  type: z.literal('ENTRY'),
  productLocationId: z.number().int().positive('Product Location ID must be a positive integer'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
  notes: z.string().optional(),
});

export const createExitMovementSchema = z.object({
  type: z.literal('EXIT'),
  productLocationId: z.number().int().positive('Product Location ID must be a positive integer'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
  notes: z.string().optional(),
});

export const createAdjustmentMovementSchema = z.object({
  type: z.literal('ADJUSTMENT'),
  productLocationId: z.number().int().positive('Product Location ID must be a positive integer'),
  quantity: z.number().int().refine((val) => val !== 0, 'Adjustment quantity cannot be zero'),
  notes: z.string().optional(),
});

export const createTransferMovementSchema = z.object({
  type: z.literal('TRANSFER'),
  sourceProductLocationId: z.number().int().positive('Source Product Location ID must be a positive integer'),
  targetProductLocationId: z.number().int().positive('Target Product Location ID must be a positive integer'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
  notes: z.string().optional(),
});

export const createMovementSchema = z.discriminatedUnion('type', [
  createEntryMovementSchema,
  createExitMovementSchema,
  createAdjustmentMovementSchema,
  createTransferMovementSchema,
]);

export type CreateEntryMovementInput = z.infer<typeof createEntryMovementSchema>;
export type CreateExitMovementInput = z.infer<typeof createExitMovementSchema>;
export type CreateAdjustmentMovementInput = z.infer<typeof createAdjustmentMovementSchema>;
export type CreateTransferMovementInput = z.infer<typeof createTransferMovementSchema>;
export type CreateMovementInput = z.infer<typeof createMovementSchema>;
