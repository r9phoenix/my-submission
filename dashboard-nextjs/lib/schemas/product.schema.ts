import { z } from 'zod';

// Mirrors the Product shape returned by api-nodejs's model layer.
export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  status: z.enum(['active', 'inactive', 'discontinued']),
  createdAt: z.string(),
  updatedAt: z.string(),
});

// The API wraps responses in { data: ... } — matches your controller's
// res.json({ data: ... }) pattern exactly.
export const productListResponseSchema = z.object({
  data: z.array(productSchema),
});

export const productResponseSchema = z.object({
  data: productSchema,
});

export type Product = z.infer<typeof productSchema>;
export type ProductListResponse = z.infer<typeof productListResponseSchema>;
export type ProductResponse = z.infer<typeof productResponseSchema>;