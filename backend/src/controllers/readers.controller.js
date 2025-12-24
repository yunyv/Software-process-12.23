import { readersService } from '../services/readers.service.js';

export const readersController = {
  // 获取读者列表
  async list(req, res, next) {
    try {
      const { page, pageSize, search, status, categoryId } = req.query;
      const result = await readersService.getReaders({
        page: parseInt(page) || 1,
        pageSize: parseInt(pageSize) || 10,
        search,
        status,
        categoryId,
      });
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  // 获取单本读者
  async get(req, res, next) {
    try {
      const reader = await readersService.getReaderById(req.params.id);
      res.json({ success: true, data: reader });
    } catch (error) {
      next(error);
    }
  },

  // 创建读者
  async create(req, res, next) {
    try {
      const reader = await readersService.createReader(req.body);
      res.status(201).json({ success: true, data: reader });
    } catch (error) {
      next(error);
    }
  },

  // 更新读者
  async update(req, res, next) {
    try {
      const reader = await readersService.updateReader(req.params.id, req.body);
      res.json({ success: true, data: reader });
    } catch (error) {
      next(error);
    }
  },

  // 删除读者
  async delete(req, res, next) {
    try {
      await readersService.deleteReader(req.params.id);
      res.json({ success: true, message: '删除成功' });
    } catch (error) {
      next(error);
    }
  },

  // 重置密码
  async resetPassword(req, res, next) {
    try {
      await readersService.resetPassword(req.params.id, req.body.newPassword);
      res.json({ success: true, message: '密码已重置' });
    } catch (error) {
      next(error);
    }
  },

  // 获取读者类别
  async getCategories(req, res, next) {
    try {
      const categories = await readersService.getCategories();
      res.json({ success: true, data: categories });
    } catch (error) {
      next(error);
    }
  },

  // 创建读者类别
  async createCategory(req, res, next) {
    try {
      const category = await readersService.createCategory(req.body);
      res.status(201).json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  },

  // 更新读者类别
  async updateCategory(req, res, next) {
    try {
      const category = await readersService.updateCategory(req.params.id, req.body);
      res.json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  },

  // 删除读者类别
  async deleteCategory(req, res, next) {
    try {
      await readersService.deleteCategory(req.params.id);
      res.json({ success: true, message: '删除成功' });
    } catch (error) {
      next(error);
    }
  },

  // 导入 Excel
  async importExcel(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: '请上传 Excel 文件' });
      }

      const results = await readersService.importFromExcel(req.file.path);
      res.json({ success: true, data: results });
    } catch (error) {
      next(error);
    }
  },
};
