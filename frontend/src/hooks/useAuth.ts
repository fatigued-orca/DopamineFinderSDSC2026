import axios from 'axios';
import { useEffect, useState } from 'react';
import { api } from '../api/axios';

export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const checkAuthStatus = async () => {
      try {
        await api.get('/auth/me');

        if (!cancelled) {
          setIsLoggedIn(true);
          setIsLoading(false);
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        if (axios.isAxiosError(error) && error.response?.status === 401) {
          setIsLoggedIn(false);
          setIsLoading(false);
          return;
        }

        console.error('Auth check error:', error);
        setIsLoggedIn(false);
        setIsLoading(false);
      }
    };

    void checkAuthStatus();

    return () => {
      cancelled = true;
    };
  }, []);

  return { isLoggedIn, isLoading };
}