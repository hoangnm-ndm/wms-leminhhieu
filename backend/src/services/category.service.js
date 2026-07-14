import categoryRepository from '../repositories/category.repository.js';

const CODE_PATTERN = /^[A-Z0-9_-]+$/;

export const normalizeCode = (code) => String(code).trim().toUpperCase();

const assertValidCode = (code) => {
  if (!CODE_PATTERN.test(code)) {
    const error = new Error('Category code must contain only letters, numbers, underscore or hyphen');
    error.statusCode = 400;
    throw error;
  }
};

export const listCategories = async (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 50));
  const where = {};

  if (query.search?.trim()) {
    const term = query.search.trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { code: { contains: term, mode: 'insensitive' } },
    ];
  }

  const [data, total] = await Promise.all([
    categoryRepository.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { name: 'asc' },
    }),
    categoryRepository.count(where),
  ]);

  return {
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};

export const getCategoryOptions = async () => categoryRepository.findOptions();

export const getCategoryById = async (id) => {
  const category = await categoryRepository.findById(id);
  if (!category) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }
  return category;
};

export const createCategory = async (payload) => {
  const code = normalizeCode(payload.code);
  assertValidCode(code);

  if (await categoryRepository.findByCode(code)) {
    const error = new Error('Category code already exists');
    error.statusCode = 409;
    throw error;
  }

  return categoryRepository.create({
    name: payload.name.trim(),
    code,
    description: payload.description ?? null,
  });
};

export const updateCategory = async (id, payload) => {
  const category = await categoryRepository.findById(id);
  if (!category) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }

  const data = {};
  if (payload.name !== undefined) data.name = payload.name.trim();
  if (payload.description !== undefined) data.description = payload.description;

  if (payload.code !== undefined) {
    const code = normalizeCode(payload.code);
    assertValidCode(code);
    if (code !== category.code) {
      const existing = await categoryRepository.findByCode(code);
      if (existing) {
        const error = new Error('Category code already exists');
        error.statusCode = 409;
        throw error;
      }
    }
    data.code = code;
  }

  return categoryRepository.update(id, data);
};

export const deleteCategory = async (id) => {
  const category = await categoryRepository.findById(id);
  if (!category) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }

  if (category._count?.products > 0) {
    const error = new Error('Cannot delete category that still has products');
    error.statusCode = 409;
    throw error;
  }

  await categoryRepository.remove(id);
  return { id, deleted: true };
};

export default {
  listCategories,
  getCategoryOptions,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
