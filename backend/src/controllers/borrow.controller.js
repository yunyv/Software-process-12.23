import { borrowService } from '../services/borrow.service.js';
import { booksService } from '../services/books.service.js';
import { AuthMiddleware } from '../middleware/auth.middleware.js';

export const borrowController = {
  // 检查读者借阅状态
  async checkStatus(req, res, next) {
    try {
      const { readerId } = req.params;
      // 读者只能查看自己的状态
      if (req.user.role === 'READER' && readerId !== req.user.id) {
        return res.status(403).json({ success: false, message: '无权查看他人状态' });
      }
      const status = await borrowService.getReaderStatus(readerId);
      res.json({ success: true, data: status });
    } catch (error) {
      next(error);
    }
  },

  // 借书
  async borrow(req, res, next) {
    try {
      const { readerId, bookCopyId } = req.body;
      const record = await borrowService.borrowBook(readerId, bookCopyId);
      res.status(201).json({ success: true, data: record });
    } catch (error) {
      next(error);
    }
  },

  // 还书
  async return(req, res, next) {
    try {
      const { bookCopyId, bookCopyBarcode } = req.body;

      let actualBookCopyId = bookCopyId;

      // 如果提供了条形码，先查询副本ID
      if (bookCopyBarcode) {
        const bookCopy = await booksService.getBookCopyByBarcode(bookCopyBarcode);
        actualBookCopyId = bookCopy.id;
      }

      if (!actualBookCopyId) {
        return res.status(400).json({ success: false, message: '请提供图书副本ID或条形码' });
      }

      const result = await borrowService.returnBook(actualBookCopyId);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  // 续借
  async renew(req, res, next) {
    try {
      const { id } = req.params;
      const recordId = id;
      const readerId = req.user.id;
      const record = await borrowService.renewBook(recordId, readerId);
      res.json({ success: true, data: record });
    } catch (error) {
      next(error);
    }
  },

  // 获取借阅记录列表
  async list(req, res, next) {
    try {
      const { page, pageSize, status, readerId, bookCopyId, readerCardOrName, bookTitle, bookCopyBarcode } = req.query;
      const result = await borrowService.getBorrowRecords({
        page: parseInt(page) || 1,
        pageSize: parseInt(pageSize) || 10,
        status,
        readerId,
        bookCopyId,
        readerCardOrName,
        bookTitle,
        bookCopyBarcode,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  // 获取当前读者的借阅记录
  async getMyBorrows(req, res, next) {
    try {
      const readerId = req.user.id;
      const { status, page, pageSize } = req.query;
      const result = await borrowService.getBorrowRecords({
        page: parseInt(page) || 1,
        pageSize: parseInt(pageSize) || 10,
        status,
        readerId,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  // 获取超期记录
  async getOverdue(req, res, next) {
    try {
      const records = await borrowService.getOverdueRecords();
      res.json({ success: true, data: records });
    } catch (error) {
      next(error);
    }
  },

  // 缴纳罚款
  async payFine(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      // 如果是读者，只能缴纳自己的罚款
      if (userRole === 'READER') {
        const record = await borrowService.getBorrowRecordById(id);
        if (!record) {
          return res.status(404).json({ success: false, message: '借阅记录不存在' });
        }
        if (record.readerId !== userId) {
          return res.status(403).json({ success: false, message: '无权缴纳他人罚款' });
        }
      }

      await borrowService.payFine(id);
      res.json({ success: true, message: '罚款已缴纳' });
    } catch (error) {
      next(error);
    }
  },
};
