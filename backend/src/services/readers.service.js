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

  // 从 Excel 导入读者
  async importFromExcel(filePath) {
    const XLSX = await import('xlsx');
    const workbook = XLSX.default.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rows = XLSX.default.utils.sheet_to_json(worksheet, { header: 1 });

    // 第一行是表头，从第二行开始是数据
    if (rows.length < 2) {
      throw new AppError('Excel 文件为空或格式不正确', 400);
    }

    // 获取所有读者类别（用于名称匹配）
    const categories = await prisma.readerCategory.findMany();
    const categoryMap = new Map(categories.map(c => [c.name, c.id]));

    // 获取所有已存在的卡号和邮箱（用于去重）
    const existingReaders = await prisma.reader.findMany({
      select: { cardNumber: true, email: true },
    });
    const existingCardNumbers = new Set(existingReaders.map(r => r.cardNumber));
    const existingEmails = new Set(existingReaders.map(r => r.email));

    const results = {
      total: rows.length - 1, // 减去表头
      success: 0,
      failed: 0,
      errors: [],
    };

    // 导入密码统一为 123456
    const passwordHash = await bcrypt.hash('123456', 10);

    // 从第二行开始遍历数据
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const [
        cardNumber,
        name,
        email,
        categoryName,
        phone,
        idCard,
      ] = row.map(cell => (cell !== undefined ? String(cell).trim() : ''));

      // 验证必填字段
      if (!cardNumber || !name || !email || !categoryName) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          cardNumber: cardNumber || '(空)',
          reason: '缺少必填字段（借阅卡号、姓名、邮箱、读者类别）',
        });
        continue;
      }

      // 检查卡号和邮箱是否已存在
      if (existingCardNumbers.has(cardNumber)) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          cardNumber,
          name,
          reason: '借阅卡号已存在',
        });
        continue;
      }

      if (existingEmails.has(email)) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          cardNumber,
          email,
          reason: '邮箱已存在',
        });
        continue;
      }

      // 精确匹配读者类别
      const categoryId = categoryMap.get(categoryName);
      if (!categoryId) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          cardNumber,
          name,
          reason: `读者类别"${categoryName}"不存在`,
        });
        continue;
      }

      // 创建读者
      try {
        await prisma.reader.create({
          data: {
            cardNumber,
            name,
            email,
            phone: phone || null,
            idCard: idCard || null,
            categoryId,
            status: 'ACTIVE',
            passwordHash,
          },
        });
        results.success++;
        existingCardNumbers.add(cardNumber);
        existingEmails.add(email);
      } catch (error) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          cardNumber,
          name,
          reason: error.message || '创建失败',
        });
      }
    }

    return results;
  }
}

export const readersService = new ReadersService();
