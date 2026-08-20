import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';

function validatePasswordStrength(password: string): void {
  if (password.length < 8 || password.length > 128) {
    throw new HttpError(400, 'Password must be between 8 and 128 characters.');
  }

  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new HttpError(400, 'Password must contain at least one letter and one number.');
  }
}

export function validateRegisterBody(request: Request, _response: Response, next: NextFunction) {
  const { email, password } = request.body;

  if (!email || typeof email !== 'string') {
    throw new HttpError(400, 'Email is required.');
  }

  if (!password || typeof password !== 'string') {
    throw new HttpError(400, 'Password is required.');
  }

  validatePasswordStrength(password);

  next();
}

export function validateLoginBody(request: Request, _response: Response, next: NextFunction) {
  const { email, password } = request.body;

  if (!email || typeof email !== 'string') {
    throw new HttpError(400, 'Email is required.');
  }

  if (!password || typeof password !== 'string') {
    throw new HttpError(400, 'Password is required.');
  }

  next();
}

export function validateForgotPasswordBody(request: Request, _response: Response, next: NextFunction) {
  const { email } = request.body;

  if (!email || typeof email !== 'string') {
    throw new HttpError(400, 'Email is required.');
  }

  next();
}

export function validateResetPasswordBody(request: Request, _response: Response, next: NextFunction) {
  const { token, password } = request.body;

  if (!token || typeof token !== 'string') {
    throw new HttpError(400, 'Reset token is required.');
  }

  if (!password || typeof password !== 'string') {
    throw new HttpError(400, 'Password is required.');
  }

  validatePasswordStrength(password);

  next();
}
