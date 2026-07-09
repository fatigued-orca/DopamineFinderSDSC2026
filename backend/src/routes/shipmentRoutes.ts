import { Router } from "express";
import {
  createShipmentsHandler,
  getShipmentByIdHandler,
  listAllShipmentsHandler,
  listShipmentsForOrderHandler,
  listShipmentsForUserHandler,
} from "../controllers/shipmentController";
import { validateCreateShipmentsBody } from "../middleware/validateCreateShipmentsBody";

const shipmentRoutes = Router();

shipmentRoutes.post("/", validateCreateShipmentsBody, createShipmentsHandler);
// Dev convenience — lists every shipment in the DB regardless of order/user,
// for spot-checking seeded data without knowing an id up front.
shipmentRoutes.get("/", listAllShipmentsHandler);
shipmentRoutes.get("/order/:orderId", listShipmentsForOrderHandler);
shipmentRoutes.get("/user/:userId", listShipmentsForUserHandler);
shipmentRoutes.get("/:shipmentId", getShipmentByIdHandler);

export { shipmentRoutes };
