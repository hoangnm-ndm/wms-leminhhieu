import prisma from '../config/prisma.js';

export const findAll = async () => {
  return prisma.role.findMany({
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  });
};

export const findById = async (id) => {
  return prisma.role.findUnique({
    where: { id },
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  });
};

export const findByCode = async (code) => {
  return prisma.role.findUnique({
    where: { code },
  });
};

export default { findAll, findById, findByCode };
