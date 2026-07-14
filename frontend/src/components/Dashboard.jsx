import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../utils/api.js';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card.jsx';
import { Package, Warehouse, Truck, Contact, Users, ArrowRight } from 'lucide-react';

export const Dashboard = () => {
  const { user, hasPermission } = useAuth();

  const { data: warehouses } = useQuery({
    queryKey: ['dashboard-warehouses'],
    queryFn: async () => (await api.get('/warehouses', { params: { limit: 1 } })).data,
    enabled: hasPermission('warehouses:read'),
  });

  const { data: products } = useQuery({
    queryKey: ['dashboard-products'],
    queryFn: async () => (await api.get('/products', { params: { limit: 1 } })).data,
    enabled: hasPermission('products:read'),
  });

  const { data: suppliers } = useQuery({
    queryKey: ['dashboard-suppliers'],
    queryFn: async () => (await api.get('/suppliers', { params: { limit: 1 } })).data,
    enabled: hasPermission('suppliers:read'),
  });

  const { data: customers } = useQuery({
    queryKey: ['dashboard-customers'],
    queryFn: async () => (await api.get('/customers', { params: { limit: 1 } })).data,
    enabled: hasPermission('customers:read'),
  });

  const { data: users } = useQuery({
    queryKey: ['dashboard-users'],
    queryFn: async () => (await api.get('/users')).data,
    enabled: hasPermission('users:read'),
  });

  const metrics = [
    {
      title: 'Warehouses',
      value: warehouses?.meta?.total ?? '—',
      href: '/warehouses',
      icon: Warehouse,
      color: 'text-emerald-500 bg-emerald-500/10',
      show: hasPermission('warehouses:read'),
    },
    {
      title: 'Products',
      value: products?.meta?.total ?? '—',
      href: '/products',
      icon: Package,
      color: 'text-blue-500 bg-blue-500/10',
      show: hasPermission('products:read'),
    },
    {
      title: 'Suppliers',
      value: suppliers?.meta?.total ?? '—',
      href: '/suppliers',
      icon: Truck,
      color: 'text-teal-500 bg-teal-500/10',
      show: hasPermission('suppliers:read'),
    },
    {
      title: 'Customers',
      value: customers?.meta?.total ?? '—',
      href: '/customers',
      icon: Contact,
      color: 'text-orange-500 bg-orange-500/10',
      show: hasPermission('customers:read'),
    },
    {
      title: 'Users',
      value: Array.isArray(users) ? users.length : '—',
      href: '/users',
      icon: Users,
      color: 'text-violet-500 bg-violet-500/10',
      show: hasPermission('users:read'),
    },
  ].filter((m) => m.show);

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-gradient-to-r from-primary/10 via-emerald-500/5 to-transparent border border-primary/20">
        <h2 className="text-2xl font-bold text-foreground">Welcome back, {user?.username || 'User'}!</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Sprint 1 master data overview. Role: <span className="text-primary font-medium">{user?.role}</span>
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {metrics.map((m) => (
          <Link key={m.title} to={m.href}>
            <Card className="glass-card hover:border-primary/30 transition-colors h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <span className="text-sm font-medium text-muted-foreground">{m.title}</span>
                <div className={`p-2 rounded-lg ${m.color}`}>
                  <m.icon className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{m.value}</div>
                <p className="text-xs text-primary mt-2 inline-flex items-center">
                  Open <ArrowRight className="h-3 w-3 ml-1" />
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="glass-card">
        <CardContent className="p-6">
          <CardTitle className="text-base mb-2">Sprint 1 checklist</CardTitle>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-5">
            <li>Authentication, Users, Roles & Permissions</li>
            <li>Warehouses, Products (+ Categories), Suppliers, Customers</li>
            <li>Goods Receipt / Issue / Inventory Dashboard KPIs arrive in Sprint 2</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
