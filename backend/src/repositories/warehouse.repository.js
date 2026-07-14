import prisma from '../config/prisma.js';

const managerSelect = {
  id: true,
  username: true,
  email: true,
  status: true,
};

export const findMany = async ({ where, skip, take, orderBy }) => {
  return prisma.warehouse.findMany({
    where,
    skip,
    take,
    orderBy,
    include: {
      manager: { select: managerSelect },
    },
  });
};

export const count = async (where) => {
  return prisma.warehouse.count({ where });
};

export const findById = async (id) => {
  return prisma.warehouse.findUnique({
    where: { id },
    include: {
      manager: { select: managerSelect },
    },
  });
};

export const findByCode = async (code) => {
  return prisma.warehouse.findUnique({
    where: { code },
  });
};

export const create = async (data) => {
  return prisma.warehouse.create({
    data,
    include: {
      manager: { select: managerSelect },
    },
  });
};

export const update = async (id, data) => {
  return prisma.warehouse.update({
    where: { id },
    data,
    include: {
      manager: { select: managerSelect },
    },
  });
};

export const updateStatus = async (id, status) => {
  return prisma.warehouse.update({
    where: { id },
    data: { status },
  });
};

export const findActiveOptions = async () => {
  return prisma.warehouse.findMany({
    where: { status: 'ACTIVE' },
    select: {
      id: true,
      name: true,
      code: true,
    },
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
