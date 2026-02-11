import bcrypt from 'bcryptjs';
import { User } from '../user/user.model.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { signToken } from '../../utils/jwt.js';
import { env } from '../../config/env.js';

const toAuthResponse = (user) => {
  const token = signToken({ sub: user.id, role: user.role });
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'user', adminSecret } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'Email already in use');
  }

  let safeRole = 'user';
  if (role === 'admin') {
    if (!env.adminRegistrationSecret || adminSecret !== env.adminRegistrationSecret) {
      throw new ApiError(403, 'Admin registration is not allowed');
    }
    safeRole = 'admin';
  }

  const hash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hash, role: safeRole });

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: toAuthResponse(user)
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: toAuthResponse(user)
  });
});

export const me = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user
  });
});
