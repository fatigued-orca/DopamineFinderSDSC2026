import { Router } from "express";
import {
  createShipmentsHandler,
  getShipmentByTrackingNumberHandler,
} from "../controllers/shipmentController";
import { requireAuth } from "../middleware/requireAuth";
import { validateCreateShipmentsBody } from "../middleware/validateCreateShipmentsBody";

const shipmentRoutes = Router();

shipmentRoutes.post("/", validateCreateShipmentsBody, createShipmentsHandler);
shipmentRoutes.get("/:trackingNumber", requireAuth, getShipmentByTrackingNumberHandler);

export { shipmentRoutes };
