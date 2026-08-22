import { Router } from 'express';
import {
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  register,
  resetPassword,
} from '../controllers/authController';
import {
  validateForgotPasswordBody,
  validateLoginBody,
  validateRegisterBody,
  validateResetPasswordBody,
} from '../middleware/validateAuthBody';
import { requireAuth } from '../middleware/requireAuth';
import { passwordResetRateLimit } from '../middleware/passwordResetRateLimit';

const authRoutes = Router();

authRoutes.post('/register', validateRegisterBody, register);
authRoutes.post('/login', validateLoginBody, login);
authRoutes.get('/me', requireAuth, getCurrentUser);
authRoutes.post('/logout', requireAuth, logout);
authRoutes.post('/forgot-password', passwordResetRateLimit, validateForgotPasswordBody, forgotPassword);
authRoutes.post('/reset-password', validateResetPasswordBody, resetPassword);

export { authRoutes };
