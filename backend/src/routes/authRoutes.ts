import { Router } from 'express';
import { login, register } from '../controllers/authController';
import { validateLoginBody, validateRegisterBody } from '../middleware/validateAuthBody';

const authRoutes = Router();

authRoutes.post('/register', validateRegisterBody, register);
authRoutes.post('/login', validateLoginBody, login);

export { authRoutes };