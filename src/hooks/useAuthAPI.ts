/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { api } from '@/lib/axios';
import toast from 'react-hot-toast';

export const useAuthAPI = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleRequest = async (requestFn: () => Promise<any>) => {
    setIsLoading(true);
    try {
      const response = await requestFn();
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Terjadi kesalahan jaringan';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    login: (data: any) => handleRequest(() => api.post('/auth/login', data)),
    register: (data: any) => handleRequest(() => api.post('/auth/register', data)),
    verifyOtp: (data: any) => handleRequest(() => api.post('/auth/verify-register', data)),
    googleLogin: (credential: string) => handleRequest(() => api.post('/auth/google', { credential })),
  };
};