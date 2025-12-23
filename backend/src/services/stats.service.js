import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class StatsService {
  // 仪表盘概览统计
  async getOverview() {
    const [
      totalBooks,
      totalCopies,
      availableCopies,
      totalReaders,
      activeReaders,
      totalBorrowsToday,
      overdueCount,
    ] = await Promise.all([
      prisma.book.count(),
      prisma.bookCopy.count(),
      prisma.bookCopy.count({ where: { status: 'AVAILABLE' } }),
      prisma.reader.count(),
      prisma.reader.count({ where: { status: 'ACTIVE' } }),
      prisma.borrowRecord.count({
        where: {
          borrowDate: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.borrowRecord.count({
        where: { status: 'OVERDUE' },
      }),
    ]);

    return {
      totalBooks,
      totalCopies,
      availableCopies,
      borrowedCopies: totalCopies - availableCopies,
      totalReaders,
      activeReaders,
      totalBorrowsToday,
      overdueCount,
    };
  }

  // 按分类统计借阅量
  async getCategoryStats() {
    // 1. 使用标量字段 'bookCopyId' 进行分组
    const records = await prisma.borrowRecord.groupBy({
      by: ['bookCopyId'],
      _count: { id: true },
    });

    if (records.length === 0) {
      return [];
    }

    // 2. 获取 bookCopyId 列表
    const bookCopyIds = records.map((r) => r.bookCopyId);

    // 3. 查询所有相关的 BookCopy，包含关联的 Book
    const bookCopies = await prisma.bookCopy.findMany({
      where: { id: { in: bookCopyIds } },
      include: { book: { select: { id: true, category: true } } },
    });

    // 4. 建立映射
    const bookCopyMap = {};
    bookCopies.forEach((c) => {
      bookCopyMap[c.id] = c.book;
    });

    // 5. 按分类汇总
    const categoryStats = {};
    records.forEach((r) => {
      const book = bookCopyMap[r.bookCopyId];
      const category = book?.category || '未分类';
      categoryStats[category] = (categoryStats[category] || 0) + r._count.id;
    });

    return Object.entries(categoryStats).map(([name, value]) => ({ name, value }));
  }

  // 按日期统计借阅量
  async getDateStats(days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const records = await prisma.borrowRecord.findMany({
      where: {
        borrowDate: { gte: startDate },
      },
      select: {
        borrowDate: true,
        id: true,
      },
    });

    // 按日期分组
    const dateStats = {};
    records.forEach((r) => {
      const date = r.borrowDate.toISOString().split('T')[0];
      dateStats[date] = (dateStats[date] || 0) + 1;
    });

    // 补齐所有日期
    const result = [];
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      result.push({
        date: dateStr,
        count: dateStats[dateStr] || 0,
      });
    }

    return result;
  }

  // 热门图书TOP10
  async getHotBooks(limit = 10) {
    const records = await prisma.borrowRecord.groupBy({
      by: ['bookCopyId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });

    const bookCopyIds = records.map((r) => r.bookCopyId);
    const bookCopies = await prisma.bookCopy.findMany({
      where: { id: { in: bookCopyIds } },
      include: { book: true },
    });

    const bookCopyMap = Object.fromEntries(bookCopies.map((c) => [c.id, c]));

    return records.map((r) => ({
      bookCopyId: r.bookCopyId,
      book: bookCopyMap[r.bookCopyId]?.book,
      borrowCount: r._count.id,
    }));
  }

  // 读者借阅排行TOP10
  async getTopReaders(limit = 10) {
    const records = await prisma.borrowRecord.groupBy({
      by: ['readerId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });

    const readerIds = records.map((r) => r.readerId);
    const readers = await prisma.reader.findMany({
      where: { id: { in: readerIds } },
    });

    const readerMap = Object.fromEntries(readers.map((r) => [r.id, r]));

    return records.map((r) => ({
      reader: readerMap[r.readerId],
      borrowCount: r._count.id,
    }));
  }
}

export const statsService = new StatsService();
