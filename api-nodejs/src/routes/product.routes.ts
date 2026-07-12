import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { validate } from '../middleware/validate.middleware';
import { createProductSchema, updateStatusSchema } from '../schemas/product.schema';

const router = Router();

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', validate(createProductSchema), productController.createProduct);
router.put('/:id/status', validate(updateStatusSchema), productController.updateProductStatus);

export default router;