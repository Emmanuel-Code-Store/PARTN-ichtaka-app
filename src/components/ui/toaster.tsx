"use client";

import { Toast, useToast } from "@/hooks/use-toast";
import {
  Toast as ToastUI,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";

type ToasterProps = {
  toastState: ReturnType<typeof useToast>;
};

export function Toaster({ toastState }: ToasterProps) {
  const { toasts, removeToast } = toastState;

  return (
    <ToastProvider>
      {toasts.map(({ id, title, description, action, ...props }) => (
        <ToastUI
          key={id}
          {...props}
        >
          <div className="grid gap-1">
            {title && <ToastTitle>{title}</ToastTitle>}
            {description && <ToastDescription>{description}</ToastDescription>}
          </div>
          {action}
          <ToastClose onClick={() => removeToast(id)} />
        </ToastUI>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}
