import * as z from 'zod';

export const warehouseSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  code: z
    .string()
    .min(2, 'Code must be at least 2 characters')
    .max(30)
    .regex(/^[A-Za-z0-9_-]+$/, 'Code may only contain letters, numbers, underscore or hyphen'),
  address: z.string().max(255).optional().or(z.literal('')),
  description: z.string().max(500).optional().or(z.literal('')),
  capacity: z
    .union([z.coerce.number().min(0, 'Capacity must be >= 0'), z.literal('')])
    .optional(),
  managerId: z.union([z.coerce.number().positive(), z.literal('')]).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
});

export const toWarehousePayload = (data) => {
  const payload = {
    name: data.name.trim(),
    code: data.code.trim(),
    address: data.address?.trim() || null,
    description: data.description?.trim() || null,
    status: data.status,
  };

  if (data.capacity === '' || data.capacity === undefined || data.capacity === null) {
    payload.capacity = null;
  } else {
    payload.capacity = Number(data.capacity);
  }

  if (data.managerId === '' || data.managerId === undefined || data.managerId === null) {
    payload.managerId = null;
  } else {
    payload.managerId = Number(data.managerId);
  }

  return payload;
};
