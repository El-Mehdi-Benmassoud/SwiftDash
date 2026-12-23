import { useQuery } from '@tanstack/react-query';
import { api } from '@swiftdash/shared/api-client';

// Type definitions based on API responses
export interface Restaurant {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  address: string;
  phone: string;
  imageUrl: string;
  isOnline: boolean;
  rating: number;
  deliveryFee: number;
  minOrder: number;
  deliveryTimeMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantListResponse {
  content: Restaurant[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

const RESTAURANT_QUERY_KEY = 'restaurants';

export function useRestaurants(params?: {
  page?: number;
  size?: number;
  cuisine?: string;
  isOnline?: boolean;
}) {
  return useQuery({
    queryKey: [RESTAURANT_QUERY_KEY, 'list', params],
    queryFn: () => api.restaurants.list(params).then(res => res.data as RestaurantListResponse),
  });
}

export function useRestaurant(id: string) {
  return useQuery({
    queryKey: [RESTAURANT_QUERY_KEY, 'detail', id],
    queryFn: () => api.restaurants.get(id).then(res => res.data as Restaurant),
    enabled: !!id,
  });
}
