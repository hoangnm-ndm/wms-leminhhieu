import productRepository from '../repositories/product.repository.js';
import categoryRepository from '../repositories/category.repository.js';

const SKU_PATTERN = /^[A-Z0-9_-]+$/;
const ALLOWED_SORT = ['name', 'sku', 'createdAt', 'updatedAt'];

export const normalizeSku = (sku) => String(sku).trim().toUpperCase();

const assertValidSku = (sku) => {
  if (!SKU_PATTERN.test(sku)) {
    const error = new Error('SKU must contain only letters, numbers, underscore or hyphen');
    error.statusCode = 400;
    throw error;
  }
};

const assertCategoryExists = async (categoryId) => {
  const category = await categoryRepository.findById(categoryId);
  if (!category) {
    const error = new Error('Selected category is invalid');
    error.statusCode = 400;
    throw error;
  }
};

const assertStockRange = (minStock, maxStock) => {
  if (minStock !== undefined && maxStock !== undefined && Number(minStock) > Number(maxStock)) {
    const error = new Error('minStock cannot be greater than maxStock');
    error.statusCode = 400;
    throw error;
  }
};

export const listProducts = async (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const sortBy = ALLOWED_SORT.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  const where = {};
  if (['ACTIVE', 'INACTIVE'].includes(query.status)) where.status = query.status;
  if (query.categoryId) where.categoryId = Number(query.categoryId);

  if (query.search?.trim()) {
    const term = query.search.trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { sku: { contains: term, mode: 'insensitive' } },
      { barcode: { contains: term, mode: 'insensitive' } },
    ];
  }

  const [data, total] = await Promise.all([
    productRepository.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
    }),
    productRepository.count(where),
  ]);

  return {
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};

export const getProductById = async (id) => {
  const product = await productRepository.findById(id);
  if (!product) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }
  return product;
};

export const createProduct = async (payload) => {
  const sku = normalizeSku(payload.sku);
  assertValidSku(sku);
  await assertCategoryExists(payload.categoryId);
  assertStockRange(payload.minStock ?? 0, payload.maxStock ?? 999999);

  if (await productRepository.findBySku(sku)) {
    const error = new Error('Product SKU already exists');
    error.statusCode = 409;
    throw error;
  }

  return productRepository.create({
    name: payload.name.trim(),
    sku,
    barcode: payload.barcode?.trim() || null,
    description: payload.description ?? null,
    unit: payload.unit.trim(),
    imageUrl: payload.imageUrl?.trim() || null,
    categoryId: payload.categoryId,
    status: payload.status || 'ACTIVE',
    minStock: payload.minStock ?? 0,
    maxStock: payload.maxStock ?? 999999,
  });
};

export const updateProduct = async (id, payload) => {
  const product = await productRepository.findById(id);
  if (!product) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }

  const data = {};

  if (payload.name !== undefined) data.name = payload.name.trim();
  if (payload.unit !== undefined) data.unit = payload.unit.trim();
  if (payload.barcode !== undefined) data.barcode = payload.barcode?.trim() || null;
  if (payload.description !== undefined) data.description = payload.description;
  if (payload.imageUrl !== undefined) data.imageUrl = payload.imageUrl?.trim() || null;
  if (payload.status !== undefined) data.status = payload.status;
  if (payload.minStock !== undefined) data.minStock = payload.minStock;
  if (payload.maxStock !== undefined) data.maxStock = payload.maxStock;

  if (payload.categoryId !== undefined) {
    await assertCategoryExists(payload.categoryId);
    data.categoryId = payload.categoryId;
  }

  if (payload.sku !== undefined) {
    const sku = normalizeSku(payload.sku);
    assertValidSku(sku);
    if (sku !== product.sku) {
      const existing = await productRepository.findBySku(sku);
      if (existing) {
        const error = new Error('Product SKU already exists');
        error.statusCode = 409;
        throw error;
      }
    }
    data.sku = sku;
  }

  const nextMin = data.minStock ?? product.minStock;
  const nextMax = data.maxStock ?? product.maxStock;
  assertStockRange(nextMin, nextMax);

  return productRepository.update(id, data);
};

export const updateProductStatus = async (id, status) => {
  const product = await productRepository.findById(id);
  if (!product) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }
  const updated = await productRepository.updateStatus(id, status);
  return { id: updated.id, status: updated.status };
};

export default {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  updateProductStatus,
};
