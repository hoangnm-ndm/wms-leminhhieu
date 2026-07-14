import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userRepository from '../repositories/user.repository.js';
import tokenRepository from '../repositories/refreshToken.repository.js';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'access_secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

// Generate access token
const generateAccessToken = (user) => {
  const permissions = user.role.permissions.map(rp => rp.permission.code);
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email, 
      role: user.role.code, 
      permissions 
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

// Generate refresh token
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id },
    JWT_REFRESH_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRES_IN }
  );
};

export const login = async (email, password) => {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  if (user.status !== 'ACTIVE') {
    const error = new Error('Your account has been deactivated');
    error.statusCode = 403;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Set expiration time for database refresh token
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

  await tokenRepository.create(user.id, refreshToken, expiresAt);

  const permissions = user.role.permissions.map(rp => rp.permission.code);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role.code,
      permissions,
    },
  };
};

export const refresh = async (token) => {
  if (!token) {
    const error = new Error('Refresh token is required');
    error.statusCode = 401;
    throw error;
  }

  const tokenRecord = await tokenRepository.findByToken(token);
  if (!tokenRecord) {
    const error = new Error('Invalid refresh token');
    error.statusCode = 401;
    throw error;
  }

  if (new Date() > tokenRecord.expiresAt) {
    await tokenRepository.remove(token);
    const error = new Error('Expired refresh token');
    error.statusCode = 401;
    throw error;
  }

  try {
    jwt.verify(token, JWT_REFRESH_SECRET);
    const accessToken = generateAccessToken(tokenRecord.user);
    return { accessToken };
  } catch (err) {
    const error = new Error('Invalid refresh token signature');
    error.statusCode = 401;
    throw error;
  }
};

export const logout = async (token) => {
  if (token) {
    await tokenRepository.remove(token);
  }
  return { success: true };
};

export default { login, refresh, logout };
