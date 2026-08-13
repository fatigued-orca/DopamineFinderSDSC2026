import { Router } from "express";
import { claimAllMyOrders, claimMyOrder, getMyOrderClaims } from "../controllers/orderClaimController";
import { requireAuth } from "../middleware/requireAuth";

const orderClaimRoutes = Router();

orderClaimRoutes.use(requireAuth);

orderClaimRoutes.get("/", getMyOrderClaims);
orderClaimRoutes.post("/claim-all", claimAllMyOrders);
orderClaimRoutes.post("/:shipmentId/claim", claimMyOrder);

export { orderClaimRoutes };
