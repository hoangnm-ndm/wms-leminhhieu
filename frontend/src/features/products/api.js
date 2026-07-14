import api from '../../utils/api.js';

export const fetchProducts = async (params) => (await api.get('/products', { params })).data;
export const createProduct = async (payload) => (await api.post('/products', payload)).data;
export const updateProduct = async (id, payload) => (await api.put(`/products/${id}`, payload)).data;
export const patchProductStatus = async (id, status) =>
  (await api.patch(`/products/${id}/status`, { status })).data;

export const fetchCategories = async (params) =>
  (await api.get('/product-categories', { params })).data;
export const fetchCategoryOptions = async () =>
  (await api.get('/product-categories/options')).data;
export const createCategory = async (payload) =>
  (await api.post('/product-categories', payload)).data;
export const updateCategory = async (id, payload) =>
  (await api.put(`/product-categories/${id}`, payload)).data;
export const deleteCategory = async (id) =>
  (await api.delete(`/product-categories/${id}`)).data;
