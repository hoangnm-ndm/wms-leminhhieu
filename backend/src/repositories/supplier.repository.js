import prisma from '../config/prisma.js';

export const findMany = async ({ where, skip, take, orderBy }) => {
  return prisma.supplier.findMany({ where, skip, take, orderBy });
};

export const count = async (where) => prisma.supplier.count({ where });

export const findById = async (id) => prisma.supplier.findUnique({ where: { id } });

export const findByCode = async (code) => prisma.supplier.findUnique({ where: { code } });

export const create = async (data) => prisma.supplier.create({ data });

export const update = async (id, data) => prisma.supplier.update({ where: { id }, data });

export const updateStatus = async (id, status) => {
  return prisma.supplier.update({ where: { id }, data: { status } });
};

export const findActiveOptions = async () => {
  return prisma.supplier.findMany({
    where: { status: 'ACTIVE' },
    select: { id: true, name: true, code: true },
    orderBy: { name: 'asc' },
  });
};

export default {
  findMany,
  count,
  findById,
  findByCode,
  create,
  update,
  updateStatus,
  findActiveOptions,
};
