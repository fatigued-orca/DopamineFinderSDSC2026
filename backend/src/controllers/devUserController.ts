import type { Request, Response } from 'express';
import { UserModel } from '../models/user';
import { asyncHandler } from '../utils/asyncHandler';

export const listUsers = asyncHandler(async (_request: Request, response: Response) => {
  const users = await UserModel.find(
    {},
    { email: 1, name: 1, orders: 1, friendCode: 1, createdAt: 1, updatedAt: 1 },
  )
    .sort({ email: 1 })
    .exec();

  response.json(
    users.map((user) => ({
      id: user.id,
      email: user.email,
      name: user.name,
      orders: user.orders.map((orderId) => orderId.toString()),
      friendCode: user.friendCode ?? null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      currencyBalance: user.currencyBalance,
      experience: user.experience,
    })),
  );
});
