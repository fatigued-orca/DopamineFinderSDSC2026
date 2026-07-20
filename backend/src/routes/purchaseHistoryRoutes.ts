import { Router } from "express";
import { getUserOrderSummary, getUserPurchaseHistory} from "../controllers/purchaseHistoryController";

const purchaseHistoryRoutes = Router();

purchaseHistoryRoutes.get("/:userId", getUserPurchaseHistory);
purchaseHistoryRoutes.get("/:userId/orders/:orderId", getUserOrderSummary);

export { purchaseHistoryRoutes };