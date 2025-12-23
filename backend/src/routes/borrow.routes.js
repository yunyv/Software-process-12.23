import { Router } from 'express';
import { borrowController } from '../controllers/borrow.controller.js';
import { AuthMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

// 需要认证的路由
router.use(AuthMiddleware.authenticate);

// 检查读者借阅状态（管理员可查所有，读者只能查自己）
router.get('/readers/:readerId/status', AuthMiddleware.authorize('ADMIN', 'READER'), borrowController.checkStatus);

// 借阅记录列表（管理员）
router.get('/', AuthMiddleware.authorize('ADMIN'), borrowController.list);

// 读者查看自己的借阅记录（新增）
router.get('/my', AuthMiddleware.authorize('READER'), borrowController.getMyBorrows);

// 超期记录
router.get('/overdue', AuthMiddleware.authorize('ADMIN'), borrowController.getOverdue);

// 缴纳罚款
router.post('/:id/pay-fine', AuthMiddleware.authorize('ADMIN', 'READER'), borrowController.payFine);

// 核心借阅事务
router.post('/borrow', AuthMiddleware.authorize('ADMIN', 'READER'), borrowController.borrow);
router.post('/return', AuthMiddleware.authorize('ADMIN', 'READER'), borrowController.return);
router.post('/:id/renew', AuthMiddleware.authorize('ADMIN', 'READER'), borrowController.renew);

export default router;
