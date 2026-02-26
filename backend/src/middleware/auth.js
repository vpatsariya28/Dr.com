import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const authRequired = (roles = []) => (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (roles.length > 0 && !roles.includes(payload.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
};
