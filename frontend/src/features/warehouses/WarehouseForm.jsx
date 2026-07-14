import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { warehouseSchema, toWarehousePayload } from './schemas.js';

const defaultValues = {
  name: '',
  code: '',
  address: '',
  description: '',
  capacity: '',
  managerId: '',
  status: 'ACTIVE',
};

export const WarehouseForm = ({
  initialValues,
  managerOptions = [],
  errorMsg,
  isSubmitting,
  submitLabel = 'Save',
  onSubmit,
  onCancel,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(warehouseSchema),
    defaultValues: initialValues || defaultValues,
  });

  const handleFormSubmit = (data) => {
    onSubmit(toWarehousePayload(data));
  };

  const statusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' },
  ];

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {errorMsg && (
        <div className="p-3 bg-destructive/15 border border-destructive/30 text-destructive text-sm rounded-lg flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name *</label>
          <Input {...register('name')} error={errors.name} placeholder="e.g. Central Warehouse" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Code *</label>
          <Input {...register('code')} error={errors.code} placeholder="e.g. WH-HN-01" />
          <p className="text-[11px] text-muted-foreground">Saved as uppercase</p>
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Address</label>
        <Input {...register('address')} error={errors.address} placeholder="Warehouse address" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Capacity</label>
          <Input {...register('capacity')} type="number" min="0" step="any" error={errors.capacity} placeholder="0" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Manager</label>
          <Select {...register('managerId')} options={managerOptions} error={errors.managerId} />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</label>
        <Input {...register('description')} error={errors.description} placeholder="Optional notes" />
      </div>

      <div className="space-y-1 md:w-1/2">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</label>
        <Select {...register('status')} options={statusOptions} error={errors.status} />
      </div>

      <div className="flex justify-end space-x-2 pt-4 border-t border-border/20">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" isLoading={isSubmitting}>{submitLabel}</Button>
      </div>
    </form>
  );
};

export default WarehouseForm;
