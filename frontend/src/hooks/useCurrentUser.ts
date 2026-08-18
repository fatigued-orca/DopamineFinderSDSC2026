import { isAxiosError } from "axios";
import { useCallback, useEffect, useState } from "react";
import { api } from "../api/axios";
import type { AvatarConfig } from "../types/avatar";

export interface CurrentUser {
  id: string;
  email: string;
  name?: string;
  avatar: AvatarConfig;
  currencyBalance: number;
  experience: number;
  loginStreak: number;
}

// Shared across every useCurrentUser() call site so mounting several
// consumers at once (e.g. Navbar + useWishlist on the same page) fires a
// single GET /auth/me instead of one per consumer.
let inFlightRequest: Promise<CurrentUser | null> | null = null;

function fetchCurrentUser(): Promise<CurrentUser | null> {
  if (!inFlightRequest) {
    inFlightRequest = api
      .get<CurrentUser>("/auth/me")
      .then((response) => response.data)
      .catch((error) => {
        if (isAxiosError(error) && error.response?.status === 401) {
          return null;
        }
        throw error;
      })
      .finally(() => {
        inFlightRequest = null;
      });
  }
  return inFlightRequest;
}

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      setUser(await fetchCurrentUser());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await api.post("/auth/logout");
    setUser(null);
  }, []);

  return { user, isLoading, logout, refresh };
}
