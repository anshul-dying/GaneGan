'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const { user, token, setUser, logout } = useAuthStore();

  useEffect(() => {
    if (!token) {
      return;
    }

    const syncUser = async () => {
      try {
        const { data } = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_API}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const currentUser = data.user as { id: string; email: string; name: string | null };
        if (
          !user ||
          user.id !== currentUser.id ||
          user.email !== currentUser.email ||
          user.name !== (currentUser.name || '')
        ) {
          setUser(
            {
              id: currentUser.id,
              email: currentUser.email,
              name: currentUser.name || '',
            },
            token
          );
        }
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          logout();
        }
      }
    };

    void syncUser();
  }, [logout, setUser, token, user]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
