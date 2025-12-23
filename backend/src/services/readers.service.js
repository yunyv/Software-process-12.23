import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { AppError } from '../utils/AppError.js';

const prisma = new PrismaClient();

export class ReadersService {
  // 获取读者列表
  async getReaders({ page = 1, pageSize = 10, search, status, categoryId }) {
    const where = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { cardNumber: { contains: search } },
        { email: { contains: search } },
        { idCard: { contains: search } },
      ];
    }

    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;

    const [total, readers] = await Promise.all([
      prisma.reader.count({ where }),
      prisma.reader.findMany({
        where,
        include: { category: true },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return { total, readers, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  // 获取单本读者
  async getReaderById(id) {
    const reader = await prisma.reader.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!reader) {
      throw new AppError('读者不存在', 404);
    }

    return reader;
  }

  // 创建读者
  async createReader(data) {
    // 检查卡号和邮箱是否已存在
    const existing = await prisma.reader.findFirst({
      where: {
        OR: [{ cardNumber: data.cardNumber }, { email: data.email }],
      },
    });

    if (existing) {
      throw new AppError('借阅卡号或邮箱已存在', 400);
    }

    // 加密密码
    const passwordHash = await bcrypt.hash(data.password || '123456', 10);

    return prisma.reader.create({
      data: { ...data, passwordHash },
      include: { category: true },
    });
  }

  // 更新读者
  async updateReader(id, data) {
    const reader = await prisma.reader.findUnique({ where: { id } });
    if (!reader) {
      throw new AppError('读者不存在', 404);
    }

    // 如果更新邮箱，检查是否重复
    if (data.email && data.email !== reader.email) {
      const existing = await prisma.reader.findFirst({
        where: { email: data.email },
      });
      if (existing) {
        throw new AppError('邮箱已被使用', 400);
      }
    }

    // 不允许直接更新密码
    delete data.password;

    return prisma.reader.update({
      where: { id },
      data,
      include: { category: true },
    });
  }

  // 删除读者
  async deleteReader(id) {
    const reader = await prisma.reader.findUnique({ where: { id } });
    if (!reader) {
      throw new AppError('读者不存在', 404);
    }

    // 检查是否有未归还的图书
    const activeBorrows = await prisma.borrowRecord.count({
      where: {
        readerId: id,
        status: { in: ['BORROWED', 'OVERDUE'] },
      },
    });

    if (activeBorrows > 0) {
      throw new AppError('该读者有未归还的图书，无法删除', 400);
    }

    await prisma.reader.delete({ where: { id } });
    return { success: true };
  }

  // 重置密码
  async resetPassword(id, newPassword) {
    const passwordHash = await bcrypt.hash(newPassword, 10);

    return prisma.reader.update({
      where: { id },
      data: { passwordHash },
    });
  }

  // 获取读者类别列表
  async getCategories() {
    return prisma.readerCategory.findMany({
      orderBy: { name: 'asc' },
    });
  }

  // 创建读者类别
  async createCategory(data) {
    return prisma.readerCategory.create({ data });
  }

  // 更新读者类别
  async updateCategory(id, data) {
    return prisma.readerCategory.update({
      where: { id },
      data,
    });
  }

  // 删除读者类别
  async deleteCategory(id) {
    // 检查是否有读者使用此类别
    const readers = await prisma.reader.count({
      where: { categoryId: id },
    });

    if (readers > 0) {
      throw new AppError('该类别下有读者，无法删除', 400);
    }

    await prisma.readerCategory.delete({ where: { id } });
    return { success: true };
  }
}

export const readersService = new ReadersService();
