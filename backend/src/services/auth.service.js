import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { AppError } from '../utils/AppError.js';

const prisma = new PrismaClient();

// 简单的日志函数
const log = (type, msg, data = {}) => {
  console.log(`[${type}] ${msg}`, Object.keys(data).length ? JSON.stringify(data) : '');
};

export class AuthService {
  // 管理员登录
  async adminLogin(username, password) {
    log('AUTH', '管理员登录请求', { username });

    const admin = await prisma.admin.findUnique({ where: { username } });
    log('AUTH', '查询管理员结果', { found: !!admin, username });

    if (!admin) {
      log('AUTH', '用户不存在', { username });
      throw new AppError('用户名或密码错误', 401);
    }

    log('AUTH', '用户状态', { status: admin.status, username });

    if (admin.status !== 'ACTIVE') {
      log('AUTH', '账户被禁用', { status: admin.status, username });
      throw new AppError('账户已被禁用', 401);
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    log('AUTH', '密码验证结果', { valid: isValid, username });

    if (!isValid) {
      log('AUTH', '密码错误', { username });
      throw new AppError('用户名或密码错误', 401);
    }

    // 更新最后登录时间
    await prisma.admin.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    const cfg = config();
    const token = jwt.sign(
      { id: admin.id, role: 'ADMIN', email: admin.email, name: admin.name },
      cfg.jwtSecret,
      { expiresIn: cfg.jwtExpiresIn }
    );

    log('AUTH', '登录成功', { userId: admin.id, username });
    return { token, user: { id: admin.id, username: admin.username, email: admin.email, name: admin.name, role: 'ADMIN' } };
  }

  // 读者登录
  async readerLogin(cardNumber, password) {
    log('AUTH', '读者登录请求', { cardNumber });

    const reader = await prisma.reader.findUnique({
      where: { cardNumber },
      include: { category: true },
    });

    log('AUTH', '查询读者结果', { found: !!reader, cardNumber });

    if (!reader) {
      log('AUTH', '用户不存在', { cardNumber });
      throw new AppError('借阅卡号或密码错误', 401);
    }

    log('AUTH', '读者状态', { status: reader.status, cardNumber });

    if (reader.status !== 'ACTIVE') {
      log('AUTH', '账户被禁用', { status: reader.status, cardNumber });
      throw new AppError('账户已被禁用，请联系管理员', 401);
    }

    const isValid = await bcrypt.compare(password, reader.passwordHash);
    log('AUTH', '密码验证结果', { valid: isValid, cardNumber });

    if (!isValid) {
      log('AUTH', '密码错误', { cardNumber });
      throw new AppError('借阅卡号或密码错误', 401);
    }

    const cfg = config();
    const token = jwt.sign(
      { id: reader.id, role: 'READER', email: reader.email, name: reader.name },
      cfg.jwtSecret,
      { expiresIn: cfg.jwtExpiresIn }
    );

    log('AUTH', '登录成功', { userId: reader.id, cardNumber });
    return {
      token,
      user: {
        id: reader.id,
        cardNumber: reader.cardNumber,
        name: reader.name,
        email: reader.email,
        role: 'READER',
        category: reader.category,
      },
    };
  }

  // 获取当前用户信息
  async getCurrentUser(userId, role) {
    log('AUTH', '获取当前用户', { userId, role });
    if (role === 'ADMIN') {
      return prisma.admin.findUnique({
        where: { id: userId },
        select: { id: true, username: true, email: true, name: true, role: true },
      });
    } else {
      return prisma.reader.findUnique({
        where: { id: userId },
        include: { category: true },
        select: { id: true, cardNumber: true, name: true, email: true, category: true, role: true },
      });
    }
  }
}

export const authService = new AuthService();
