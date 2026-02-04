import { z } from 'zod';

// Base schema for common fields
const baseMovementSchema = z.object({
  quantity: z.number().int().positive('Quantity must be a positive integer'),
  productLocationId: z.number().int().positive('Product Location ID must be a positive integer'),
  userId: z.number().int().positive('User ID must be a positive integer'),
  notes: z.string().optional(),
});

// ENTRY movement: only requires source location
export const createEntryMovementSchema = baseMovementSchema.extend({
  type: z.literal('ENTRY'),
});

// EXIT movement: only requires source location
export const createExitMovementSchema = baseMovementSchema.extend({
  type: z.literal('EXIT'),
});

// ADJUSTMENT movement: only requires source location
export const createAdjustmentMovementSchema = baseMovementSchema.extend({
  type: z.literal('ADJUSTMENT'),
});

// TRANSFER movement: requires both source and target locations
export const createTransferMovementSchema = baseMovementSchema.extend({
  type: z.literal('TRANSFER'),
  targetProductLocationId: z.number().int().positive('Target Product Location ID must be a positive integer'),
});

// Union type for all movement types
export const createMovementSchema = z.union([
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
