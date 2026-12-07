import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProteccionRutas";
import Login from "./pages/Login";
import Menu from "./pages/Menu";
import Productos from "./pages/Productos";
import Usuarios from "./pages/Usuarios";
import Venta from "./pages/Venta";
import Despacho from "./pages/Despacho";
import Merma from "./pages/Merma";
import Pedidos from "./pages/Pedidos";
import HistorialVentas from "./pages/HistorialVentas";
import Movimientos from "./pages/Movimientos";

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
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
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;