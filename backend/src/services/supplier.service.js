import supplierRepository from '../repositories/supplier.repository.js';

const CODE_PATTERN = /^[A-Z0-9_-]+$/;
const ALLOWED_SORT = ['name', 'code', 'createdAt', 'updatedAt'];

export const normalizeCode = (code) => String(code).trim().toUpperCase();

const assertValidCode = (code) => {
  if (!CODE_PATTERN.test(code)) {
    const error = new Error('Supplier code must contain only letters, numbers, underscore or hyphen');
    error.statusCode = 400;
    throw error;
  }
};

export const listSuppliers = async (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const sortBy = ALLOWED_SORT.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  const where = {};
  if (['ACTIVE', 'INACTIVE'].includes(query.status)) where.status = query.status;

  if (query.search?.trim()) {
    const term = query.search.trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { code: { contains: term, mode: 'insensitive' } },
      { contactName: { contains: term, mode: 'insensitive' } },
      { email: { contains: term, mode: 'insensitive' } },
      { phone: { contains: term, mode: 'insensitive' } },
    ];
  }

  const [data, total] = await Promise.all([
    supplierRepository.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
    }),
    supplierRepository.count(where),
  ]);

  return {
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};

export const getSupplierById = async (id) => {
  const supplier = await supplierRepository.findById(id);
  if (!supplier) {
    const error = new Error('Supplier not found');
    error.statusCode = 404;
    throw error;
  }
  return supplier;
};

export const getActiveOptions = async () => supplierRepository.findActiveOptions();

export const createSupplier = async (payload) => {
  const code = normalizeCode(payload.code);
  assertValidCode(code);

  if (await supplierRepository.findByCode(code)) {
    const error = new Error('Supplier code already exists');
    error.statusCode = 409;
    throw error;
  }

  return supplierRepository.create({
    name: payload.name.trim(),
    code,
    contactName: payload.contactName?.trim() || null,
    email: payload.email?.trim() || null,
    phone: payload.phone?.trim() || null,
    address: payload.address?.trim() || null,
    taxCode: payload.taxCode?.trim() || null,
    status: payload.status || 'ACTIVE',
  });
};

export const updateSupplier = async (id, payload) => {
  const supplier = await supplierRepository.findById(id);
  if (!supplier) {
    const error = new Error('Supplier not found');
    error.statusCode = 404;
    throw error;
  }

  const data = {};
  if (payload.name !== undefined) data.name = payload.name.trim();
  if (payload.contactName !== undefined) data.contactName = payload.contactName?.trim() || null;
  if (payload.email !== undefined) data.email = payload.email?.trim() || null;
  if (payload.phone !== undefined) data.phone = payload.phone?.trim() || null;
  if (payload.address !== undefined) data.address = payload.address?.trim() || null;
  if (payload.taxCode !== undefined) data.taxCode = payload.taxCode?.trim() || null;
  if (payload.status !== undefined) data.status = payload.status;

  if (payload.code !== undefined) {
    const code = normalizeCode(payload.code);
    assertValidCode(code);
    if (code !== supplier.code) {
      const existing = await supplierRepository.findByCode(code);
      if (existing) {
        const error = new Error('Supplier code already exists');
        error.statusCode = 409;
        throw error;
      }
    }
    data.code = code;
  }

  return supplierRepository.update(id, data);
};

export const updateSupplierStatus = async (id, status) => {
  const supplier = await supplierRepository.findById(id);
  if (!supplier) {
    const error = new Error('Supplier not found');
    error.statusCode = 404;
    throw error;
  }
  const updated = await supplierRepository.updateStatus(id, status);
  return { id: updated.id, status: updated.status };
};

export default {
  listSuppliers,
  getSupplierById,
  getActiveOptions,
  createSupplier,
  updateSupplier,
  updateSupplierStatus,
};
