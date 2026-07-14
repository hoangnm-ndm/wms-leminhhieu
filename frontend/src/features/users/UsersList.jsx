import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import api from '../../utils/api.js';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import { Dialog } from '../../components/ui/Dialog.jsx';
import { 
  Search, 
  UserPlus, 
  UserCog, 
  ToggleLeft, 
  ToggleRight, 
  Shield,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const userSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().optional().or(z.literal('')),
  roleId: z.coerce.number().min(1, 'Role is required'),
  status: z.enum(['ACTIVE', 'INACTIVE']),
});

export const UsersList = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  
  // Dialog States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Fetch Users
  const { data: users = [], isLoading: usersLoading, error: usersError } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data;
    }
  });

  // 2. Fetch Roles
  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const res = await api.get('/roles');
      return res.data;
    }
  });

  // 3. Add User Mutation
  const addMutation = useMutation({
    mutationFn: async (newUser) => {
      await api.post('/users', newUser);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsAddOpen(false);
      reset();
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || 'Failed to create user');
    }
  });

  // 4. Edit User Mutation
  const editMutation = useMutation({
    mutationFn: async ({ id, updatedData }) => {
      await api.put(`/users/${id}`, updatedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsEditOpen(false);
      setEditingUser(null);
      reset();
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || 'Failed to update user');
    }
  });

  // 5. Toggle Status Mutation
  const toggleMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      await api.patch(`/users/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    }
  });

  // Form Hooks
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: { username: '', email: '', password: '', roleId: '', status: 'ACTIVE' }
  });

  const handleAddSubmit = (data) => {
    setErrorMsg('');
    if (!data.password) {
      setErrorMsg('Password is required for new users');
      return;
    }
    addMutation.mutate(data);
  };

  const handleEditSubmit = (data) => {
    setErrorMsg('');
    const payload = { ...data };
    if (!payload.password) delete payload.password; // Don't update password if blank
    editMutation.mutate({ id: editingUser.id, updatedData: payload });
  };

  const openEditDialog = (user) => {
    setEditingUser(user);
    setValue('username', user.username);
    setValue('email', user.email);
    setValue('password', '');
    setValue('roleId', user.roleId);
    setValue('status', user.status);
    setIsEditOpen(true);
  };

  const handleToggleStatus = (user) => {
    const newStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    toggleMutation.mutate({ id: user.id, status: newStatus });
  };

  // Filters
  const filteredUsers = users.filter((user) => {
    const matchesSearch = 
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole ? user.roleId === Number(selectedRole) : true;
    return matchesSearch && matchesRole;
  });

  // Prepare select dropdowns
  const roleSelectOptions = [
    { value: '', label: 'Select Role' },
    ...roles.map(r => ({ value: String(r.id), label: r.name }))
  ];

  const statusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">User Management</h2>
          <p className="text-sm text-muted-foreground">
            Manage system operators, set roles, and control permission levels.
          </p>
        </div>
        <Button onClick={() => { setErrorMsg(''); reset(); setIsAddOpen(true); }} className="flex items-center">
          <UserPlus className="mr-2 h-4 w-4" />
          Add User
        </Button>
      </div>

      {/* Filters Card */}
      <Card className="glass-card">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by username or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-background/30"
            />
          </div>
          <div className="w-full md:w-48">
            <Select
              options={roleSelectOptions}
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="bg-background/30"
            />
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="glass-card overflow-hidden">
        <CardContent className="p-0 overflow-x-auto">
          {usersLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <span className="text-sm text-muted-foreground">Loading users...</span>
            </div>
          ) : usersError ? (
            <div className="flex items-center justify-center p-8 text-destructive space-x-2">
              <AlertCircle className="h-5 w-5" />
              <span>Failed to load users: {usersError.message}</span>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No users found matching your criteria.
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-border/20 bg-muted/20 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-6 py-4 font-semibold">User Info</th>
                  <th className="px-6 py-4 font-semibold">Role</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Created At</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/10">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/10 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-foreground">{user.username}</div>
                      <div className="text-xs text-muted-foreground">{user.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                        <Shield className="h-3 w-3 mr-1" />
                        {user.role?.name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {user.status === 'ACTIVE' ? (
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
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(user)}>
                        <UserCog className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleToggleStatus(user)}>
                        {user.status === 'ACTIVE' ? (
                          <ToggleRight className="h-5 w-5 text-emerald-500 hover:text-emerald-400" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                        )}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Add User Modal */}
      <Dialog isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add WMS Operator">
        <form onSubmit={handleSubmit(handleAddSubmit)} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-destructive/15 border border-destructive/30 text-destructive text-sm rounded-lg flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Username</label>
            <Input {...register('username')} error={errors.username} placeholder="e.g. John Doe" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</label>
            <Input {...register('email')} type="email" error={errors.email} placeholder="john@wms.com" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Password</label>
            <Input {...register('password')} type="password" error={errors.password} placeholder="••••••••" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Role</label>
              <Select {...register('roleId')} options={roleSelectOptions} error={errors.roleId} />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</label>
              <Select {...register('status')} options={statusOptions} error={errors.status} />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-border/20">
            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={addMutation.isPending}>Add Operator</Button>
          </div>
        </form>
      </Dialog>

      {/* Edit User Modal */}
      <Dialog isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Update Operator Credentials">
        <form onSubmit={handleSubmit(handleEditSubmit)} className="space-y-4">
          {errorMsg && (
            <div className="p-3 bg-destructive/15 border border-destructive/30 text-destructive text-sm rounded-lg flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Username</label>
            <Input {...register('username')} error={errors.username} />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</label>
            <Input {...register('email')} type="email" error={errors.email} />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Password (leave blank to keep current)</label>
            <Input {...register('password')} type="password" error={errors.password} placeholder="••••••••" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Role</label>
              <Select {...register('roleId')} options={roleSelectOptions} error={errors.roleId} />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</label>
              <Select {...register('status')} options={statusOptions} error={errors.status} />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-border/20">
            <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={editMutation.isPending}>Save Changes</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
export default UsersList;
