import jwt from 'jsonwebtoken';

const accessSecret = process.env.JWT_ACCESS_SECRET || 'insecure';
const refreshSecret = process.env.JWT_REFRESH_SECRET || 'insecure-refresh';

export function signAccessToken(payload: object, expiresIn = '15m') {
  return jwt.sign(payload, accessSecret, { expiresIn });
}

export function signRefreshToken(payload: object, expiresIn = '7d') {
  return jwt.sign(payload, refreshSecret, { expiresIn });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, accessSecret);
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, refreshSecret);
}
