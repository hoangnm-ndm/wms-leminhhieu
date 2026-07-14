import prisma from '../config/prisma.js';

export const findByEmail = async (email) => {
  return prisma.user.findUnique({
    where: { email },
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
    },
  });
};

export const findById = async (id) => {
  return prisma.user.findUnique({
    where: { id },
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
    },
  });
};

export const findAll = async () => {
  return prisma.user.findMany({
    include: {
      role: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
};

export const create = async (userData) => {
  return prisma.user.create({
    data: userData,
    include: {
      role: true,
    },
  });
};

export const update = async (id, userData) => {
  return prisma.user.update({
    where: { id },
    data: userData,
    include: {
      role: true,
    },
  });
};

export const updateStatus = async (id, status) => {
  return prisma.user.update({
    where: { id },
    data: { status },
  });
};
export default { findByEmail, findById, findAll, create, update, updateStatus };
