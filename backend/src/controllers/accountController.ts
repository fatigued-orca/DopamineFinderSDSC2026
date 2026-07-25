import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { createAccount, getCartForAccount, loginAccount, saveCartForAccount } from '../services/accountService';
import { HttpError } from '../utils/httpError';

export const createAccountController = asyncHandler(async (request: Request, response: Response) => {
  const body = request.body as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name : '';
  const email = typeof body.email === 'string' ? body.email : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const address = body.address && typeof body.address === 'object' ? body.address as Record<string, unknown> : undefined;

  const account = await createAccount({
    name,
    email,
    password,
    address: address ? {
      line1: typeof address.line1 === 'string' ? address.line1 : '',
      city: typeof address.city === 'string' ? address.city : '',
      state: typeof address.state === 'string' ? address.state : '',
      zip: typeof address.zip === 'string' ? address.zip : '',
    } : undefined,
  });

  response.status(201).json(account);
});

export const loginController = asyncHandler(async (request: Request, response: Response) => {
  const body = request.body as Record<string, unknown>;
  const email = typeof body.email === 'string' ? body.email : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    throw new HttpError(400, 'Email and password are required.');
  }

  const account = await loginAccount(email, password);
  response.json(account);
});

export const saveCartController = asyncHandler(async (request: Request, response: Response) => {
  const body = request.body as Record<string, unknown>;
  const email = typeof body.email === 'string' ? body.email : '';
  const cart = Array.isArray(body.cart) ? body.cart : [];

  if (!email) {
    throw new HttpError(400, 'Email is required.');
  }

  const normalizedCart = cart.map((entry) => {
    if (!entry || typeof entry !== 'object') {
      throw new HttpError(400, 'Each cart item must be an object.');
    }

    const item = entry as Record<string, unknown>;
    return {
      productId: typeof item.productId === 'string' ? item.productId : '',
      quantity: typeof item.quantity === 'number' ? item.quantity : 0,
    };
  });

  const account = await saveCartForAccount(email, normalizedCart);
  response.json(account);
});

export const getSavedCartController = asyncHandler(async (request: Request, response: Response) => {
  const email = typeof request.query.email === 'string' ? request.query.email : '';
  if (!email) {
    throw new HttpError(400, 'Email is required.');
  }

  const cart = await getCartForAccount(email);
  response.json(cart);
});
