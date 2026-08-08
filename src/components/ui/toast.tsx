import { toast } from "sonner"

export function showToast(message: string, options?: { description?: string; type?: "success" | "error" | "info" | "warning" }) {
  switch (options?.type) {
    case "success":
      toast.success(message, { description: options.description })
      break
    case "error":
      toast.error(message, { description: options.description })
      break
    case "warning":
      toast.warning(message, { description: options.description })
      break
    default:
      toast(message, { description: options?.description })
  }
}

export { toast }
