import { Router } from 'express';
import {
  forgotPassword,
  googleChooserLogin,
  googleChooserUsers,
  login,
  register,
  resetPassword,
} from '../controllers/authController';
import {
  validateForgotPasswordBody,
  validateGoogleChooserLoginBody,
  validateLoginBody,
  validateRegisterBody,
  validateResetPasswordBody,
} from '../middleware/validateAuthBody';

const authRoutes = Router();

authRoutes.post('/register', validateRegisterBody, register);
authRoutes.post('/login', validateLoginBody, login);
authRoutes.post('/forgot-password', validateForgotPasswordBody, forgotPassword);
authRoutes.post('/reset-password', validateResetPasswordBody, resetPassword);
authRoutes.get('/google-users', googleChooserUsers);
authRoutes.post('/google-login', validateGoogleChooserLoginBody, googleChooserLogin);

export { authRoutes };
