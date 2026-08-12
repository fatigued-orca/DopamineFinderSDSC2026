import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../middleware/requireAuth";
import { claimPackage, listPackageClaims } from "../services/packageClaimService";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpError } from "../utils/httpError";

function getSingleParam(value: string | string[] | undefined, label: string): string {
  if (typeof value !== "string") {
    throw new HttpError(400, `Invalid ${label}.`);
  }
  return value;
}

export const getMyPackageClaims = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const packages = await listPackageClaims(userId);
  response.json(packages);
});

export const claimMyPackage = asyncHandler(async (request: Request, response: Response) => {
  const userId = (request as AuthenticatedRequest).userId;
  const shipmentId = getSingleParam(request.params.shipmentId, "shipment id");
  const result = await claimPackage(userId, shipmentId);
  response.json(result);
});
