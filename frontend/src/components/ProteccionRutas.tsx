import { Navigate, Outlet } from 'react-router';
import { RolUsuario, UsuarioSesion } from '../types/auth';

interface ProtectedRouteProps {
  rolesPermitidos?: RolUsuario[];
}

export default function ProtectedRoute({ rolesPermitidos }: ProtectedRouteProps) {
  const token = localStorage.getItem('token');
  const usuarioRaw = localStorage.getItem('usuario');

  if (!token || !usuarioRaw) {
    return <Navigate to="/login" replace />;
  }

  let usuario: UsuarioSesion | null = null;
  try {
    usuario = JSON.parse(usuarioRaw) as UsuarioSesion;
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && rolesPermitidos.length > 0) {
    if (!usuario?.rol || !rolesPermitidos.includes(usuario.rol)) {
      return <Navigate to="/menu" replace />;
    }
  }

  return <Outlet />;
}