import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import {
  fetchWarehouses,
  createWarehouse,
  updateWarehouse,
  patchWarehouseStatus,
} from './api.js';

export const useWarehouses = (filters) => {
  return useQuery({
    queryKey: ['warehouses', filters],
    queryFn: () => fetchWarehouses(filters),
    placeholderData: keepPreviousData,
  });
};

export const useWarehouseMutations = ({ onCreateSuccess, onUpdateSuccess, onError } = {}) => {
  const queryClient = useQueryClient();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['warehouses'] });

  const createMutation = useMutation({
    mutationFn: createWarehouse,
    onSuccess: () => {
      invalidate();
      onCreateSuccess?.();
    },
    onError,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateWarehouse(id, payload),
    onSuccess: () => {
      invalidate();
      onUpdateSuccess?.();
    },
    onError,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => patchWarehouseStatus(id, status),
    onSuccess: () => invalidate(),
    onError,
  });

  return { createMutation, updateMutation, statusMutation };
};
