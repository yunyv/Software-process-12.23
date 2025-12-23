import { Router } from 'express';
import authRoutes from './auth.routes.js';
import booksRoutes from './books.routes.js';
import readersRoutes from './readers.routes.js';
import borrowRoutes from './borrow.routes.js';
import statsRoutes from './stats.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/books', booksRoutes);
router.use('/readers', readersRoutes);
router.use('/borrows', borrowRoutes);
router.use('/stats', statsRoutes);

export default router;
