import { toast as sonnerToast } from "sonner";

export { sonnerToast as rawToast };

interface ToastOptions {
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
  duration?: number;
}

function toast({ title, description, variant, duration = 4000 }: ToastOptions) {
  if (variant === "destructive") {
    return sonnerToast.error(title, {
      description,
      duration,
    });
  }
  
  return sonnerToast.success(title, {
    description,
    duration,
  });
}

function useToast() {
  return {
    toast,
    dismiss: sonnerToast.dismiss,
  };
}

export { useToast, toast };
