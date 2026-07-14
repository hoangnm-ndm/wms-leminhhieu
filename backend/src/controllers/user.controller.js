import userService from '../services/user.service.js';
import { z } from 'zod';

const userCreateSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  roleId: z.coerce.number().int().positive('Role ID must be a positive integer'),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

const userUpdateSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').optional(),
  email: z.string().email('Invalid email address').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  roleId: z.coerce.number().int().positive('Role ID must be a positive integer').optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

export const getUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      const error = new Error('Invalid user ID');
      error.statusCode = 400;
      throw error;
    }
    const user = await userService.getUserById(id);
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const validation = userCreateSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map(e => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }

    const createdUser = await userService.createUser(validation.data);
    res.status(201).json(createdUser);
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      const error = new Error('Invalid user ID');
      error.statusCode = 400;
      throw error;
    }

    const validation = userUpdateSchema.safeParse(req.body);
    if (!validation.success) {
      const error = new Error(validation.error.errors.map(e => e.message).join(', '));
      error.statusCode = 400;
      throw error;
    }

    // Clean empty password field so it doesn't try to hash an empty string
    const updatedData = { ...validation.data };
    if (updatedData.password === '') {
      delete updatedData.password;
    }

    const updatedUser = await userService.updateUser(id, updatedData);
    res.status(200).json(updatedUser);
  } catch (error) {
    next(error);
  }
};

export const patchStatus = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      const error = new Error('Invalid user ID');
      error.statusCode = 400;
      throw error;
    }

    const { status } = req.body;
    if (!status || !['ACTIVE', 'INACTIVE'].includes(status)) {
      const error = new Error('Status must be ACTIVE or INACTIVE');
      error.statusCode = 400;
      throw error;
    }

    const updated = await userService.updateStatus(id, status);
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

export default { getUsers, getUser, createUser, updateUser, patchStatus };
