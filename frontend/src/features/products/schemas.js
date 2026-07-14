import * as z from 'zod';

export const categorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  code: z.string().min(2).max(30).regex(/^[A-Za-z0-9_-]+$/, 'Invalid code format'),
  description: z.string().max(500).optional().or(z.literal('')),
});

export const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(150),
  sku: z.string().min(2).max(50).regex(/^[A-Za-z0-9_-]+$/, 'Invalid SKU format'),
  barcode: z.string().max(50).optional().or(z.literal('')),
  description: z.string().max(1000).optional().or(z.literal('')),
  unit: z.string().min(1, 'Unit is required').max(30),
  imageUrl: z.string().max(500).optional().or(z.literal('')),
  categoryId: z.coerce.number().positive('Category is required'),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  minStock: z.coerce.number().min(0).optional(),
  maxStock: z.coerce.number().min(0).optional(),
}).refine((data) => Number(data.minStock ?? 0) <= Number(data.maxStock ?? 999999), {
  message: 'minStock cannot be greater than maxStock',
  path: ['minStock'],
});

export const toProductPayload = (data) => ({
  name: data.name.trim(),
  sku: data.sku.trim(),
  barcode: data.barcode?.trim() || null,
  description: data.description?.trim() || null,
  unit: data.unit.trim(),
  imageUrl: data.imageUrl?.trim() || null,
  categoryId: Number(data.categoryId),
  status: data.status,
  minStock: data.minStock === '' || data.minStock === undefined ? 0 : Number(data.minStock),
  maxStock: data.maxStock === '' || data.maxStock === undefined ? 999999 : Number(data.maxStock),
});
