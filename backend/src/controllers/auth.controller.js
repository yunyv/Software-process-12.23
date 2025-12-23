import { authService } from '../services/auth.service.js';

const log = (type, msg, data = {}) => {
  console.log(`[${type}] ${msg}`, Object.keys(data).length ? JSON.stringify(data) : '');
};

export const authController = {
  // 管理员登录
  async login(req, res, next) {
    try {
      const { username, password } = req.body;
      log('CTRL', '管理员登录请求', { username, hasPassword: !!password });
      const result = await authService.adminLogin(username, password);
      log('CTRL', '管理员登录成功', { username });
      res.json({ success: true, data: result });
    } catch (error) {
      log('CTRL', '管理员登录失败', { username: req.body.username, error: error.message });
      next(error);
    }
  },

  // 读者登录
  async readerLogin(req, res, next) {
    try {
      const { cardNumber, password } = req.body;
      log('CTRL', '读者登录请求', { cardNumber, hasPassword: !!password });
      const result = await authService.readerLogin(cardNumber, password);
      log('CTRL', '读者登录成功', { cardNumber });
      res.json({ success: true, data: result });
    } catch (error) {
      log('CTRL', '读者登录失败', { cardNumber: req.body.cardNumber, error: error.message });
      next(error);
    }
  },

  // 获取当前用户
  async me(req, res, next) {
    try {
      log('CTRL', '获取当前用户', { userId: req.user?.id, role: req.user?.role });
      const user = await authService.getCurrentUser(req.user.id, req.user.role);
      res.json({ success: true, data: user });
    } catch (error) {
      log('CTRL', '获取当前用户失败', { error: error.message });
      next(error);
    }
  },
};
