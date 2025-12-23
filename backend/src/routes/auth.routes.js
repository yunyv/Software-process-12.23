import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { AuthMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

// 管理员登录
router.post('/login', authController.login);

// 读者登录
router.post('/reader-login', authController.readerLogin);

// 获取当前用户
router.get('/me', AuthMiddleware.authenticate, authController.me);

export default router;
