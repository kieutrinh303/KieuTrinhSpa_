// src/routes/service.routes.ts
import { Router } from 'express';
import { 
  getAllServices, 
  getServiceById, 
  getServicesByCategory,
  getServicesByBranch,
  getCategories
} from '../controllers/service.controller';

const router = Router();

// Public routes
router.get('/', getAllServices);
router.get('/categories', getCategories);
router.get('/branch/:branchId', getServicesByBranch);
router.get('/category/:categoryId', getServicesByCategory);
router.get('/:id', getServiceById);

export default router;