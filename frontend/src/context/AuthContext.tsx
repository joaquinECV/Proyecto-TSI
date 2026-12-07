import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { UsuarioSesion } from "../types/auth";

interface AuthContextValue {
  usuario: UsuarioSesion | null;
  token: string | null;
  isAuthenticated: boolean;
  iniciarSesion: (token: string, usuario: UsuarioSesion) => void;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function leerSesionInicial(): { token: string | null; usuario: UsuarioSesion | null } {
  const token = localStorage.getItem("token");
  const usuarioRaw = localStorage.getItem("usuario");

  if (!token || !usuarioRaw) {
    return { token: null, usuario: null };
  }

  try {
    const usuario = JSON.parse(usuarioRaw) as UsuarioSesion;
    return { token, usuario };
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    return { token: null, usuario: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState(leerSesionInicial);

  const iniciarSesion = useCallback((token: string, usuario: UsuarioSesion) => {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(usuario));
    setSesion({ token, usuario });
  }, []);

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setSesion({ token: null, usuario: null });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      usuario: sesion.usuario,
      token: sesion.token,
      isAuthenticated: Boolean(sesion.token && sesion.usuario),
      iniciarSesion,
      cerrarSesion,
    }),
    [sesion, iniciarSesion, cerrarSesion]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe utilizarse dentro de un AuthProvider");
  }
  return context;
}
