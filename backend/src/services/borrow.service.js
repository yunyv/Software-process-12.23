import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/AppError.js';
import { addDays, calculateDaysOverdue } from '../utils/dateUtils.js';

const prisma = new PrismaClient();

export class BorrowService {
  // 检查读者是否可以借书
  async canBorrow(readerId) {
    const reader = await prisma.reader.findUnique({
      where: { id: readerId },
      include: { category: true, borrowRecords: true },
    });

    if (!reader) {
      throw new AppError('读者不存在', 404);
    }

    if (reader.status !== 'ACTIVE') {
      return { canBorrow: false, reasons: ['账户已被禁用'] };
    }

    const reasons = [];

    // 检查是否有超期未还的图书
    const overdueRecords = reader.borrowRecords.filter(
      (r) => (r.status === 'BORROWED' || r.status === 'OVERDUE') &&
        new Date(r.dueDate) < new Date()
    );

    if (overdueRecords.length > 0) {
      reasons.push('您有超期未还的图书');
    }

    // 检查是否有未缴罚款
    const unpaidFines = reader.borrowRecords.some(
      (r) => r.fineAmount > 0 && !r.finePaid
    );

    if (unpaidFines) {
      reasons.push('您有待缴罚款');
    }

    // 检查借阅数量是否已达上限
    const activeBorrows = reader.borrowRecords.filter(
      (r) => r.status === 'BORROWED' || r.status === 'OVERDUE'
    ).length;

    if (activeBorrows >= reader.category.maxBorrowCount) {
      reasons.push(`您已达到最大借阅数量限制 (${reader.category.maxBorrowCount}本)`);
    }

    return { canBorrow: reasons.length === 0, reasons };
  }

