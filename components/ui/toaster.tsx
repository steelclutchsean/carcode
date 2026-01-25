'use client';

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '@/components/ui/toast';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, variant = 'default', ...props }) {
        const Icon =
          variant === 'success' ? CheckCircle :
          variant === 'error' ? AlertCircle :
          variant === 'info' ? Info : null;

        return (
          <Toast key={id} variant={variant} {...props}>
            <div className="flex gap-3 items-start">
              {Icon && (
                <Icon className={`w-5 h-5 flex-shrink-0 ${
                  variant === 'success' ? 'text-green-500' :
                  variant === 'error' ? 'text-red-500' :
                  variant === 'info' ? 'text-blue-500' :
                  'text-primary'
                }`} />
              )}
              <div className="grid gap-1 flex-1">
                {title && <ToastTitle>{title}</ToastTitle>}
                {description && <ToastDescription>{description}</ToastDescription>}
              </div>
            </div>
            {action}
            <ToastClose />
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
