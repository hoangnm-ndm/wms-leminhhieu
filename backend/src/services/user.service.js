import bcrypt from 'bcryptjs';
import userRepository from '../repositories/user.repository.js';
import roleRepository from '../repositories/role.repository.js';

export const getAllUsers = async () => {
  const users = await userRepository.findAll();
  // Remove passwordHash before sending
  return users.map(user => {
    const { passwordHash, ...rest } = user;
    return rest;
  });
};

export const getUserById = async (id) => {
  const user = await userRepository.findById(id);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  const { passwordHash, ...rest } = user;
  return rest;
};

export const createUser = async (userData) => {
  const existingUser = await userRepository.findByEmail(userData.email);
  if (existingUser) {
    const error = new Error('Email is already registered');
    error.statusCode = 409;
    throw error;
  }

  // Validate if role exists
  const role = await roleRepository.findById(userData.roleId);
  if (!role) {
    const error = new Error('Selected role is invalid');
    error.statusCode = 400;
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(userData.password, salt);

  const { password, ...userDataWithoutPassword } = userData;
  
  const created = await userRepository.create({
    ...userDataWithoutPassword,
    passwordHash,
  });

  const { passwordHash: _, ...rest } = created;
  return rest;
};

export const updateUser = async (id, userData) => {
  const user = await userRepository.findById(id);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  // Check email uniqueness if email is changing
  if (userData.email && userData.email !== user.email) {
    const existingEmail = await userRepository.findByEmail(userData.email);
    if (existingEmail) {
      const error = new Error('Email is already taken');
      error.statusCode = 409;
      throw error;
    }
  }

  // Check role validity if role is changing
  if (userData.roleId) {
    const role = await roleRepository.findById(userData.roleId);
    if (!role) {
      const error = new Error('Selected role is invalid');
      error.statusCode = 400;
      throw error;
    }
  }

  const updatedPayload = { ...userData };

  // Hash new password if supplied
  if (userData.password) {
    const salt = await bcrypt.genSalt(10);
    updatedPayload.passwordHash = await bcrypt.hash(userData.password, salt);
  }
  delete updatedPayload.password;

  const updated = await userRepository.update(id, updatedPayload);
  const { passwordHash: _, ...rest } = updated;
  return rest;
};

export const updateStatus = async (id, status) => {
  const user = await userRepository.findById(id);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const updated = await userRepository.updateStatus(id, status);
  return { id: updated.id, status: updated.status };
};

export default { getAllUsers, getUserById, createUser, updateUser, updateStatus };
