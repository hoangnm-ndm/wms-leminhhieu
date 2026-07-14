import express from 'express';
import { getRoles } from '../controllers/role.controller.js';
import protect from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/permission.middleware.js';

const router = express.Router();

router.use(protect);
router.get('/', authorize('roles:read'), getRoles);

export default router;
