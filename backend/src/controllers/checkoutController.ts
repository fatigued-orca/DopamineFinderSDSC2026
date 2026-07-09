import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { listProductsForCheckout } from '../services/checkoutService';

export const getCheckoutProducts = asyncHandler(async (_request: Request, response: Response) => {
    const products = await listProductsForCheckout();
    response.json(products);
});
