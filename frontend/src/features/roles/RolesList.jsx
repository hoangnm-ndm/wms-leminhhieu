import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Shield, AlertCircle } from 'lucide-react';
import api from '../../utils/api.js';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card.jsx';
import { Button } from '../../components/ui/Button.jsx';

export const RolesList = () => {
  const { data: roles = [], isLoading, error, refetch } = useQuery({
    queryKey: ['roles'],
    queryFn: async () => (await api.get('/roles')).data,
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-muted-foreground mb-1">Dashboard / Roles</p>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Roles & Permissions</h2>
        <p className="text-sm text-muted-foreground">
          View system roles and assigned permission codes (Sprint 1 — read-only).
        </p>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-muted-foreground">Loading roles...</div>
      ) : error ? (
        <div className="py-8 flex flex-col items-center gap-3 text-destructive">
          <AlertCircle className="h-5 w-5" />
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roles.map((role) => {
            const permissions = role.permissions?.map((rp) => rp.permission?.code).filter(Boolean) || [];
            return (
              <Card key={role.id} className="glass-card">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <Shield className="h-4 w-4" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{role.name}</CardTitle>
                      <p className="text-xs font-mono text-primary">{role.code}</p>
                    </div>
                  </div>
                  {role.description && (
                    <p className="text-xs text-muted-foreground mt-2">{role.description}</p>
                  )}
                </CardHeader>
                <CardContent>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">
                    Permissions ({permissions.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {permissions.length === 0 ? (
                      <span className="text-xs text-muted-foreground">No permissions</span>
                    ) : (
                      permissions.map((code) => (
                        <span
                          key={code}
                          className="inline-flex px-2 py-0.5 rounded-md text-[11px] font-mono bg-muted text-foreground border border-border/40"
                        >
                          {code}
                        </span>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RolesList;
