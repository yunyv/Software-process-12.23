import { Router } from 'express';
import { booksController } from '../controllers/books.controller.js';
import { AuthMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

// 公开路由
router.get('/search', booksController.search);
router.get('/categories', booksController.getCategories);

// 需要认证的路由
router.use(AuthMiddleware.authenticate);

// 图书CRUD
router.get('/', AuthMiddleware.authorize('ADMIN'), booksController.list);
router.post('/', AuthMiddleware.authorize('ADMIN'), booksController.create);
router.get('/:id', AuthMiddleware.authorize('ADMIN', 'READER'), booksController.get);
router.put('/:id', AuthMiddleware.authorize('ADMIN'), booksController.update);
router.delete('/:id', AuthMiddleware.authorize('ADMIN'), booksController.delete);

// 图书副本管理
router.get('/:id/copies', AuthMiddleware.authorize('ADMIN', 'READER'), booksController.getCopies);
router.post('/:id/copies', AuthMiddleware.authorize('ADMIN'), booksController.addCopy);
router.delete('/:id/copies/:copyId', AuthMiddleware.authorize('ADMIN'), booksController.deleteCopy);

export default router;
