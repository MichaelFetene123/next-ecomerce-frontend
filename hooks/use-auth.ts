import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { clearAdminCategoryExpandedState } from '@/lib/categories';
import { User, LoginCredentials, RegisterCredentials, UpdateProfilePayload } from '@/types/auth';
import {
  ADDRESSES_QUERY_KEY,
  ADMIN_QUERY_KEY,
  AUTH_QUERY_KEY,
  ORDERS_QUERY_KEY,
} from '@/components/querykeys';

export function useUser() {
  return useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async (): Promise<User | null> => {
      try {
        const response = await apiClient.get<{ data: User }>('/api/me');
        return response.data.data;
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 0,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: LoginCredentials): Promise<User> => {
      await apiClient.get('/sanctum/csrf-cookie');
      const response = await apiClient.post<{ data: User }>('/api/login', credentials);
      return response.data.data;
    },
    onSuccess: (user) => {
      clearAdminCategoryExpandedState();
      queryClient.setQueryData(AUTH_QUERY_KEY, user);
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADDRESSES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEY });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<void> => {
      await apiClient.post('/api/logout');
    },
    onSuccess: () => {
      clearAdminCategoryExpandedState();
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      queryClient.removeQueries({ queryKey: ORDERS_QUERY_KEY });
      queryClient.removeQueries({ queryKey: ADDRESSES_QUERY_KEY });
      queryClient.removeQueries({ queryKey: ADMIN_QUERY_KEY });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: RegisterCredentials): Promise<User> => {
      await apiClient.get('/sanctum/csrf-cookie');
      const response = await apiClient.post<{ data: User }>('/api/register', credentials);
      return response.data.data;
    },
    onSuccess: (user) => {
      clearAdminCategoryExpandedState();
      queryClient.setQueryData(AUTH_QUERY_KEY, user);
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEY });
    },
  });
}

export function useUpdateProfile(endpoint = '/api/account/profile') {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateProfilePayload) => {
      const response = await apiClient.put<{ data: User; message: string }>(endpoint, payload);
      return response.data;
    },
    onSuccess: (response) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, response.data);
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
    },
  });
}

export interface UpdatePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export function useUpdatePassword(endpoint = '/api/account/password') {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdatePasswordPayload) => {
      const response = await apiClient.put<{ message: string }>(endpoint, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
    },
  });
}
