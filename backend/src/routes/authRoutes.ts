import { Router } from 'express';
import {
  forgotPassword,
  login,
  register,
  resetPassword,
} from '../controllers/authController';
import {
  validateForgotPasswordBody,
  validateLoginBody,
  validateRegisterBody,
  validateResetPasswordBody,
} from '../middleware/validateAuthBody';

const authRoutes = Router();

authRoutes.post('/register', validateRegisterBody, register);
authRoutes.post('/login', validateLoginBody, login);
authRoutes.post('/forgot-password', validateForgotPasswordBody, forgotPassword);
authRoutes.post('/reset-password', validateResetPasswordBody, resetPassword);

export { authRoutes };
