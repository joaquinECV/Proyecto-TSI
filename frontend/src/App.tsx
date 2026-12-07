import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProteccionRutas";

const Login = lazy(() => import("./pages/Login"));
const Menu = lazy(() => import("./pages/Menu"));
const Productos = lazy(() => import("./pages/Productos"));
const Usuarios = lazy(() => import("./pages/Usuarios"));
const Venta = lazy(() => import("./pages/Venta"));
const Despacho = lazy(() => import("./pages/Despacho").then((m) => ({ default: m.Despacho })));
const Merma = lazy(() => import("./pages/Merma").then((m) => ({ default: m.Merma })));
const Pedidos = lazy(() => import("./pages/Pedidos"));
const HistorialVentas = lazy(() => import("./pages/HistorialVentas"));
const Movimientos = lazy(() => import("./pages/Movimientos"));

function CargandoRuta() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-brand-primary)] border-t-transparent" />
        <span className="text-sm font-medium text-slate-600">Cargando módulo...</span>
      </div>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<CargandoRuta />}>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Navigate to="/menu" replace />} />
                <Route path="/menu" element={<Menu />} />
                <Route path="/productos" element={<Productos />} />
                <Route path="/ventas/pedidos" element={<Pedidos />} />

                <Route element={<ProtectedRoute rolesPermitidos={["ROLE_GERENTE", "ROLE_VENDEDOR"]} />}>
                  <Route path="/ventas" element={<Venta />} />
                </Route>

                <Route element={<ProtectedRoute rolesPermitidos={["ROLE_GERENTE", "ROLE_JEFE_BODEGA", "ROLE_VENDEDOR"]} />}>
                  <Route path="/ventas/historial" element={<HistorialVentas />} />
                </Route>

                <Route element={<ProtectedRoute rolesPermitidos={["ROLE_GERENTE", "ROLE_JEFE_BODEGA", "ROLE_OPERARIO_BODEGA"]} />}>
                  <Route path="/bodega/despacho" element={<Despacho />} />
                  <Route path="/bodega/mermas" element={<Merma />} />
                  <Route path="/productos/movimientos" element={<Movimientos />} />
                </Route>

                <Route element={<ProtectedRoute rolesPermitidos={["ROLE_GERENTE"]} />}>
                  <Route path="/usuarios" element={<Usuarios />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/menu" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
