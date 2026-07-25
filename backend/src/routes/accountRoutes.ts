import { Router } from 'express';
import { createAccountController, getSavedCartController, loginController, saveCartController } from '../controllers/accountController';

const accountRoutes = Router();

accountRoutes.post('/create', createAccountController);
accountRoutes.post('/login', loginController);
accountRoutes.post('/cart', saveCartController);
accountRoutes.get('/cart', getSavedCartController);

export { accountRoutes };
