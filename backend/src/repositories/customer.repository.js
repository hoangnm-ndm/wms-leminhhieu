import prisma from '../config/prisma.js';

export const findMany = async ({ where, skip, take, orderBy }) => {
  return prisma.customer.findMany({ where, skip, take, orderBy });
};

export const count = async (where) => prisma.customer.count({ where });

export const findById = async (id) => prisma.customer.findUnique({ where: { id } });

export const findByCode = async (code) => prisma.customer.findUnique({ where: { code } });

export const create = async (data) => prisma.customer.create({ data });

export const update = async (id, data) => prisma.customer.update({ where: { id }, data });

export const updateStatus = async (id, status) => {
  return prisma.customer.update({ where: { id }, data: { status } });
};

export const findActiveOptions = async () => {
  return prisma.customer.findMany({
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
