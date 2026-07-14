import prisma from '../config/prisma.js';

export const findMany = async ({ where, skip, take, orderBy } = {}) => {
  return prisma.productCategory.findMany({
    where,
    skip,
    take,
    orderBy: orderBy || { name: 'asc' },
    include: {
      _count: { select: { products: true } },
    },
  });
};

export const count = async (where = {}) => prisma.productCategory.count({ where });

export const findById = async (id) => {
  return prisma.productCategory.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
};

export const findByCode = async (code) => prisma.productCategory.findUnique({ where: { code } });

export const create = async (data) => prisma.productCategory.create({ data });

export const update = async (id, data) => prisma.productCategory.update({ where: { id }, data });

export const remove = async (id) => prisma.productCategory.delete({ where: { id } });

export const findOptions = async () => {
  return prisma.productCategory.findMany({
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
  remove,
  findOptions,
};
