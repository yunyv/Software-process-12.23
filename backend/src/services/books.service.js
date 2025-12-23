import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/AppError.js';

const prisma = new PrismaClient();

export class BooksService {
  // 获取图书列表（分页）
  async getBooks({ page = 1, pageSize = 10, search, category }) {
    const where = {};

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { author: { contains: search } },
        { isbn: { contains: search } },
      ];
    }

    if (category) {
      where.category = category;
    }

    const [total, books] = await Promise.all([
      prisma.book.count({ where }),
      prisma.book.findMany({
        where,
        include: {
          copies: {
            select: { id: true, barcode: true, status: true, location: true },
          },
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return { total, books, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  // 获取单本图书
  async getBookById(id) {
    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        copies: {
          include: { location: true },
        },
      },
    });

    if (!book) {
      throw new AppError('图书不存在', 404);
    }

    return book;
  }

  // 创建图书
  async createBook(data) {
    return prisma.book.create({ data });
  }

  // 更新图书
  async updateBook(id, data) {
    const book = await prisma.book.findUnique({ where: { id } });
    if (!book) {
      throw new AppError('图书不存在', 404);
    }

    return prisma.book.update({
      where: { id },
      data,
    });
  }

  // 删除图书
  async deleteBook(id) {
    const book = await prisma.book.findUnique({ where: { id } });
    if (!book) {
      throw new AppError('图书不存在', 404);
    }

    // 检查是否有副本被借出
    const borrowedCopies = await prisma.bookCopy.count({
      where: { bookId: id, status: 'BORROWED' },
    });

    if (borrowedCopies > 0) {
      throw new AppError('该图书有副本正在被借出，无法删除', 400);
    }

    await prisma.book.delete({ where: { id } });
    return { success: true };
  }

  // 添加图书副本
  async addBookCopy(bookId, { barcode, locationId, callNumber }) {
    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new AppError('图书不存在', 404);
    }

    return prisma.bookCopy.create({
      data: { bookId, barcode, locationId, callNumber },
    });
  }

  // 删除图书副本
  async deleteBookCopy(id) {
    const copy = await prisma.bookCopy.findUnique({ where: { id } });
    if (!copy) {
      throw new AppError('图书副本不存在', 404);
    }

    if (copy.status === 'BORROWED') {
      throw new AppError('该副本正在被借出，无法删除', 400);
    }

    await prisma.bookCopy.delete({ where: { id } });
    return { success: true };
  }

  // 获取图书副本
  async getBookCopies(bookId, status = 'AVAILABLE') {
    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new AppError('图书不存在', 404);
    }

    const where = { bookId };
    if (status) {
      where.status = status;
    }

    return prisma.bookCopy.findMany({
      where,
      include: { location: true },
      orderBy: { barcode: 'asc' },
    });
  }

  // 根据条形码获取图书副本
  async getBookCopyByBarcode(barcode) {
    const bookCopy = await prisma.bookCopy.findUnique({
      where: { barcode },
      include: {
        book: true,
        location: true,
      },
    });

    if (!bookCopy) {
      throw new AppError('图书副本不存在', 404);
    }

    return bookCopy;
  }

  // 获取所有分类
  async getCategories() {
    const books = await prisma.book.findMany({
      select: { category: true },
      distinct: ['category'],
    });
    return books.map((b) => b.category);
  }
}

export const booksService = new BooksService();
