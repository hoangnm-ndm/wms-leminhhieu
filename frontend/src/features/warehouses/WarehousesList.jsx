import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Warehouse,
  Plus,
  Pencil,
  ToggleLeft,
  ToggleRight,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api from '../../utils/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Card, CardContent } from '../../components/ui/Card.jsx';
import { Dialog } from '../../components/ui/Dialog.jsx';
import { WarehouseForm } from './WarehouseForm.jsx';
import { useWarehouses, useWarehouseMutations } from './hooks.js';

export const WarehousesList = () => {
  const { hasPermission } = useAuth();
  const canWrite = hasPermission('warehouses:write');

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const filters = useMemo(
    () => ({
      search: search || undefined,
      status: status || undefined,
      page,
      limit,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    }),
    [search, status, page]
  );

  const { data, isLoading, error, refetch } = useWarehouses(filters);
  const warehouses = data?.data || [];
  const meta = data?.meta || { page: 1, limit, total: 0, totalPages: 1 };

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data;
    },
    enabled: canWrite,
  });

  const managerOptions = useMemo(() => {
    const activeUsers = users.filter((u) => u.status === 'ACTIVE');
    return [
      { value: '', label: 'No manager' },
      ...activeUsers.map((u) => ({
        value: String(u.id),
        label: `${u.username} (${u.email})`,
      })),
    ];
  }, [users]);

  const { createMutation, updateMutation, statusMutation } = useWarehouseMutations({
    onCreateSuccess: () => {
      setIsAddOpen(false);
      setErrorMsg('');
    },
    onUpdateSuccess: () => {
      setIsEditOpen(false);
      setEditingWarehouse(null);
      setErrorMsg('');
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || 'Operation failed');
    },
  });

  const openAddDialog = () => {
    setErrorMsg('');
    setFormKey((k) => k + 1);
    setIsAddOpen(true);
  };

  const openEditDialog = (warehouse) => {
    setErrorMsg('');
    setEditingWarehouse(warehouse);
    setFormKey((k) => k + 1);
    setIsEditOpen(true);
  };

  const handleToggleStatus = (warehouse) => {
    const nextStatus = warehouse.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    statusMutation.mutate({ id: warehouse.id, status: nextStatus });
  };

  const statusFilterOptions = [
    { value: '', label: 'All statuses' },
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' },
  ];

  const editInitialValues = editingWarehouse
    ? {
        name: editingWarehouse.name || '',
        code: editingWarehouse.code || '',
        address: editingWarehouse.address || '',
        description: editingWarehouse.description || '',
        capacity: editingWarehouse.capacity ?? '',
        managerId: editingWarehouse.managerId ? String(editingWarehouse.managerId) : '',
        status: editingWarehouse.status || 'ACTIVE',
      }
    : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Dashboard / Warehouses</p>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Warehouses</h2>
          <p className="text-sm text-muted-foreground">
            Manage warehouse master data for inbound and outbound operations.
          </p>
        </div>
        {canWrite && (
          <Button onClick={openAddDialog} className="flex items-center">
            <Plus className="mr-2 h-4 w-4" />
            Add Warehouse
          </Button>
        )}
      </div>

      <Card className="glass-card">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or code..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9 bg-background/30"
            />
          </div>
          <div className="w-full md:w-48">
            <Select
              options={statusFilterOptions}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="bg-background/30"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card overflow-hidden">
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <span className="text-sm text-muted-foreground">Loading warehouses...</span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center p-8 space-y-3">
              <div className="flex items-center text-destructive space-x-2">
                <AlertCircle className="h-5 w-5" />
                <span>Failed to load warehouses</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
            </div>
          ) : warehouses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-muted-foreground space-y-3">
              <Warehouse className="h-10 w-10 opacity-50" />
              <p>No warehouses found</p>
              {canWrite && (
                <Button size="sm" onClick={openAddDialog}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add first warehouse
                </Button>
              )}
            </div>
          ) : (
            <>
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-border/20 bg-muted/20 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Code</th>
                    <th className="px-6 py-4 font-semibold">Name</th>
                    <th className="px-6 py-4 font-semibold">Address</th>
                    <th className="px-6 py-4 font-semibold">Manager</th>
                    <th className="px-6 py-4 font-semibold">Capacity</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    {canWrite && <th className="px-6 py-4 font-semibold text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/10">
                  {warehouses.map((warehouse) => (
                    <tr key={warehouse.id} className="hover:bg-muted/10 transition-colors">
                      <td className="px-6 py-4">
                        <span className="inline-flex px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-primary/10 text-primary border border-primary/20">
                          {warehouse.code}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-foreground">{warehouse.name}</td>
                      <td className="px-6 py-4 text-muted-foreground max-w-[180px] truncate">
                        {warehouse.address || '—'}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {warehouse.manager?.username || '—'}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {warehouse.capacity ?? '—'}
                      </td>
                      <td className="px-6 py-4">
                        {warehouse.status === 'ACTIVE' ? (
                          <div className="inline-flex items-center text-xs text-emerald-500 font-medium">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Active
                          </div>
                        ) : (
                          <div className="inline-flex items-center text-xs text-muted-foreground font-medium">
                            <XCircle className="h-3 w-3 mr-1" />
                            Inactive
                          </div>
                        )}
                      </td>
                      {canWrite && (
                        <td className="px-6 py-4 text-right space-x-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditDialog(warehouse)}>
                            <Pencil className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleToggleStatus(warehouse)}
                            disabled={statusMutation.isPending}
                          >
                            {warehouse.status === 'ACTIVE' ? (
                              <ToggleRight className="h-5 w-5 text-emerald-500 hover:text-emerald-400" />
                            ) : (
                              <ToggleLeft className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                            )}
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex items-center justify-between px-6 py-4 border-t border-border/20 text-sm text-muted-foreground">
                <span>
                  Page {meta.page} of {meta.totalPages} · {meta.total} total
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={meta.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={meta.page >= meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add Warehouse">
        <WarehouseForm
          key={`add-${formKey}`}
          managerOptions={managerOptions}
          errorMsg={errorMsg}
          isSubmitting={createMutation.isPending}
          submitLabel="Create Warehouse"
          onCancel={() => setIsAddOpen(false)}
          onSubmit={(payload) => {
            setErrorMsg('');
            createMutation.mutate(payload);
          }}
        />
      </Dialog>

      <Dialog isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Warehouse">
        {editingWarehouse && (
          <WarehouseForm
            key={`edit-${formKey}`}
            initialValues={editInitialValues}
            managerOptions={managerOptions}
            errorMsg={errorMsg}
            isSubmitting={updateMutation.isPending}
            submitLabel="Save Changes"
            onCancel={() => setIsEditOpen(false)}
            onSubmit={(payload) => {
              setErrorMsg('');
              updateMutation.mutate({ id: editingWarehouse.id, payload });
            }}
          />
        )}
      </Dialog>
    </div>
  );
};

export default WarehousesList;
