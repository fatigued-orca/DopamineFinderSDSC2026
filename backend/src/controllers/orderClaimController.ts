import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../middleware/requireAuth";
import { claimAllOrders, claimOrder, listOrderClaims } from "../services/orderClaimService";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpError } from "../utils/httpError";

function getSingleParam(value: string | string[] | undefined, label: string): string {
  if (typeof value !== "string") {
    throw new HttpError(400, `Invalid ${label}.`);
  }
  return value;
}

export const getMyOrderClaims = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const orders = await listOrderClaims(userId);
  response.json(orders);
});

export const claimMyOrder = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const shipmentId = getSingleParam(request.params.shipmentId, "shipment id");
  const result = await claimOrder(userId, shipmentId);
  response.json(result);
});

export const claimAllMyOrders = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const result = await claimAllOrders(userId);
  response.json(result);
});
