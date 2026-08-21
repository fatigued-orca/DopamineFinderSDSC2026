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
  level: number;
  loginStreak: number;
}

// Module-level store shared by every useCurrentUser() call site, so all of
// them (Navbar, LandingPage, etc.) observe the same user/isLoading state
// instead of each keeping an independent copy. Without this, logging out
// from one mounted component (e.g. Navbar) left every other mounted
// component showing the stale logged-in state until a refresh.
let currentUser: CurrentUser | null = null;
let isLoading = true;
const subscribers = new Set<() => void>();

function setState(next: { user?: CurrentUser | null; isLoading?: boolean }) {
  if (next.user !== undefined) currentUser = next.user;
  if (next.isLoading !== undefined) isLoading = next.isLoading;
  subscribers.forEach((notify) => notify());
}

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
  // Re-render this component whenever the shared store changes.
  const [, forceRender] = useState(0);

  useEffect(() => {
    const notify = () => forceRender((n) => n + 1);
    subscribers.add(notify);
    return () => {
      subscribers.delete(notify);
    };
  }, []);

  const refresh = useCallback(async () => {
    setState({ isLoading: true });
    try {
      setState({ user: await fetchCurrentUser(), isLoading: false });
    } catch (error) {
      setState({ isLoading: false });
      throw error;
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await api.post("/auth/logout");
    setState({ user: null });
  }, []);

  return { user: currentUser, isLoading, logout, refresh };
}
