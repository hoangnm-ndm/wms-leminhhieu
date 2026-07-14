import { z } from 'zod';
import customerService from '../services/customer.service.js';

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
    const error = new Error('Invalid customer ID');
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

export const listCustomers = async (req, res, next) => {
  try {
    res.status(200).json(await customerService.listCustomers(req.query));
  } catch (error) {
    next(error);
  }
};

export const getCustomerOptions = async (req, res, next) => {
  try {
    res.status(200).json(await customerService.getActiveOptions());
  } catch (error) {
    next(error);
  }
};

export const getCustomer = async (req, res, next) => {
  try {
    res.status(200).json(await customerService.getCustomerById(parseId(req.params.id)));
  } catch (error) {
    next(error);
  }
};

export const createCustomer = async (req, res, next) => {
  try {
    const validation = createSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }
    res.status(201).json(await customerService.createCustomer(clean(validation.data)));
  } catch (error) {
    next(error);
  }
};

export const updateCustomer = async (req, res, next) => {
  try {
    const validation = updateSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }
    res.status(200).json(await customerService.updateCustomer(parseId(req.params.id), clean(validation.data)));
  } catch (error) {
    next(error);
  }
};

export const patchCustomerStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status || !['ACTIVE', 'INACTIVE'].includes(status)) {
      const error = new Error('Status must be ACTIVE or INACTIVE');
      error.statusCode = 400;
      throw error;
    }
    res.status(200).json(await customerService.updateCustomerStatus(parseId(req.params.id), status));
  } catch (error) {
    next(error);
  }
};
