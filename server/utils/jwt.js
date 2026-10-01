import jwt from 'jsonwebtoken';

export const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'collabsphere_fallback_secret_key';
  return jwt.sign({ id: userId }, secret, {
    expiresIn: '7d'
  });
};

export const verifyToken = (token) => {
  const secret = process.env.JWT_SECRET || 'collabsphere_fallback_secret_key';
  return jwt.verify(token, secret);
};
