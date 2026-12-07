import { isAxiosError } from "axios";

/**
 * Extrae un mensaje de error legible desde respuestas de Axios o errores estándar.
 */
export function extraerMensajeError(err: unknown, fallback: string): string {
  if (isAxiosError(err)) {
    const data = err.response?.data as string | { mensaje?: string; message?: string } | undefined;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object") {
      if (typeof data.mensaje === "string" && data.mensaje.trim()) return data.mensaje;
      if (typeof data.message === "string" && data.message.trim()) return data.message;
    }
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
