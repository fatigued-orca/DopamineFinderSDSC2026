import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "../hooks/useProducts";
import { DEPARTMENT_TYPES, type DepartmentType, type ProductListQuery } from "../types/product";
import { DepartmentFilter } from "./DepartmentFilter";
import { PaginationControls } from "./PaginationControls";
import { ProductGrid } from "./ProductGrid";
import styles from "./ProductCatalog.module.css";
import { useCurrentUser } from "../hooks/useCurrentUser";

const DEFAULT_LIMIT = 20;

function parseQuery(searchParams: URLSearchParams): ProductListQuery {
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const search = searchParams.get("search")?.trim() || undefined;

  const rawDepartment = searchParams.get("department");
  const department =
    rawDepartment && DEPARTMENT_TYPES.includes(rawDepartment as DepartmentType)
      ? (rawDepartment as DepartmentType)
      : undefined;

  return { page, limit: DEFAULT_LIMIT, search, department };
}

interface ProductCatalogProps {
  // The department dropdown only makes sense on the dedicated PLP — the
  // landing page's storefront section is meant to mirror its default
  // (unfiltered) grid, so this defaults to hidden there.
  showDepartmentFilter?: boolean;
  // Forwarded to ProductGrid — see its own doc comment.
  onHoverColorChange?: (color: string | null) => void;
}

// Shared by ProductListingPage and LandingPage so both render identical
// fetching/grid/pagination behavior off the current route's own URL params —
// each route's useSearchParams is independent, so the two never collide.
export function ProductCatalog({ showDepartmentFilter = false, onHoverColorChange }: ProductCatalogProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseQuery(searchParams), [searchParams]);
  const { result, isLoading, error } = useProducts(query);
  const { user } = useCurrentUser();

  function updateParams(updates: Record<string, string | undefined>) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(updates)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    });
  }

  return (
    <div className={styles.wrap}>
      {showDepartmentFilter && (
        <div className={styles.toolbar}>
          <DepartmentFilter
            value={query.department}
            onChange={(value) => updateParams({ department: value, page: undefined })}
          />
        </div>
      )}

      <ProductGrid
        products={result?.data ?? []}
        isLoading={isLoading}
        error={error}
        dopumBalance={user?.currencyBalance}
        onHoverColorChange={onHoverColorChange}
      />

      <PaginationControls
        currentPage={result?.currentPage ?? query.page}
        totalPages={result?.totalPages ?? 1}
        onPageChange={(page) => updateParams({ page: String(page) })}
      />
    </div>
  );
}
