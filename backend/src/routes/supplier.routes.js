import express from 'express';
import {
  listSuppliers,
  getSupplierOptions,
  getSupplier,
  createSupplier,
  updateSupplier,
  patchSupplierStatus,
} from '../controllers/supplier.controller.js';
import protect from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/permission.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('suppliers:read'), listSuppliers);
router.get('/options', authorize('suppliers:read'), getSupplierOptions);
router.get('/:id', authorize('suppliers:read'), getSupplier);
router.post('/', authorize('suppliers:write'), createSupplier);
router.put('/:id', authorize('suppliers:write'), updateSupplier);
router.patch('/:id/status', authorize('suppliers:write'), patchSupplierStatus);

export default router;
