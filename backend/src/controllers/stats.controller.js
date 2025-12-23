import { statsService } from '../services/stats.service.js';

export const statsController = {
  // 仪表盘概览
  async overview(req, res, next) {
    try {
      const data = await statsService.getOverview();
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  // 分类统计
  async categoryStats(req, res, next) {
    try {
      const data = await statsService.getCategoryStats();
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  // 日期统计
  async dateStats(req, res, next) {
    try {
      const { days } = req.query;
      const data = await statsService.getDateStats(parseInt(days) || 30);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  // 热门图书
  async hotBooks(req, res, next) {
    try {
      const { limit } = req.query;
      const data = await statsService.getHotBooks(parseInt(limit) || 10);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  // 活跃读者
  async topReaders(req, res, next) {
    try {
      const { limit } = req.query;
      const data = await statsService.getTopReaders(parseInt(limit) || 10);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  // 按图书统计
  async bookStats(req, res, next) {
    try {
      const { bookId } = req.params;
      const data = await statsService.getBookStats(bookId);
      if (!data) {
        return res.status(404).json({ success: false, message: '图书不存在' });
      }
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },
};
