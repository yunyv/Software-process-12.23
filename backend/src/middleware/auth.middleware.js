import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { AppError } from '../utils/AppError.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class AuthMiddleware {
  static authenticate(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('请先登录', 401);
    }

    const token = authHeader.split(' ')[1];
    const cfg = config();

    try {
      const decoded = jwt.verify(token, cfg.jwtSecret);
      req.user = decoded;
      next();
    } catch {
      throw new AppError('登录已过期', 401);
    }
  }

  static authorize(...roles) {
    return (req, res, next) => {
      if (!req.user || !roles.includes(req.user.role)) {
        throw new AppError('权限不足', 403);
      }
      next();
    };
  }
}
