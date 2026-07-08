import { Router } from "express";
import {
  createShipmentsHandler,
  getShipmentByIdHandler,
  listShipmentsForOrderHandler,
  listShipmentsForUserHandler,
} from "../controllers/shipmentController";
import { validateCreateShipmentsBody } from "../middleware/validateCreateShipmentsBody";

const shipmentRoutes = Router();

shipmentRoutes.post("/", validateCreateShipmentsBody, createShipmentsHandler);
shipmentRoutes.get("/order/:orderId", listShipmentsForOrderHandler);
shipmentRoutes.get("/user/:userId", listShipmentsForUserHandler);
shipmentRoutes.get("/:shipmentId", getShipmentByIdHandler);

export { shipmentRoutes };
