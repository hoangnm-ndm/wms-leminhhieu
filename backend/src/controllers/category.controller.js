import { z } from 'zod';
import categoryService from '../services/category.service.js';

const createSchema = z.object({
  name: z.string().min(2).max(100),
  code: z.string().min(2).max(30),
  description: z.union([z.string().max(500), z.literal(''), z.null()]).optional(),
});

const updateSchema = createSchema.partial();

const parseId = (raw) => {
  const id = parseInt(raw, 10);
  if (Number.isNaN(id)) {
    const error = new Error('Invalid category ID');
    error.statusCode = 400;
    throw error;
  }
  return id;
};

const clean = (data) => {
  const next = { ...data };
  if (next.description === '') next.description = null;
  return next;
};

export const listCategories = async (req, res, next) => {
  try {
    const result = await categoryService.listCategories(req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getCategoryOptions = async (req, res, next) => {
  try {
    res.status(200).json(await categoryService.getCategoryOptions());
  } catch (error) {
    next(error);
  }
};

export const getCategory = async (req, res, next) => {
  try {
    res.status(200).json(await categoryService.getCategoryById(parseId(req.params.id)));
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const validation = createSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }
    res.status(201).json(await categoryService.createCategory(clean(validation.data)));
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const validation = updateSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map((e) => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }
    res.status(200).json(await categoryService.updateCategory(parseId(req.params.id), clean(validation.data)));
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    res.status(200).json(await categoryService.deleteCategory(parseId(req.params.id)));
  } catch (error) {
    next(error);
  }
};
