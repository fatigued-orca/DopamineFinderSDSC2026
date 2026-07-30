import { Router } from "express";
import { getUserOrderSummary, getUserPurchaseHistory} from "../controllers/purchaseHistoryController";
import { requireAuth } from "../middleware/requireAuth";

const purchaseHistoryRoutes = Router();

purchaseHistoryRoutes.get("/", requireAuth, getUserPurchaseHistory);
purchaseHistoryRoutes.get("/orders/:orderId", requireAuth, getUserOrderSummary);

export { purchaseHistoryRoutes };