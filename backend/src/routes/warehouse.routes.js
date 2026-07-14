import express from 'express';
import {
  listWarehouses,
  getWarehouse,
  getWarehouseOptions,
  createWarehouse,
  updateWarehouse,
  patchWarehouseStatus,
} from '../controllers/warehouse.controller.js';
import protect from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/permission.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('warehouses:read'), listWarehouses);
router.get('/options', authorize('warehouses:read'), getWarehouseOptions);
router.get('/:id', authorize('warehouses:read'), getWarehouse);
router.post('/', authorize('warehouses:write'), createWarehouse);
router.put('/:id', authorize('warehouses:write'), updateWarehouse);
router.patch('/:id/status', authorize('warehouses:write'), patchWarehouseStatus);

export default router;
