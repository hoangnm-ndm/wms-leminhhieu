import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Search, Plus, Pencil, ToggleLeft, ToggleRight, CheckCircle, XCircle,
  AlertCircle, ChevronLeft, ChevronRight, Package, Trash2, Tags,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Card, CardContent } from '../../components/ui/Card.jsx';
import { Dialog } from '../../components/ui/Dialog.jsx';
import {
  fetchProducts, createProduct, updateProduct, patchProductStatus,
  fetchCategories, fetchCategoryOptions, createCategory, updateCategory, deleteCategory,
} from './api.js';
import { productSchema, categorySchema, toProductPayload } from './schemas.js';

export const ProductsList = () => {
  const { hasPermission } = useAuth();
  const canWrite = hasPermission('products:write');
  const queryClient = useQueryClient();

  const [tab, setTab] = useState('products');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [isProductOpen, setIsProductOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const filters = useMemo(() => ({
    search: search || undefined,
    status: status || undefined,
    categoryId: categoryId || undefined,
    page,
    limit: 10,
  }), [search, status, categoryId, page]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => fetchProducts(filters),
    placeholderData: keepPreviousData,
    enabled: tab === 'products',
  });

  const { data: categoryList } = useQuery({
    queryKey: ['product-categories'],
    queryFn: () => fetchCategories({ limit: 100 }),
    enabled: tab === 'categories' || canWrite,
  });

  const { data: categoryOptions = [] } = useQuery({
    queryKey: ['product-category-options'],
    queryFn: fetchCategoryOptions,
  });

  const products = data?.data || [];
  const meta = data?.meta || { page: 1, totalPages: 1, total: 0 };
  const categories = categoryList?.data || [];

  const productForm = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '', sku: '', barcode: '', description: '', unit: 'pcs',
      imageUrl: '', categoryId: '', status: 'ACTIVE', minStock: 0, maxStock: 999999,
    },
  });

  const categoryForm = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', code: '', description: '' },
  });

  const invalidateProducts = () => {
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['product-categories'] });
    queryClient.invalidateQueries({ queryKey: ['product-category-options'] });
  };

  const productMutation = useMutation({
    mutationFn: (payload) =>
      editingProduct ? updateProduct(editingProduct.id, payload) : createProduct(payload),
    onSuccess: () => { setIsProductOpen(false); setEditingProduct(null); setErrorMsg(''); invalidateProducts(); },
    onError: (err) => setErrorMsg(err.response?.data?.message || 'Failed to save product'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status: next }) => patchProductStatus(id, next),
    onSuccess: invalidateProducts,
  });

  const categoryMutation = useMutation({
    mutationFn: (payload) =>
      editingCategory ? updateCategory(editingCategory.id, payload) : createCategory(payload),
    onSuccess: () => { setIsCategoryOpen(false); setEditingCategory(null); setErrorMsg(''); invalidateProducts(); },
    onError: (err) => setErrorMsg(err.response?.data?.message || 'Failed to save category'),
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: invalidateProducts,
    onError: (err) => alert(err.response?.data?.message || 'Cannot delete category'),
  });

  const openCreateProduct = () => {
    setEditingProduct(null);
    setErrorMsg('');
    productForm.reset({
      name: '', sku: '', barcode: '', description: '', unit: 'pcs',
      imageUrl: '', categoryId: categoryOptions[0]?.id ? String(categoryOptions[0].id) : '',
      status: 'ACTIVE', minStock: 0, maxStock: 999999,
    });
    setIsProductOpen(true);
  };

  const openEditProduct = (p) => {
    setEditingProduct(p);
    setErrorMsg('');
    productForm.reset({
      name: p.name, sku: p.sku, barcode: p.barcode || '', description: p.description || '',
      unit: p.unit, imageUrl: p.imageUrl || '', categoryId: String(p.categoryId),
      status: p.status, minStock: p.minStock, maxStock: p.maxStock,
    });
    setIsProductOpen(true);
  };

  const openCreateCategory = () => {
    setEditingCategory(null);
    setErrorMsg('');
    categoryForm.reset({ name: '', code: '', description: '' });
    setIsCategoryOpen(true);
  };

  const openEditCategory = (c) => {
    setEditingCategory(c);
    setErrorMsg('');
    categoryForm.reset({ name: c.name, code: c.code, description: c.description || '' });
    setIsCategoryOpen(true);
  };

  const categorySelectOptions = [
    { value: '', label: 'All categories' },
    ...categoryOptions.map((c) => ({ value: String(c.id), label: `${c.name} (${c.code})` })),
  ];

  const categoryFormOptions = [
    { value: '', label: 'Select category' },
    ...categoryOptions.map((c) => ({ value: String(c.id), label: `${c.name} (${c.code})` })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Dashboard / Products</p>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Products</h2>
          <p className="text-sm text-muted-foreground">Manage product catalog and categories.</p>
        </div>
        {canWrite && (
          <div className="flex gap-2">
            {tab === 'categories' ? (
              <Button onClick={openCreateCategory}><Plus className="mr-2 h-4 w-4" />Add Category</Button>
            ) : (
              <Button onClick={openCreateProduct} disabled={!categoryOptions.length}>
                <Plus className="mr-2 h-4 w-4" />Add Product
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <Button variant={tab === 'products' ? 'default' : 'outline'} size="sm" onClick={() => setTab('products')}>
          <Package className="mr-2 h-4 w-4" />Products
        </Button>
        <Button variant={tab === 'categories' ? 'default' : 'outline'} size="sm" onClick={() => setTab('categories')}>
          <Tags className="mr-2 h-4 w-4" />Categories
        </Button>
      </div>

      {tab === 'products' && (
        <>
          <Card className="glass-card">
            <CardContent className="p-4 flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input className="pl-9 bg-background/30" placeholder="Search name, SKU, barcode..."
                  value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
              </div>
              <div className="w-full md:w-48">
                <Select options={categorySelectOptions} value={categoryId}
                  onChange={(e) => { setCategoryId(e.target.value); setPage(1); }} />
              </div>
              <div className="w-full md:w-40">
                <Select
                  options={[
                    { value: '', label: 'All statuses' },
                    { value: 'ACTIVE', label: 'Active' },
                    { value: 'INACTIVE', label: 'Inactive' },
                  ]}
                  value={status}
                  onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card overflow-hidden">
            <CardContent className="p-0 overflow-x-auto">
              {isLoading ? (
                <div className="py-12 text-center text-muted-foreground">Loading products...</div>
              ) : error ? (
                <div className="py-8 flex flex-col items-center gap-3 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
                </div>
              ) : products.length === 0 ? (
                <div className="py-14 text-center text-muted-foreground space-y-3">
                  <Package className="h-10 w-10 mx-auto opacity-50" />
                  <p>No products found</p>
                  {canWrite && !categoryOptions.length && (
                    <p className="text-xs">Create a category first before adding products.</p>
                  )}
                </div>
              ) : (
                <>
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-border/20 bg-muted/20 text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-6 py-4">SKU</th>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Unit</th>
                        <th className="px-6 py-4">Min/Max</th>
                        <th className="px-6 py-4">Status</th>
                        {canWrite && <th className="px-6 py-4 text-right">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/10">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-muted/10">
                          <td className="px-6 py-4 font-mono text-xs text-primary">{p.sku}</td>
                          <td className="px-6 py-4 font-semibold">{p.name}</td>
                          <td className="px-6 py-4 text-muted-foreground">{p.category?.name || '—'}</td>
                          <td className="px-6 py-4 text-muted-foreground">{p.unit}</td>
                          <td className="px-6 py-4 text-muted-foreground">{p.minStock}/{p.maxStock}</td>
                          <td className="px-6 py-4">
                            {p.status === 'ACTIVE' ? (
                              <span className="inline-flex items-center text-xs text-emerald-500"><CheckCircle className="h-3 w-3 mr-1" />Active</span>
                            ) : (
                              <span className="inline-flex items-center text-xs text-muted-foreground"><XCircle className="h-3 w-3 mr-1" />Inactive</span>
                            )}
                          </td>
                          {canWrite && (
                            <td className="px-6 py-4 text-right space-x-1">
                              <Button variant="ghost" size="icon" onClick={() => openEditProduct(p)}><Pencil className="h-4 w-4" /></Button>
                              <Button variant="ghost" size="icon" onClick={() => statusMutation.mutate({ id: p.id, status: p.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' })}>
                                {p.status === 'ACTIVE' ? <ToggleRight className="h-5 w-5 text-emerald-500" /> : <ToggleLeft className="h-5 w-5" />}
                              </Button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="flex justify-between items-center px-6 py-4 border-t border-border/20 text-sm text-muted-foreground">
                    <span>Page {meta.page} of {meta.totalPages} · {meta.total} total</span>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
                      <Button variant="outline" size="sm" disabled={meta.page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {tab === 'categories' && (
        <Card className="glass-card overflow-hidden">
          <CardContent className="p-0 overflow-x-auto">
            {categories.length === 0 ? (
              <div className="py-14 text-center text-muted-foreground">No categories yet</div>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="border-b border-border/20 bg-muted/20 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-6 py-4">Code</th>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Products</th>
                    <th className="px-6 py-4">Description</th>
                    {canWrite && <th className="px-6 py-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/10">
                  {categories.map((c) => (
                    <tr key={c.id} className="hover:bg-muted/10">
                      <td className="px-6 py-4 font-mono text-xs text-primary">{c.code}</td>
                      <td className="px-6 py-4 font-semibold">{c.name}</td>
                      <td className="px-6 py-4 text-muted-foreground">{c._count?.products ?? 0}</td>
                      <td className="px-6 py-4 text-muted-foreground truncate max-w-[220px]">{c.description || '—'}</td>
                      {canWrite && (
                        <td className="px-6 py-4 text-right space-x-1">
                          <Button variant="ghost" size="icon" onClick={() => openEditCategory(c)}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => {
                            if (confirm('Delete this category?')) deleteCategoryMutation.mutate(c.id);
                          }}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog isOpen={isProductOpen} onClose={() => setIsProductOpen(false)} title={editingProduct ? 'Edit Product' : 'Add Product'} size="lg">
        <form onSubmit={productForm.handleSubmit((d) => { setErrorMsg(''); productMutation.mutate(toProductPayload(d)); })} className="space-y-4">
          {errorMsg && <div className="p-3 rounded-lg bg-destructive/15 text-destructive text-sm">{errorMsg}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Name *</label><Input {...productForm.register('name')} error={productForm.formState.errors.name} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">SKU *</label><Input {...productForm.register('sku')} error={productForm.formState.errors.sku} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Category *</label><Select {...productForm.register('categoryId')} options={categoryFormOptions} error={productForm.formState.errors.categoryId} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Unit *</label><Input {...productForm.register('unit')} error={productForm.formState.errors.unit} placeholder="pcs, box, kg..." /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Barcode</label><Input {...productForm.register('barcode')} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Status</label><Select {...productForm.register('status')} options={[{ value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }]} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Min Stock</label><Input type="number" {...productForm.register('minStock')} error={productForm.formState.errors.minStock} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Max Stock</label><Input type="number" {...productForm.register('maxStock')} error={productForm.formState.errors.maxStock} /></div>
          </div>
          <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Image URL</label><Input {...productForm.register('imageUrl')} placeholder="https://..." /></div>
          <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Description</label><Input {...productForm.register('description')} /></div>
          <div className="flex justify-end gap-2 pt-4 border-t border-border/20">
            <Button type="button" variant="outline" onClick={() => setIsProductOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={productMutation.isPending}>Save</Button>
          </div>
        </form>
      </Dialog>

      <Dialog isOpen={isCategoryOpen} onClose={() => setIsCategoryOpen(false)} title={editingCategory ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={categoryForm.handleSubmit((d) => {
          setErrorMsg('');
          categoryMutation.mutate({
            name: d.name.trim(),
            code: d.code.trim(),
            description: d.description?.trim() || null,
          });
        })} className="space-y-4">
          {errorMsg && <div className="p-3 rounded-lg bg-destructive/15 text-destructive text-sm">{errorMsg}</div>}
          <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Name *</label><Input {...categoryForm.register('name')} error={categoryForm.formState.errors.name} /></div>
          <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Code *</label><Input {...categoryForm.register('code')} error={categoryForm.formState.errors.code} /></div>
          <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Description</label><Input {...categoryForm.register('description')} /></div>
          <div className="flex justify-end gap-2 pt-4 border-t border-border/20">
            <Button type="button" variant="outline" onClick={() => setIsCategoryOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={categoryMutation.isPending}>Save</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export default ProductsList;
