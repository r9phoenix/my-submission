import { z } from 'zod';

// Schema for POST /api/products request body
export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.number().nonnegative('Price must be zero or positive'),
  status: z.enum(['active', 'inactive', 'discontinued']),
});

// Schema for PUT /api/products/:id/status request body
export const updateStatusSchema = z.object({
  status: z.enum(['active', 'inactive', 'discontinued']),
});

// Types inferred directly from the schemas above — never hand-written.
// If a field is added/removed from the schema, these types update
// automatically with zero manual sync.
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;