import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Search, Plus, Pencil, ToggleLeft, ToggleRight, CheckCircle, XCircle,
  AlertCircle, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Card, CardContent } from '../../components/ui/Card.jsx';
import { Dialog } from '../../components/ui/Dialog.jsx';
import api from '../../utils/api.js';

const partnerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(150),
  code: z.string().min(2).max(30).regex(/^[A-Za-z0-9_-]+$/, 'Invalid code format'),
  contactName: z.string().max(100).optional().or(z.literal('')),
  email: z.union([z.string().email('Invalid email'), z.literal('')]).optional(),
  phone: z.string().max(30).optional().or(z.literal('')),
  address: z.string().max(255).optional().or(z.literal('')),
  taxCode: z.string().max(50).optional().or(z.literal('')),
  status: z.enum(['ACTIVE', 'INACTIVE']),
});

const toPayload = (data) => ({
  name: data.name.trim(),
  code: data.code.trim(),
  contactName: data.contactName?.trim() || null,
  email: data.email?.trim() || null,
  phone: data.phone?.trim() || null,
  address: data.address?.trim() || null,
  taxCode: data.taxCode?.trim() || null,
  status: data.status,
});

/**
 * Reusable master-data list for Suppliers / Customers
 */
export const PartnerList = ({
  title,
  subtitle,
  breadcrumb,
  resourcePath,
  permissionPrefix,
  queryKey,
  Icon,
}) => {
  const { hasPermission } = useAuth();
  const canWrite = hasPermission(`${permissionPrefix}:write`);
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const filters = useMemo(() => ({
    search: search || undefined,
    status: status || undefined,
    page,
    limit: 10,
  }), [search, status, page]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [queryKey, filters],
    queryFn: async () => (await api.get(`/${resourcePath}`, { params: filters })).data,
    placeholderData: keepPreviousData,
  });

  const rows = data?.data || [];
  const meta = data?.meta || { page: 1, totalPages: 1, total: 0 };

  const form = useForm({
    resolver: zodResolver(partnerSchema),
    defaultValues: {
      name: '', code: '', contactName: '', email: '', phone: '', address: '', taxCode: '', status: 'ACTIVE',
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: [queryKey] });

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (editing) return (await api.put(`/${resourcePath}/${editing.id}`, payload)).data;
      return (await api.post(`/${resourcePath}`, payload)).data;
    },
    onSuccess: () => { setIsOpen(false); setEditing(null); setErrorMsg(''); invalidate(); },
    onError: (err) => setErrorMsg(err.response?.data?.message || 'Save failed'),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, nextStatus }) =>
      (await api.patch(`/${resourcePath}/${id}/status`, { status: nextStatus })).data,
    onSuccess: invalidate,
  });

  const openCreate = () => {
    setEditing(null);
    setErrorMsg('');
    form.reset({
      name: '', code: '', contactName: '', email: '', phone: '', address: '', taxCode: '', status: 'ACTIVE',
    });
    setIsOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setErrorMsg('');
    form.reset({
      name: row.name,
      code: row.code,
      contactName: row.contactName || '',
      email: row.email || '',
      phone: row.phone || '',
      address: row.address || '',
      taxCode: row.taxCode || '',
      status: row.status,
    });
    setIsOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground mb-1">{breadcrumb}</p>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {canWrite && (
          <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" />Add {title.slice(0, -1)}</Button>
        )}
      </div>

      <Card className="glass-card">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9 bg-background/30" placeholder="Search name, code, contact, email, phone..."
              value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          </div>
          <div className="w-full md:w-48">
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
            <div className="py-12 text-center text-muted-foreground">Loading...</div>
          ) : error ? (
            <div className="py-8 flex flex-col items-center gap-3 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
            </div>
          ) : rows.length === 0 ? (
            <div className="py-14 text-center text-muted-foreground space-y-3">
              {Icon && <Icon className="h-10 w-10 mx-auto opacity-50" />}
              <p>No records found</p>
              {canWrite && <Button size="sm" onClick={openCreate}><Plus className="mr-2 h-4 w-4" />Add first</Button>}
            </div>
          ) : (
            <>
              <table className="w-full text-sm text-left">
                <thead className="border-b border-border/20 bg-muted/20 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-6 py-4">Code</th>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Contact</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Phone</th>
                    <th className="px-6 py-4">Status</th>
                    {canWrite && <th className="px-6 py-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/10">
                  {rows.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/10">
                      <td className="px-6 py-4 font-mono text-xs text-primary">{row.code}</td>
                      <td className="px-6 py-4 font-semibold">{row.name}</td>
                      <td className="px-6 py-4 text-muted-foreground">{row.contactName || '—'}</td>
                      <td className="px-6 py-4 text-muted-foreground">{row.email || '—'}</td>
                      <td className="px-6 py-4 text-muted-foreground">{row.phone || '—'}</td>
                      <td className="px-6 py-4">
                        {row.status === 'ACTIVE' ? (
                          <span className="inline-flex items-center text-xs text-emerald-500"><CheckCircle className="h-3 w-3 mr-1" />Active</span>
                        ) : (
                          <span className="inline-flex items-center text-xs text-muted-foreground"><XCircle className="h-3 w-3 mr-1" />Inactive</span>
                        )}
                      </td>
                      {canWrite && (
                        <td className="px-6 py-4 text-right space-x-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(row)}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => statusMutation.mutate({
                            id: row.id,
                            nextStatus: row.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
                          })}>
                            {row.status === 'ACTIVE'
                              ? <ToggleRight className="h-5 w-5 text-emerald-500" />
                              : <ToggleLeft className="h-5 w-5" />}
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

      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} title={editing ? `Edit ${title.slice(0, -1)}` : `Add ${title.slice(0, -1)}`} size="lg">
        <form onSubmit={form.handleSubmit((d) => { setErrorMsg(''); saveMutation.mutate(toPayload(d)); })} className="space-y-4">
          {errorMsg && <div className="p-3 rounded-lg bg-destructive/15 text-destructive text-sm">{errorMsg}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Name *</label><Input {...form.register('name')} error={form.formState.errors.name} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Code *</label><Input {...form.register('code')} error={form.formState.errors.code} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Contact Name</label><Input {...form.register('contactName')} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Email</label><Input {...form.register('email')} error={form.formState.errors.email} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Phone</label><Input {...form.register('phone')} /></div>
            <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Tax Code</label><Input {...form.register('taxCode')} /></div>
          </div>
          <div className="space-y-1"><label className="text-xs uppercase text-muted-foreground font-semibold">Address</label><Input {...form.register('address')} /></div>
          <div className="space-y-1 md:w-1/2"><label className="text-xs uppercase text-muted-foreground font-semibold">Status</label>
            <Select {...form.register('status')} options={[{ value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }]} />
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t border-border/20">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={saveMutation.isPending}>Save</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
