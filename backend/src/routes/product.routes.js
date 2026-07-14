import express from 'express';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  patchProductStatus,
} from '../controllers/product.controller.js';
import protect from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/permission.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('products:read'), listProducts);
router.get('/:id', authorize('products:read'), getProduct);
router.post('/', authorize('products:write'), createProduct);
router.put('/:id', authorize('products:write'), updateProduct);
router.patch('/:id/status', authorize('products:write'), patchProductStatus);

export default router;
