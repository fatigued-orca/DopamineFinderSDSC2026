import crypto from 'node:crypto';
import { AccountModel } from '../models/accountModel';
import type { AccountCreateRequest, AccountResponse } from '../types/accountTypes';
import { HttpError } from '../utils/httpError';

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function toAccountResponse(account: any): AccountResponse {
  return {
    id: account._id.toString(),
    name: account.name,
    email: account.email,
    address: account.address,
    cart: account.cart ?? [],
  };
}

export async function createAccount(input: AccountCreateRequest): Promise<AccountResponse> {
  if (!input.name?.trim() || !input.email?.trim() || !input.password) {
    throw new HttpError(400, 'Name, email, and password are required.');
  }

  const existing = await AccountModel.findOne({ email: input.email.toLowerCase().trim() }).exec();
  if (existing) {
    throw new HttpError(409, 'An account with that email already exists.');
  }

  const created = await AccountModel.create({
    name: input.name.trim(),
    email: input.email.toLowerCase().trim(),
    passwordHash: hashPassword(input.password),
    address: input.address,
    cart: [],
  });

  return toAccountResponse(created);
}

export async function loginAccount(email: string, password: string): Promise<AccountResponse> {
  const account = await AccountModel.findOne({ email: email.toLowerCase().trim() }).exec();
  if (!account || account.passwordHash !== hashPassword(password)) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  return toAccountResponse(account);
}

export async function getAccountByEmail(email: string): Promise<AccountResponse | null> {
  const account = await AccountModel.findOne({ email: email.toLowerCase().trim() }).exec();
  return account ? toAccountResponse(account) : null;
}

export async function saveCartForAccount(email: string, cart: Array<{ productId: string; quantity: number }>) {
  const account = await AccountModel.findOne({ email: email.toLowerCase().trim() }).exec();
  if (!account) {
    throw new HttpError(404, 'Account not found.');
  }

  account.cart = cart;
  await account.save();
  return toAccountResponse(account);
}

export async function getCartForAccount(email: string): Promise<Array<{ productId: string; quantity: number }>> {
  const account = await AccountModel.findOne({ email: email.toLowerCase().trim() }).exec();
  if (!account) {
    throw new HttpError(404, 'Account not found.');
  }

  return account.cart ?? [];
}
