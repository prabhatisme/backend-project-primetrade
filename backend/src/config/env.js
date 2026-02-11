import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  adminRegistrationSecret: process.env.ADMIN_REGISTRATION_SECRET,
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
};

if (!env.mongoUri) throw new Error('MONGO_URI is required');
if (!env.jwtSecret) throw new Error('JWT_SECRET is required');
