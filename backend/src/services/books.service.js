import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/AppError.js';

const prisma = new PrismaClient();

export class BooksService {
  // 获取图书列表（分页）
  async getBooks({ page = 1, pageSize = 10, search, category }) {
    const where = {};

    if (search) {
      // 检测是否为 ISBN 格式（纯数字或带-的数字）
      const cleanSearch = search.replace(/-/g, '');
      const isIsbnFormat = /^\d{10,13}$/.test(cleanSearch);

      if (isIsbnFormat) {
        // ISBN 格式：尝试精确匹配
        where.OR = [
          { isbn: search }, // 原始格式
          { isbn: { contains: cleanSearch } }, // 纯数字格式
        ];
      } else {
        // 普通搜索：模糊匹配书名、作者、ISBN
        where.OR = [
          { title: { contains: search } },
          { author: { contains: search } },
          { isbn: { contains: search } },
        ];
      }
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
    const { copyCount = 1, ...bookData } = data;

    return prisma.$transaction(async (tx) => {
      // 创建图书
      const book = await tx.book.create({ data: bookData });

      // 自动生成副本（如果 copyCount > 0）
      if (copyCount > 0) {
        const copies = [];
        for (let i = 1; i <= copyCount; i++) {
          // 自动生成条码：ISBN + 序号（纯数字），如 9787111111111001
          const barcode = `${book.isbn}${String(i).padStart(3, '0')}`;
          copies.push({
            bookId: book.id,
            barcode,
            status: 'AVAILABLE',
          });
        }
        await tx.bookCopy.createMany({ data: copies });
      }

      return book;
    });
  }

  // 更新图书
  async updateBook(id, data) {
    const { copyCount, ...bookData } = data;

    return prisma.$transaction(async (tx) => {
      // 检查图书是否存在
      const book = await tx.book.findUnique({ where: { id } });
      if (!book) {
        throw new AppError('图书不存在', 404);
      }

      // 更新图书基本信息
      const updatedBook = await tx.book.update({
        where: { id },
        data: bookData,
      });

      // 如果有 copyCount，处理副本增减
      if (copyCount !== undefined) {
        const currentCopies = await tx.bookCopy.findMany({
          where: { bookId: id },
          orderBy: { barcode: 'asc' },
        });

        const currentCount = currentCopies.length;

        if (copyCount > currentCount) {
          // 需要添加副本
          const toAdd = copyCount - currentCount;
          const startNum = currentCount + 1;
          const copies = [];
          for (let i = 0; i < toAdd; i++) {
            const num = startNum + i;
            const barcode = `${updatedBook.isbn}${String(num).padStart(3, '0')}`;
            copies.push({
              bookId: id,
              barcode,
              status: 'AVAILABLE',
            });
          }
          await tx.bookCopy.createMany({ data: copies });
        } else if (copyCount < currentCount) {
          // 需要删除副本（只删除 AVAILABLE 状态的，保护借出副本）
          const toDelete = currentCount - copyCount;
          const availableCopies = currentCopies.filter(c => c.status === 'AVAILABLE');

          if (availableCopies.length < toDelete) {
            throw new AppError(`无法减少到 ${copyCount} 本，该图书有 ${currentCopies.length - availableCopies.length} 本副本正在借出`, 400);
          }

          const deleteIds = availableCopies.slice(0, toDelete).map(c => c.id);
          if (deleteIds.length > 0) {
            await tx.bookCopy.deleteMany({
              where: { id: { in: deleteIds } },
            });
          }
        }
      }

      return updatedBook;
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
