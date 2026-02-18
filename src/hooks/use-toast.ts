"use client";

import { useState, ReactNode } from "react";
import { nanoid } from "nanoid";

export type Toast = {
  id: string;
  title?: string;
  description?: string;
  action?: ReactNode;
  duration?: number;
};

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, "id">) => {
    const id = nanoid();
    const duration = toast.duration ?? 4000;
    setToasts((prev) => [...prev, { id, ...toast }]);

    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return { toasts, addToast, removeToast };
}
