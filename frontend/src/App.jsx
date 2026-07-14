import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext.jsx';
import { PublicRoute, ProtectedRoute } from './routes/RouteGuards.jsx';
import { DashboardLayout } from './components/DashboardLayout.jsx';
import { Login } from './features/auth/Login.jsx';
import { Dashboard } from './components/Dashboard.jsx';
import { UsersList } from './features/users/UsersList.jsx';
import { RolesList } from './features/roles/RolesList.jsx';
import { WarehousesList } from './features/warehouses/WarehousesList.jsx';
import { ProductsList } from './features/products/ProductsList.jsx';
import { SuppliersList } from './features/suppliers/SuppliersList.jsx';
import { CustomersList } from './features/customers/CustomersList.jsx';
import { Unauthorized } from './components/Unauthorized.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<Login />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/unauthorized" element={<Unauthorized />} />

                <Route element={<ProtectedRoute requiredPermission="users:read" />}>
                  <Route path="/users" element={<UsersList />} />
                </Route>

                <Route element={<ProtectedRoute requiredPermission="roles:read" />}>
                  <Route path="/roles" element={<RolesList />} />
                </Route>

                <Route element={<ProtectedRoute requiredPermission="warehouses:read" />}>
                  <Route path="/warehouses" element={<WarehousesList />} />
                </Route>

                <Route element={<ProtectedRoute requiredPermission="products:read" />}>
                  <Route path="/products" element={<ProductsList />} />
                </Route>

                <Route element={<ProtectedRoute requiredPermission="suppliers:read" />}>
                  <Route path="/suppliers" element={<SuppliersList />} />
                </Route>

                <Route element={<ProtectedRoute requiredPermission="customers:read" />}>
                  <Route path="/customers" element={<CustomersList />} />
                </Route>

                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
