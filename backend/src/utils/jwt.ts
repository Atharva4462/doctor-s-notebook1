import { sign, verify, Secret } from 'jsonwebtoken';

const JWT_SECRET: Secret = process.env.JWT_SECRET || 'default_secret';

export const generateToken = (payload: string | object): string => {
  const data = typeof payload === 'string' ? { doctorId: payload } : payload;
  return (sign as any)(data, JWT_SECRET as any, {
    expiresIn: process.env.JWT_EXPIRY || '7d',
  });
};

export const verifyToken = (token: string) => {
  try {
    return verify(token, JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};
