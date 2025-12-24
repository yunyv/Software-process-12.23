import { Router } from 'express';
import { readersController } from '../controllers/readers.controller.js';
import { AuthMiddleware } from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = Router();

// 公开的读者类别路由
router.get('/categories', readersController.getCategories);

// 需要认证的路由
router.use(AuthMiddleware.authenticate);

// 导入 Excel（管理员）
router.post('/import', AuthMiddleware.authorize('ADMIN'), upload.single('file'), readersController.importExcel);

// 读者CRUD（管理员）
router.get('/', AuthMiddleware.authorize('ADMIN'), readersController.list);
router.post('/', AuthMiddleware.authorize('ADMIN'), readersController.create);
router.get('/:id', AuthMiddleware.authorize('ADMIN', 'READER'), readersController.get);
router.put('/:id', AuthMiddleware.authorize('ADMIN'), readersController.update);
router.delete('/:id', AuthMiddleware.authorize('ADMIN'), readersController.delete);

// 读者操作
router.post('/:id/reset-password', AuthMiddleware.authorize('ADMIN'), readersController.resetPassword);

// 读者类别管理（管理员）
router.post('/categories', AuthMiddleware.authorize('ADMIN'), readersController.createCategory);
router.put('/categories/:id', AuthMiddleware.authorize('ADMIN'), readersController.updateCategory);
router.delete('/categories/:id', AuthMiddleware.authorize('ADMIN'), readersController.deleteCategory);

export default router;
