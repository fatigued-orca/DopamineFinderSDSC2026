import { isAxiosError } from "axios";
import { useCallback, useEffect, useState } from "react";
import { api } from "../api/axios";

export interface CurrentUser {
  id: string;
  email: string;
  name?: string;
}

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get<CurrentUser>("/auth/me");
      setUser(data);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        setUser(null);
      } else {
        throw error;
      }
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

  return { user, isLoading, logout };
}
