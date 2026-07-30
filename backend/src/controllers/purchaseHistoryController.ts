import type { Request, Response } from "express";
import { getOrderSummaryForUser, getOrdersForPurchaseHistory } from "../services/purchaseHistoryService";
import type { AuthenticatedRequest } from "../middleware/requireAuth";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpError } from "../utils/httpError";

function getStringParameter(parameter: string | string[] | undefined,
    errorMessage: string,
): string {

    if (!parameter || Array.isArray(parameter)) {
        throw new HttpError(400, errorMessage);
    }

    return parameter;
}

export const getUserPurchaseHistory = asyncHandler(async (request: Request, response: Response) => 
    {
        const userId = (request as AuthenticatedRequest).userId;
        const orders = await getOrdersForPurchaseHistory(userId);
    
        response.status(200).json({ orders });
    }
);

export const getUserOrderSummary = asyncHandler(async (request: Request, response: Response) => 
    {
        const userId = (request as AuthenticatedRequest).userId;
        const orderId = getStringParameter(request.params.orderId, "Invalid order id.");
        const order = await getOrderSummaryForUser(userId, orderId);

        response.status(200).json({ order });
    }
);