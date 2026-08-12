import { Router } from "express";
import { claimMyPackage, getMyPackageClaims } from "../controllers/packageClaimController";
import { requireAuth } from "../middleware/requireAuth";

const packageClaimRoutes = Router();

packageClaimRoutes.use(requireAuth);

packageClaimRoutes.get("/", getMyPackageClaims);
packageClaimRoutes.post("/:shipmentId/claim", claimMyPackage);

export { packageClaimRoutes };
