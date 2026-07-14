import express from 'express';
import {
  listCustomers,
  getCustomerOptions,
  getCustomer,
  createCustomer,
  updateCustomer,
  patchCustomerStatus,
} from '../controllers/customer.controller.js';
import protect from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/permission.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('customers:read'), listCustomers);
router.get('/options', authorize('customers:read'), getCustomerOptions);
router.get('/:id', authorize('customers:read'), getCustomer);
router.post('/', authorize('customers:write'), createCustomer);
router.put('/:id', authorize('customers:write'), updateCustomer);
router.patch('/:id/status', authorize('customers:write'), patchCustomerStatus);

export default router;
