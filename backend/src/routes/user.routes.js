import express from 'express';
import { getUsers, getUser, createUser, updateUser, patchStatus } from '../controllers/user.controller.js';
import protect from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/permission.middleware.js';

const router = express.Router();

// Apply auth protection middleware to all user routes
router.use(protect);

router.get('/', authorize('users:read'), getUsers);
router.get('/:id', authorize('users:read'), getUser);
router.post('/', authorize('users:write'), createUser);
router.put('/:id', authorize('users:write'), updateUser);
router.patch('/:id/status', authorize('users:write'), patchStatus);

export default router;
