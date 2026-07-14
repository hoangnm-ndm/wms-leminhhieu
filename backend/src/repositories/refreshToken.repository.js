import prisma from '../config/prisma.js';

export const create = async (userId, token, expiresAt) => {
  return prisma.refreshToken.create({
    data: {
      userId,
      token,
      expiresAt,
    },
  });
};

export const findByToken = async (token) => {
  return prisma.refreshToken.findUnique({
    where: { token },
    include: {
      user: {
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
      },
    },
  });
};

export const remove = async (token) => {
  return prisma.refreshToken.delete({
    where: { token },
  }).catch(() => null); // Silently ignore if already deleted
};

export const deleteByUserId = async (userId) => {
  return prisma.refreshToken.deleteMany({
    where: { userId },
  });
};

export default { create, findByToken, remove, deleteByUserId };
