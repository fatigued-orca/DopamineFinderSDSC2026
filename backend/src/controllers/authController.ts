import type { Request, Response } from 'express';
import {
  changePassword,
  listGoogleChooserUsers,
  loginUser,
  loginWithGoogleChooser,
  registerUser,
  requestPasswordReset,
} from '../services/authService';
import { asyncHandler } from '../utils/asyncHandler';

export const register = asyncHandler(async (request: Request, response: Response) => {
  const user = await registerUser(request.body);
  response.status(201).json(user);
});

export const login = asyncHandler(async (request: Request, response: Response) => {
  const user = await loginUser(request.body);
  response.json(user);
});

export const forgotPassword = asyncHandler(async (request: Request, response: Response) => {
  await requestPasswordReset(request.body.email);
  response.json({ message: 'If this email exists, a reset link will be sent.' });
});

export const resetPassword = asyncHandler(async (request: Request, response: Response) => {
  const user = await changePassword(request.body);
  response.json(user);
});

export const googleChooserUsers = asyncHandler(async (_request: Request, response: Response) => {
  const users = await listGoogleChooserUsers();
  response.json(users);
});

export const googleChooserLogin = asyncHandler(async (request: Request, response: Response) => {
  const user = await loginWithGoogleChooser(request.body.email);
  response.json(user);
});
