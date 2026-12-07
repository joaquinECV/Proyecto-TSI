import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { RolUsuario } from '../types/auth';

interface ProtectedRouteProps {
  rolesPermitidos?: RolUsuario[];
}

export default function ProtectedRoute({ rolesPermitidos }: ProtectedRouteProps) {
  const { isAuthenticated, usuario } = useAuth();

  if (!isAuthenticated || !usuario) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && rolesPermitidos.length > 0) {
    if (!usuario.rol || !rolesPermitidos.includes(usuario.rol)) {
      return <Navigate to="/menu" replace />;
    }
  }

  return <Outlet />;
}
