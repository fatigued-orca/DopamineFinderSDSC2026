import { Router } from 'express';
import {
	createProductController,
	deleteProductController,
	editProduct,
	getAllProducts,
	getProduct,
	getProductsByNameFilter,
	getProductsByPriceRangeFilter,
} from '../controllers/productController';
import { validateProductBody } from '../middleware/validateProductBody';

const productRoutes = Router();

productRoutes.get('/', getAllProducts);
productRoutes.get('/search', getProductsByNameFilter);
productRoutes.get('/pricefilter', getProductsByPriceRangeFilter);
productRoutes.get('/:productId', getProduct);
productRoutes.post('/', validateProductBody, createProductController);
productRoutes.put('/:productId', validateProductBody, editProduct);
productRoutes.delete('/:productId', deleteProductController);

export { productRoutes };
