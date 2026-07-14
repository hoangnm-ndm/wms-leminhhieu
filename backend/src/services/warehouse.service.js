import warehouseRepository from '../repositories/warehouse.repository.js';
import userRepository from '../repositories/user.repository.js';

const CODE_PATTERN = /^[A-Z0-9_-]+$/;
const ALLOWED_SORT_FIELDS = ['name', 'code', 'createdAt', 'updatedAt'];

export const normalizeCode = (code) => {
  if (typeof code !== 'string') return code;
  return code.trim().toUpperCase();
};

const assertValidCode = (code) => {
  if (!CODE_PATTERN.test(code)) {
    const error = new Error('Warehouse code must contain only letters, numbers, underscore or hyphen');
    error.statusCode = 400;
    throw error;
  }
};

const assertManagerValid = async (managerId) => {
  if (managerId === undefined || managerId === null) return;

  const manager = await userRepository.findById(managerId);
  if (!manager) {
    const error = new Error('Manager is invalid or inactive');
    error.statusCode = 400;
    throw error;
  }

  if (manager.status !== 'ACTIVE') {
    const error = new Error('Manager is invalid or inactive');
    error.statusCode = 400;
    throw error;
  }
};

const buildListWhere = ({ search, status }) => {
  const where = {};

  if (status) {
    where.status = status;
  }

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { code: { contains: term, mode: 'insensitive' } },
    ];
  }

  return where;
};

export const listWarehouses = async (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const sortBy = ALLOWED_SORT_FIELDS.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
  const status = ['ACTIVE', 'INACTIVE'].includes(query.status) ? query.status : undefined;

  const where = buildListWhere({ search: query.search, status });
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    warehouseRepository.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
    }),
    warehouseRepository.count(where),
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getWarehouseById = async (id) => {
  const warehouse = await warehouseRepository.findById(id);
  if (!warehouse) {
    const error = new Error('Warehouse not found');
    error.statusCode = 404;
    throw error;
  }
  return warehouse;
};

export const getActiveOptions = async () => {
  return warehouseRepository.findActiveOptions();
};

export const createWarehouse = async (payload) => {
  const code = normalizeCode(payload.code);
  assertValidCode(code);
  await assertManagerValid(payload.managerId ?? null);

  const existing = await warehouseRepository.findByCode(code);
  if (existing) {
    const error = new Error('Warehouse code already exists');
    error.statusCode = 409;
    throw error;
  }

  return warehouseRepository.create({
    name: payload.name.trim(),
    code,
    address: payload.address ?? null,
    description: payload.description ?? null,
    capacity: payload.capacity ?? null,
    managerId: payload.managerId ?? null,
    status: payload.status || 'ACTIVE',
  });
};

export const updateWarehouse = async (id, payload) => {
  const warehouse = await warehouseRepository.findById(id);
  if (!warehouse) {
    const error = new Error('Warehouse not found');
    error.statusCode = 404;
    throw error;
  }

  const data = {};

  if (payload.name !== undefined) {
    data.name = payload.name.trim();
  }

  if (payload.code !== undefined) {
    const code = normalizeCode(payload.code);
    assertValidCode(code);

    if (code !== warehouse.code) {
      const existing = await warehouseRepository.findByCode(code);
      if (existing) {
        const error = new Error('Warehouse code already exists');
        error.statusCode = 409;
        throw error;
      }
    }
    data.code = code;
  }

  if (payload.address !== undefined) data.address = payload.address;
  if (payload.description !== undefined) data.description = payload.description;
  if (payload.capacity !== undefined) data.capacity = payload.capacity;
  if (payload.status !== undefined) data.status = payload.status;

  if (payload.managerId !== undefined) {
    await assertManagerValid(payload.managerId);
    data.managerId = payload.managerId;
  }

  return warehouseRepository.update(id, data);
};

export const updateWarehouseStatus = async (id, status) => {
  const warehouse = await warehouseRepository.findById(id);
  if (!warehouse) {
    const error = new Error('Warehouse not found');
    error.statusCode = 404;
    throw error;
  }

  const updated = await warehouseRepository.updateStatus(id, status);
  return { id: updated.id, status: updated.status };
};

export default {
  normalizeCode,
  listWarehouses,
  getWarehouseById,
  getActiveOptions,
  createWarehouse,
  updateWarehouse,
  updateWarehouseStatus,
};