  // 获取读者借阅状态
  async getReaderStatus(readerId) {
    const reader = await prisma.reader.findUnique({
      where: { id: readerId },
      include: { category: true },
    });

    if (!reader) {
      throw new AppError('读者不存在', 404);
    }

    const { canBorrow, reasons } = await this.canBorrow(readerId);

    const borrowRecords = await prisma.borrowRecord.findMany({
      where: { readerId },
      include: { bookCopy: { include: { book: true, location: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return {
      reader: {
        id: reader.id,
        name: reader.name,
        cardNumber: reader.cardNumber,
        category: reader.category,
        status: reader.status,
      },
      canBorrow,
      reasons,
      activeBorrows: borrowRecords.filter((r) => r.status === 'BORROWED' || r.status === 'OVERDUE').length,
      recentRecords: borrowRecords,
    };
  }

  // 借书
  async borrowBook(readerId, bookCopyId) {
    // 检查是否可以借书
    const { canBorrow, reasons } = await this.canBorrow(readerId);
    if (!canBorrow) {
      throw new AppError(`不能借书: ${reasons.join(', ')}`, 400);
    }

    // 检查图书副本是否存在且可用
    const bookCopy = await prisma.bookCopy.findUnique({
      where: { id: bookCopyId },
      include: { book: true },
    });

    if (!bookCopy) {
      throw new AppError('图书副本不存在', 404);
    }

    if (bookCopy.status !== 'AVAILABLE') {
      throw new AppError('该图书当前不可借', 400);
    }

    // 获取读者类别计算应还日期
    const reader = await prisma.reader.findUnique({
      where: { id: readerId },
      include: { category: true },
    });

    const dueDate = addDays(new Date(), reader.category.maxBorrowDays);

    // 创建借阅记录并更新图书状态（事务）
    const result = await prisma.$transaction([
      prisma.borrowRecord.create({
        data: {
          readerId,
          bookCopyId,
          dueDate,
          status: 'BORROWED',
        },
      }),
      prisma.bookCopy.update({
        where: { id: bookCopyId },
        data: { status: 'BORROWED' },
      }),
    ]);

    return {
      ...result[0],
      book: { title: bookCopy.book.title, barcode: bookCopy.barcode },
    };
  }

  // 还书
  async returnBook(bookCopyId) {
    // 查找当前借阅记录
    const activeRecord = await prisma.borrowRecord.findFirst({
      where: {
        bookCopyId,
        status: { in: ['BORROWED', 'OVERDUE'] },
      },
      orderBy: { createdAt: 'desc' },
      include: { reader: { include: { category: true } } },
    });

    if (!activeRecord) {
      throw new AppError('没有找到该图书的借阅记录', 400);
    }

    const now = new Date();
    const dueDate = new Date(activeRecord.dueDate);
    let fineAmount = 0;

    // 计算超期罚款
    if (now > dueDate) {
      const daysOverdue = calculateDaysOverdue(dueDate);
      fineAmount = daysOverdue * activeRecord.reader.category.finePerDay;
    }

    const result = await prisma.$transaction([
      prisma.borrowRecord.update({
        where: { id: activeRecord.id },
        data: {
          returnDate: now,
          actualReturnDate: now,
          status: 'RETURNED',
          fineAmount,
        },
      }),
      prisma.bookCopy.update({
        where: { id: bookCopyId },
        data: { status: 'AVAILABLE' },
      }),
    ]);

    return {
      ...result[0],
      fineAmount,
      daysOverdue: now > dueDate ? calculateDaysOverdue(dueDate) : 0,
    };
  }

  // 续借
  async renewBook(recordId, readerId) {
    const record = await prisma.borrowRecord.findUnique({
      where: { id: recordId },
      include: { reader: { include: { category: true } } },
    });

    if (!record) {
      throw new AppError('借阅记录不存在', 404);
    }

    if (record.readerId !== readerId) {
      throw new AppError('无权操作此借阅记录', 403);
    }

    if (record.status !== 'BORROWED') {
      throw new AppError('该借阅记录不可续借', 400);
    }

    // 检查是否超过最大续借次数
    if (record.renewCount >= record.reader.category.maxRenewTimes) {
      throw new AppError(`已达到最大续借次数限制 (${record.reader.category.maxRenewTimes}次)`, 400);
    }

    // 检查图书是否被预约（简化处理，暂不考虑预约功能）
    // 计算新的应还日期
    const newDueDate = addDays(record.dueDate, record.reader.category.maxBorrowDays);

    return prisma.borrowRecord.update({
      where: { id: recordId },
      data: {
        dueDate: newDueDate,
        renewCount: record.renewCount + 1,
      },
    });
  }

  // 获取借阅记录列表
  async getBorrowRecords({
    page = 1,
    pageSize = 10,
    status,
    readerId,
    bookCopyId,
    readerCardOrName,
    bookTitle,
    bookCopyBarcode,
  }) {
    const where = {};

    if (status) where.status = status;
    if (readerId) where.readerId = readerId;
    if (bookCopyId) where.bookCopyId = bookCopyId;

    // 按读者卡号或姓名搜索
    if (readerCardOrName) {
      where.reader = {
        OR: [
          { cardNumber: { contains: readerCardOrName } },
          { name: { contains: readerCardOrName } },
        ],
      };
    }

    // 按图书名称搜索
    if (bookTitle) {
      where.bookCopy = {
        book: { title: { contains: bookTitle } },
      };
    }

    // 按图书条码搜索
    if (bookCopyBarcode) {
      where.bookCopy = { ...where.bookCopy, barcode: { contains: bookCopyBarcode } };
    }

    const [total, records] = await Promise.all([
      prisma.borrowRecord.count({ where }),
      prisma.borrowRecord.findMany({
        where,
        include: {
          reader: { select: { id: true, name: true, cardNumber: true } },
          bookCopy: {
            include: {
              book: { select: { id: true, title: true, author: true } },
              location: { select: { id: true, name: true, code: true } },
            },
          },
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return { total, records, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  // 获取超期记录
  async getOverdueRecords() {
    return prisma.borrowRecord.findMany({
      where: {
        status: 'OVERDUE',
        finePaid: false,
      },
      include: {
        reader: { select: { id: true, name: true, cardNumber: true, email: true } },
        bookCopy: {
          include: {
            book: { select: { id: true, title: true, author: true } },
          },
        },
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  // 根据ID获取借阅记录
  async getBorrowRecordById(id) {
    return prisma.borrowRecord.findUnique({
      where: { id },
    });
  }

  // 缴纳罚款
  async payFine(recordId) {
    const record = await prisma.borrowRecord.findUnique({
      where: { id: recordId },
    });

    if (!record) {
      throw new AppError('借阅记录不存在', 404);
    }

    if (record.fineAmount <= 0) {
      throw new AppError('该记录没有罚款', 400);
    }

    return prisma.borrowRecord.update({
      where: { id: recordId },
      data: { finePaid: true },
    });
  }
}

export const borrowService = new BorrowService();
