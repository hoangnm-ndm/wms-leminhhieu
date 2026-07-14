import prisma from '../config/prisma.js';

const categorySelect = {
  id: true,
  name: true,
  code: true,
};

export const findMany = async ({ where, skip, take, orderBy }) => {
  return prisma.product.findMany({
    where,
    skip,
    take,
    orderBy,
    include: { category: { select: categorySelect } },
  });
};

export const count = async (where) => prisma.product.count({ where });

export const findById = async (id) => {
  return prisma.product.findUnique({
    where: { id },
    include: { category: { select: categorySelect } },
  });
};

export const findBySku = async (sku) => prisma.product.findUnique({ where: { sku } });

export const create = async (data) => {
  return prisma.product.create({
    data,
    include: { category: { select: categorySelect } },
  });
};

export const update = async (id, data) => {
  return prisma.product.update({
    where: { id },
    data,
    include: { category: { select: categorySelect } },
  });
};

export const updateStatus = async (id, status) => {
  return prisma.product.update({ where: { id }, data: { status } });
};

export default {
  findMany,
  count,
  findById,
  findBySku,
  create,
  update,
  updateStatus,
};
