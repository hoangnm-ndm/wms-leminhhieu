import React, { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { 
  LayoutDashboard, 
  Users, 
  Warehouse, 
  Package, 
  Truck, 
  Contact, 
  LogOut, 
  Menu, 
  X,
  User as UserIcon,
  Shield,
} from 'lucide-react';
import { Button } from './ui/Button.jsx';

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, permission: null },
    { name: 'Users', href: '/users', icon: Users, permission: 'users:read' },
    { name: 'Roles', href: '/roles', icon: Shield, permission: 'roles:read' },
    { name: 'Warehouses', href: '/warehouses', icon: Warehouse, permission: 'warehouses:read' },
    { name: 'Products', href: '/products', icon: Package, permission: 'products:read' },
    { name: 'Suppliers', href: '/suppliers', icon: Truck, permission: 'suppliers:read' },
    { name: 'Customers', href: '/customers', icon: Contact, permission: 'customers:read' },
  ];

  const filteredNav = navigation.filter(item => {
    if (!item.permission) return true;
    if (user?.role === 'ADMIN') return true;
    return user?.permissions?.includes(item.permission);
  });

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card/50 backdrop-blur-md">
        <div className="flex items-center space-x-2">
          <Warehouse className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg tracking-wider text-foreground">WMS PRO</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 border-r border-border bg-card/60 backdrop-blur-xl flex flex-col transition-transform duration-300 md:translate-x-0 md:static md:h-screen
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        {/* Logo Section */}
        <div className="p-6 border-b border-border/20 flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Warehouse className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none text-foreground tracking-wide">WMS PORTAL</h1>
            <span className="text-xs text-primary font-medium">Production Ready</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {filteredNav.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all group
                  ${isActive 
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/15' 
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }
                `}
              >
                <item.icon className={`mr-3 h-5 w-5 ${isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Profile Card & Logout */}
        <div className="p-4 border-t border-border/20 bg-muted/20">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
              <UserIcon className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate text-foreground">{user?.username || 'Unknown'}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.role || 'Staff'}</p>
            </div>
          </div>
          
          <Button 
            variant="outline" 
            className="w-full text-destructive border-destructive/20 hover:bg-destructive/10 hover:text-destructive flex items-center justify-center"
            onClick={logout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto">
        <header className="hidden md:flex items-center justify-between px-8 py-4 border-b border-border/20 bg-card/25 backdrop-blur-md sticky top-0 z-30">
          <div className="text-sm font-medium text-muted-foreground">
            Current Module: <span className="text-foreground capitalize">{location.pathname.replace('/', '') || 'Dashboard'}</span>
          </div>
          <div className="text-xs text-muted-foreground bg-muted/40 px-3 py-1 rounded-full border border-border/30">
            System Online: v1.0.0
          </div>
        </header>

        {/* Inner Content Slot */}
        <div className="p-6 md:p-8 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
