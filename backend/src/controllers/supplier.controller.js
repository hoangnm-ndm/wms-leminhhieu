import { z } from 'zod';
import supplierService from '../services/supplier.service.js';

const optionalText = (max) => z.union([z.string().max(max), z.literal(''), z.null()]).optional();

const createSchema = z.object({
  name: z.string().min(2).max(150),
  code: z.string().min(2).max(30),
  contactName: optionalText(100),
  email: z.union([z.string().email('Invalid email'), z.literal(''), z.null()]).optional(),
  phone: optionalText(30),
  address: optionalText(255),
  taxCode: optionalText(50),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

const updateSchema = createSchema.partial();

const parseId = (raw) => {
  const id = parseInt(raw, 10);
  if (Number.isNaN(id)) {
    const error = new Error('Invalid supplier ID');
    error.statusCode = 400;
    throw error;
  }
  return id;
};

const clean = (data) => {
  const next = { ...data };
  ['contactName', 'email', 'phone', 'address', 'taxCode'].forEach((key) => {
    if (next[key] === '') next[key] = null;
  });
  return next;
};

export const listSuppliers = async (req, res, next) => {
  try {
    res.status(200).json(await supplierService.listSuppliers(req.query));
  } catch (error) {
    next(error);
  }
};

export const getSupplierOptions = async (req, res, next) => {
  try {
    res.status(200).json(await supplierService.getActiveOptions());
  } catch (error) {
    next(error);
  }
};

export const getSupplier = async (req, res, next) => {
  try {
    res.status(200).json(await supplierService.getSupplierById(parseId(req.params.id)));
  } catch (error) {
    next(error);
  }
};

export const createSupplier = async (req, res, next) => {
  try {
    const validation = createSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }
    res.status(201).json(await supplierService.createSupplier(clean(validation.data)));
  } catch (error) {
    next(error);
  }
};

export const updateSupplier = async (req, res, next) => {
  try {
    const validation = updateSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }
    res.status(200).json(await supplierService.updateSupplier(parseId(req.params.id), clean(validation.data)));
  } catch (error) {
    next(error);
  }
};

export const patchSupplierStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status || !['ACTIVE', 'INACTIVE'].includes(status)) {
      const error = new Error('Status must be ACTIVE or INACTIVE');
      error.statusCode = 400;
      throw error;
    }
    res.status(200).json(await supplierService.updateSupplierStatus(parseId(req.params.id), status));
  } catch (error) {
    next(error);
  }
};
