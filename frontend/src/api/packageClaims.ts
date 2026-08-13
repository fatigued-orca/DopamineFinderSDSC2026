import type { ClaimPackageResult, PackageClaimView } from "../types/packageClaim";
import { request } from "./client";

export { ApiError } from "./client";

export function getMyPackageClaims(): Promise<PackageClaimView[]> {
  return request<PackageClaimView[]>("/api/package-claims");
}

export function claimPackage(shipmentId: string): Promise<ClaimPackageResult> {
  return request<ClaimPackageResult>(`/api/package-claims/${shipmentId}/claim`, {
    method: "POST",
  });
}
