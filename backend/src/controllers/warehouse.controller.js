import { z } from 'zod';
import warehouseService from '../services/warehouse.service.js';

const optionalNullableString = (max) =>
  z.union([z.string().max(max), z.literal(''), z.null()]).optional();

const managerIdSchema = z.preprocess(
  (val) => (val === '' || val === undefined ? null : val),
  z.union([z.coerce.number().int().positive(), z.null()]).optional()
);

const createSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  code: z.string().min(2, 'Code must be at least 2 characters').max(30),
  address: optionalNullableString(255),
  description: optionalNullableString(500),
  capacity: z.coerce.number().min(0, 'Capacity must be greater than or equal to 0').optional().nullable(),
  managerId: managerIdSchema,
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

const updateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).optional(),
  code: z.string().min(2, 'Code must be at least 2 characters').max(30).optional(),
  address: optionalNullableString(255),
  description: optionalNullableString(500),
  capacity: z.coerce.number().min(0, 'Capacity must be greater than or equal to 0').optional().nullable(),
  managerId: managerIdSchema,
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

const listQuerySchema = z.object({
  search: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  sortBy: z.enum(['name', 'code', 'createdAt', 'updatedAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

const parseId = (rawId) => {
  const id = parseInt(rawId, 10);
  if (Number.isNaN(id)) {
    const error = new Error('Invalid warehouse ID');
    error.statusCode = 400;
    throw error;
  }
  return id;
};

const normalizeNullableStrings = (data) => {
  const next = { ...data };
  if (next.address === '') next.address = null;
  if (next.description === '') next.description = null;
  return next;
};

export const listWarehouses = async (req, res, next) => {
  try {
    const validation = listQuerySchema.safeParse(req.query);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }

    const result = await warehouseService.listWarehouses(validation.data);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getWarehouse = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const warehouse = await warehouseService.getWarehouseById(id);
    res.status(200).json(warehouse);
  } catch (error) {
    next(error);
  }
};

export const getWarehouseOptions = async (req, res, next) => {
  try {
    const options = await warehouseService.getActiveOptions();
    res.status(200).json(options);
  } catch (error) {
    next(error);
  }
};

export const createWarehouse = async (req, res, next) => {
  try {
    const validation = createSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }

    const created = await warehouseService.createWarehouse(normalizeNullableStrings(validation.data));
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
};

export const updateWarehouse = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const validation = updateSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }

    const updated = await warehouseService.updateWarehouse(id, normalizeNullableStrings(validation.data));
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

export const patchWarehouseStatus = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const { status } = req.body;

    if (!status || !['ACTIVE', 'INACTIVE'].includes(status)) {
      const error = new Error('Status must be ACTIVE or INACTIVE');
      error.statusCode = 400;
      throw error;
    }

    const updated = await warehouseService.updateWarehouseStatus(id, status);
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

export default {
  listWarehouses,
  getWarehouse,
  getWarehouseOptions,
  createWarehouse,
  updateWarehouse,
  patchWarehouseStatus,
};
