import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button.jsx';

export const Dialog = ({ isOpen, onClose, title, children, size = 'md' }) => {
  const sizeClass = size === 'lg' ? 'max-w-2xl' : size === 'xl' ? 'max-w-3xl' : 'max-w-lg';
  // Lock body scroll when dialog is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />
      
      {/* Dialog content */}
      <div className={`relative w-full ${sizeClass} max-h-[90vh] overflow-y-auto transform rounded-xl border border-border bg-card p-6 text-left shadow-2xl transition-all glass-card animate-in fade-in zoom-in-95 duration-200 z-10`}>
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/20 mb-4">
          <h3 className="text-lg font-semibold leading-6 text-foreground">
            {title}
          </h3>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose} 
            className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Body */}
        <div className="mt-2 text-sm text-foreground">
          {children}
        </div>
      </div>
    </div>
  );
};
