import { booksService } from '../services/books.service.js';

export const booksController = {
  // 获取图书列表
  async list(req, res, next) {
    try {
      const { page, pageSize, search, category } = req.query;
      const result = await booksService.getBooks({
        page: parseInt(page) || 1,
        pageSize: parseInt(pageSize) || 10,
        search,
        category,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  // 获取单本图书
  async get(req, res, next) {
    try {
      const book = await booksService.getBookById(req.params.id);
      res.json({ success: true, data: book });
    } catch (error) {
      next(error);
    }
  },

  // 创建图书
  async create(req, res, next) {
    try {
      const book = await booksService.createBook(req.body);
      res.status(201).json({ success: true, data: book });
    } catch (error) {
      next(error);
    }
  },

  // 更新图书
  async update(req, res, next) {
    try {
      const book = await booksService.updateBook(req.params.id, req.body);
      res.json({ success: true, data: book });
    } catch (error) {
      next(error);
    }
  },

  // 删除图书
  async delete(req, res, next) {
    try {
      await booksService.deleteBook(req.params.id);
      res.json({ success: true, message: '删除成功' });
    } catch (error) {
      next(error);
    }
  },

  // 添加图书副本
  async addCopy(req, res, next) {
    try {
      const copy = await booksService.addBookCopy(req.params.id, req.body);
      res.status(201).json({ success: true, data: copy });
    } catch (error) {
      next(error);
    }
  },

  // 获取图书副本
  async getCopies(req, res, next) {
    try {
      const { status } = req.query;
      const copies = await booksService.getBookCopies(req.params.id, status);
      res.json({ success: true, data: copies });
    } catch (error) {
      next(error);
    }
  },

  // 删除图书副本
  async deleteCopy(req, res, next) {
    try {
      await booksService.deleteBookCopy(req.params.copyId);
      res.json({ success: true, message: '删除成功' });
    } catch (error) {
      next(error);
    }
  },

  // 获取分类列表
  async getCategories(req, res, next) {
    try {
      const categories = await booksService.getCategories();
      res.json({ success: true, data: categories });
    } catch (error) {
      next(error);
    }
  },

  // 搜索图书
  async search(req, res, next) {
    try {
      const { q, page, pageSize } = req.query;
      const result = await booksService.getBooks({
        page: parseInt(page) || 1,
        pageSize: parseInt(pageSize) || 10,
        search: q,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },
};
