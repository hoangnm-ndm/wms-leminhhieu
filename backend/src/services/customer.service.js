import customerRepository from '../repositories/customer.repository.js';

const CODE_PATTERN = /^[A-Z0-9_-]+$/;
const ALLOWED_SORT = ['name', 'code', 'createdAt', 'updatedAt'];

export const normalizeCode = (code) => String(code).trim().toUpperCase();

const assertValidCode = (code) => {
  if (!CODE_PATTERN.test(code)) {
    const error = new Error('Customer code must contain only letters, numbers, underscore or hyphen');
    error.statusCode = 400;
    throw error;
  }
};

export const listCustomers = async (query = {}) => {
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
    customerRepository.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
    }),
    customerRepository.count(where),
  ]);

  return {
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};

export const getCustomerById = async (id) => {
  const customer = await customerRepository.findById(id);
  if (!customer) {
    const error = new Error('Customer not found');
    error.statusCode = 404;
    throw error;
  }
  return customer;
};

export const getActiveOptions = async () => customerRepository.findActiveOptions();

export const createCustomer = async (payload) => {
  const code = normalizeCode(payload.code);
  assertValidCode(code);

  if (await customerRepository.findByCode(code)) {
    const error = new Error('Customer code already exists');
    error.statusCode = 409;
    throw error;
  }

  return customerRepository.create({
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

export const updateCustomer = async (id, payload) => {
  const customer = await customerRepository.findById(id);
  if (!customer) {
    const error = new Error('Customer not found');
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
    if (code !== customer.code) {
      const existing = await customerRepository.findByCode(code);
      if (existing) {
        const error = new Error('Customer code already exists');
        error.statusCode = 409;
        throw error;
      }
    }
    data.code = code;
  }

  return customerRepository.update(id, data);
};

export const updateCustomerStatus = async (id, status) => {
  const customer = await customerRepository.findById(id);
  if (!customer) {
    const error = new Error('Customer not found');
    error.statusCode = 404;
    throw error;
  }
  const updated = await customerRepository.updateStatus(id, status);
  return { id: updated.id, status: updated.status };
};

export default {
  listCustomers,
  getCustomerById,
  getActiveOptions,
  createCustomer,
  updateCustomer,
  updateCustomerStatus,
};
