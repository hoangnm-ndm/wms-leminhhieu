import api from '../../utils/api.js';

export const fetchWarehouses = async (params = {}) => {
  const res = await api.get('/warehouses', { params });
  return res.data;
};

export const fetchWarehouseOptions = async () => {
  const res = await api.get('/warehouses/options');
  return res.data;
};

export const createWarehouse = async (payload) => {
  const res = await api.post('/warehouses', payload);
  return res.data;
};

export const updateWarehouse = async (id, payload) => {
  const res = await api.put(`/warehouses/${id}`, payload);
  return res.data;
};

export const patchWarehouseStatus = async (id, status) => {
  const res = await api.patch(`/warehouses/${id}/status`, { status });
  return res.data;
};
