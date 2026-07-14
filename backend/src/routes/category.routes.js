import express from 'express';
import {
  listCategories,
  getCategoryOptions,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller.js';
import protect from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/permission.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('products:read'), listCategories);
router.get('/options', authorize('products:read'), getCategoryOptions);
router.get('/:id', authorize('products:read'), getCategory);
router.post('/', authorize('products:write'), createCategory);
router.put('/:id', authorize('products:write'), updateCategory);
router.delete('/:id', authorize('products:write'), deleteCategory);

export default router;
