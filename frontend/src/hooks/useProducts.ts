import { useEffect, useState } from "react";
import { listProducts } from "../api/products";
import { ApiError } from "../api/shipments";
import type { PaginatedResult, Product, ProductListQuery } from "../types/product";

export function useProducts(query: ProductListQuery) {
  const [result, setResult] = useState<PaginatedResult<Product> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);

    listProducts(query, controller.signal)
      .then((data) => {
        setResult(data);
        setError(null);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof ApiError ? err.message : "Failed to load products.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    // Aborts the in-flight request whenever the query changes before it
    // resolves — without this, a slow response for an earlier keystroke
    // could land after a faster one and flash stale results on screen.
    return () => controller.abort();
  }, [query.page, query.limit, query.search, query.department]);

  return { result, isLoading, error };
}
