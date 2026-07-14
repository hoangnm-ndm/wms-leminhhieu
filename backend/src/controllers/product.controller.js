import { z } from 'zod';
import productService from '../services/product.service.js';

const optionalText = (max) => z.union([z.string().max(max), z.literal(''), z.null()]).optional();

const createSchema = z.object({
  name: z.string().min(2).max(150),
  sku: z.string().min(2).max(50),
  barcode: optionalText(50),
  description: optionalText(1000),
  unit: z.string().min(1).max(30),
  imageUrl: optionalText(500),
  categoryId: z.coerce.number().int().positive('Category is required'),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  minStock: z.coerce.number().min(0).optional(),
  maxStock: z.coerce.number().min(0).optional(),
});

const updateSchema = createSchema.partial();

const parseId = (raw) => {
  const id = parseInt(raw, 10);
  if (Number.isNaN(id)) {
    const error = new Error('Invalid product ID');
    error.statusCode = 400;
    throw error;
  }
  return id;
};

const clean = (data) => {
  const next = { ...data };
  ['barcode', 'description', 'imageUrl'].forEach((key) => {
    if (next[key] === '') next[key] = null;
  });
  return next;
};

export const listProducts = async (req, res, next) => {
  try {
    res.status(200).json(await productService.listProducts(req.query));
  } catch (error) {
    next(error);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    res.status(200).json(await productService.getProductById(parseId(req.params.id)));
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const validation = createSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }
    res.status(201).json(await productService.createProduct(clean(validation.data)));
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const validation = updateSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }
    res.status(200).json(await productService.updateProduct(parseId(req.params.id), clean(validation.data)));
  } catch (error) {
    next(error);
  }
};

export const patchProductStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status || !['ACTIVE', 'INACTIVE'].includes(status)) {
      const error = new Error('Status must be ACTIVE or INACTIVE');
      error.statusCode = 400;
      throw error;
    }
    res.status(200).json(await productService.updateProductStatus(parseId(req.params.id), status));
  } catch (error) {
    next(error);
  }
};
