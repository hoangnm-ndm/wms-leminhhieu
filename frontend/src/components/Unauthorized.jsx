import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from './ui/Button.jsx';

export const Unauthorized = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-6">
      <div className="p-4 bg-destructive/10 text-destructive rounded-full mb-6">
        <ShieldAlert className="h-16 w-16" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Access Denied</h1>
      <p className="text-muted-foreground max-w-md mb-8">
        You do not have the required permissions to access this module. Please contact your system administrator if you believe this is an error.
      </p>
      <Link to="/dashboard">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  );
};
