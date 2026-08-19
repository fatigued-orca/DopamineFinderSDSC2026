import { Router } from "express";
import {
  createShipmentsHandler,
  getShipmentByTrackingNumberHandler,
  listAllShipmentsHandler,
} from "../controllers/shipmentController";
import { requireAuth } from "../middleware/requireAuth";
import { validateCreateShipmentsBody } from "../middleware/validateCreateShipmentsBody";

const shipmentRoutes = Router();

shipmentRoutes.post("/", validateCreateShipmentsBody, createShipmentsHandler);
// Dev convenience — lists every shipment in the DB, for spot-checking seeded
// data without knowing a tracking number up front.
shipmentRoutes.get("/", listAllShipmentsHandler);
shipmentRoutes.get("/:trackingNumber", requireAuth, getShipmentByTrackingNumberHandler);

export { shipmentRoutes };
