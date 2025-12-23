import { Router } from 'express';
import { statsController } from '../controllers/stats.controller.js';
import { AuthMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

// 需要管理员认证
router.use(AuthMiddleware.authenticate);
router.use(AuthMiddleware.authorize('ADMIN'));

// 统计接口
router.get('/overview', statsController.overview);
router.get('/category', statsController.categoryStats);
router.get('/date', statsController.dateStats);
router.get('/hot-books', statsController.hotBooks);
router.get('/top-readers', statsController.topReaders);
router.get('/book/:bookId', statsController.bookStats);

export default router;
